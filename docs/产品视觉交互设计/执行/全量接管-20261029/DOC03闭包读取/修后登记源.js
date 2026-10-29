import imported from './coreDoc03DefinitionRoleCatalog.json' with {type:'json'};
import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
const NS='LOCAL-DOC03-DEFINITION-ROLE-REGISTRY.1',services=new WeakMap(),origins=new Set();
const must=(x,e)=>{if(!x)throw Error(e);},hash=x=>sha256(coreCanonical(x));
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const catalog=freeze(imported),same=(a,b)=>coreCanonical(a)===coreCanonical(b);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const utc=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&isCalendarDate(x.slice(0,10))&&+x.slice(0,4)>0&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
const closed=(v,keys)=>{must(v&&typeof v==='object'&&!Array.isArray(v)&&Reflect.ownKeys(v).length===keys.length,'closed_DOC03_object_required');const ds=Object.getOwnPropertyDescriptors(v);must(keys.every(k=>ds[k]?.enumerable&&Object.hasOwn(ds[k],'value')),'DOC03_data_properties_required');return Object.fromEntries(keys.map(k=>[k,ds[k].value]));};
const flags=freeze({localSimulationOnly:true,nativeDatabaseRegistration:false,nativeParentQualification:false,executionAuthorized:false,businessApprovalProduced:false,reportAuthorized:false});
const tuples=[
 ['dataset.createDraft','UNIT515-8676b0d2dcf408e10da3ba2c','AV458-429d540620d520c2ffb6'],
 ['dataset.reviseDraft','UNIT515-f4466c598e16af9b25b8f233','AV458-71b1b67e36b1de391ad0'],
 ['dataset.publish','UNIT515-317d824a5ad50d8e2f3f6aa4','AV458-08a51514a3d456f66c6d'],
 ['template.createDraft','UNIT515-77978dc221afcd14c06fadb7','AV458-ee2b4496e2fe4af9a820'],
 ['template.reviseDraft','UNIT515-9c6843c26dd507f1fe922886','AV458-48b9fc7d414f44d3bcab'],
 ['template.publish','UNIT515-efbc259a3c704ad7d7bf6703','AV458-7dd9500d15fba4c706d8']];
must(catalog.commands.length===6,'six_exact_DOC03_commands_required');
for(const [command,unit,av] of tuples){const c=catalog.commands.find(x=>x.identity.command===command);must(c&&same(c.identity,{command,unit,av}),'exact_DOC03_tuple_required');}
const schemaManifest=Object.entries(catalog.resources).sort(([a],[b])=>a<b?-1:a>b?1:0).map(([uri,r])=>{must(sha256(r.canonicalSchemaBytes)===r.schemaDigest&&coreCanonical(r.schema)===r.canonicalSchemaBytes,'DOC03_original_schema_digest_required');return {uri,schemaDigest:r.schemaDigest,source:r.source};});
const commandManifest=catalog.commands.map(c=>({identity:c.identity,roles:Object.fromEntries(Object.entries(c.roles).map(([k,r])=>[k,{uri:r.uri,schemaDigest:r.schemaDigest}]))}));
must(hash(schemaManifest)==='631b9182790f2a0246f5df6a0d948cead81450c495d006cefb77d00de25b71f5'&&hash(commandManifest)==='779713935fbd9200b72f46e47dff2a6181879d87a24107a388e6f245e63f4e6a','fixed_DOC03_source_manifests_required');
export const DOC03_DEFINITION_REGISTRY_PROFILE=freeze({namespace:NS,purposeCode:'doc03.definition.contracts.LOCAL.1',schemaManifestDigest:hash(schemaManifest),commandManifestDigest:hash(commandManifest),commandCount:6,roleCount:56,trustBoundary:'explicit signed LOCAL registry admission and provider clock; registry currentness is not business IAM, draft_kind registration or native execution',...flags});
function unbase64(s){must(typeof s==='string'&&s.length>0,'DOC03_base64_required');const b=atob(s);must(btoa(b)===s,'DOC03_canonical_base64_required');return Uint8Array.from(b,x=>x.charCodeAt(0));}
export function inspectActualLocalDoc03DefinitionRoleRegistry(service){const s=services.get(service);must(s,'actual_DOC03_registry_required');return s.descriptor;}
export function qualifyActualLocalDoc03DefinitionRoleFrame(service,frame,selection){const s=services.get(service);must(s,'actual_DOC03_registry_required');return s.qualify(frame,selection);}
export function assertActualLocalDoc03DefinitionRoleFrameAt(service,frame,at,selection){const s=services.get(service);must(s,'actual_DOC03_registry_required');return s.assert(frame,at,selection);}
export async function openLocalDoc03DefinitionRoleRegistry({signedConfiguration,trustedRootPublicKeySpkiBase64,expectedImplementationSHA256,readCurrentTime,allocateId=()=>crypto.randomUUID()}){
 const e=coreCopy(signedConfiguration),c=closed(e.configuration,['namespace','namespaceId','tenantId','purposeCode','implementationSHA256','schemaManifestDigest','commandManifestDigest','validFrom','validUntil','rootAdmission','localSimulationOnly']);
 closed(e,['configuration','signatureBase64']);
 must(c.namespace===NS&&uuid(c.namespaceId)&&uuid(c.tenantId)&&c.purposeCode===DOC03_DEFINITION_REGISTRY_PROFILE.purposeCode&&/^[0-9a-f]{64}$/u.test(expectedImplementationSHA256)&&c.implementationSHA256===expectedImplementationSHA256&&c.schemaManifestDigest===DOC03_DEFINITION_REGISTRY_PROFILE.schemaManifestDigest&&c.commandManifestDigest===DOC03_DEFINITION_REGISTRY_PROFILE.commandManifestDigest&&utc(c.validFrom)&&utc(c.validUntil)&&c.validFrom<c.validUntil&&c.rootAdmission==='explicit_LOCAL_DOC03_schema_command_registration_only'&&c.localSimulationOnly===true&&typeof readCurrentTime==='function','exact_DOC03_signed_admission_required');
 const key=await crypto.subtle.importKey('spki',unbase64(trustedRootPublicKeySpkiBase64),{name:'Ed25519'},false,['verify']);
 must(await crypto.subtle.verify('Ed25519',key,unbase64(e.signatureBase64),new TextEncoder().encode(coreCanonical(c))),'DOC03_root_signature_invalid');
 const origin=hash({root:trustedRootPublicKeySpkiBase64,tenantId:c.tenantId.toLowerCase(),namespaceId:c.namespaceId.toLowerCase()});
 must(!origins.has(origin),'DOC03_origin_already_initialized');
 let active=true,available=true,epoch=1n,generation=1,lastTime=null;const manager=Object.freeze({}),collector=Object.freeze({}),frames=new WeakMap(),used=new Set(),history=new Map();
 const allocate=()=>{const id=allocateId();must(uuid(id)&&!used.has(id.toLowerCase()),'unique_DOC03_registration_id_required');used.add(id.toLowerCase());return id.toLowerCase();};
 const selection=value=>{const p=closed(value,['tenantId','purposeCode','unitKey','actionVariantKey','commandCode']);must(uuid(p.tenantId)&&p.tenantId.toLowerCase()===c.tenantId.toLowerCase()&&p.purposeCode===c.purposeCode&&tuples.some(([cmd,u,a])=>p.commandCode===cmd&&p.unitKey===u&&p.actionVariantKey===a),'exact_DOC03_tenant_purpose_tuple_required');return freeze(p);};
 function clock(){const saved=epoch;must(active&&available,'DOC03_registry_unavailable');const at=readCurrentTime();must(active&&available&&epoch===saved&&utc(at)&&c.validFrom<=at&&at<c.validUntil&&(!lastTime||lastTime<=at),'DOC03_clock_epoch_or_window_changed');lastTime=at;return at;}
 function stage(){const schemas=new Map(schemaManifest.map(r=>[r.uri,freeze({id:allocate(),tenant_id:c.tenantId,schemaCode:r.uri,schemaDigest:r.schemaDigest,schema:catalog.resources[r.uri].schema,canonicalSchemaBytes:catalog.resources[r.uri].canonicalSchemaBytes,source:r.source})]));
 const commands=new Map(catalog.commands.map(x=>{const roles=Object.fromEntries(Object.entries(x.roles).map(([role,r])=>{const schema=schemas.get(r.uri);must(schema&&schema.schemaDigest===r.schemaDigest,'DOC03_role_parent_required');return [role,freeze({id:schema.id,tenant_id:schema.tenant_id,schemaCode:schema.schemaCode,schemaDigest:schema.schemaDigest,source:schema.source})];}));return [x.identity.command,freeze({id:allocate(),tenant_id:c.tenantId,identity:x.identity,request_schema_id:roles.logicalRequest.id,response_schema_id:roles.response.id,roles})];}));
 return {schemas,commands};}
 let head=stage();const firstAt=clock();must(!origins.has(origin),'DOC03_origin_already_initialized');origins.add(origin);
 for(const r of head.schemas.values())history.set(r.id,r);for(const r of head.commands.values())history.set(r.id,r);
 const descriptor=freeze({namespace:NS,namespaceId:c.namespaceId,tenantId:c.tenantId,purposeCode:c.purposeCode,runtimeTrustRootSHA256:sha256(trustedRootPublicKeySpkiBase64),implementationSHA256:c.implementationSHA256,schemaManifestDigest:c.schemaManifestDigest,commandManifestDigest:c.commandManifestDigest,registeredAt:firstAt,...flags});
 function assert(frame,at,value){const p=selection(value),s=frames.get(frame);must(s&&same(p,s.selection)&&active&&available&&s.epoch===epoch&&s.head===head&&utc(at)&&s.at<=at&&at<c.validUntil,'actual_current_DOC03_frame_required');return freeze({observation:s.observation,observationDigest:s.digest,evaluatedAt:at,validUntil:c.validUntil,registryQualified:true,...flags});}
 function capture(cap,value){must(cap===collector,'DOC03_collector_required');const p=selection(value),saved=epoch,h=head,command=h.commands.get(p.commandCode),at=clock();must(epoch===saved&&head===h,'DOC03_changed_before_capture');const observation=freeze({namespace:NS,namespaceId:c.namespaceId,tenantId:c.tenantId,purposeCode:c.purposeCode,sourceEpoch:String(epoch),generation,selection:p,command,registeredAt:firstAt,capturedAt:at,validUntil:c.validUntil,registryQualified:true,...flags}),frame=Object.freeze({});frames.set(frame,{selection:p,epoch,head:h,at,observation,digest:hash(observation)});return freeze({frame,...assert(frame,at,p)});}
 function qualify(frame,value){const p=selection(value),saved=frames.get(frame);must(saved,'actual_DOC03_opaque_frame_required');const at=clock();return assert(frame,at,p);}
 function readRegisteredSchema(cap,frame,value,locator,byUri=false){
 must(cap===collector&&(byUri?typeof locator==='string'&&locator.length>0:uuid(locator)),'DOC03_collector_schema_required');
 const qualified=qualify(frame,value),state=frames.get(frame),h=head,row=byUri?h.schemas.get(locator):[...h.schemas.values()].find(r=>r.id===locator);
 must(row,'current_DOC03_schema_revision_required');
 const out=freeze({registration:row,currentFrameDigest:qualified.observationDigest,evaluatedAt:qualified.evaluatedAt,validUntil:qualified.validUntil,registryQualified:true,...flags});
 const at=clock();must(frames.get(frame)===state&&active&&available&&state.epoch===epoch&&state.head===head&&head===h&&state.at<=at&&at<c.validUntil,'actual_current_DOC03_frame_required');
 return out;
 }
 const service=freeze({host:{managementCapability:manager,collectorCapability:collector,inspect:()=>freeze({descriptor,active,available,sourceEpoch:String(epoch),generation,schemaCount:head.schemas.size,commandCount:head.commands.size,...flags}),
 setAvailability(cap,v){must(cap===manager&&active&&typeof v==='boolean','DOC03_manager_required');if(available!==v){available=v;epoch++;}},
 replace(cap){must(cap===manager&&active&&available,'DOC03_manager_required');const saved=epoch,old=head,next=stage();clock();must(active&&available&&epoch===saved&&head===old,'DOC03_changed_before_replace');head=next;epoch++;generation++;for(const r of head.schemas.values())history.set(r.id,r);for(const r of head.commands.values())history.set(r.id,r);return freeze({generation,sourceEpoch:String(epoch),...flags});},
 close(cap){must(cap===manager,'DOC03_manager_required');active=false;epoch++;}},
 reader:{captureCurrent:capture,qualify,readSchema(cap,frame,value,id){return readRegisteredSchema(cap,frame,value,id);},readSchemaByUri(cap,frame,value,uri){return readRegisteredSchema(cap,frame,value,uri,true);},readHistorical(cap,id){must(cap===collector&&uuid(id)&&history.has(id),'DOC03_exact_historical_registration_required');return freeze({kind:'historical_registration_not_current',registration:history.get(id),registryQualified:false,...flags});}}});
 services.set(service,{descriptor,qualify,assert});return service;
}

