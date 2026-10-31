import {readLocalEngineeringMethodTask,readLocalEngineeringMethodTaskFixedProof,selectLocalEngineeringMethodTaskRole} from './localEngineeringMethodTask.js';
import {createSpecEngineeringReader,readSpecEngineeringSource} from '../productSpecification/specDraftSessionModel.js';
import {readRouteMaterial} from './routeSessionModel.js';
import {readBomMaterial} from './bomSessionModel.js';
import {engineeringCanonical as canonical,engineeringDigest as digest} from './localEngineeringCodec.js';
import {localEngineeringSchemaErrors} from './localEngineeringSchema.js';
import catalog from './localEngineeringMaterialSchemas.json' with {type:'json'};
const readers=new WeakMap(),copy=x=>structuredClone(x),uid=()=>crypto.randomUUID(),same=(a,b)=>canonical(a)===canonical(b);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const fail=(state,issues=[])=>({ok:false,state,issues});
export const qualityMethodSourceNames={coverage_policy:'工序检验覆盖规则',draft_policy:'标准编制规则',sampling_policy:'抽样数量与共享规则',criterion_resolver_policy:'多项判定合并规则',standard_evidence:'检验标准依据',exemption_policy:'工序免检依据'};
function capture(p,checkRole=false){
 const proof=readLocalEngineeringMethodTaskFixedProof(p.task,p.methodId);if(!proof||proof.pending||!proof.current)return null;
 let view;if(!checkRole&&p.observed?.digest===proof.consumption.digest){view={...p.observed.view,role:p.role};}else{const raw=readLocalEngineeringMethodTask(p.task);view={readAllowed:raw.readAllowed,state:raw.state,role:raw.role,origin:raw.origin,definitions:raw.definitions,adoptions:raw.adoptions};p.role=raw.role;p.observed={digest:proof.consumption.digest,view};}
 const spec=readSpecEngineeringSource(p.specReader),route=readRouteMaterial(p.routeSession),bom=readBomMaterial(p.bomSession);
 if(!view?.readAllowed||!spec?.head||spec.state==='denied'||spec.state==='owner_ended'||!route?.current||route.state==='denied'||route.state==='owner_ended'||!bom?.current||bom.state==='denied'||bom.state==='owner_ended')return null;
 const unit=view.definitions?.measure,characteristic=view.definitions?.characteristic,sop=view.definitions?.sop,adoption=view.adoptions?.sop_document;
 if(!proof||proof.pending||!proof.current||![unit,characteristic,sop].every(x=>x?.state==='issued'&&x.current&&x.control?.state==='active')||!adoption?.current||!adoption.formal?.object)return null;
 let sopObject;try{sopObject=JSON.parse(adoption.formal.object.utf8Bytes);}catch{return null;}
 if(sopObject.sourceDefinitionRevisionId!==sop.revisionId||proof.row.sop_document_revision_id!==adoption.formal.revision.id||proof.fixedContent.sopRef.sha256!==adoption.formal.revision.sha256||digest(sopObject)!==adoption.formal.revision.sha256||!sop.body.characteristicRevisionIds.includes(characteristic.revisionId)||!proof.row.applicable_value_kinds.includes(characteristic.body.valueKind)||characteristic.body.unitRevisionId!==unit.revisionId)return null;
 const origin={specDraft:{id:spec.head.id,expectedVersion:spec.head.version},routeDraft:{id:route.current.head.id,expectedVersion:route.current.head.version},bomDraft:{id:bom.current.head.id,expectedVersion:bom.current.head.version}};
 const parents=Object.entries(origin).every(([key,value])=>same(view.origin[key],value))&&same(route.current.head.body.specDraft,origin.specDraft)&&same(bom.current.head.body.routeDraft,origin.routeDraft)&&spec.tenantId===proof.row.tenant_id;
 const current=parents&&view.state==='current'&&spec.state==='current_received'&&route.state==='current_received'&&bom.state==='current_received'&&route.authority.reader&&route.authority.author;
 const roles=unit.issuer.roles,scope={origin,tenantId:spec.tenantId,methodId:proof.methodId,methodContentDigest:proof.row.content_digest,sopDigest:adoption.formal.revision.sha256,unit:unit.revisionId,characteristic:characteristic.revisionId};
 const frame={scope,role:view.role,readAllowed:view.readAllowed,current,methodControl:proof.control,methodConsumption:proof.consumption.digest,sourceSequence:p.sequence};
 return {view,spec,route,bom,proof,unit,characteristic,sop,roles,origin,scope,current,frame};
}
export function createQualityMethodMaterials({task,specSession,routeSession,bomSession}){
 const p={task,specReader:createSpecEngineeringReader(specSession),routeSession,bomSession,documents:new Map(),history:[],sequence:0,methodId:null};const before=capture(p);if(!before?.current||!before.proof.available)return fail('actual_same_parent_method_sources_required');p.methodId=before.proof.methodId;p.scope=copy(before.scope);const after=capture(p);if(!after?.current||!same(before.scope,after.scope))return fail('source_changed');const reader=Object.freeze({kind:'quality_from_actual_method_materials'});readers.set(reader,p);return {ok:true,reader};
}
function materialDoc(d){return {kind:d.kind,revisionId:d.revisionId,draftId:d.draftId,body:copy(d.body),contentDigest:d.contentDigest,state:d.state,control:copy(d.control),issuance:copy(d.issuance),review:copy(d.review),current:true,origin:copy(d.origin)};}
export function readQualityMethodMaterials(reader,{authorizeWriter=false}={}){
 const p=readers.get(reader);if(!p)return null;const before=capture(p,authorizeWriter);if(!before)return null;const current=before.current&&same(p.scope,before.scope);
 const documents=[materialDoc(before.unit),materialDoc(before.characteristic)];
 const methodBody={...copy(before.sop.body),code:before.proof.row.method_code,label:before.proof.row.method_name,destructive:before.proof.row.destructive};
 documents.push({kind:'sampling_method',revisionId:before.proof.methodId,body:methodBody,contentDigest:digest(methodBody),state:'issued',control:{state:before.proof.control.status,version:before.proof.control.lifecycle_version},issuance:{subjectId:before.proof.row.formal_subject_id},current,origin:copy(before.origin),sourceProjection:{kind:'actual_received_fixed_method_projection',methodId:before.proof.methodId,contentDigest:before.proof.row.content_digest,receiptId:before.proof.row.receipt_id,sopRevisionId:before.proof.row.sop_document_revision_id,sopDefinitionRevisionId:before.sop.revisionId,enterpriseIssued:false}});
 for(const doc of p.documents.values())if(doc.state==='issued')documents.push(materialDoc(doc));
 const out={profile:'engineering.quality-method-materials.local.1',origin:before.origin,documents,current,writerAllowed:before.view.role==='author',actualAuthorId:before.roles.author,frame:before.frame,authorityEpoch:0,roleEpoch:before.view.role,registry:before.unit.registry,issuer:before.unit.issuer,methodName:before.proof.row.method_name,characteristicName:before.characteristic.body.label,unitName:before.unit.body.label,steps:copy(before.route.current.head.body.steps)};
 const after=capture(p,authorizeWriter);if(!after||!same(before.frame,after.frame))return null;return freeze(copy(out));
}
export function inspectQualityMethodMaterials(reader){const p=readers.get(reader);if(!p)return null;const s=capture(p);if(!s)return {readable:false,documents:[],role:null};return freeze(copy({readable:true,current:s.current&&same(p.scope,s.scope),role:s.view.role,documents:[...p.documents.values()].map(materialDoc),history:p.history,sourceNames:qualityMethodSourceNames}));}
export function qualityMethodSourceTemplate(reader,kind){const p=readers.get(reader),s=p&&capture(p);if(!s?.current||!Object.hasOwn(qualityMethodSourceNames,kind))return null;
 const templates={coverage_policy:{title:'本路线工序检验覆盖',steps:s.route.current.head.body.steps.map(x=>({routeStepKey:x.clientLineKey,inspectionRequirement:'inspect',rationale:''})),purpose:'same_bundle_route_coverage_no_lot_release'},draft_policy:{title:'本工程质量标准编制要求',allowSuspendedFixedMethods:false,requiredCoverage:'every_route_step_exactly_once',sourceAuthority:'same_opaque_spec_route_current',purpose:'local_bundle_quality_draft'},sampling_policy:{title:'本次检验抽样要求',sampleSizeMinimum:1,sampleSizeMaximum:1,sharingMode:'independent',rationale:''},criterion_resolver_policy:{title:'全部适用要求分别判定',algorithmCode:'all_applicable_v1',conflictRule:'reject_conflicting_criteria',missingRule:'incomplete',purpose:'plan_definition_not_measurement_execution'},standard_evidence:{title:'受控厚度检验标准依据',characteristicRevisionId:s.characteristic.revisionId,origin:'internal',body:'',purpose:'local_engineering_standard_definition'},exemption_policy:{title:'本路线工序免检依据',routeStepKeys:[],rationale:'',effect:'plan_group_only_no_lot_quantity_release'}};return copy(templates[kind]);}
export function runQualityMethodMaterial(reader,op,kind,bodyText,reason){
 const p=readers.get(reader),before=p&&capture(p,true);if(!before?.current||!same(p.scope,before.scope)||!Object.hasOwn(qualityMethodSourceNames,kind))return fail('actual_same_parent_method_sources_required');
 const role={draft:'author',review:'reviewer',issue:'issuer'}[op];if(!role||before.view.role!==role)return fail('actual_current_source_role_required');if(typeof reason!=='string'||!reason.trim()||[...reason].length>2000)return fail('reason_required');let doc=p.documents.get(kind),next;
 if(op==='draft'){
  if(doc)return fail('source_draft_already_exists');let body;try{body=JSON.parse(bodyText);}catch{return fail('invalid_json');}const issues=localEngineeringSchemaErrors(catalog.schemas[kind],body);if(issues.length)return fail('source_invalid',issues);
  if(kind==='coverage_policy'&&(!same(body.steps?.map(x=>x.routeStepKey).sort(),before.route.current.head.body.steps.map(x=>x.clientLineKey).sort())||new Set(body.steps?.map(x=>x.routeStepKey)).size!==body.steps?.length))issues.push('complete_same_route_step_coverage');
  if(kind==='standard_evidence'&&body.characteristicRevisionId!==before.characteristic.revisionId)issues.push('actual_characteristic_required');
  if(kind==='sampling_policy'&&body.sampleSizeMinimum>body.sampleSizeMaximum)issues.push('sampling_bounds');if(kind==='sampling_policy'&&body.sharingMode==='shared_group'&&!before.proof.row.sharing_allowed)issues.push('actual_method_does_not_allow_shared_samples');
  if(kind==='exemption_policy'&&body.routeStepKeys?.some(key=>!before.route.current.head.body.steps.some(x=>x.clientLineKey===key)))issues.push('foreign_route_step');
  if(issues.length)return fail('source_invalid',issues);
  next={kind,revisionId:uid(),draftId:uid(),body:copy(body),contentDigest:digest(body),state:'draft',authorId:before.roles.author,origin:copy(before.origin),review:null,issuance:null,control:null};
 }else if(op==='review'){
  if(doc?.state!=='draft'||doc.authorId===before.roles.reviewer)return fail('independent_source_review_required');next={...doc,state:'reviewed',review:{actorId:before.roles.reviewer,at:new Date().toISOString(),reason,contentDigest:doc.contentDigest}};
 }else{
  if(doc?.state!=='reviewed'||doc.review.contentDigest!==digest(doc.body)||doc.review.actorId===before.roles.issuer)return fail('reviewed_source_required');next={...doc,state:'issued',issuance:{subjectId:uid(),actorId:before.roles.issuer,receiptId:uid(),at:new Date().toISOString(),reason},control:{state:'active',version:'1'}};
 }
 const after=capture(p,true);if(!after||!same(before.frame,after.frame))return fail('source_changed');const record=freeze({command:'local.quality-method.source.'+op,key:uid(),receiptId:uid(),actorId:before.roles[role],sourceScope:copy(before.scope),document:copy(next),reason});p.documents.set(kind,freeze(next));p.history.push(record);p.sequence++;return {ok:true,document:materialDoc(next),record:copy(record)};
}

// Role labels are a last observed UI context, never write authority. Every source
// mutation and quality save independently rereads the actual task role.
export function selectQualityMethodRole(reader,role){const p=readers.get(reader);if(!p)return fail('source_owner_ended');const result=selectLocalEngineeringMethodTaskRole(p.task,role);if(result.ok)p.role=result.role;return result;}
