import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as ActualRoot from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as F from './resultFoundationReader.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
import * as S from './结果集接续读核/具名LOCAL提交来源/submitMaterialSource.mjs';
import proposal from './结果集接续读核/u22规范输入具名LOCAL提案/proposal-and-source-deltas.json' with {type:'json'};
import {EPOCH03,EPOCH03_PREPARED_KEY} from './joint-scenario.epoch03-result-bootstrap.mjs';
const must=(ok,message)=>{if(!ok)throw Error(message);};
function once(stage,name,fn){
  const slot=stage.steps[name]??=( {status:'started'} );
  if(slot.status==='complete')return slot.value;
  const value=fn();slot.value=value;slot.status='complete';return value;
}

export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.equal(Root,ActualRoot);
  must(decodeURIComponent(new URL('./',outputDirectory).pathname).endsWith('/联合受理-03-'+EPOCH03+'/'),'only the actual new epoch03 namespace is accepted');
  must(prefix.epoch03ResultBootstrap?.ready===true,'complete actual epoch03 controller/3+2/compile/gateway/probe first');
  const stage=prefix.epoch03SubmitMaterialBootstrap??=( {epoch:EPOCH03,status:'started',steps:{},birthKey:prefix.birthKey} );
  must(stage.epoch===EPOCH03&&stage.birthKey===prefix.birthKey,'same genuine epoch03 origin required');
  assert.equal(prefix.resultPhysicalFenceProbe?.status,'restored-success','finish actual fence probe and explicit N source renewal first');
  const sha=path=>createHash('sha256').update(fs.readFileSync(new URL(path,import.meta.url))).digest('hex');
  assert.equal(sha('./结果集接续读核/具名LOCAL提交来源/submitMaterialSource.mjs'),'446ecf3c2f0df04a2dd0e903c8988766f57e824bfede96f7727345ab520fe7a5');
  assert.equal(sha('./结果集接续读核/具名LOCAL提交来源/submitMaterialSchemas.json'),'c4afbc14468d73d2d955d4b8497ee5c96c0a05d62cd510877fb1542e8f7d70ab');
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const d=prefix.resultDeclarationSource,n=prefix.normalizedInputPreparation;
  const inspectorContext=D.readResultDeclarationContext(d.readers.inspect_result_draft,'inspect_result_draft');
  const declarationContext=D.readResultDeclarationContext(d.readers.read_result_declarations,'read_result_declarations');
  const foundation=F.readResultFoundation(prefix.resultFoundation.reader);
  const view=prefix.normalizedDraftGateway.read(),prepared=view.normalizedPreparation?.prepared;
  assert.equal(prepared?.key,EPOCH03_PREPARED_KEY);
  assert.equal(prepared.key,prefix.epoch03ResultBootstrap.prepared.key);
  assert.equal(prepared.sourceCurrent,true);assert.equal(prepared.compiledBasisMatches,true);
  // Genuine immutable data from this live gateway, not the archived UI JSON.
  // Existing same-key preparation returns its same token; no input is published.
  const request=prepared.frame.nativeRequest;
  const preparedToken=once(stage,'prepared-token',()=>N.prepareNormalizedInput(n.registry,{key:request.idempotencyKey,nativeRequest:request,
    profileCode:proposal.exactProtocolAnchors.profileCode,wireVersion:proposal.exactProtocolAnchors.wireVersion,commandCode:proposal.exactProtocolAnchors.commandCode}));
  const preparedFrame=N.validatePreparedNormalizedInput(n.registry,preparedToken);
  if(!Object.hasOwn(stage.steps,'material-source'))must(!prefix.submitMaterialPackage,'never replace an existing material source namespace');
  const created=once(stage,'material-source',()=>S.createSubmitMaterialSource({
      foundationReader:prefix.resultFoundation.reader,physicalReader:d.physicalReader,
      declarationReader:d.readers.read_result_declarations,declarationContext,
      inspectorReader:d.readers.inspect_result_draft,inspectorContext,normalizedRegistry:n.registry,
      namespaceCode:'LOCAL-EPOCH03-'+EPOCH03+'-five-piece-initial-results',
      policyStatement:'明确新立本LOCAL EPOCH03-20261029T020230Z结果namespace的初次提交前材料读取职责，仅支持当前五件七用途的完整事实和准备资料。D身份仅作具名LOCAL观察材料，原D/M/P/receive职责不延伸；另由不同观察自然人复核此政策，不冒本人登录、企业IAM或inspection.submitResult执行许可。完整检验15列和空历史仅是本新namespace初始声明，唯一当前质量CAS须由未来writer持有，不更新此材料冒第二权威。',
      selectionPolicyStatement:'明确独立审核本新LOCAL namespace的初次材料：三件真实原值和两件责任缺测，七用途逐一initial或record_missing，前choice与selection binding为明确NULL意图；只认可本namespace初次材料，不反称旧handling已免批、不授复测替换/更正/NA/批准或放行。缺测及未知不转测量成功或合格，三原值超过原标准仍保原文。',
      calendar:{code:'SYN-LOCAL-EPOCH03-'+EPOCH03+'-UTC-20261028',statement:'新LOCAL合成业务日历，明确采用UTC日界及2026-10-28一天；不代表真实工厂时区、实际企业经营日历或系统墙钟。',timezone:'UTC',synthetic:true,businessDates:['2026-10-28'],validFrom:'2026-10-28T00:00:00.000000Z',validUntil:'2026-10-29T00:00:00.000000Z'},
      inspectionMaterial:{id:foundation.inspectionId,tenant_id:foundation.tenantId,created_at:inspectorContext.observedAt,updated_at:inspectorContext.observedAt,
        row_version:foundation.inspectionVersion,site_id:foundation.siteId,inspection_no:'LOCAL-EPOCH03-'+EPOCH03+'-INSPECTION',lot_id:foundation.inspectionOriginal.body.inspection.lotId,
        report_line_id:null,plan_revision_id:foundation.planRevisionId,inspected_at:null,inspector_id:null,status:'draft',decision:'pending',current_result_set_revision_id:null},
      validUntil:inspectorContext.policy.body.validUntil
    }));
  prefix.submitMaterialPackage??={...created,actors:{},purposes:{},schemaReady:false,preparedToken,epoch:EPOCH03};
  must(prefix.submitMaterialPackage.source===created.source&&prefix.submitMaterialPackage.control===created.control,'same retained genuine material source required');
  const retained=prefix.submitMaterialPackage;
  retained.policyReview=once(stage,'policy-review',()=>S.reviewSubmitMaterialPolicy(retained.control,{key:'EPOCH03-'+EPOCH03+'-S-policy-review',reviewerIdentityOriginalId:inspectorContext.policy.body.reviewerIdentityId,reason:'不同LOCAL观察自然人复核新材料政策、单独初次选用意图、合成UTC日历、完整检验初始声明和仅此namespace空历史；不反推旧D执行权、真实企业首次、原政策免批或质量CAS。'}));
  for(const [name,purpose,id] of [['author','submit_material.schema_author',inspectorContext.policy.body.authorIdentityId],['reviewer','submit_material.schema_review',inspectorContext.policy.body.reviewerIdentityId]]){
    retained.actors[name]=once(stage,'actor-'+name,()=>S.issueSubmitMaterialSchemaActor(retained.control,{identityOriginalId:id,purpose,validUntil:inspectorContext.policy.body.validUntil}));
  }
  retained.events=[];
  for(const [action,expectedVersion,who] of [['declare','0','author'],['check','1','reviewer'],['activate','2','reviewer']]){
    retained.events.push(once(stage,'schema-'+action,()=>S.transitionSubmitMaterialSchemas(retained.source,retained.actors[who].actor,{key:'EPOCH03-'+EPOCH03+'-S-schema-'+action,action,expectedVersion})));
  }
  retained.schemaReady=true;
  for(const [name,purpose,identityOriginalId] of [['current','current_initial_submission_material',inspectorContext.identity.id],['history','read_submission_material',declarationContext.identity.id]]){
    retained.purposes[name]=once(stage,'purpose-'+name,()=>S.issueSubmitMaterialPurpose(retained.control,{identityOriginalId,purpose,validUntil:inspectorContext.policy.body.validUntil}));
  }
  const current=S.readInitialSubmitMaterial(retained.source,retained.purposes.current.token,{preparedFrame,businessDate:request.businessDate,inspectedAt:request.payload.inspectedAt});
  S.verifyInitialSubmitMaterial(retained.source,retained.purposes.current.token,current);
  const history=S.readSubmitMaterialHistory(retained.source,retained.purposes.history.token);
  S.verifySubmitMaterialHistory(retained.source,retained.purposes.history.token,history);
  assert.equal(Object.keys(current.schemaRecords).length,9);assert.equal(current.schemaHistory.length,3);
  assert.equal(Object.keys(current.inspectionMaterial.body).length,15);
  assert.deepEqual(current.counts,{pieces:5,uses:7,requirements:2});
  assert.equal(current.boundary.sourceCurrentQualityCAS,false);assert.equal(current.boundary.allTenantResultHistoryComplete,false);
  assert.equal(current.boundary.inspectionSubmitAllowed,false);assert.equal(current.boundary.resultSetSubmitted,false);
  assert.throws(()=>S.verifyInitialSubmitMaterial(retained.source,retained.purposes.current.token,structuredClone(current)));
  assert.throws(()=>S.readSubmitMaterialHistory(retained.source,retained.purposes.current.token));
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  retained.currentFrame=current;retained.historyFrame=history;retained.preparedFrame=preparedFrame;retained.ready=true;stage.status='ready';stage.ready=true;stage.current=current;stage.history=history;
  const file='epoch03-submit-material-actual-bootstrap.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    epoch:EPOCH03,newNamespaceCode:'LOCAL-EPOCH03-'+EPOCH03+'-five-piece-initial-results',oldNamespaceInherited:false,
    scope:'actual named LOCAL initial submission material through same live F/P/D/N tuple; supporting inspection declaration/history/calendar only, no current quality CAS or submit effect',
    current,history,policyReview:retained.policyReview,schemaActorGrants:Object.values(retained.actors).map(x=>x.grant),materialPurposeGrants:Object.values(retained.purposes).map(x=>x.grant),
    physicalBefore:before,physicalAfter:after,normalizedInputCreated:false,resultSetSubmitted:false,
    arbitraryCrossReaderSameOwnerBrandProven:false,wholePackageComplete:false
  },null,2)+'\n');
  fs.writeFileSync(new URL('submit-material-actual-bootstrap.json',outputDirectory),fs.readFileSync(new URL(file,outputDirectory)));
  return {file,epoch:EPOCH03,schemaCount:9,schemaVersion:history.schemaVersion,inspectionColumns:15,counts:current.counts,
    materialPurposesOnly:true,sourceCurrentQualityCAS:false,normalizedInputCreated:false,resultSetSubmitted:false};
}
