import {readLocalEngineeringIssuedMaterials} from './localEngineeringMaterials.js';
import {readLocalEngineeringMethodRegistry,captureLocalEngineeringMethodRegistryFence} from './localEngineeringMethodRegistry.js';
import {readLocalEngineeringMethods,captureLocalEngineeringMethodProofFence} from './localEngineeringMethodLifecycle.js';
import {readLocalEngineeringMethodSemanticView,readLocalEngineeringMethodSemanticViewRegistry,captureLocalEngineeringMethodSemanticViewFence} from './localEngineeringMethodSemanticViews.js';
import {readLocalEngineeringCharacteristicRootProof,captureLocalEngineeringCharacteristicRootFence} from './localEngineeringCharacteristicRoots.js';
import {readLocalEngineeringUnitRootProof,captureLocalEngineeringUnitRootFence} from './localEngineeringUnitRoots.js';
import {readLocalEngineeringSourceAdoptionProof,captureLocalEngineeringSourceAdoptionFence} from './localEngineeringSourceAdoption.js';
import {readLocalEngineeringQualityPolicyProof,readLocalEngineeringQualityPolicies,captureLocalEngineeringQualityPolicyFence} from './localEngineeringQualityPolicies.js';
import {readLocalEngineeringInstrumentSourceSetProof,captureLocalEngineeringInstrumentSourceFence} from './localEngineeringInstrumentSources.js';
import {captureEngineeringProviderFence} from './localEngineeringProviderFence.js';
import {localEngineeringSchemaErrors} from './localEngineeringSchema.js';
import {engineeringCanonical as canonical,engineeringDigest as digest} from './localEngineeringCodec.js';
import {sha256} from '../../shared/localDigest.js';
const readers=new WeakMap(),copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const uuid={type:'string',format:'uuid'},ref={type:'object',additionalProperties:false,properties:{id:uuid,expectedVersion:{type:'string',pattern:'^[1-9][0-9]*$'}},required:['id','expectedVersion']};
const families=['quality_applicability','quality_resolver','sampling_sharing'];
// 246 consumer responsibility matrix: definition-time vs actual event-time remain distinct.
const timeBasis={quality_applicability:'engineering_effective_at',quality_resolver:'engineering_effective_at',sampling_sharing:'event_date'};
export const localEngineeringQualityNativeSelectionSchema=freeze({type:'object',additionalProperties:false,properties:{profile:{const:'engineering.quality-native-selection.local.1'},characteristic:ref,characteristicRevisionId:uuid,valueKind:{enum:['numeric','text','boolean','evidence']},numberDomain:{anyOf:[{enum:['nonnegative','signed']},{type:'null'}]},uom:{anyOf:[ref,{type:'null'}]},samplingMethods:{type:'object',additionalProperties:false,properties:{selectionPolicyCode:{enum:['default_only','listed_alternative']},methods:{type:'array',minItems:1,maxItems:64,items:{type:'object',additionalProperties:false,properties:{methodRevisionId:uuid,isDefault:{type:'boolean'},sortNo:{type:'integer',minimum:1,maximum:2147483647}},required:['methodRevisionId','isDefault','sortNo']}}},required:['selectionPolicyCode','methods']},policyRevisions:{type:'object',additionalProperties:false,properties:Object.fromEntries(families.map(f=>[f,ref])),required:families}},required:['profile','characteristic','characteristicRevisionId','valueKind','numberDomain','uom','samplingMethods','policyRevisions']});
function guards(p){const gs=[captureLocalEngineeringMethodRegistryFence(p.registryReader),captureLocalEngineeringMethodProofFence(p.methodReader),captureLocalEngineeringMethodSemanticViewFence(p.semanticReader),captureLocalEngineeringCharacteristicRootFence(p.characteristicReader),captureLocalEngineeringUnitRootFence(p.measurementUnitReader),captureLocalEngineeringUnitRootFence(p.sampleUnitReader),captureLocalEngineeringSourceAdoptionFence(p.characteristicRevisionReader),captureLocalEngineeringSourceAdoptionFence(p.sopReader),captureLocalEngineeringQualityPolicyFence(p.policyReader),captureLocalEngineeringInstrumentSourceFence(p.instrumentReader)];return gs.every(Boolean)?captureEngineeringProviderFence(p,gs):null;}
function observe(p){return {material:readLocalEngineeringIssuedMaterials(p.materialReader),registry:readLocalEngineeringMethodRegistry(p.registryReader)};}
function identity(x){return x&&{tenantId:x.tenantId,issuerId:x.issuerId,roles:x.roles,origin:x.origin};}
function validScope(p,o){const m=o.registry?.registry.manifest;return !!o.material&&!!m&&o.material.issuer.id===m.issuerId&&same(o.material.origin,m.origin)&&same(identity(m),p.identity);}
export function createLocalEngineeringQualityNativeSourceReader(handles){
 if(!handles||typeof handles!=='object'||Array.isArray(handles))return {ok:false,state:'actual_source_handles_required'};
 const names=['materialReader','registryReader','methodReader','semanticReader','characteristicReader','measurementUnitReader','sampleUnitReader','characteristicRevisionReader','sopReader','policyReader','instrumentReader'];
 if(Object.keys(handles).some(k=>!names.includes(k))||names.some(k=>!Object.hasOwn(handles,k)))return {ok:false,state:'exact_source_handles_required'};
 const p=Object.fromEntries(names.map(k=>[k,handles[k]])),initial=observe(p),manifest=initial.registry?.registry.manifest;if(!manifest||!initial.material)return {ok:false,state:'source_not_readable'};p.identity=copy(identity(manifest));
 const guard=guards(p);if(!guard)return {ok:false,state:'actual_branded_source_handles_required'};const before=observe(p);
 const repository=readLocalEngineeringMethods(p.methodReader),semantic=readLocalEngineeringMethodSemanticViewRegistry(p.semanticReader),policies=readLocalEngineeringQualityPolicies(p.policyReader),instruments=readLocalEngineeringInstrumentSourceSetProof(p.instrumentReader,[]);
 if(!validScope(p,before)||!repository||!semantic||!policies||!same(repository.registry,before.registry.registry)||!same(identity(policies.registry.manifest),p.identity)||!instruments||instruments.registry.manifest.issuerId!==p.identity.issuerId||!same(instruments.registry.manifest.origin,p.identity.origin)||!same(instruments.registry.manifest.roles,p.identity.roles)||semantic.registration.mapping.repositoryRegistryDigest!==digest(before.registry.registry))return {ok:false,state:'same_actual_source_repository_required'};
 const reader=Object.freeze({kind:'local_engineering_quality_native_source_reader'}),out=Object.freeze({ok:true,reader}),after=observe(p);
 if(!validScope(p,after)||!same(before,after)||!guard())return {ok:false,state:'source_changed_during_reader_binding'};readers.set(reader,p);return out;
}
export function captureLocalEngineeringQualityNativeSourceFence(reader){const p=readers.get(reader);return p?guards(p):null;}
export function readLocalEngineeringQualityNativeSources(reader,input){
 const p=readers.get(reader);if(!p)return null;let request;try{request=copy(input);}catch{return null;}
 if(localEngineeringSchemaErrors(localEngineeringQualityNativeSelectionSchema,request).length)return null;
 const selected=request.samplingMethods.methods;if(Array.from({length:selected.length},(_,i)=>!Object.hasOwn(selected,i)).some(Boolean))return null;
 if(new Set(selected.map(x=>x.methodRevisionId)).size!==selected.length||new Set(selected.map(x=>x.sortNo)).size!==selected.length||selected.filter(x=>x.isDefault===true).length!==1)return null;
 const guard=guards(p);if(!guard)return null;const before=observe(p);if(!validScope(p,before))return null;
 const issues=[],add=(code,path)=>issues.push({code,path});
 const master=readLocalEngineeringCharacteristicRootProof(p.characteristicReader,request.characteristic.id),revision=readLocalEngineeringSourceAdoptionProof(p.characteristicRevisionReader,request.characteristicRevisionId),measurement=request.uom?readLocalEngineeringUnitRootProof(p.measurementUnitReader,request.uom.id):null;
 const policies=Object.fromEntries(families.map(f=>[f,readLocalEngineeringQualityPolicyProof(p.policyReader,request.policyRevisions[f].id)]));
 const methods=selected.map(x=>({selection:copy(x),view:readLocalEngineeringMethodSemanticView(p.semanticReader,x.methodRevisionId)})),countUnits=new Map(),sops=new Map(),instrumentIds=new Set();
 const tenant=p.identity.tenantId;
 // A supplied broader capability never makes foreign-scope bytes part of this bundle.
 if(master&&(master.row.tenant_id!==tenant||!same(identity(master.qualification.writerFrame),p.identity)))return null;
 if(measurement&&(measurement.row.tenant_id!==tenant||!same(identity(measurement.qualification.writerFrame),p.identity)))return null;
 if(revision?.record.formal?.row&&(revision.record.formal.row.tenant_id!==tenant||revision.record.formal.row.created_by!==p.identity.roles.issuer))return null;
 if(Object.values(policies).some(x=>x&&!same(identity(x.registry.manifest),p.identity)))return null;
 if(!before.material.current||!before.registry.current)add('current_source_scope_required','/');
 if(!master)add('received_native_characteristic_master_required','/characteristic');else{
  if(master.row.tenant_id!==tenant||master.row.row_version!==request.characteristic.expectedVersion||master.row.value_kind!==request.valueKind||!same(identity(master.qualification.writerFrame),p.identity))add('characteristic_identity_version_type_or_scope_mismatch','/characteristic');
  if(!master.current)add('characteristic_current_qualification_required','/characteristic');
 }
 const fixed=revision?.record.formal?.kind==='characteristic_revision'?revision.record.formal.row:null;
 if(!fixed)add('received_native_characteristic_revision_required','/characteristicRevisionId');else{
  if(fixed.id!==request.characteristicRevisionId||fixed.tenant_id!==tenant||fixed.characteristic_id!==master?.row.id||fixed.value_kind!==request.valueKind||fixed.number_domain!==request.numberDomain||revision.record.head.sourceDefinitionRevisionId!==master?.qualification.sourceRevisionId)add('fixed_characteristic_revision_identity_type_domain_or_origin_mismatch','/characteristicRevisionId');
  if(!revision.current)add('characteristic_revision_current_source_required','/characteristicRevisionId');
 }
 if(request.valueKind==='numeric'){
  if(!measurement)add('received_measurement_uom_required','/uom');else if(!measurement.current||measurement.row.tenant_id!==tenant||measurement.row.row_version!==request.uom.expectedVersion||measurement.row.id!==master?.row.uom_id||measurement.row.id!==fixed?.uom_id||!same(identity(measurement.qualification.writerFrame),p.identity))add('measurement_uom_exact_current_native_link_required','/uom');
 }else if(request.uom!==null||request.numberDomain!==null||master?.row.uom_id!==null||fixed?.uom_id!==null)add('nonnumeric_has_no_measurement_uom_or_number_domain','/uom');
 if(request.valueKind==='evidence')add('native_table50_evidence_master_contract_not_established','/characteristic');
 for(const family of families){const proof=policies[family],wanted=request.policyRevisions[family];if(!proof)add('received_released_native154_policy_required','/policyRevisions/'+family);else if(proof.family!==family||proof.revision.id!==wanted.id||proof.revision.row_version!==wanted.expectedVersion||proof.revision.tenant_id!==tenant||proof.revision.status!=='released'||proof.definition.matching_date_basis!==timeBasis[family]||proof.revision.contract_snapshot.matchingDateBasis!==timeBasis[family]||!proof.currentObservation||!same(identity(proof.registry.manifest),p.identity))add('native154_policy_identity_family_version_or_current_scope_mismatch','/policyRevisions/'+family);}
 if(policies.quality_resolver&&policies.quality_applicability&&policies.quality_resolver.revision.parameter_payload.applicabilityPolicyRevisionId!==policies.quality_applicability.revision.id)add('resolver_must_reference_selected_actual_applicability154','/policyRevisions/quality_resolver');
 for(let i=0;i<methods.length;i++){
  const x=methods[i],v=x.view,path='/samplingMethods/methods/'+i;if(!v){add('received_exact_fixed_method_required',path);continue;}
  const m=v.semanticView.method;if(m.tenant_id!==tenant||m.id!==x.selection.methodRevisionId||!m.applicable_value_kinds.includes(request.valueKind))add('method_tenant_identity_or_value_kind_mismatch',path);
  if(!v.currentObservation)add('method_current_source_observation_required',path);
  if(v.control.status!=='active')add(v.control.status==='suspended'?'actual_suspended_method_admission_policy_required':'method_current_control_refuses_new_reference',path);
  if(!countUnits.has(m.sample_piece_uom_id))countUnits.set(m.sample_piece_uom_id,readLocalEngineeringUnitRootProof(p.sampleUnitReader,m.sample_piece_uom_id));const count=countUnits.get(m.sample_piece_uom_id);
  if(count&&(count.row.tenant_id!==tenant||!same(identity(count.qualification.writerFrame),p.identity)))return null;
  if(!count||!count.current||count.row.dimension!=='count'||count.row.scale_digits!==0||count.row.tenant_id!==tenant||!same(identity(count.qualification.writerFrame),p.identity))add('actual_current_count_uom_required',path+'/samplePieceUom');
  if(!sops.has(m.sop_document_revision_id))sops.set(m.sop_document_revision_id,readLocalEngineeringSourceAdoptionProof(p.sopReader,m.sop_document_revision_id));const sop=sops.get(m.sop_document_revision_id),f=sop?.record.formal;
  if(f?.revision&&(f.revision.tenant_id!==tenant||sop.record.request.actorId!==p.identity.roles.issuer||sop.record.registry.manifest.issuerActorId!==p.identity.roles.issuer||sop.record.registry.manifest.issuerId!==p.identity.issuerId||!same(sop.record.registry.manifest.origin,p.identity.origin)||!same(sop.record.registry.manifest.roles,p.identity.roles)))return null;
  if(!sop||!sop.current||f?.kind!=='sop_document'||f.revision.id!==m.sop_document_revision_id||f.revision.tenant_id!==tenant||f.revision.status!=='published'||f.document.status!=='published'||f.revision.sha256!==v.semanticView.sopRef.sha256||sha256(f.object.utf8Bytes)!==f.revision.sha256||String(new TextEncoder().encode(f.object.utf8Bytes).length)!==f.revision.byte_size)add('actual_fixed_sop_bytes_and_current_source_required',path+'/sop');
  if(request.valueKind==='numeric'&&(!m.requires_instrument||v.semanticView.instruments.length===0))add('numeric_method_requires_actual_allowed_instruments',path);
  for(const member of v.semanticView.instruments)instrumentIds.add(member.instrument_id);
 }
 const ids=[...instrumentIds].sort(),instrumentSets=[];for(let i=0;i<ids.length;i+=1000){const set=readLocalEngineeringInstrumentSourceSetProof(p.instrumentReader,ids.slice(i,i+1000));instrumentSets.push(set);if(!set||set.state!=='complete')add('complete_actual_instrument_set_or_source_budget_required','/instruments/'+(i/1000));else for(const item of set.proofs)if(!item||!item.current||!item.available||item.currentRow.tenant_id!==tenant)add('instrument_and_site_current_availability_required','/instruments/'+item?.instrumentId);}
 const stableMaterial=copy(before.material);delete stableMaterial.roleEpoch;delete stableMaterial.frame.roleEpoch;
 const sourceDigests={master:master?.consumption.digest||null,revision:revision?.consumption.digest||null,measurement:measurement?.consumption.digest||null,policies:Object.fromEntries(families.map(f=>[f,policies[f]?.consumption.digest||null])),methods:methods.map(x=>({selection:x.selection,digest:x.view?.consumption.digest||null})),countUnits:[...countUnits].map(([id,x])=>({id,digest:x?.consumption.digest||null})),sops:[...sops].map(([id,x])=>({id,digest:x?.consumption.digest||null})),instrumentSets:instrumentSets.map(x=>x?.consumption.digest||null)};
 const consumption={profile:'engineering.quality-native-source-consumption.local.1',inputDigest:digest(request),sourceDataDigest:digest(stableMaterial),registryDigest:before.registry.consumption.digest,sourceDigests};consumption.digest=digest(consumption);
 const out=freeze(copy({profile:'engineering.quality-native-selected-sources.local.1',state:issues.length?'incomplete_selected_sources':'selected_definition_sources_verified',selection:request,scope:p.identity,issues,sources:{characteristicMaster:master,characteristicRevision:revision,measurementUnit:measurement,policies,methods,countUnits:[...countUnits.values()],sops:[...sops.values()],instrumentSets},consumption,nativeDefinitionSourcesCurrent:issues.length===0,methodPreviousClosure:methods.some(x=>x.view?.closure.predecessors==='not_loaded')?'not_loaded':'not_applicable',referenceSubjectsAndModesComplete:false,policyApplicationQualified:false,executionEligible:false,public139Qualified:false,m5Qualified:false,writeCapabilityIncluded:false,ownerRestored:false,scopeNote:'actual received LOCAL native source associations only; not full Quality draft admission, algorithm execution, subject/reference bridge or engineering publication'})),after=observe(p);
 if(!validScope(p,after)||!same(before,after)||!guard())return null;return out;
}
