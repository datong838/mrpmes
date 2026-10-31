import {readLocalEngineeringMethodTaskMaterials} from './localEngineeringMethodTask.js';
import {readQualityMethodCohortInput} from './qualityMethodMaterials.js';
import {engineeringCanonical as canonical,engineeringDigest as digest} from './localEngineeringCodec.js';
const readers=new WeakMap(),copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
function read(p){
 const native=readLocalEngineeringMethodTaskMaterials(p.task),quality=readQualityMethodCohortInput(p.qualityReader);
 if(!native?.current||!quality?.materials.current||native.issuer.tenantId!==quality.materials.issuer.tenantId||!['specDraft','routeDraft','bomDraft'].every(key=>same(native.origin[key],quality.materials.origin[key])))return null;
 const documents=[...native.documents.filter(d=>d.kind.startsWith('native_')),...quality.materials.documents];
 const ids=new Set();for(const d of documents){if(ids.has(d.revisionId))return null;ids.add(d.revisionId);}
 const frame={native:native.frame,nativeAuthority:native.authorityEpoch,nativeRole:native.roleEpoch,quality:quality.frame,documentDigests:documents.map(d=>[d.revisionId,d.contentDigest,d.control])};
 return {profile:'engineering.cohort-mixed-materials.local.1',origin:native.origin,documents,current:true,frame,authorityEpoch:native.authorityEpoch,roleEpoch:native.roleEpoch,registry:native.registry,issuer:native.issuer,qualityAdmission:quality,originalNativeQualification:false,enterpriseIssued:false};
}
export function createLocalEngineeringCohortMaterialReader(task,qualityReader){const p={task,qualityReader};if(!read(p))return {ok:false,state:'current_same_parent_materials_required'};const reader=Object.freeze({kind:'local_engineering_cohort_mixed_material_reader'});readers.set(reader,p);return {ok:true,reader};}
export function readLocalEngineeringCohortMaterials(reader){const p=readers.get(reader);if(!p)return null;const before=read(p);if(!before)return null;const after=read(p);if(!after||digest(before.frame)!==digest(after.frame))return null;return freeze(copy(after));}
