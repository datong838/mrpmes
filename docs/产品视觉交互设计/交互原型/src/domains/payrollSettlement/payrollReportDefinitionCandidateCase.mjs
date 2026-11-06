// Actual private LOCAL candidate workspace. This commits locally owned candidate
// documents/journal entries, never a native createDraft, registration or release.
import {preparePayrollReportDefinitionRegisteredValidation,validatePayrollReportDefinitionRegisteredInput,assertPayrollReportDefinitionRegisteredValidationAt} from './payrollReportDefinitionRegisteredValidation.mjs';
import {getPayrollReportDefinitionContract} from './payrollReportDefinitionContractBundle.mjs';
import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {projectPayrollDatasetDraftContent,projectPayrollTemplateDraftContent} from './payrollReportDefinitionDraftContent.mjs';
const sources=new WeakMap(),sourceFrames=new WeakMap(),cases=new WeakMap(),caseFrames=new WeakMap();
const flags=Object.freeze({formalCommandSubmitted:false,registeredDraftKindProduced:false,nativeRegistryQualified:false,formalDatasetIssued:false,formalTemplateIssued:false});
const uid=()=>crypto.randomUUID();
function json(x,seen=new Set()){
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return x;
 if(!x||typeof x!=='object'||seen.has(x))throw Error('候选须无循环普通JSON');const a=Array.isArray(x),ks=Reflect.ownKeys(x),ds=Object.getOwnPropertyDescriptors(x);
 if(!a&&Object.getPrototypeOf(x)!==Object.prototype||ks.some(k=>typeof k!=='string')||a&&(ks.length!==x.length+1||ks.some(k=>k!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(k)||Number(k)>=x.length))))throw Error('候选JSON形状不符');
 seen.add(x);const out=a?[]:{};for(const k of ks){if(a&&k==='length')continue;const d=ds[k];if(!('value'in d)||!d.enumerable)throw Error('候选拒访问器/隐藏字段');Object.defineProperty(out,k,{value:json(d.value,seen),enumerable:true,writable:true,configurable:true});}seen.delete(x);return out;
}
const copy=x=>freeze(json(x));
function sf(f){const v=sourceFrames.get(f);if(!v||v.head!==f)throw Error('须本realm当前候选来源，不从归档重建');return v;}
function installSource(v,permissions=v.head.permissions,data=v.data){if(v.generation>=9223372036854775807n)throw Error('来源版本到达BIGINT上界');const f=freeze({sourceCaseId:v.id,generation:String(v.generation+1n),permissions:{...permissions},provenance:'caller_declared_LOCAL_candidate_content_only',...flags});sourceFrames.set(f,v);v.generation=BigInt(f.generation);v.data=data;v.head=f;return f;}
export function createPayrollReportDefinitionCandidateSource(input){
 const data=copy(input);if(!data||Object.keys(data).length!==2||!Object.hasOwn(data,'datasetInput')||!Object.hasOwn(data,'templateInput'))throw Error('须具名两类LOCAL候选来源');const service=Object.freeze({}),v={id:uid(),generation:0n,data,head:null};sources.set(service,v);return Object.freeze({service,frame:installSource(v,{read:true,sourceRead:true,localSave:true})});
}
export function createPayrollReportDefinitionRegisteredCandidateSource(input,registry){
 if(!registry||Reflect.ownKeys(registry).length!==3||!['service','collector','readActualTime'].every(k=>Object.hasOwn(registry,k))||typeof registry.readActualTime!=='function')throw Error('须实际登记service/collector及可信时钟');
 const result=createPayrollReportDefinitionCandidateSource(input),v=sources.get(result.service),tenantId=v.data.datasetInput.identity.tenantId;
 if(v.data.templateInput.identity.tenantId!==tenantId)throw Error('两类候选须同一实际tenant');
 v.registryBinding={service:registry.service,collector:registry.collector,readActualTime:registry.readActualTime,tenantId};return result;
}
function validateRegisteredCandidate(t,kind,request){
 const b=t.registryBinding;if(!b)return null;
 const commandCode=kind+'.createDraft',selection=getPayrollReportDefinitionContract(commandCode,'logicalRequest').selection;
 const logical={schemaVersion:'mes.logical-replay.design.428.1',actionVariantKey:selection.actionVariantKey,commandCode,idempotencyKey:request.idempotencyKey,business:{schemaVersion:request.schemaVersion,businessDate:request.businessDate,reason:request.reason,payload:request.payload}};
 t.validationTickets=[];const evidence=[];
 for(const [role,input]of [['nativeB',request],['logicalRequest',logical]]){
  const ticket=preparePayrollReportDefinitionRegisteredValidation(b.service,b.collector,b.tenantId,commandCode,role),result=validatePayrollReportDefinitionRegisteredInput(ticket,input,b.readActualTime);
  if(!result.valid)throw Error('实际登记'+role+'校验拒绝：'+JSON.stringify(result.errors));
  t.validationTickets.push(ticket);evidence.push({role,schemaRevisionId:result.schemaRevisionId,schemaDigest:result.schemaDigest,valid:true});
 }
 return evidence;
}
function registryReadiness(binding){
 if(!binding)return {registryReady:true};
 try{const s=getPayrollReportDefinitionContract('dataset.createDraft','logicalRequest').selection;binding.service.reader.captureCurrent(binding.collector,{tenantId:binding.tenantId,purposeCode:'doc03.definition.contracts.LOCAL.1',unitKey:s.unitKey,actionVariantKey:s.actionVariantKey,commandCode:s.commandCode});return {registryReady:true};}
 catch{return {registryReady:false,registryNotice:'登记来源暂不可用。请恢复登记后重新准备；已有保存结果仍可按原键核对。'};}
}
function assertCommit(t){const at=t.registryBinding?t.registryBinding.readActualTime():null;assertSource(t);for(const ticket of t.validationTickets??[])assertPayrollReportDefinitionRegisteredValidationAt(ticket,at);}
export function currentPayrollReportDefinitionCandidateSource(service){const v=sources.get(service);if(!v)throw Error('须实际LOCAL候选来源service');return v.head;}
export function readPayrollReportDefinitionCandidateDeclarations(input){
 const v=sf(input);if(!input.permissions.read||!input.permissions.sourceRead)throw Error('当前不允许读取候选声明全文');
 const result=copy(v.data);
 sf(input);if(!input.permissions.read||!input.permissions.sourceRead)throw Error('当前不允许读取候选声明全文');
 return result;
}
export function transitionPayrollReportDefinitionCandidateSource(input,action,value){if(typeof action!=='string')throw Error('候选来源动作须准确文本');const v=sf(input);if(action==='replace_declared_content'){const staged=copy(value);if(!staged||Object.keys(staged).length!==2||!Object.hasOwn(staged,'datasetInput')||!Object.hasOwn(staged,'templateInput'))throw Error('须完整两类声明来源');sf(input);return installSource(v,v.head.permissions,staged);}const fields={revoke_read:['read',false],restore_read:['read',true],revoke_source:['sourceRead',false],restore_source:['sourceRead',true],revoke_local_save:['localSave',false],restore_local_save:['localSave',true]};if(!Object.hasOwn(fields,action))throw Error('未知候选来源迁移');const [k,on]=fields[action];return installSource(v,{...v.head.permissions,[k]:on});}
function sourceNow(getSource,sourceId,write=false,full=false){if(typeof getSource!=='function')throw Error('须实际来源当前getter');const f=getSource(),v=sf(f);if(sourceId&&v.id!==sourceId)throw Error('候选来源owner已换');if(!f.permissions.read||full&&!f.permissions.sourceRead||write&&!f.permissions.localSave)throw Error('当前候选读取/来源/本地保存职责不足');return{f,v};}
function reserve(getSource,sourceId){const {f,v}=sourceNow(getSource,sourceId,true,true);return{getSource,sourceId:v.id,head:f,data:v.data,registryBinding:v.registryBinding??null};}
function assertSource(t,write=true){const {f}=sourceNow(t.getSource,t.sourceId,write,true);if(f!==t.head)throw Error('准备后的候选来源已变，须重新准备');}
function cf(f){const v=caseFrames.get(f);if(!v||v.head!==f)throw Error('须本realm当前候选工作区，归档JSON不是owner');return v;}
function next(v,attempts=v.head.attempts,phase='editing'){if(v.generation>=9223372036854775807n)throw Error('候选版本到达BIGINT上界');return freeze({caseId:v.id,generation:String(v.generation+1n),phase,attempts,...flags});}
function install(v,f){v.generation=BigInt(f.generation);caseFrames.set(f,v);v.head=f;return f;}
export function createPayrollReportDefinitionCandidateCase(getSource){const s=sourceNow(getSource,null,false,true),v={id:uid(),generation:0n,getSource,sourceId:s.v.id,head:{attempts:[]},busy:false,prepared:null,journal:new Map(),candidates:[],revisions:{dataset:0n,template:0n}};const out=next(v);cases.set(out,v);return install(v,out);}
export function payrollReportDefinitionCandidateView(input){const v=cf(input);if(v.busy)return freeze({kind:'busy',notice:'当前候选操作尚未结束',...flags});v.busy=true;try{let observed;try{observed=sourceNow(v.getSource,v.sourceId);}catch{return freeze({kind:'restricted',notice:'当前不读取本地候选与历史',...flags});}let prepared=null;if(v.prepared){let ready=true,notice=null;try{assertCommit(v.prepared.token);}catch(e){ready=false;notice=e.message;}prepared={key:v.prepared.key,kind:v.prepared.kind,ready,notice};}const result=copy({kind:'readable',...registryReadiness(observed.v.registryBinding),phase:prepared&&!prepared.ready?'reprepare_required':v.head.phase,attempts:v.head.attempts,prepared,candidates:v.candidates.map(c=>({candidateId:c.result.candidateId,revision:c.result.candidateRevision,kind:c.result.candidateKind,document:c.document.reference})),...flags});const final=sourceNow(v.getSource,v.sourceId);if(final.f!==observed.f)return freeze({kind:'source_changed',notice:'来源观察已变，请重读当前候选状态',...flags});return result;}finally{v.busy=false;}}
export async function preparePayrollReportDefinitionCandidate(input,kind){const v=cf(input);if(v.busy||v.head.attempts.some(a=>a.status==='unknown'))throw Error('先核原未知键，或等待当前候选操作');v.busy=true;try{if(!['dataset','template'].includes(kind))throw Error('须具名候选类型');const t=reserve(v.getSource,v.sourceId),key='local-candidate-'+uid(),captured=json(t.data[kind==='dataset'?'datasetInput':'templateInput']);captured.nativeRequest.idempotencyKey=key;let parentCandidate=null;
 if(kind==='template'){const actual=[...v.candidates].reverse().find(c=>c.result.candidateKind==='dataset');if(!actual)throw Error('先在本工作区保存真实数据集候选');const requested=captured.nativeRequest.payload.datasetRevision;if(requested.id.toLowerCase()!==actual.content.row.id.toLowerCase()||requested.expectedVersion!==actual.content.row.version)throw Error('模板须选本工作区已保存的数据集候选及原版本');captured.parents.tables.report_dataset_revision=captured.parents.tables.report_dataset_revision.filter(r=>r.id.toLowerCase()!==actual.content.row.id.toLowerCase());captured.parents.tables.report_dataset_revision.push(json(actual.content.row));captured.datasetContractBody=json(actual.content.contractBody);parentCandidate={candidateId:actual.result.candidateId,candidateRevision:actual.result.candidateRevision,document:actual.document.reference};}
 const registeredSchemaChecks=validateRegisteredCandidate(t,kind,captured.nativeRequest);
 const content=await(kind==='dataset'?projectPayrollDatasetDraftContent(captured):projectPayrollTemplateDraftContent(captured)),prepared=copy({key,kind,captured,content,parentCandidate,...(registeredSchemaChecks?{registeredSchemaChecks}:{}),sourceCaseId:t.sourceId,sourceGeneration:t.head.generation,proposalDigest:await digest(captured.nativeRequest)}),out=next(v,v.head.attempts,'prepared');assertCommit(t);v.prepared={...prepared,token:t};return install(v,out);}finally{v.busy=false;}}
export async function savePayrollReportDefinitionCandidate(input,options={}){const v=cf(input);if(v.busy||!v.prepared||v.head.attempts.some(a=>a.status==='unknown'))throw Error('须当前已准备候选且无未知原键');v.busy=true;try{const o=copy(options);if(Object.keys(o).some(k=>!['loseResponse','commit','failAt'].includes(k))||['loseResponse','commit'].some(k=>Object.hasOwn(o,k)&&typeof o[k]!=='boolean')||Object.hasOwn(o,'failAt')&&!['before_document','before_install'].includes(o.failAt))throw Error('候选保存选项不符');const p=v.prepared;assertSource(p.token);if(o.failAt==='before_document')throw Error('本地文档构造故障，无候选提交');const committed=o.commit!==false,candidateId=uid(),revision=String(v.revisions[p.kind]+1n),savedAt=new Date().toISOString(),result=copy({profileCode:'PAYROLL-REPORT-CANDIDATE-SAVE-LOCAL161.1',kind:'local_candidate_saved',candidateId,candidateKind:p.kind,candidateRevision:revision,localKey:p.key,proposalDigest:p.proposalDigest,savedAt,localCandidateCommitted:true,...flags});
 const body=copy({profileCode:'PAYROLL-REPORT-CANDIDATE-DOCUMENT-LOCAL161.1',candidateId,sourceCaseId:p.sourceCaseId,sourceGeneration:p.sourceGeneration,nativeCommandProposalOnly:p.kind==='dataset'?'dataset.createDraft':'template.createDraft',nativeRequestProposal:p.captured.nativeRequest,proposalDigest:p.proposalDigest,capturedInput:p.captured,content:p.content,parentCandidate:p.parentCandidate,...(p.registeredSchemaChecks?{registeredSchemaChecks:p.registeredSchemaChecks}:{}),result,...flags}),document=copy({reference:{localDocumentId:uid(),profileCode:'PAYROLL-REPORT-CANDIDATE-DOCUMENT-LOCAL161.1',digest:await digest(body)},body,...flags});const effect=committed?copy({result,content:p.content,document}):null,attempt=copy({key:p.key,kind:p.kind,status:o.loseResponse?'unknown':committed?'saved':'not_saved',result:o.loseResponse?null:effect?.result??null}),entry=copy({key:p.key,proposal:p.captured.nativeRequest,proposalDigest:p.proposalDigest,effect}),out=next(v,[...v.head.attempts,attempt],attempt.status==='unknown'?'outcome_unknown':'editing');if(o.failAt==='before_install')throw Error('本地安装前故障，无候选提交');assertCommit(p.token);v.journal.set(p.key,entry);if(effect){v.candidates.push(effect);v.revisions[p.kind]++;}v.prepared=null;return install(v,out);}finally{v.busy=false;}}
export function lookupPayrollReportDefinitionCandidate(input,key){const v=cf(input);if(v.busy)throw Error('当前候选操作未结束');v.busy=true;try{sourceNow(v.getSource,v.sourceId);const entry=v.journal.get(key),a=v.head.attempts.find(a=>a.key===key);if(!a||!entry)throw Error('无此原本地保存键');const attempts=v.head.attempts.map(x=>x.key===key?{...x,status:entry.effect?'saved':'not_saved',result:entry.effect?.result??null}:x),out=next(v,copy(attempts));sourceNow(v.getSource,v.sourceId);return install(v,out);}finally{v.busy=false;}}
export function payrollReportDefinitionCandidateOriginal(input,key,includeSource=false){const v=cf(input);if(v.busy)throw Error('当前候选操作未结束');v.busy=true;try{if(typeof includeSource!=='boolean')throw Error('完整来源读取标志须布尔');sourceNow(v.getSource,v.sourceId,false,includeSource);const entry=v.journal.get(key);if(!entry)throw Error('无此原候选保存键');const out=copy({key,proposal:entry.proposal,proposalDigest:entry.proposalDigest,effect:entry.effect?(includeSource?entry.effect:{result:entry.effect.result,documentReference:entry.effect.document.reference}):null,...flags});sourceNow(v.getSource,v.sourceId,false,includeSource);return out;}finally{v.busy=false;}}

export function payrollReportDefinitionCandidateHandoff(input){
 const v=cf(input);if(v.busy)throw Error('当前候选操作未结束');v.busy=true;
 try{
  const observed=sourceNow(v.getSource,v.sourceId,false,true);
  if(v.head.attempts.some(a=>a.status==='unknown'))throw Error('先核清原未知键，再交接材料');
  const dataset=[...v.candidates].reverse().find(c=>c.result.candidateKind==='dataset'),template=[...v.candidates].reverse().find(c=>c.result.candidateKind==='template');
  if(!dataset||!template)throw Error('先保存本会话数据集和模板候选');
  if(template.document.body.parentCandidate?.candidateId!==dataset.result.candidateId)throw Error('模板未绑定最新数据集，请重新准备并保存模板');
  const out=copy({profileCode:'PAYROLL-REPORT-DEFINITION-HANDOFF-LOCAL.1',kind:'local_design_handoff',status:'materials_pending',sourceCaseId:v.sourceId,
   candidates:[dataset,template].map(c=>({kind:c.result.candidateKind,candidateId:c.result.candidateId,localKey:c.result.localKey,document:c.document.reference,registeredSchemaChecks:c.document.body.registeredSchemaChecks??[],schemaEvidenceScope:'historical_candidate_prepare_not_current_business_authority'})),
   selectedCommands:['dataset.createDraft','template.createDraft'].map(commandCode=>({commandCode,selection:getPayrollReportDefinitionContract(commandCode,'nativeB').selection})),
   remaining:['actual_registered_draft_kind_and_current_author','qualified_domain_sources_query_and_resolver','actual_draft_transaction_and_materialized_definition','independent_business_review_and_publication'],
   resultMeaning:{draftId:'domain_draft identity',revisionId:'actually materialized report_dataset_revision or report_definition_revision identity; not domain_draft_revision',templateLabelRule:'selected modern templateKind=label uses report_definition_revision; no mirrored legacy label row'},
   receivedByOtherRole:false,actualDraftMaterialized:false,formalCommandSubmitted:false,formalDatasetIssued:false,formalTemplateIssued:false});
  const final=sourceNow(v.getSource,v.sourceId,false,true);if(final.f!==observed.f)throw Error('交接读取期间来源变化，请重读');return out;
 }finally{v.busy=false;}
}
