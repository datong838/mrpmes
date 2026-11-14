import {openLocalAuthorityIdentitySource,readLocalAuthorityIdentityWitness,assertActualLocalAuthorityIdentityObservationAt} from './coreLocalAuthorityIdentitySource.js';
import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';

const NS='LOCAL-PLATFORM-IDENTITY-SOURCE.1',PURPOSE='engineering.material-method-quality.identity.LOCAL.1';
const handles=new WeakMap(),observations=new WeakMap(),origins=new Set();
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const hash=x=>sha256(coreCanonical(x)),must=(x,e)=>{if(!x)throw Error(e);};
const closed=(x,keys)=>x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('|')===[...keys].sort().join('|');
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const sameId=(a,b)=>uuid(a)&&uuid(b)&&a.toLowerCase()===b.toLowerCase();
const digest=x=>typeof x==='string'&&/^[0-9a-f]{64}$/u.exec(x)?.[0]===x;
const utc6=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&+x.slice(0,4)>0&&isCalendarDate(x.slice(0,10))&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
const flags=freeze({localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false,historicalActorQualified:false,roleGrantProduced:false,businessApprovalProduced:false,nativeBindingSatisfied:false});
export const LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE=freeze({namespace:NS,purposeCode:PURPOSE,profileVersion:'1',roleNames:['author','reviewer','issuer'],tables:['platform_tenant','tenant','site','department','position','employee','user_account','legal_entity'],supportKeys:['installer','identitySource'],identityConfigurationDigestBasis:'sha256(q1.purchase.core.canonical.1(identitySignedConfiguration.configuration))',installerUse:'private identity_setup_only installation; installer original procurement profile retained as provenance only',scope:'actual installed LOCAL identity facts and root-signed purpose/context role-account mapping only; no employment, business role, approval, enterprise or native publication qualification',continuity:'all underlying source/plane/witness capabilities remain private; wrapper epoch changes before every management operation; pure fence establishes local continuity and window only, not a standalone fresh external identity observation',...flags});
const denied=reason=>freeze({status:'unavailable',reason,namespace:NS,purposeCode:PURPOSE,...flags});
function unbase64(x){must(typeof x==='string'&&x.length>0&&/^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(x)?.[0]===x,'canonical_platform_root_signature_required');const b=atob(x);must(btoa(b)===x,'canonical_platform_root_signature_required');return Uint8Array.from(b,c=>c.charCodeAt(0));}

// No old control plane, witness, installation capability or external source is accepted.
// All caller JSON is captured before the first WebCrypto await.
export async function openLocalPlatformIdentitySource(options){
 const envelope=freeze(coreCopy(options.signedConfiguration)),identityEnvelope=freeze(coreCopy(options.identitySignedConfiguration)),statements=freeze(coreCopy(options.identityOwnerStatements)),rootText=options.trustedRootPublicKeySpkiBase64,implementation=options.expectedImplementationSHA256,support=freeze(coreCopy(options.expectedSupportImplementationPins)),now=options.now;
 const c=envelope.configuration,ic=identityEnvelope.configuration;
 must(closed(envelope,['configuration','signatureBase64'])&&closed(c,['namespace','namespaceId','purposeCode','consumerContextDigest','tenantId','implementationSHA256','supportImplementationPins','profileDigest','identityConfigurationDigest','roleAccountMap','validFrom','validUntil','localSimulationOnly','enterpriseOwnershipVerified','productionExecutionAuthorized'])&&c.namespace===NS&&uuid(c.namespaceId)&&c.purposeCode===PURPOSE&&digest(c.consumerContextDigest)&&uuid(c.tenantId)&&digest(implementation)&&c.implementationSHA256===implementation&&closed(support,['installer','identitySource'])&&Object.values(support).every(digest)&&coreCanonical(support)===coreCanonical(c.supportImplementationPins)&&c.profileDigest===hash(LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE)&&digest(c.identityConfigurationDigest)&&c.identityConfigurationDigest===hash(ic)&&closed(c.roleAccountMap,['author','reviewer','issuer'])&&Object.values(c.roleAccountMap).every(uuid)&&new Set(Object.values(c.roleAccountMap).map(x=>x.toLowerCase())).size===3&&utc6(c.validFrom)&&utc6(c.validUntil)&&c.validFrom<c.validUntil&&c.localSimulationOnly===true&&c.enterpriseOwnershipVerified===false&&c.productionExecutionAuthorized===false&&typeof now==='function','signed_exact_platform_identity_configuration_required');
 must(closed(identityEnvelope,['configuration','signatureBase64'])&&ic.configurationVersion==='LOCAL-AUTHORITY-IDENTITY-SETUP.1'&&ic.stage==='identity_setup_only'&&sameId(ic.identityPlan?.tenantId,c.tenantId)&&ic.implementationSha256===support.installer&&utc6(ic.validFrom)&&utc6(ic.validUntil)&&ic.validFrom<=c.validFrom&&c.validUntil<=ic.validUntil,'private_identity_installer_configuration_required');
 const root=await crypto.subtle.importKey('spki',unbase64(rootText),{name:'Ed25519'},false,['verify']);must(await crypto.subtle.verify('Ed25519',root,unbase64(envelope.signatureBase64),new TextEncoder().encode(coreCanonical(c))),'platform_identity_root_signature_invalid');
 const origin=hash({root:sha256(rootText),tenantId:c.tenantId.toLowerCase(),namespaceId:c.namespaceId.toLowerCase()});must(!origins.has(origin),'platform_identity_origin_already_initialized');origins.add(origin);
 let active=true,available=true,epoch=1n,lastClock=null,phase='initializing';
 const clock=()=>{const at=now();must(utc6(at)&&(lastClock===null||lastClock<=at),'platform_identity_monotonic_UTC6_clock_required');lastClock=at;return at;};
 let underlying=null,plane=null,oldWitness=null;
 try{
  underlying=await openLocalAuthorityIdentitySource({signedConfiguration:identityEnvelope,trustedRootPublicKeySpkiBase64:rootText,expectedImplementationSHA256:support.installer,now:clock});
  plane=underlying.host.identityControlPlane;
  const install=plane.host.installIdentity(plane.host.installationCapability);must(install.status==='installed','platform_identity_actual_installation_required');
  const attest=await plane.host.verifyIdentityOwnerStatements(plane.host.installationCapability,statements);must(attest.status==='verified','platform_identity_actual_person_attestations_required');
  const minted=underlying.host.mintWitness(plane.host.installationCapability);must(minted.status==='available','platform_identity_private_witness_mint_failed');oldWitness=minted.witness;
  const probe=readLocalAuthorityIdentityWitness(oldWitness,'bounded_genesis_identity_source');must(probe.status==='available'&&sameId(probe.tenantId,c.tenantId),'platform_identity_actual_installed_rows_required');
  const people=ic.owners.map(o=>{const accounts=probe.rows.filter(x=>x.table==='user_account'&&sameId(x.row.id,o.principalId));must(accounts.length===1,'platform_identity_account_parent_required');const a=accounts[0].row;must(sameId(a.tenant_id,c.tenantId)&&a.status==='active'&&a.identity_subject===o.identitySubject&&a.identity_subject.startsWith('local-person:')&&uuid(a.employee_id),'platform_identity_active_person_required');const employees=probe.rows.filter(x=>x.table==='employee'&&sameId(x.row.id,a.employee_id)&&sameId(x.row.tenant_id,c.tenantId)&&x.row.status==='active');must(employees.length===1,'platform_identity_active_employee_parent_required');return {principalId:a.id,identitySubject:a.identity_subject,employeeId:a.employee_id,publicKeySpkiBase64:o.publicKeySpkiBase64};});
  const rolePeople=Object.fromEntries(Object.entries(c.roleAccountMap).map(([role,id])=>{const person=people.find(x=>sameId(x.principalId,id));must(person,'platform_role_requires_actual_installed_person_account');return [role,person];}));
  must(new Set(Object.values(rolePeople).map(x=>x.identitySubject)).size===3&&new Set(Object.values(rolePeople).map(x=>x.employeeId.toLowerCase())).size===3,'three_independent_platform_role_people_required');
  const installationEvent=plane.host.inspectAudit().events.find(event=>event.kind==='identity_setup_atomically_installed');must(installationEvent&&utc6(installationEvent.installedAt),'actual_platform_identity_install_time_required');
  const at=clock();assertActualLocalAuthorityIdentityObservationAt(oldWitness,probe,at);must(c.validFrom<=at&&at<c.validUntil,'platform_identity_initial_window_required');
  const management=Object.freeze({}),witness=Object.freeze({});phase='available';
  const descriptor=freeze({namespace:NS,namespaceId:c.namespaceId,tenantId:c.tenantId,purposeCode:PURPOSE,consumerContextDigest:c.consumerContextDigest,profileDigest:c.profileDigest,configurationDigest:hash(c),identityConfigurationDigest:c.identityConfigurationDigest,implementationSHA256:implementation,supportImplementationPins:support,runtimeTrustRootSHA256:sha256(rootText),readViewId:probe.readViewId,rowsDigest:probe.rowsDigest,roleAccountMap:coreCopy(c.roleAccountMap),rolePeople,validFrom:c.validFrom,validUntil:c.validUntil,installerProvenance:{installedAt:installationEvent.installedAt,profile:ic.profile,stage:ic.stage,configurationVersion:ic.configurationVersion,modelSHA256:ic.modelSha256,catalogCanonicalSHA256:ic.catalogCanonicalSha256,nonce:ic.nonce,intentDigest:ic.intentDigest,ownerAttestationCount:attest.ownerStatements.length},...flags});
  const state={descriptor,witness,oldWitness,configuration:c,clock,people,rolePeople,underlying,alive:()=>active&&available,epoch:()=>epoch,phase:()=>phase};handles.set(witness,state);
  const guard=cap=>must(cap===management,'platform_identity_management_capability_required');
  const host=freeze({managementCapability:management,
   setAvailability(cap,value){guard(cap);must(active&&typeof value==='boolean','live_platform_identity_boolean_availability_required');if(available!==value){epoch++;available=value;}},
   revokeWitness(cap){guard(cap);epoch++;active=false;available=false;phase='revoked';handles.delete(witness);underlying.host.revokeWitness(oldWitness);},
   revokeAnchor(cap){guard(cap);if(!active)return;epoch++;active=false;available=false;phase='anchor_revoked';handles.delete(witness);try{plane.host.revokeAnchor();}finally{underlying.host.close();}},
   close(cap){guard(cap);epoch++;active=false;available=false;phase='closed';handles.delete(witness);underlying.host.close();},
   inspect(){return freeze({descriptor,phase,active,available,sourceEpoch:String(epoch),...flags});}});
  return freeze({host,witness,descriptor});
 }catch(error){epoch++;active=false;available=false;phase='failed';underlying?.host.close();throw error;}
}

export function readLocalPlatformIdentityWitness(handle,purposeCode,consumerContextDigest){
 const s=handles.get(handle);if(!s||!s.alive()||purposeCode!==PURPOSE||consumerContextDigest!==s.configuration.consumerContextDigest)return denied('opaque_platform_identity_purpose_context_required');
 const epoch=s.epoch(),actual=readLocalAuthorityIdentityWitness(s.oldWitness,'bounded_genesis_identity_source');
 if(actual.status!=='available')return denied('actual_platform_identity_installer_source_unavailable');
 const at=s.clock();
 if(handles.get(handle)!==s||!s.alive()||s.epoch()!==epoch||at<s.configuration.validFrom||at>=s.configuration.validUntil)return denied('platform_identity_changed_during_observation');
 assertActualLocalAuthorityIdentityObservationAt(s.oldWitness,actual,at);
 if(actual.readViewId!==s.descriptor.readViewId||actual.rowsDigest!==s.descriptor.rowsDigest)return denied('platform_identity_original_view_changed');
 const observation=freeze({status:'available',namespace:NS,namespaceId:s.descriptor.namespaceId,purposeCode:PURPOSE,consumerContextDigest,tenantId:s.configuration.tenantId,sourceEpoch:String(epoch),readViewId:actual.readViewId,rowsDigest:actual.rowsDigest,rows:actual.rows,owners:s.people,roleAccountMap:s.descriptor.roleAccountMap,rolePeople:s.rolePeople,observedFrom:actual.observedFrom,observedThrough:at,validFrom:s.configuration.validFrom,validUntil:s.configuration.validUntil,runtimeTrustRootSHA256:s.descriptor.runtimeTrustRootSHA256,identityConfigurationDigest:s.descriptor.identityConfigurationDigest,installerProvenance:s.descriptor.installerProvenance,...flags});
 observations.set(observation,{state:s,handle,epoch,actual});return observation;
}

// Pure, zero callbacks: only this exact handle/observation and private lifecycle.
// Call after the final domain observation, then assert every domain provider's
// pure fence as well. This does not manufacture a fresh external root observation.
export function assertActualLocalPlatformIdentityObservationAt(handle,observation,evaluatedAt){
 const saved=observations.get(observation),s=handles.get(handle);
 must(saved&&s&&saved.state===s&&saved.handle===handle&&s.alive()&&saved.epoch===s.epoch()&&utc6(evaluatedAt)&&observation.observedThrough<=evaluatedAt&&observation.validFrom<=evaluatedAt&&evaluatedAt<observation.validUntil,'actual_current_platform_identity_observation_required');
 assertActualLocalAuthorityIdentityObservationAt(s.oldWitness,saved.actual,evaluatedAt);return observation;
}
