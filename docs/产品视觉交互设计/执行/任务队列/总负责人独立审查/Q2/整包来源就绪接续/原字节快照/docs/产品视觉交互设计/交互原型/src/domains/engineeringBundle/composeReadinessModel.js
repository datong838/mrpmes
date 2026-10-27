import catalog from './composeReadinessCatalog.json' with {type:'json'};
import {createSpecEngineeringReader,readSpecEngineeringSource} from '../productSpecification/specDraftSessionModel.js';
import {readRouteMaterial} from './routeSessionModel.js';
import {readBomMaterial} from './bomSessionModel.js';
import {readNestedRootSession} from './nestedRootBomSessionModel.js';
import {shapeIssues} from '../configurationGovernance/schemaCheck.js';
const clone=x=>structuredClone(x),freeze=x=>{if(x&&typeof x==='object'){Object.freeze(x);Object.values(x).forEach(freeze);}return x;};
const head=h=>h?{id:h.id,version:h.version,revision:h.revision,digest:h.digest}:null;
const empty=(role,state,reason)=>({role,state,reason,currentHead:null,latestReceived:null,receivedCount:null,record:null});
function spec(s){
 if(!s)return empty('spec','missing','本入口没有规格原拥有者。');
 const v=readSpecEngineeringSource(createSpecEngineeringReader(s));
 return {...empty('spec',v.state,'规格当前读取与固定历史分开。'),currentHead:head(v.head),record:v.record||null,cohort:v.state==='current_received'?{specId:v.specId,tenantId:v.tenantId}:null};
}
function currentMember(role,s){
 if(!s)return empty(role,'missing','本入口没有该稿实际拥有者。');
 const v=role==='route'?readRouteMaterial(s):readBomMaterial(s);
 if(['denied','owner_ended'].includes(v.state))return empty(role,v.state,'当前原拥有者不可读；旧记录不补当前材料。');
 const changed=role==='route'&&v.sourceObservation?.state==='linked_spec_changed_or_unavailable';
 return {...empty(role,changed?'source_changed':v.state,changed?'路线的规格来源已变化，当前采用须另核。':'最近收到的历史不自动成为当前头。'),currentHead:changed?null:head(v.current?.head),latestReceived:head(v.latestReceived?.head),receivedCount:v.records?.length??null,record:changed?null:v.current||null};
}
function rootMember(s){
 const v=readNestedRootSession(s);
 if(['denied','owner_ended'].includes(v.state))return empty('bom',v.state,'根用料或上游今天读权不足，归档不能替原拥有者。');
 const r=v.head&&v.records.find(r=>r.head.revision===v.head.revision)||null;
 return {...empty('bom',v.state==='pending_original'?'pending_original':r?'current_received':'unsaved',v.sourceCurrent?'本角色明确选本事项独立根BOM。':'本角色仍是这份根稿；关联材料准备已变化，新采用须另核。'),currentHead:head(r?.head),latestReceived:head(v.latestReceived),receivedCount:v.records.length,record:r,sourceCurrent:v.sourceCurrent};
}
const physicalRequirements=['sourceCommandRevision','sourceSchemaRevision','draft','revision','allLines','allReferences'];
export function observeComposeReadiness({specSession,routeSession,bomSession,rootSession}={}){
 // Read actual owners on every call. No caller-supplied observation, raw record,
 // complete flag, four hashes or archived response is accepted as a source.
 const roles={spec:spec(specSession),route:currentMember('route',routeSession),bom:rootSession?rootMember(rootSession):currentMember('bom',bomSession),quality:empty('quality','missing','尚未接入同父质量workflow-set.4原拥有者；质量义务材料不代质量成员。')};
 const privateRecords=Object.fromEntries(Object.entries(roles).map(([k,v])=>[k,v.record]));
 const currentBodies=Object.fromEntries(Object.entries(privateRecords).map(([k,r])=>[k,r?.head.body||null]));
 const publicRoles=Object.values(roles).map(v=>{
  const r=v.record,grammar=catalog.memberRoles[v.role].bodySchema;
  const candidates=r?[['head.body',r.head.body],['input.nativeRequest.payload',r.input?.nativeRequest?.payload]]:[];
  const bodyCandidates=candidates.map(([path,value])=>({path,finiteShapeIssues:shapeIssues(grammar,value),note:'有限结构对照；未由真实source command/schema原行及codec确定decodedBody。'}));
  const {record,...metadata}=v;
  return {...metadata,command:r?.input?.identity?.command||null,tenantId:r?.input?.pureBusiness?.tenantId||null,bodyCandidates,exactSourcePointer:catalog.memberRoles[v.role].sourcePointer,memberRequired:[...catalog.memberRoles[v.role].required],physicalSourceState:'not_provided',missingPhysicalSlots:[...physicalRequirements],decodedBodyState:r?'candidate_only_not_physically_decoded':'not_available'};
 });
 const relations=[],compare=(code,left,right,detail)=>relations.push({code,state:left===null||right===null?'incomplete':left===right?'matched':'mismatch',detail});
 const specBody=currentBodies.spec,routeBody=currentBodies.route,bomBody=currentBodies.bom;
 compare('spec_route_id',routeBody?.specDraft?.id??null,roles.spec.currentHead?.id??null,'路线specDraft必须指向这份实际当前规格草稿；旧历史不冒当前。');
 compare('spec_route_version',routeBody?.specDraft?.expectedVersion??null,roles.spec.currentHead?.version??null,'同父规格草稿准确CAS。');
 compare('route_bom_id',bomBody?.routeDraft?.id??null,roles.route.currentHead?.id??null,'明确所选根BOM的routeDraft，而非父BOM旁证。');
 compare('route_bom_version',bomBody?.routeDraft?.expectedVersion??null,roles.route.currentHead?.version??null,'根BOM与路线当前CAS逐项核。');
 const r=privateRecords.route,b=privateRecords.bom,sp=privateRecords.spec;
 compare('spec_route_tenant',sp?.input.pureBusiness.tenantId??null,r?.input.pureBusiness.tenantId??null,'同名合成案例不能合并租户。');
 compare('route_bom_tenant',r?.input.pureBusiness.tenantId??null,b?.input.pureBusiness.tenantId??null,'路线和所选根稿租户必须一致。');
 const stepKeys=routeBody?.steps?.map(x=>x.clientLineKey);
 relations.push({code:'all_route_step_keys',state:!stepKeys||!bomBody?'incomplete':bomBody.lines.every(l=>stepKeys.includes(l.routeStepKey))?'matched':'mismatch',detail:'全部根用料routeStepKey须属于这份完整路线。'});
 const formulaLines=bomBody?.lines?.filter(l=>l.quantityKind==='formula').map(l=>l.clientLineKey)||null;
 const gaps=[{slot:'trustedContext.currentAuthorizationRows',state:'not_provided',owner:'公共授权来源',detail:'需本次编制人、组织范围及当前时点的实际授权依据；页面场景开关不代授权。'},{slot:'specOriginal + specObservation',state:'not_provided',owner:'规格源拥有者',detail:'需稳定规格的完整原件及当前版本独立读取；本地草稿观察不能替代。'},{slot:'primaryDependencyOriginal',state:'not_provided',owner:'依赖来源',detail:'需与主规格固定修订一致的原依赖依据。'},{slot:'engineeringPolicyOriginal',state:'not_provided',owner:'工程治理来源',detail:'具名草稿政策样张不替正式治理原件。'},{slot:'members/*/physical source',state:'not_provided',owner:'各稿来源拥有者',detail:'需每份稿的原命令、正文规范、全部原行及引用；已保存正文和稳定行键不能替代完整来源。'},{slot:'members/quality',state:'not_provided',owner:'质量工程成员',detail:'缺同父完整质量分组、规格/路线绑定及全部引用的原稿。'},{slot:'codecConformance',state:'unverified',owner:'公共codec与来源拥有者',detail:'需来源提供方与整包接收方核对同一正文、回执的格式与摘要口径，并保互认依据。'}];
 if(formulaLines?.length)gaps.push({slot:'programPremises',state:'not_provided',owner:'公式与治理来源',detail:'逐公式行完整程序/compile/治理/采纳/参数/Scope原件尚未取得。'});
 return freeze(clone({scope:'current_local_owners_to_frozen_compose_source_gap_planner',candidateAmendment:catalog.candidateAmendment,sourcePin:catalog.sourcePin,roles:publicRoles,relations,formulaLines,programRequirement:formulaLines===null?'bom_current_unknown':formulaLines.length?'required_for_every_formula_line':'no_formula_lines_in_observed_current_body',gaps,topLevelRequired:catalog.topLevelRequired,canPrepareCompose:false,canCompose:false,effects:[]}));
}
