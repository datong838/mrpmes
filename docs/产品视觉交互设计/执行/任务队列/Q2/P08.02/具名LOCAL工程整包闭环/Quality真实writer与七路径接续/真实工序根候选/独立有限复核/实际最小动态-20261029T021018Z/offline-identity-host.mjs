// Offline integration fixture only. No live import, enterprise credential or business-role grant.
import {generateKeyPairSync,sign,createHash,randomUUID} from 'node:crypto';
import {readFileSync,writeFileSync,mkdtempSync,mkdirSync,statSync,chmodSync,realpathSync} from 'node:fs';
import {resolve,join,isAbsolute,dirname,relative} from 'node:path';
import {pathToFileURL} from 'node:url';
const PINS=Object.freeze({
 'coreLocalPlatformIdentitySource.js':'6fa5cfb704056fecd87f47b74e247a7f946f168601804e28cfa34f02d30fd304',
 'coreLocalAuthorityIdentity.js':'443c9acdd16ec2f08c5b6ebeb5f45416723bef5a966f69bce2291e05fdee90ae',
 'coreLocalAuthorityIdentitySource.js':'96c6d949fa0b78a947737186ac43ec414dbf97344b3e96a36edbdb1b3e8b5e39'});
const PURPOSE='engineering.material-method-quality.identity.LOCAL.1';
const sha=x=>createHash('sha256').update(x).digest('hex');
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const must=(v,e)=>{if(!v)throw Error(e);};
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.test(x);
const utc6=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.test(x);
function plainJSON(value){if(value===null||['string','boolean'].includes(typeof value))return true;if(typeof value==='number')return Number.isFinite(value);if(!value||typeof value!=='object')return false;if(Array.isArray(value))return Array.from({length:value.length},(_,i)=>Object.hasOwn(value,i)&&plainJSON(value[i])).every(Boolean);return Object.getPrototypeOf(value)===Object.prototype&&Object.values(value).every(plainJSON);}
function dependencyLock(entries,domains){const pins=new Map(),runtime=resolve(domains,'..');function visit(file){file=realpathSync(file);must(file.startsWith(runtime+'/'),'runtime_import_escaped_copy');if(pins.has(file))return;const raw=readFileSync(file);pins.set(file,sha(raw));if(file.endsWith('.js'))for(const m of raw.toString('utf8').matchAll(/(?:from\s*|import\s*)['"]([^'"]+)['"]/gu))if(m[1].startsWith('.'))visit(resolve(dirname(file),m[1]));}entries.forEach(visit);return [...pins].map(([file,sha256])=>({file,relativePath:relative(runtime,file),sha256}));}
function privateKey(name,directory,modes){const pair=generateKeyPairSync('ed25519'),p=join(directory,name+'.private.pk8');writeFileSync(p,pair.privateKey.export({format:'der',type:'pkcs8'}),{mode:0o600,flag:'wx'});chmodSync(p,0o600);modes.push({name,mode:(statSync(p).mode&0o777).toString(8)});return {privateKey:pair.privateKey,publicKeySpkiBase64:pair.publicKey.export({format:'der',type:'spki'}).toString('base64')};}
export async function openActualEngineeringIdentityFixture({runtimeDomainsDirectory,tenantId,origin,run,now,validFrom,validUntil}){
 // Capture caller data before any async verification. The host clock deliberately remains a callback.
 must(typeof runtimeDomainsDirectory==='string'&&isAbsolute(runtimeDomainsDirectory),'absolute_copied_runtime_domains_required');
 const domains=realpathSync(runtimeDomainsDirectory);must(!domains.includes('/交互原型/src/domains')||domains.includes('/完整运行依赖/'),'copied_runtime_not_live_required');
 must(uuid(tenantId)&&typeof run==='string'&&isAbsolute(run)&&typeof now==='function'&&utc6(validFrom)&&utc6(validUntil)&&validFrom<validUntil,'exact_tenant_run_clock_window_required');
 const parent=structuredClone(origin);must(parent&&typeof parent==='object'&&!Array.isArray(parent)&&plainJSON(parent),'complete_plain_parent_origin_required');
 const configurationDirectory=join(domains,'configurationGovernance');
 const sourcePins=Object.fromEntries(Object.keys(PINS).map(name=>[name,sha(readFileSync(join(configurationDirectory,name)))]));
 must(Object.entries(PINS).every(([name,pin])=>sourcePins[name]===pin),'fixed_M5_identity_source_pin_required');
 const runtimeDependencyPins=dependencyLock([join(configurationDirectory,'coreLocalPlatformIdentitySource.js'),join(domains,'engineeringBundle/localEngineeringCodec.js')],domains);
 const importFile=p=>import(pathToFileURL(p).href);
 const [{engineeringDigest},{coreCanonical},platform]=await Promise.all([
  importFile(join(domains,'engineeringBundle/localEngineeringCodec.js')),
  importFile(join(configurationDirectory,'corePurchaseCodec.js')),
  importFile(join(configurationDirectory,'coreLocalPlatformIdentitySource.js'))]);
 const canonical=x=>coreCanonical(x),hash=x=>sha(canonical(x)),consumerContextDigest=engineeringDigest(parent);
 const catalog=JSON.parse(readFileSync(join(configurationDirectory,'coreLocalAuthorityIdentityCatalog.json'),'utf8'));
 const keyDirectory=mkdtempSync('/tmp/engineering-identity-offline-');chmodSync(keyDirectory,0o700);const modes=[];
 const root=privateKey('local-root',keyDirectory,modes),peopleKeys=[0,1,2].map(i=>privateKey('local-person-'+i,keyDirectory,modes));
 const provisionerId=randomUUID(),siteId=randomUUID(),departmentId=randomUUID(),positionId=randomUUID(),legalId=randomUUID(),namespaceId=randomUUID();
 const people=peopleKeys.map((k,index)=>({principalId:randomUUID(),employeeId:randomUUID(),identitySubject:'local-person:'+randomUUID(),publicKeySpkiBase64:k.publicKeySpkiBase64,index}));
 const at=validFrom,audit={created_at:at,updated_at:at,row_version:'1'},rows=[],add=(table,row)=>rows.push({table,row});
 add('platform_tenant',{id:tenantId,code:'ENG-LOCAL',state:'active',created_at:at,lifecycle_version:'1'});
 add('tenant',{id:tenantId,...audit,code:'ENG-LOCAL',name:'LOCAL工程身份事实租户',timezone:'Asia/Shanghai',status:'active'});
 add('site',{id:siteId,tenant_id:tenantId,...audit,code:'ENG-IDENTITY-SITE',name:'LOCAL工程身份站点',timezone:'Asia/Shanghai',status:'active'});
 add('department',{id:departmentId,tenant_id:tenantId,...audit,site_id:siteId,parent_id:null,code:'ENG-IDENTITY-DEPT',name:'LOCAL工程身份部门',status:'active'});
 add('position',{id:positionId,tenant_id:tenantId,...audit,code:'ENG-IDENTITY-PERSON',revision_no:1,name:'LOCAL身份起源席位（非业务授权）',department_id:departmentId,base_salary:null,standard_minutes:null,status:'active'});
 for(const p of people){add('employee',{id:p.employeeId,tenant_id:tenantId,...audit,code:'ENG-PERSON-'+p.index,name:'LOCAL工程独立人物'+p.index,department_id:departmentId,hired_on:null,left_on:null,status:'active'});add('user_account',{id:p.principalId,tenant_id:tenantId,...audit,login_name:'engineering.local.person.'+p.index,display_name:'LOCAL工程人物账号'+p.index,employee_id:p.employeeId,identity_subject:p.identitySubject,status:'active'});}
 add('user_account',{id:provisionerId,tenant_id:tenantId,...audit,login_name:'engineering.local.identity.service',display_name:'LOCAL工程身份安装服务',employee_id:null,identity_subject:'local-service:'+randomUUID(),status:'active'});
 add('legal_entity',{id:legalId,tenant_id:tenantId,created_at:at,created_by:provisionerId,version:'1',status:'active',code:'ENG-IDENTITY-LEGAL',name:'LOCAL工程身份法人事实',tax_id:null,functional_currency:'CNY'});
 const plan={tenantId,provisionerId,rows},flags={localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
 const identityConfiguration={configurationVersion:'LOCAL-AUTHORITY-IDENTITY-SETUP.1',profile:catalog.profile,stage:'identity_setup_only',modelSha256:Object.values(catalog.sourcePins)[0],catalogCanonicalSha256:hash(catalog),implementationSha256:sourcePins['coreLocalAuthorityIdentity.js'],validFrom,validUntil,nonce:randomUUID(),intentDigest:hash(plan),identityPlan:plan,owners:people.map(({principalId,identitySubject,publicKeySpkiBase64})=>({principalId,identitySubject,publicKeySpkiBase64})),...flags};
 const envelope=c=>({configuration:c,signatureBase64:sign(null,Buffer.from(canonical(c)),root.privateKey).toString('base64')});
 const identitySignedConfiguration=envelope(identityConfiguration);
 const identityOwnerStatements=people.map(p=>{const statement={schemaVersion:'LOCAL-IDENTITY-OWNER-ATTESTATION.1',profile:identityConfiguration.profile,stage:identityConfiguration.stage,tenantId,principalId:p.principalId,identitySubject:p.identitySubject,nonce:identityConfiguration.nonce,identityIntentDigest:identityConfiguration.intentDigest,validFrom,validUntil,...flags};return {statement,signatureBase64:sign(null,Buffer.from(canonical(statement)),peopleKeys[p.index].privateKey).toString('base64')};});
 const support={installer:sourcePins['coreLocalAuthorityIdentity.js'],identitySource:sourcePins['coreLocalAuthorityIdentitySource.js']};
 const roleAccountMap={author:people[0].principalId,reviewer:people[1].principalId,issuer:people[2].principalId};
 const configuration={namespace:platform.LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE.namespace,namespaceId,purposeCode:PURPOSE,consumerContextDigest,tenantId,implementationSHA256:sourcePins['coreLocalPlatformIdentitySource.js'],supportImplementationPins:support,profileDigest:hash(platform.LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE),identityConfigurationDigest:hash(identityConfiguration),roleAccountMap,validFrom,validUntil,...flags};
 const signedConfiguration=envelope(configuration);
 const evidenceDirectory=join(resolve(run),'identity-host-'+namespaceId);mkdirSync(evidenceDirectory,{recursive:true});
 const publicEvidence=freeze({scope:'offline fresh engineering identity fixture; actual LOCAL persons and accounts, no enterprise employment/role/business approval or historical actor backfill',runtimeDomainsDirectory:domains,sourcePins,runtimeDependencyPins,parentOrigin:parent,consumerContextDigest,publicRootKeySpkiBase64:root.publicKeySpkiBase64,signedConfiguration,identitySignedConfiguration,identityOwnerStatements,keyHandling:{onlyTemporaryFiles:true,materialIncluded:false,directoryMode:'700',files:modes},roleAccountMap});
 writeFileSync(join(evidenceDirectory,'public-signed-configurations.json'),JSON.stringify(publicEvidence,null,2)+'\n',{flag:'wx'});
 let source;
 try{source=await platform.openLocalPlatformIdentitySource({signedConfiguration,identitySignedConfiguration,identityOwnerStatements,trustedRootPublicKeySpkiBase64:root.publicKeySpkiBase64,expectedImplementationSHA256:sourcePins['coreLocalPlatformIdentitySource.js'],expectedSupportImplementationPins:support,now});}
 catch(error){writeFileSync(join(evidenceDirectory,'open-failure.json'),JSON.stringify({message:error.message,scope:'fixture or actual source failure; no private keys included'},null,2)+'\n',{flag:'wx'});throw error;}
 const observation=platform.readLocalPlatformIdentityWitness(source.witness,PURPOSE,consumerContextDigest);
 must(observation.status==='available'&&observation.tenantId===tenantId&&observation.consumerContextDigest===consumerContextDigest,'actual_installed_engineering_identity_observation_required');
 must(runtimeDependencyPins.every(x=>sha(readFileSync(x.file))===x.sha256),'runtime_import_changed_during_fixture');
 writeFileSync(join(evidenceDirectory,'actual-source-observation.json'),JSON.stringify({descriptor:source.descriptor,observation},null,2)+'\n',{flag:'wx'});
 return Object.freeze({source,witness:source.witness,host:source.host,descriptor:source.descriptor,observation,consumerContextDigest,evidenceDirectory,purposeCode:PURPOSE,roleAccountMap:freeze({...roleAccountMap}),readObservation:()=>platform.readLocalPlatformIdentityWitness(source.witness,PURPOSE,consumerContextDigest),assertObservationAt:(observed,evaluatedAt)=>platform.assertActualLocalPlatformIdentityObservationAt(source.witness,observed,evaluatedAt)});
}
