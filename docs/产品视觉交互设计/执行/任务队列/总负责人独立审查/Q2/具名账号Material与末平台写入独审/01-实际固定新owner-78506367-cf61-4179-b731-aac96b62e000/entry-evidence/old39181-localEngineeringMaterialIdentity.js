import {readLocalPlatformIdentityWitness,assertActualLocalPlatformIdentityObservationAt} from '../configurationGovernance/coreLocalPlatformIdentitySource.js';
import {engineeringDigest as digest} from './localEngineeringCodec.js';

const bindings=new WeakMap(),PURPOSE='engineering.material-method-quality.identity.LOCAL.1';
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const copy=x=>structuredClone(x);
function actual(witness,context){try{return readLocalPlatformIdentityWitness(witness,PURPOSE,context);}catch{return {status:'unavailable',reason:'platform_identity_observation_failed'};}}
function summary(observation){return freeze({profile:'engineering.material-account-facts.local.1',namespaceId:observation.namespaceId,tenantId:observation.tenantId,consumerContextDigest:observation.consumerContextDigest,sourceEpoch:observation.sourceEpoch,readViewId:observation.readViewId,rowsDigest:observation.rowsDigest,identityConfigurationDigest:observation.identityConfigurationDigest,runtimeTrustRootSHA256:observation.runtimeTrustRootSHA256,roleAccountMap:copy(observation.roleAccountMap),rolePeople:copy(observation.rolePeople),validFrom:observation.validFrom,validUntil:observation.validUntil,installedAt:observation.installerProvenance.installedAt,localAccountFactsBound:true,localPersonCohortDistinct:true,enterpriseOwnershipVerified:false,historicalActorQualified:false,roleGrantProduced:false,businessApprovalProduced:false});}

// Only this opaque binding carries the actual source witness. No caller role
// map, descriptor, archived rows or an exported observation can reconstruct it.
export function bindLocalEngineeringMaterialIdentity(witness,tenantId,origin){
 const consumerContextDigest=digest(origin),observation=actual(witness,consumerContextDigest);
 if(observation.status!=='available'||observation.tenantId!==tenantId||observation.consumerContextDigest!==consumerContextDigest)return null;
 const roles=observation.roleAccountMap,people=observation.rolePeople;
 if(new Set(Object.values(roles)).size!==3||new Set(Object.values(people).map(p=>p.identitySubject)).size!==3||Object.entries(roles).some(([role,id])=>people[role].principalId!==id))return null;
 const birth=summary(observation),fixedRoles=freeze(copy(roles)),binding=Object.freeze({kind:'local_engineering_material_identity_binding'});
 try{assertActualLocalPlatformIdentityObservationAt(witness,observation,observation.observedThrough);}catch{return null;}
 bindings.set(binding,{witness,tenantId,consumerContextDigest,birth,roles:fixedRoles});return binding;
}
export function readLocalEngineeringMaterialIdentity(binding){
 const p=bindings.get(binding);if(!p)return null;
 const observation=actual(p.witness,p.consumerContextDigest);
 if(observation.status!=='available'||observation.tenantId!==p.tenantId)return {available:false,summary:{profile:'engineering.material-account-facts.local.1',status:'unavailable',reason:observation.reason||'identity_tenant_or_context_unavailable'},pure:()=>false};
 const fixed=summary(observation),roles=p.roles;
 if(Object.keys(roles).some(role=>fixed.roleAccountMap[role]!==roles[role])||fixed.identityConfigurationDigest!==p.birth.identityConfigurationDigest||fixed.rowsDigest!==p.birth.rowsDigest)return {available:false,summary:{status:'unavailable',reason:'identity_original_cohort_changed'},pure:()=>false};
 const pure=()=>{try{assertActualLocalPlatformIdentityObservationAt(p.witness,observation,observation.observedThrough);return true;}catch{return false;}};
 return {available:true,summary:fixed,roles,birth:p.birth,pure};
}
export function captureLocalEngineeringMaterialIdentityFence(binding){const current=readLocalEngineeringMaterialIdentity(binding);return current?.available?current.pure:null;}
