import catalogDocument from './localEngineeringQualityNativeReferenceCatalog.json' with {type:'json'};
import bodyDefinitions from './localEngineeringQualityBodySchema.json' with {type:'json'};
import {readLocalEngineeringIssuedMaterials,readLocalEngineeringMaterialSourceAuthority} from './localEngineeringMaterials.js';
import {readLocalEngineeringMethodRegistry,captureLocalEngineeringMethodRegistryFence} from './localEngineeringMethodRegistry.js';
import {readLocalEngineeringMethodSemanticViewRegistry,captureLocalEngineeringMethodSemanticViewFence} from './localEngineeringMethodSemanticViews.js';
import {captureLocalEngineeringQualityNativeSourceFence} from './localEngineeringQualityNativeSources.js';
import {captureLocalEngineeringQualityPolicyFence} from './localEngineeringQualityPolicies.js';
import {readLocalEngineeringQualityNativeDraftSources} from './localEngineeringQualityNativeDraftSources.js';
import {captureEngineeringProviderFence} from './localEngineeringProviderFence.js';
import {prepareEngineeringSubject,canCommitEngineeringSubjects,commitEngineeringSubjects} from './localEngineeringSubjectRegistry.js';
import {localEngineeringSchemaRow,encodeEngineeringRow} from './localEngineeringRows.js';
import {localEngineeringSchemaErrors as errors} from './localEngineeringSchema.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
import {engineeringCanonical as canonical,engineeringDigest as digest} from './localEngineeringCodec.js';

const owners=new WeakMap(),readers=new WeakMap(),registrations=new Map(),keys=new Map();
const uid=()=>crypto.randomUUID(),copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const catalog=freeze(copy(catalogDocument)),bodySchema=freeze(copy(bodyDefinitions.schema));
const PROFILE='engineering.quality-native-reference-registry.local.1',COMMAND='local.engineering.quality.native-reference.issue';
const object=properties=>({type:'object',additionalProperties:false,properties,required:Object.keys(properties)});
const uuid={type:'string',format:'uuid'},hash={type:'string',pattern:'^[0-9a-f]{64}$'},count={type:'integer',minimum:0};
const fail=(state,issues)=>({ok:false,state,...(issues?{issues}:{} )});
function identity(a){return a&&{tenantId:a.tenantId,issuerId:a.issuerId,roles:a.roles,origin:a.origin};}
function observe(p,write=false){return {material:readLocalEngineeringIssuedMaterials(p.materialReader),registry:readLocalEngineeringMethodRegistry(p.registryReader),authority:write?readLocalEngineeringMaterialSourceAuthority(p.authority,p.materialReader):null};}
function current(p,o,write=false){return !!o.material?.current&&!!o.registry?.current&&same(identity(o.registry.registry.manifest),p.identity)&&(!write||!!o.authority?.sourceCurrent&&o.authority.role==='issuer'&&same(identity(o.authority),p.identity));}
function guards(p){const gs=[captureLocalEngineeringMethodRegistryFence(p.registryReader),captureLocalEngineeringMethodSemanticViewFence(p.semanticReader),captureLocalEngineeringQualityNativeSourceFence(p.nativeReader),captureLocalEngineeringQualityPolicyFence(p.policyReader)];return gs.every(Boolean)?captureEngineeringProviderFence(p,gs):null;}
function encode(table,row){
 const def=catalog.tables[table],issues=[];if(!def)throw Error('exact_native_reference_table_required');
 if(Object.keys(row).length!==def.definition.columns.length||def.definition.columns.some(c=>!Object.hasOwn(row,c.name)))throw Error('complete_native_reference_row_required');
 for(const c of def.definition.columns){const v=row[c.name];if(v===null){if(!c.nullable)issues.push(c.name);continue;}
  const schema=c.type==='uuid'?uuid:c.type==='bigint'?{type:'string',pattern:'^[1-9][0-9]*$'}:c.type==='timestamptz'?{type:'string',format:'date-time'}:{type:'string',...(/^varchar/.test(c.type)?{maxLength:Number(c.type.match(/\d+/)[0])}:{})};
  if(errors(schema,v).length||c.type==='bigint'&&BigInt(v)>9223372036854775807n)issues.push(c.name);
 }
 if(table==='draft_reference_kind_mode'&&!((row.reference_mode==='cas'&&['version','row_version','lifecycle_version'].includes(row.version_column))||(['immutable_identity','content'].includes(row.reference_mode)&&row.version_column===null)))issues.push('mode_version_contract');
 if(issues.length)throw Error(table+':'+issues.join(','));return {table,modelPointer:def.pointer,canonicalRowBytes:canonical(row),rowDigest:digest(row)};
}
function makeRegistration(p,o,semantic){
 const at=new Date().toISOString(),a=o.authority;
 const requestSchema=object({command:{const:COMMAND},tenantId:{const:a.tenantId},actorId:{const:a.roles.issuer},key:{type:'string',minLength:1,maxLength:128},reason:{type:'string',minLength:1,maxLength:2000},businessDate:{type:'string',format:'date'},body:bodySchema});
 const resultSchema=object({bodyDigest:hash,referenceCount:count,unresolvedCount:count,subjectCount:count,state:{const:'partial_native_reference_bindings_issued'},manifestDigest:hash});
 const responseSchema=object({receipt:object({id:uuid,snapshotId:uuid}),result:resultSchema}),eventSchema=object({id:uuid,command:{const:COMMAND},receiptId:uuid,result:resultSchema});
 const manifest={profile:PROFILE,...identity(a),issuerActorId:a.actorId,modelSHA256:catalog.sourceModelSHA256,admissions:catalog.admissions,methodSemanticRegistryDigest:digest(semantic.registration),purpose:catalog.purpose,methodPurpose:semantic.registration.manifest.purpose,codeArtifact,accountIdentityVerified:false,naturalPersonObserved:false,public139Qualified:false,m5Qualified:false,writerAdmissionQualified:false,scope:'LOCAL product issuer mirror and actual native target identity bindings only; no Quality draft or execution approval'};
 const schemas=Object.entries({request:requestSchema,response:responseSchema,event:eventSchema}).map(([part,schema])=>localEngineeringSchemaRow({id:uid(),tenantId:a.tenantId,actorId:a.actorId,at,code:'engineering.quality.native-reference.'+part+'.local.1@issuer:'+a.actorId,schema,manifest}));
 const command={id:uid(),tenant_id:a.tenantId,created_at:at,created_by:a.actorId,command_code:COMMAND,request_schema_id:schemas[0].id,response_schema_id:schemas[1].id,event_schema_id:schemas[2].id,manifest_digest:digest(manifest),request_digest:digest(requestSchema),status:'active',lifecycle_version:'1',transport_schema_id:null,execution_schema_id:null};
 const modes=catalog.admissions.map(x=>({id:uid(),tenant_id:a.tenantId,created_at:at,created_by:a.actorId,subject_kind:x.subjectKind,reference_mode:x.mode,version_column:x.versionColumn,publisher_manifest_digest:digest(manifest)}));
 return freeze(copy({manifest,schemas,command,modes,methodSemanticRegistration:semantic.registration,encodedRows:[...schemas.map(x=>encodeEngineeringRow('contract_schema_revision',x)),encodeEngineeringRow('contract_command_revision',command),...modes.map(x=>encode('draft_reference_kind_mode',x))]}));
}

// Product issuer action. A Quality draft service cannot supply a mode list,
// schemas, a policy callback, a registration DTO or restored owner instead.
export function createLocalEngineeringQualityNativeReferenceIssuer(handles){
 const names=['authority','materialReader','registryReader','nativeReader','policyReader','semanticReader'];
 if(!handles||Object.keys(handles).length!==names.length||names.some(k=>!Object.hasOwn(handles,k)))return fail('exact_actual_reference_issuer_handles_required');
 const p={...Object.fromEntries(names.map(k=>[k,handles[k]])),identity:null,registration:null,records:new Map(),received:new Set(),pending:null,sequence:0,view:0,inflight:false};
 const first=observe(p,true);if(!first.registry||!first.authority)return fail('actual_reference_product_issuer_required');p.identity=copy(identity(first.authority));
 if(!current(p,first,true))return fail('same_scope_current_reference_product_issuer_required');
 const semantic=readLocalEngineeringMethodSemanticViewRegistry(p.semanticReader);
 if(!semantic?.current||!same(identity(semantic.registration.manifest),p.identity)||semantic.registration.mapping.repositoryRegistryDigest!==digest(first.registry.registry))return fail('actual_same_scope_method_semantic_registration_required');
 const prior=registrations.get(p.identity.tenantId);
 if(prior&&!same(identity(prior.manifest),p.identity))return fail('tenant_native_modes_already_owned_by_other_local_product');
 p.registration=prior||makeRegistration(p,first,semantic);
 if(!same(p.registration.methodSemanticRegistration,semantic.registration))return fail('current_method_semantic_registration_mismatch');
 const guard=guards(p);if(!guard)return fail('actual_branded_reference_sources_required');
 const owner=Object.freeze({kind:'local_engineering_quality_native_reference_issuer'}),reader=Object.freeze({kind:'local_engineering_quality_native_reference_reader'}),out=freeze(copy({ok:true})),after=observe(p,true);
 if(!current(p,after,true)||!same(first,after)||!guard()||registrations.get(p.identity.tenantId)!==prior)return fail('reference_source_or_actor_changed');
 registrations.set(p.identity.tenantId,p.registration);owners.set(owner,p);readers.set(reader,p);return Object.freeze({...out,owner,reader});
}

function nativeBindings(p,prepared,at){
 const pending=new Map(),subjects=new Map(),references=[],unresolved=[],seen=new Set();
 const subject=(kind,row)=>{if(row.tenant_id!==p.identity.tenantId)throw Error('same_tenant_actual_target_required');const bridge=prepareEngineeringSubject(p.identity.tenantId,kind,row.id,at,pending);subjects.set(bridge.id,bridge);return bridge;};
 const ref=(path,referenceKind,kind,row,expected=null,methodView=null)=>{
  if(seen.has(path))throw Error('unique_native_reference_path_required');seen.add(path);
  let bridge,mode,schemaId=null,contentDigest=null,purpose=catalog.purpose;
  if(methodView){
   if(!same(methodView.registration,p.registration.methodSemanticRegistration))throw Error('same_actual_method_semantic_registration_required');
   bridge=methodView.methodProof.subject;mode=methodView.registration.mode;schemaId=methodView.semanticViewSchemaId;contentDigest=methodView.contentDigest;purpose=methodView.reference.purpose;
   if(bridge.tenant_id!==p.identity.tenantId||bridge.subject_kind!==kind||bridge.object_id!==row.id||row.formal_subject_id!==bridge.id||methodView.reference.subjectId!==bridge.id)throw Error('actual_method_subject_and_content_required');subjects.set(bridge.id,bridge);
  }else{bridge=subject(kind,row);mode=p.registration.modes.find(m=>m.subject_kind===kind);}
  if(!mode||mode.tenant_id!==p.identity.tenantId||mode.subject_kind!==kind)throw Error('issued_native_kind_mode_required');
  if(mode.reference_mode==='cas'&&(expected!==row[mode.version_column]||!expected))throw Error('target_CAS_never_subject_version');
  if(mode.reference_mode!=='cas'&&expected!==null)throw Error('fixed_target_has_no_CAS');
  references.push({reference_path:path,reference_kind:referenceKind,subject_id:bridge.id,target_kind:kind,reference_mode:mode.reference_mode,expected_version:expected,content_schema_revision_id:schemaId,content_digest:contentDigest,purpose,sourceObjectId:row.id,sourceRowDigest:digest(row),modeRegistrationId:mode.id,publisherManifestDigest:mode.publisher_manifest_digest});
 };
 unresolved.push({path:'/specBinding',reason:'actual_parent_draft_or_revision_source_required'},{path:'/routeBinding',reason:'actual_parent_draft_or_revision_source_required'},{path:'/coveragePolicyRevisionId',reason:'coverage_policy_native_source_and_mode_required'},{path:'/draftPolicyRevisionId',reason:'draft_policy_native_source_and_mode_required'});
 for(let i=0;i<prepared.body.groups.length;i++){
  const g=prepared.body.groups[i],gp='/groups/'+i;unresolved.push({path:gp+'/operationType',reason:'actual_operation_type_source_required'});
  if(g.inspectionRequirement==='exempt'){unresolved.push({path:gp+'/exemptionPolicyRevisionId',reason:'actual_exemption_policy_source_required'});continue;}
  const groupEntry=prepared.standards.find(x=>x.groupPath===gp),first=groupEntry&&prepared.sourceProofs[groupEntry.sourceIndex];if(!first)throw Error('complete_native_standard_sources_required');
  for(const [field,family,kind]of [['samplingPolicyRevision','sampling_sharing','sampling_policy'],['criterionResolverPolicyRevision','quality_resolver','criterion_resolver_policy']])ref(gp+'/'+field,kind,'business_rule_revision',first.sources.policies[family].revision,g[field].expectedVersion);
  for(let j=0;j<g.standards.length;j++){
   const s=g.standards[j],sp=gp+'/standards/'+j,entry=prepared.standards.find(x=>x.path===sp),proof=prepared.sourceProofs[entry.sourceIndex];
   if(!same(proof.scope,p.identity))throw Error('same_actual_native_source_scope_required');
   ref(sp+'/characteristic','characteristic','quality_characteristic',proof.sources.characteristicMaster.row,s.characteristic.expectedVersion);
   ref(sp+'/characteristicRevisionId','characteristic_revision','quality_characteristic_revision',proof.sources.characteristicRevision.record.formal.row);
   if(s.uom)ref(sp+'/uom','uom','uom',proof.sources.measurementUnit.row,s.uom.expectedVersion);
   for(let k=0;k<s.evidenceRevisionIds.length;k++)unresolved.push({path:sp+'/evidenceRevisionIds/'+k,reason:'actual_native_standard_evidence_source_required'});
   if(s.evidencePolicyRevisionId)unresolved.push({path:sp+'/evidencePolicyRevisionId',reason:'actual_native_evidence_policy_source_required'});
   for(let k=0;k<s.samplingMethods.methods.length;k++){
    const view=proof.sources.methods[k].view;ref(sp+'/samplingMethods/methods/'+k+'/methodRevisionId','sampling_method','quality_sampling_method_revision',view.methodProof.row,null,view);
   }
  }
 }
 return {pending,subjects:[...subjects.values()],references,unresolved};
}

export function issueLocalEngineeringQualityNativeReferences(owner,input){
 const p=owners.get(owner);if(!p||p.inflight)return fail('owner_ended_or_inflight');
 p.inflight=true;try{
  const guard=guards(p);if(!guard)return fail('actual_reference_sources_unavailable');
  let value;try{value=copy(input);}catch{return fail('invalid_input');}
  const names=['body','key','reason','businessDate','delivery'];if(!value||Object.keys(value).length!==names.length||names.some(k=>!Object.hasOwn(value,k))||typeof value.key!=='string'||!value.key||[...value.key].length>128||typeof value.reason!=='string'||!value.reason.trim()||[...value.reason].length>2000||!isCalendarDate(value.businessDate)||!['known','unknown'].includes(value.delivery))return fail('invalid_input');
  const before=observe(p,true);if(!current(p,before,true))return fail('current_actual_product_issuer_required');
  const request={command:COMMAND,tenantId:p.identity.tenantId,actorId:p.identity.roles.issuer,key:value.key,reason:value.reason,businessDate:value.businessDate,body:value.body};
  if(errors(p.registration.schemas[0].schema_document,request).length)return fail('registered_request_invalid');
  const requestDigest=digest(request),key=canonical([COMMAND,value.key]),globalKey=canonical([p.identity.tenantId,p.registration.command.id,value.key]);
  if(p.records.has(key))return fail(p.records.get(key).requestDigest===requestDigest?'original_already_exists_read_original':'key_conflict');
  if(keys.has(globalKey))return fail(keys.get(globalKey)===requestDigest?'original_requires_own_owner_reader':'key_conflict');
  if(p.pending)return fail('pending_original');
  const prepared=readLocalEngineeringQualityNativeDraftSources(p.nativeReader,p.policyReader,value.body);
  if(!prepared)return fail('native_source_scope_or_observation_unavailable');
  if(!prepared.selectedNativeDefinitionSourcesCurrent)return fail('native_definition_sources_incomplete',prepared.issues);
  if(prepared.sourceProofs.some(x=>!same(x.scope,p.identity)))return fail('foreign_native_source_scope');
  const at=new Date().toISOString();let bindings;try{bindings=nativeBindings(p,prepared,at);}catch(error){return fail('native_binding_rejected',[error.message]);}
  const result={bodyDigest:prepared.consumption.bodyDigest,referenceCount:bindings.references.length,unresolvedCount:bindings.unresolved.length,subjectCount:bindings.subjects.length,state:'partial_native_reference_bindings_issued',manifestDigest:digest(p.registration.manifest)};
  const receipt={id:uid(),snapshotId:uid()},response={receipt,result},event={id:uid(),command:COMMAND,receiptId:receipt.id,result:copy(result)},receiptRow={id:receipt.id,tenant_id:p.identity.tenantId,created_at:at,row_version:'1',command_code:COMMAND,idempotency_key:value.key,payload_digest:requestDigest,actor_id:request.actorId,outcome:'succeeded',completed_at:at};
  if(errors(p.registration.schemas[1].schema_document,response).length||errors(p.registration.schemas[2].schema_document,event).length)return fail('registered_result_invalid');
  const record=freeze(copy({profile:'engineering.quality-native-reference-issuance.local.1',command:COMMAND,key:value.key,requestDigest,request,response,event,receiptRow,registration:p.registration,sourceOriginal:prepared,subjects:bindings.subjects,references:bindings.references,unresolved:bindings.unresolved,encodedRows:[...bindings.subjects.map(x=>encode('business_subject',x)),encode('command_receipt',receiptRow)],draftReferenceRowsBorn:false,accountIdentityVerified:false,naturalPersonObserved:false,writerAdmissionQualified:false,policyApplicationQualified:false,executionEligible:false,public139Qualified:false,m5Qualified:false,sqlExecuted:false}));
  const out=freeze(copy(value.delivery==='known'?{ok:true,state:'received',record}:{ok:true,state:'unknown',pending:{command:COMMAND,key:value.key,requestDigest}})),after=observe(p,true);
  if(!current(p,after,true)||!same(before,after)||!guard()||keys.has(globalKey)||!canCommitEngineeringSubjects(bindings.pending))return fail('reference_source_or_subject_changed');
  // All callbacks, cloning and source reads are above. These private commits
  // append only identity bridges and the original LOCAL issuance receipt.
  if(!commitEngineeringSubjects(bindings.pending))return fail('concurrent_subject_changed');
  keys.set(globalKey,requestDigest);p.records.set(key,record);p.sequence++;if(value.delivery==='unknown')p.pending=key;else p.received.add(key);p.view++;return out;
 }finally{p.inflight=false;}
}

export function readLocalEngineeringQualityNativeReferenceOriginal(reader,command,key,requestDigest=null){
 const p=readers.get(reader)||owners.get(reader);if(!p||p.inflight||command!==COMMAND||typeof key!=='string'||!(requestDigest===null||typeof requestDigest==='string'))return null;
 const guard=guards(p),before=observe(p);if(!guard||!before.material||!before.registry)return null;
 const locator=canonical([command,key]),r=p.records.get(locator);if(!r||requestDigest!==null&&requestDigest!==r.requestDigest)return null;
 const out=freeze(copy(r)),after=observe(p);if(!after.material||!after.registry||!same(before,after)||!guard())return null;
 if(!p.received.has(locator)){p.received.add(locator);p.view++;}if(p.pending===locator){p.pending=null;p.view++;}return out;
}

export function readLocalEngineeringQualityNativeReferenceRegistry(reader){
 const p=readers.get(reader);if(!p||p.inflight)return null;const guard=guards(p),before=observe(p);if(!guard||!before.material||!before.registry)return null;
 const out=freeze(copy({profile:PROFILE,registration:p.registration,current:current(p,before),sequence:p.sequence,view:p.view,pending:p.pending?{command:COMMAND,key:p.records.get(p.pending).key,requestDigest:p.records.get(p.pending).requestDigest}:null,receivedKeys:[...p.received].map(k=>p.records.get(k).key),accountIdentityVerified:false,naturalPersonObserved:false,writerAdmissionQualified:false})),after=observe(p);
 return after.material&&after.registry&&same(before,after)&&guard()?out:null;
}

// Fixed birth is not a current permission. Only an explicitly received
// original may be observed here; the actual producers are read again now.
export function readLocalEngineeringQualityNativeReferenceProof(reader,command,key,requestDigest=null){
 const p=readers.get(reader);if(!p||p.inflight||command!==COMMAND||typeof key!=='string'||!(requestDigest===null||typeof requestDigest==='string'))return null;
 const locator=canonical([command,key]),record=p.records.get(locator);
 if(!record||!p.received.has(locator)||requestDigest!==null&&requestDigest!==record.requestDigest)return null;
 const guard=guards(p),before=observe(p);if(!guard||!before.material||!before.registry)return null;
 const fresh=readLocalEngineeringQualityNativeDraftSources(p.nativeReader,p.policyReader,record.request.body);
 if(!fresh||fresh.sourceProofs.some(x=>!same(x.scope,p.identity)))return null;
 const sourceCurrent=current(p,before)&&fresh.selectedNativeDefinitionSourcesCurrent&&fresh.consumption.digest===record.sourceOriginal.consumption.digest;
 const consumption={profile:'engineering.quality-native-reference-consumption.local.1',birthReceiptId:record.receiptRow.id,requestDigest:record.requestDigest,manifestDigest:digest(p.registration.manifest),fixedBindingDigest:digest(record.references),currentSourceConsumptionDigest:fresh.consumption.digest,sourceCurrent};
 consumption.digest=digest(consumption);
 const out=freeze(copy({profile:'engineering.quality-native-reference-proof.local.1',birth:record,currentObservation:sourceCurrent,currentSourceConsumption:fresh.consumption,currentSourceIssues:fresh.issues,unresolvedReferencePaths:record.unresolved,consumption,originalReceived:true,originalReadAutomaticallyPerformed:false,draftReferenceRowsBorn:false,accountIdentityVerified:false,naturalPersonObserved:false,writerAdmissionQualified:false,policyApplicationQualified:false,executionEligible:false,public139Qualified:false,m5Qualified:false,scope:'partial LOCAL native reference facts; birth snapshot is historical, current observation is separately recaptured'})),after=observe(p);
 return after.material&&after.registry&&same(before,after)&&guard()?out:null;
}

const functionText=Function.prototype.call.bind(Function.prototype.toString),codeArtifact=freeze({binding:'static imported LOCAL native target resolvers and registered source contracts',standaloneEvaluation:false,targetBindingSource:functionText(nativeBindings),canonicalizationSource:functionText(canonical)});
