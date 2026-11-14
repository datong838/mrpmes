import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as ActualRoot from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as R from './receivedMeasurementOriginals.v2.mjs';
import * as P from './measurementPhysicalReader.v3.mjs';
import * as F from './resultFoundationReader.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
import proposal from './结果集接续读核/u22规范输入具名LOCAL提案/proposal-and-source-deltas.json' with {type:'json'};
import {createReceiverPreviewController} from './本地交互预览/receiverPreviewController.v2.mjs';
import {createStrictReceiverPreviewFacade} from './本地交互预览/strictReceiverPreviewFacade.mjs';
import {createResultDraftPreviewController} from './本地交互预览/resultDraftPreviewController.mjs';
import {createMissingConfirmationFacade} from './本地交互预览/missingConfirmationFacade.mjs';
import {createNormalizedDraftGateway} from './本地交互预览/normalizedDraftGateway.mjs';
import {runJointScenario as createBridge} from './joint-scenario.result-candidate-bridge.mjs';

export const EPOCH03='20261029T020230Z';
export const EPOCH03_PREPARED_KEY='LOCAL-EPOCH03-20261029T020230Z-PREPARE-AFTER-PROBE';
const copy=x=>structuredClone(x);
const must=(ok,message)=>{if(!ok)throw Error(message);};
function output(outputDirectory){
  const out=new URL('./',outputDirectory);
  must(decodeURIComponent(out.pathname).endsWith('/联合受理-03-'+EPOCH03+'/'),'only the actual epoch03 output namespace is accepted');
  return out;
}
function once(stage,name,fn){
  const old=stage.steps[name];
  if(old?.status==='complete')return old.value;
  const slot=old??(stage.steps[name]={status:'started'});
  // Keep the returned genuine object BEFORE later checks or diagnostic I/O.
  // A thrown API is retried only with the same frozen command where applicable.
  const value=fn();slot.value=value;slot.status='complete';return value;
}
function command(controller,type,fields={}){
  const v=controller.read();must(v.readable,'actual controller is unreadable');
  const reply=controller.dispatch({type,expectedRevision:v.revision,
    ...(Object.hasOwn(v,'sourceRevision')?{expectedSourceRevision:v.sourceRevision}:{}),...fields});
  return reply;
}
function accepted(reply){must(reply?.ok===true,'actual controller rejected: '+(reply?.message??reply?.error??'unknown'));return reply;}
function commandStep(stage,name,controller,type,fields={}){
  const slot=stage.steps[name]??=( {status:'started',attempts:[]} );
  if(slot.status==='complete')return slot.value;
  const reply=command(controller,type,fields);slot.value=reply;slot.attempts.push(reply);
  // Rejections are diagnostic results, never completed side effects to skip.
  slot.status=reply?.ok===true?'complete':'rejected';accepted(reply);return reply;
}

// Pure selection assembly only. It receives actual controller views in the
// trusted scenario; this export confers no source brand or submit eligibility.
export function buildEpoch03DraftSelection(view,chosenPackets){
  must(view?.readable&&view.role==='inspector'&&view.pieces?.length===5,'exact readable five-member inspector view required');
  must(chosenPackets.length===3&&new Set(chosenPackets.map(p=>p.original.id)).size===3,'three distinct actual source packets required');
  const eligible=view.pieces.filter(p=>p.eligible),blocked=view.pieces.filter(p=>!p.eligible);
  must(eligible.length===3&&blocked.length===2,'this bounded policy explicitly selects three values and two missing facts');
  const selectedValues=eligible.map((piece,i)=>{
    const packet=chosenPackets[i];
    const candidates=view.candidates.filter(c=>c.inputRevisionId===packet.original.id&&c.pieceId===piece.pieceId);
    must(candidates.length===1,'explicit one record for the selected actual input/piece required');
    const sampleNo=view.pieces.indexOf(piece)+1;
    return {pieceId:piece.pieceId,inputRevisionId:packet.original.id,recordKey:candidates[0].recordKey,
      clientObservationKey:'EPOCH03-OBS-'+sampleNo,sampleNo};
  });
  const missingSelections=blocked.map(piece=>{
    const matches=view.missingOriginals.filter(x=>x.pieceId===piece.pieceId);
    must(matches.length===1,'one explicit epoch03 missing original per blocked piece required');
    const sampleNo=view.pieces.indexOf(piece)+1;
    return {pieceId:piece.pieceId,inputId:matches[0].id,clientObservationKey:'EPOCH03-OBS-'+sampleNo,sampleNo};
  });
  const all=new Map([...selectedValues,...missingSelections].map(x=>[x.pieceId,x]));
  const useSelections=view.pieces.flatMap(piece=>piece.coverage.map(c=>({sampleUseId:c.sampleUseId,
    clientObservationKey:all.get(piece.pieceId).clientObservationKey,
    selectionAction:piece.eligible?'initial':'record_missing',
    selectionReason:'本新epoch03明确选用该件原测值或完整责任缺测；未知不转测量成功或放行。',
    previousChoice:null,selectionApprovalBinding:null})));
  must(useSelections.length===7&&new Set(useSelections.map(x=>x.sampleUseId)).size===7,'all seven actual uses must be selected exactly once');
  return {selectedValues,missingSelections,useSelections};
}

export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.equal(Root,ActualRoot);const out=output(outputDirectory);
  const reception=prefix.retainedFixedMethodReception,decl=prefix.resultDeclarationSource;
  must(reception?.receiver?.owner&&reception?.receiver?.authority&&decl?.ready===true,
    'main must first finish retained -> fixed-method.02 -> declaration-source on this genuine epoch03 Root');
  must(decl.physicalReader===reception.physicalReader,'same actual physical reader required');
  const baseline=R.readReceivedMeasurementByKey(reception.receiver.owner,reception.received.receipt.key);
  must(baseline.status==='completed'&&baseline.original.id===reception.received.original.id,'same live fixed-method baseline required');
  const stage=prefix.epoch03ResultBootstrap??=(
    {epoch:EPOCH03,status:'started',steps:{},before:Root.inspectLocalPhysicalBirthUnit(prefix.controller),
      receiverOwner:reception.receiver.owner,receiverAuthority:reception.receiver.authority,
      birthKey:prefix.birthKey,baselineKey:baseline.key,baselineId:baseline.original.id});
  must(stage.epoch===EPOCH03&&stage.receiverOwner===reception.receiver.owner&&
    stage.receiverAuthority===reception.receiver.authority&&stage.birthKey===prefix.birthKey&&stage.baselineId===baseline.original.id,
    'never replace the retained epoch03 tuple or import an archived stage');
  const journal=()=>fs.writeFileSync(new URL('epoch03-result-bootstrap-progress.json',out),JSON.stringify({
    epoch:EPOCH03,status:stage.status,birthKey:stage.birthKey,
    steps:Object.fromEntries(Object.entries(stage.steps).map(([k,v])=>[k,v.status])),
    newPhysicalOwner:false,newR2Owner:false,archivedBrandRestored:false,normalizedInputCreated:false,resultSetSubmitted:false},null,2)+'\n');
  try{
    const receiver=once(stage,'receiver-controller',()=>{
      must(!prefix.originalValuePreview,'do not replace a different genuine preview controller');
      const base=createReceiverPreviewController({prefix,Root});
      return {base,controller:createStrictReceiverPreviewFacade(base)};
    });
    prefix.originalValuePreview??={controller:receiver.controller,epoch:EPOCH03,server:null,origin:null};
    must(prefix.originalValuePreview.controller===receiver.controller,'preview belongs to a different bootstrap');
    stage.status='actual-receiver';journal();
    commandStep(stage,'normal-transport',receiver.controller,'transport',{mode:'normal'});
    const packets=[baseline];
    for(let i=2;i<=3;i++){
      const key='EPOCH03-'+EPOCH03+'-RECEIVE-'+i;
      const input=once(stage,'input-'+i,()=>{
        const body=copy(baseline.original.body);
        body.sourceSystem='LOCAL-EPOCH03-'+EPOCH03+'-MANUAL-ORIGINALS';body.sourceKey='epoch03/'+EPOCH03+'/original-'+i;
        body.reason='本新epoch03显式原值来源事实；完整复用本进程已核的测量事实与父链，另登记独立source key，不重签旧原件。';
        return {key,json:JSON.stringify(body)};
      });
      const response=commandStep(stage,'receive-'+i,receiver.controller,'receive',input);
      if(response.result?.status==='unknown'&&stage.steps['confirmed-'+i]?.status!=='complete'){
        const observed=receiver.controller.read();must(observed.readable,'pending receipt currently unreadable');
        if(observed.pendingKey===key){
          const reply=command(receiver.controller,'query');
          (stage.queryAttempts??=[]).push({key,reply});accepted(reply);
          must(reply.result?.status==='completed','original response remains unknown; retain same key for explicit retry');
        }
      }
      const packet=once(stage,'confirmed-'+i,()=>{
        const result=R.readReceivedMeasurementByKey(reception.receiver.owner,key);stage.lastOriginalRead={key,result};
        must(result.status==='completed','original still unresolved; no new key or packet substitution');return result;
      });
      must(packet.status==='completed'&&packet.key===key,'do not replace an unresolved receive with a new key');packets.push(packet);
      stage.status='received-'+i;journal();
    }
    const counts=R.inspectReceivedMeasurementRuntime(reception.receiver.authority);
    must(!counts.pending&&counts.inputCount===3&&counts.receiptCount===3&&counts.sourceKeyCount===3,
      'exact same R2 namespace must contain three confirmed keys, not an inherited/latest subset');
    must(packets.reduce((n,p)=>n+p.original.body.items.length,0)===9,'nine original items required');
    stage.packets=packets; // actual originals, retained before the bridge/next stage
    if(stage.steps.bridge?.status!=='complete'){
      const slot=stage.steps.bridge??=( {status:'started'} );
      if(!prefix.resultCandidateBridge){slot.value=await createBridge({prefix,Root,outputDirectory:out});}
      must(prefix.resultCandidateBridge,'bridge must retain its genuine closure');
      const frame=prefix.resultCandidateBridge.read();prefix.resultCandidateBridge.verify(frame);
      must(frame.originalPackets.length===3,'genuine complete three-input bridge required');
      slot.frame=frame;slot.status='complete';
    }
    const draft=once(stage,'draft-controller',()=>{
      must(!prefix.resultDraftPreview&&!prefix.resultDraftPreviewHistory,'do not replace a retained draft controller');
      const base=createResultDraftPreviewController({prefix,Root});
      const controller=createMissingConfirmationFacade(base,{physicalReader:reception.physicalReader,source:decl});
      return {base,controller};
    });
    prefix.resultDraftPreview??={controller:draft.controller,epoch:EPOCH03};
    prefix.resultDraftPreviewHistory??=[draft.base];
    must(prefix.resultDraftPreviewHistory[0]===draft.base&&prefix.resultDraftPreview.controller===draft.controller,
      'qualified-source reader requires this genuine base controller, not a serialized draft');
    commandStep(stage,'responsible-role',draft.controller,'selectRole',{role:'responsible'});
    const physical=P.readMeasurementPhysicalContext(reception.physicalReader);P.verifyMeasurementPhysicalContext(reception.physicalReader,physical);
    const blocked=physical.facts.filter(f=>!f.physicalSourceEligible);must(blocked.length===2,'exact two physical blocked facts required');
    const responsibility=D.readResultDeclarationContext(decl.readers.declare_missing,'declare_missing');
    for(const [i,fact]of blocked.entries()){
      const input=once(stage,'missing-request-'+i,()=>({key:'EPOCH03-'+EPOCH03+'-MISSING-'+(i+1),json:JSON.stringify({
        pieceId:fact.pieceId,reasonCode:'sample_unavailable',
        reason:'本新LOCAL epoch03责任岗独立明确声明来源事实：该件本次测量所需样本未能提供，原因为sample_unavailable。此为本次新具名合成声明，不由物理效果或人员身份unknown推定；原物理事实及未知保持不变，不推断合格。',
        attemptedAt:responsibility.observedAt,clientObservationKey:'EPOCH03-MISSING-SOURCE-'+(i+1),sampleNo:physical.facts.indexOf(fact)+1})}));
      const reply=commandStep(stage,'missing-'+i,draft.controller,'declareMissing',input);
      accepted(reply);must(reply.view.declarationLookup?.state==='completed'&&reply.view.declarationLookup.contentMatches===true,
        'only complete same-content actual missing original confirms this request');
      stage.status='declared-'+i;journal();
    }
    commandStep(stage,'inspector-role',draft.controller,'selectRole',{role:'inspector'});
    const compileInput=once(stage,'compile-input',()=>{
      const view=draft.controller.read(),selection=buildEpoch03DraftSelection(view,packets);
      return {...selection,submission:{actualInspectorId:view.inspector.employeeId,businessDate:'2026-10-28',
        inspectedAt:responsibility.observedAt,reason:'新LOCAL epoch03明确三原测值、两责任缺测及七用途的初次草稿；不发布规范input、结果或放行。',submissionMode:'initial'}};
    });
    commandStep(stage,'compile-before-probe',draft.controller,'compile',{json:JSON.stringify(compileInput)});
    must(draft.controller.read().compiled?.draftComplete===true,'complete actual compiled draft required');
    const inspector=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
    const history=D.readResultDeclarationContext(decl.readers.read_result_declarations,'read_result_declarations');
    const norm=once(stage,'normalized-registry',()=>{
      must(!prefix.normalizedInputPreparation,'do not replace a genuine normalized registry');
      return N.createNormalizedInputRegistry({inspectorReader:decl.readers.inspect_result_draft,inspectorContext:inspector,
        declarationReader:decl.readers.read_result_declarations,declarationContext:history,
        policyStatement:'独立新LOCAL EPOCH03-'+EPOCH03+'规范Schema职责；不同观察自然人编制与复核，仅准备草稿，不冒旧namespace、企业权限、input或结果提交。',validUntil:inspector.policy.body.validUntil});
    });
    prefix.normalizedInputPreparation??={...norm,actors:{},events:[],schemaReady:false,epoch:EPOCH03};
    const n=prefix.normalizedInputPreparation;must(n.registry===norm.registry,'same registry required');
    n.policyReview=once(stage,'normalized-policy-review',()=>N.reviewNormalizedRegistryPolicy(n.control,{key:'EPOCH03-'+EPOCH03+'-N-POLICY-REVIEW',
      reviewerIdentityOriginalId:inspector.policy.body.reviewerIdentityId,reason:'独立新LOCAL epoch03观察复核完整十字段规范Schema及草稿用途；不授input/submit。'}));
    for(const [who,purpose,id]of [['author','normalized_schema.author',inspector.policy.body.authorIdentityId],['reviewer','normalized_schema.review',inspector.policy.body.reviewerIdentityId]])
      n.actors[who]=once(stage,'normalized-actor-'+who,()=>N.issueNormalizedSchemaActor(n.control,{identityOriginalId:id,purpose,validUntil:inspector.policy.body.validUntil}));
    for(const [action,expectedVersion,who]of [['declare','0','author'],['check','1','reviewer'],['activate','2','reviewer']])
      once(stage,'normalized-'+action,()=>N.transitionNormalizedInputSchema(n.registry,n.actors[who].actor,{key:'EPOCH03-'+EPOCH03+'-N-'+action,action,expectedVersion}));
    n.events=['declare','check','activate'].map(action=>stage.steps['normalized-'+action].value);
    const schema=N.readNormalizedInputSchema(n.registry);N.verifyNormalizedInputSchema(n.registry,schema);
    must(schema.schemaState==='active_LOCAL'&&schema.schemaVersion==='3','actual three-stage N Schema required');n.schemaReady=true;
    const gateway=once(stage,'gateway',()=>createNormalizedDraftGateway({draftController:draft.controller,registry:n.registry}));
    prefix.normalizedDraftGateway??=gateway;must(prefix.normalizedDraftGateway===gateway,'same gateway required');
    function prepare(name,key){
      const slot=stage.steps[name]??=( {status:'started',attempts:[]} );
      let reply=slot.value;
      if(slot.status!=='complete'){
        const view=gateway.read();must(view.readable,'gateway unreadable');
        reply=gateway.dispatch({type:'prepareNormalizedDraft',key,expectedRevision:view.revision,
          expectedCompiledBasisDigest:view.normalizedPreparation.compiledBasisDigest,acknowledged:true});
        slot.value=reply;slot.attempts.push(reply);slot.status=reply?.ok===true?'complete':'rejected';
      }
      accepted(reply);
      const real=gateway.read().normalizedPreparation?.prepared;
      must(real?.key===key&&real.sourceCurrent===true&&real.compiledBasisMatches===true,'current real gateway preparation required');
      const request=real.frame.nativeRequest;
      const token=once(stage,name+'-token',()=>N.prepareNormalizedInput(n.registry,{key,nativeRequest:request,
        profileCode:proposal.exactProtocolAnchors.profileCode,wireVersion:proposal.exactProtocolAnchors.wireVersion,commandCode:proposal.exactProtocolAnchors.commandCode}));
      n.prepared=token;n.nativeRequest=request;n.preparedFrame=N.validatePreparedNormalizedInput(n.registry,token);return real;
    }
    if(stage.steps['probe-restored']?.status!=='complete'){
      prepare('prepare-before-probe','LOCAL-EPOCH03-'+EPOCH03+'-PREPARE-BEFORE-PROBE');
      const foundation=once(stage,'foundation-reader',()=>F.createResultFoundationReader(prefix.state,prefix.birthKey));
      prefix.resultFoundation??={reader:foundation,frame:F.readResultFoundation(foundation)};
      must(prefix.resultFoundation.reader===foundation,'same genuine foundation reader required');
      const probe=once(stage,'probe-baseline',()=>{
        const original=Root.localPhysicalBirthView(prefix.state);
        must(original.executeAllowed===true&&original.mode==='normal'&&original.end==='desktop'&&original.pending===null,'explicit clean gate state required');
        return {original,before:Root.inspectLocalPhysicalBirthUnit(prefix.controller),oldF:F.readResultFoundation(foundation),
          oldD:D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft')};
      });
      prefix.resultPhysicalFenceProbe??={status:'epoch03-started',originalGeneration:probe.original.generation};
      const closed=once(stage,'probe-closed',()=>{
        const current=Root.localPhysicalBirthView(prefix.state);assert.equal(current.generation,probe.original.generation);
        prefix.state=Root.localPhysicalBirthReducer(current,{type:'set',key:'executeAllowed',value:false});
        return {generation:prefix.state.generation};
      });
      const checkLease=()=>{
        const current=Root.localPhysicalBirthView(prefix.state);
        must(current.generation===closed.generation&&current.executeAllowed===false&&current.mode===probe.original.mode&&
          current.end===probe.original.end&&current.pending===null,'closed probe lease changed; do not auto-restore');
        assert.deepEqual(Root.inspectLocalPhysicalBirthUnit(prefix.controller),probe.before);return current;
      };
      checkLease();
      const closedHead=once(stage,'probe-head',()=>Root.readLocalBornHead(prefix.state,prefix.birthKey));
      Root.verifyLocalBornHead(prefix.state,closedHead);
      assert.throws(()=>F.verifyResultFoundation(foundation,probe.oldF));
      assert.throws(()=>D.verifyResultDeclarationContext(decl.readers.inspect_result_draft,probe.oldD));
      F.readResultFoundation(foundation);P.readMeasurementPhysicalContext(reception.physicalReader);
      const closedInspector=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
      once(stage,'probe-renew-closed',()=>N.renewNormalizedRegistryInspectorSource(n.control,{reader:decl.readers.inspect_result_draft,context:closedInspector}));
      N.validatePreparedNormalizedInput(n.registry,n.prepared);Root.verifyLocalBornHead(prefix.state,closedHead);
      once(stage,'probe-restored',()=>{
        const current=checkLease();prefix.state=Root.localPhysicalBirthReducer(current,{type:'set',key:'executeAllowed',value:probe.original.executeAllowed});
        return {generation:prefix.state.generation};
      });
    }
    const restoredGate=Root.localPhysicalBirthView(prefix.state);
    must(restoredGate.generation===stage.steps['probe-restored'].value.generation&&restoredGate.executeAllowed===true&&
      restoredGate.mode===stage.steps['probe-baseline'].value.original.mode&&restoredGate.end===stage.steps['probe-baseline'].value.original.end&&restoredGate.pending===null,
      'restored exact probe generation/flags changed; never auto-enable or absorb an external modification');
    const freshInspector=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
    once(stage,'probe-renew-restored',()=>N.renewNormalizedRegistryInspectorSource(n.control,{reader:decl.readers.inspect_result_draft,context:freshInspector}));
    const refreshed=F.readResultFoundation(prefix.resultFoundation.reader);F.verifyResultFoundation(prefix.resultFoundation.reader,refreshed);
    prefix.resultFoundation.frame=refreshed;
    Object.assign(prefix.resultPhysicalFenceProbe,{status:'restored-success',restoredGeneration:prefix.state.generation,
      inspectionObserverCalled:false,resultCommitAttempted:false,epoch:EPOCH03});
    commandStep(stage,'compile-after-probe',draft.controller,'compile',{json:JSON.stringify(compileInput)});
    const prepared=prepare('prepare-after-probe',EPOCH03_PREPARED_KEY);
    assert.deepEqual(Root.inspectLocalPhysicalBirthUnit(prefix.controller),stage.before);
    stage.status='ready';stage.ready=true;stage.prepared=prepared;stage.compileInput=compileInput;
    const finalView=gateway.read();must(finalView.compiled?.draftComplete&&finalView.normalizedPreparation.prepared.sourceCurrent,'final actual preparation is stale');
    journal();
    fs.writeFileSync(new URL('epoch03-result-bootstrap.json',out),JSON.stringify({epoch:EPOCH03,status:stage.status,
      sourcePackets:packets,sourceCounts:counts,missingDirectory:D.readResultDeclarationDirectory(decl.readers.read_result_declarations),
      compileInput,view:finalView,normalizedSchema:N.readNormalizedInputSchema(n.registry),
      before:stage.before,after:Root.inspectLocalPhysicalBirthUnit(prefix.controller),newR2Owner:false,
      oldNamespaceInherited:false,archivedBrandsRestored:false,normalizedInputCreated:false,resultSetSubmitted:false,
      formalMES:false,wholePackageComplete:false},null,2)+'\n');
    return {epoch:EPOCH03,ready:true,inputs:3,items:9,measurements:3,missing:2,uses:7,preparedKey:prepared.key,
      physicalWorldUnchanged:true,normalizedInputCreated:false,resultSetSubmitted:false};
  }catch(error){stage.error=String(error);stage.status='failed-retained';journal();throw error;}
}
