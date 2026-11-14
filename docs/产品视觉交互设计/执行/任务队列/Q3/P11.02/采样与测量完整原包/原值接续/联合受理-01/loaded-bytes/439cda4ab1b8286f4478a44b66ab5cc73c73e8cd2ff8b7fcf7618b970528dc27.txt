import * as Root from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
import * as S from './结果集接续读核/具名LOCAL提交来源/submitMaterialSource.mjs';
import * as A from './结果集接续读核/初次结果发布权源/initialPublicationAuthority.mjs';
import {runJointScenario as readNextQualifiedCycle,captureQualifiedResultSourceCycle} from './joint-scenario.initial-result-qualified-sources-next-cycle.mjs';
import {encodeBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';
const leases=new WeakMap(),readyFrames=new WeakMap(),must=(ok,message)=>{if(!ok)throw Error(message);};
const same=(a,b)=>encodeBirthJSON(a).canonicalText===encodeBirthJSON(b).canonicalText;

// Trusted existing-prefix coordination only. The root public setter is not a
// global lock. No quality world, result identity or native command exists here.
export function closeInitialResultSourceCycle(prefix){
  must(prefix.initialResultPublication?.ready&&prefix.initialQualifiedResultSources?.frame,
    'complete the actual publication bootstrap and first qualified read');
  must(!prefix.initialResultSourceCycle,'retain an existing lease and resume it explicitly');
  const publication=prefix.initialResultPublication,qualified=prefix.initialQualifiedResultSources;
  A.verifyInitialPublicationAdmission(publication.authority,publication.purposes.publish.token,publication.admission);
  qualified.reader.verify(qualified.frame);
  const view=Root.localPhysicalBirthView(prefix.state);
  must(view.rawReadable&&view.executeAllowed&&view.mode==='normal'&&!view.pending,
    'trusted current writable physical observation without pending work required');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const lease=Object.freeze(Object.create(null));
  const stage={status:'closing',before,original:{generation:view.generation,executeAllowed:view.executeAllowed,
    mode:view.mode,end:view.end},lease};
  // Retain recovery state before changing the physical gate.
  prefix.initialResultSourceCycle=stage;
  const proof={prefix,stage,head:null,steps:{},status:'closing',renewalGeneration:0,renewalHistory:[],closedGeneration:view.generation+1,
    original:Object.freeze({...stage.original}),before:structuredClone(before)};
  leases.set(lease,proof);
  prefix.state=Root.localPhysicalBirthReducer(view,{type:'set',key:'executeAllowed',value:false});
  must(!prefix.state.executeAllowed&&prefix.state.generation===view.generation+1,'exact physical close required');
  stage.closedGeneration=prefix.state.generation;
  const head=Root.readLocalBornHead(prefix.state,prefix.birthKey);
  Root.verifyLocalBornHead(prefix.state,head);
  proof.head=head;
  stage.status=proof.status='closed';return lease;
}

function checkedLease(prefix,lease){
  const p=leases.get(lease);must(p?.prefix===prefix&&prefix.initialResultSourceCycle===p.stage,
    'genuine same-prefix retained physical lease required');
  const view=Root.localPhysicalBirthView(prefix.state);
  must(view.rawReadable&&!view.executeAllowed&&!view.pending&&view.generation===p.closedGeneration&&
    view.mode===p.original.mode&&view.end===p.original.end,'physical gate/observation changed; no implicit reacquire or reopen');
  must(same(Root.inspectLocalPhysicalBirthUnit(prefix.controller),p.before),
    'physical world changed while this trusted coordinator held the gate');
  // A close-time read failure may leave the gate closed before its head was
  // captured. Resume may capture it only under the original exact observation
  // and unchanged physical world, never under a newly acquired generation.
  if(!p.head)p.head=Root.readLocalBornHead(prefix.state,prefix.birthKey);
  Root.verifyLocalBornHead(prefix.state,p.head);
  return p;
}
export function verifyInitialResultSourceCycle(prefix,lease){
  const p=checkedLease(prefix,lease);
  return Object.freeze({closedGeneration:p.closedGeneration,worldRevision:p.before.worldRevision,
    trustedCoordinatorOnly:true,globalLockProven:false});
}

// After an upstream source has actually been renewed by its own authority,
// restart this private preparation cycle under the same unchanged root lease.
// Every S/A purpose is explicitly reissued in the next pass. The old partial
// cycle stays retained; no old frame is rebound and no gate is reopened.
export function restartFailedClosedInitialResultSourceRenewal(prefix,lease){
  const p=checkedLease(prefix,lease);
  must(p.status==='failed-closed','only an actually failed private renewal cycle may be restarted');
  p.renewalHistory.push({generation:p.renewalGeneration,steps:p.steps,error:p.error});
  p.steps={};p.renewalGeneration++;
  p.status=p.stage.status='closed-restart-ready';
  p.stage.renewalGeneration=p.renewalGeneration;p.stage.error=null;
  return Object.freeze({samePhysicalLease:true,newPrivateSourceCycle:p.renewalGeneration,
    genuineFreshUpstreamReadersStillRequired:true,physicalGateRestored:false,oldFramesRevived:false});
}

// Resume is staged against the same true owners. Each successful credential or
// source renewal is retained immediately, so failure never reconstructs a source.
// No failure branch restores the physical gate or reports a quality commit.
export async function renewClosedInitialResultSources(prefix,lease,outputDirectory){
  const p=checkedLease(prefix,lease),s=p.stage,steps=p.steps;
  const decl=prefix.resultDeclarationSource,norm=prefix.normalizedInputPreparation;
  const material=prefix.submitMaterialPackage,pub=prefix.initialResultPublication;
  s.status=p.status='renewing-closed-sources';
  try{
    if(!steps.inspector){
      const c=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
      N.renewNormalizedRegistryInspectorSource(norm.control,{reader:decl.readers.inspect_result_draft,context:c});
      steps.inspector=c;
    }
    if(!steps.materialInspector){
      S.renewSubmitMaterialDSource(material.control,{purpose:'inspect_result_draft',
        reader:decl.readers.inspect_result_draft,context:steps.inspector});
      steps.materialInspector=true;
    }
    if(!steps.materialReader){
      const c=D.readResultDeclarationContext(decl.readers.read_result_declarations);
      S.renewSubmitMaterialDSource(material.control,{purpose:'read_result_declarations',
        reader:decl.readers.read_result_declarations,context:c});
      steps.declarationContext=c;steps.materialReader=true;
    }
    if(!steps.prepared)steps.prepared=N.validatePreparedNormalizedInput(norm.registry,material.preparedToken);
    if(!steps.oldMaterialPurposes)steps.oldMaterialPurposes=material.purposes;
    if(!steps.materialCurrent)steps.materialCurrent=S.issueSubmitMaterialPurpose(material.control,{
      identityOriginalId:material.policyOriginal.body.preparerIdentityOriginalId,
      purpose:'current_initial_submission_material',validUntil:material.policyOriginal.body.validUntil});
    if(!steps.materialHistory)steps.materialHistory=S.issueSubmitMaterialPurpose(material.control,{
      identityOriginalId:material.policyOriginal.body.readerIdentityOriginalId,
      purpose:'read_submission_material',validUntil:material.policyOriginal.body.validUntil});
    if(!steps.materialFrame)steps.materialFrame=S.readInitialSubmitMaterial(material.source,steps.materialCurrent.token,{
      preparedFrame:steps.prepared,businessDate:steps.prepared.nativeRequest.businessDate,
      inspectedAt:steps.prepared.body.normalizedPayload.inspectedAt});
    if(!steps.materialHistoryFrame)steps.materialHistoryFrame=S.readSubmitMaterialHistory(material.source,steps.materialHistory.token);
    if(!steps.materialInstalled){
      material.purposeHistory??=[];material.purposeHistory.push(steps.oldMaterialPurposes);
      material.purposes={current:steps.materialCurrent,history:steps.materialHistory};
      material.currentFrame=steps.materialFrame;material.historyFrame=steps.materialHistoryFrame;
      material.preparedFrame=steps.prepared;steps.materialInstalled=true;
    }
    if(!steps.publicationRenewed){
      A.renewInitialPublicationSources(pub.control,{materialCurrentToken:steps.materialCurrent.token,
        materialHistoryToken:steps.materialHistory.token,materialFrame:steps.materialFrame,
        declarationReader:decl.readers.read_result_declarations,declarationContext:steps.declarationContext,
        inspectorReader:decl.readers.inspect_result_draft,inspectorContext:steps.inspector});
      steps.publicationRenewed=true;
    }
    if(!steps.oldPublicationPurposes)steps.oldPublicationPurposes=pub.purposes;
    steps.publicationPurposes??={};const policy=pub.policyOriginal.body;
    for(const [name,purpose,who]of [
      ['author','initial_publication.schema_author',policy.author],
      ['review','initial_publication.schema_review',policy.reviewer],
      ['publish','initial_result.publish_local',policy.publisher],
      ['history','initial_result.read_published_history',policy.reader]
    ])if(!steps.publicationPurposes[name])steps.publicationPurposes[name]=A.issueInitialPublicationPurpose(pub.control,{
      identityOriginalId:who.identityOriginalId,purpose,validUntil:policy.validUntil});
    if(!steps.publicationInstalled){
      pub.purposeHistory??=[];pub.purposeHistory.push(steps.oldPublicationPurposes);
      pub.purposes=steps.publicationPurposes;steps.publicationInstalled=true;
    }
    if(!steps.qualified){
      // This imports a new explicit reader-cycle implementation, never rewrites
      // loaded scenario35, revives its frame or constructs another source owner.
      steps.qualifiedRun=readNextQualifiedCycle({prefix,Root,outputDirectory});
      steps.qualified=captureQualifiedResultSourceCycle(prefix,steps.qualifiedRun);
    }
    verifyInitialResultSourceCycle(prefix,lease);
    steps.qualified.reader.verify(steps.qualified.frame);
    if(!steps.admission)steps.admission=A.readInitialPublicationAdmission(pub.authority,pub.purposes.publish.token,{
      materialFrame:steps.qualified.frame.material,preparedFrame:steps.qualified.frame.prepared,
      logicalRequest:pub.logicalRequest});
    A.verifyInitialPublicationAdmission(pub.authority,pub.purposes.publish.token,steps.admission);
    if(!steps.bundle)steps.bundle=A.readInitialPublicationSchemaBundle(pub.authority,pub.purposes.history.token);
    A.verifyInitialPublicationSchemaBundle(pub.authority,pub.purposes.history.token,steps.bundle);
    verifyInitialResultSourceCycle(prefix,lease);
    pub.bundle=steps.bundle;pub.materialFrame=steps.qualified.frame.material;
    pub.preparedFrame=steps.qualified.frame.prepared;pub.admission=steps.admission;
    s.status=p.status='closed-sources-ready';
    const frame=Object.freeze({qualified:steps.qualified,admission:steps.admission,bundle:steps.bundle,
      physicalLease:lease,normalizedInputCreated:false,resultSetSubmitted:false});
    readyFrames.set(frame,{p,renewalGeneration:p.renewalGeneration,authority:pub.authority,publishToken:pub.purposes.publish.token,
      historyToken:pub.purposes.history.token});
    return frame;
  }catch(error){s.status=p.status='failed-closed';s.error=p.error=String(error);throw error;}
}

export function verifyClosedInitialResultSources(prefix,lease,frame){
  const p=checkedLease(prefix,lease),proof=readyFrames.get(frame);
  must(p.status==='closed-sources-ready'&&proof?.p===p&&proof.renewalGeneration===p.renewalGeneration&&frame.physicalLease===lease,
    'actual same-cycle source-ready frame required; restarted private preparation never revives old frames');
  p.steps.qualified.reader.verify(p.steps.qualified.frame);
  A.verifyInitialPublicationAdmission(proof.authority,proof.publishToken,frame.admission);
  A.verifyInitialPublicationSchemaBundle(proof.authority,proof.historyToken,frame.bundle);
  checkedLease(prefix,lease);return frame;
}

// Deliberately no generic release/finally API. The future unique writer must
// perform commit, observer sync and strict same-lease post-sync checks before
// restoring the prior flag; a failed or externally changed lease stays closed.
