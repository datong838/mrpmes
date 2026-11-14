// Independent synthetic host/crypto adversaries. All private keys remain RAM-only.
import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {createHash,generateKeyPairSync,sign,verify,createPublicKey,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));let root=here;
while(!fs.existsSync(path.join(root,'HANDOFF.md')))root=path.dirname(root);
const domain=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');
const sourcePath=path.join(domain,'coreLocalAuthorityIdentity.js'),catalogPath=path.join(domain,'coreLocalAuthorityIdentityCatalog.json');
const sha=x=>createHash('sha256').update(x).digest('hex');
const canon=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';
const sourceBytes=fs.readFileSync(sourcePath),sourceSHA=sha(sourceBytes),catalogBytes=fs.readFileSync(catalogPath),catalog=JSON.parse(catalogBytes);
for(const [label,b]of [['implementation',sourceBytes],['catalog',catalogBytes]]){const p=path.join(here,`first-read-${label}-${sha(b)}.txt`);if(!fs.existsSync(p))fs.writeFileSync(p,b,{flag:'wx'});}
for(const [p,h]of Object.entries(catalog.sourcePins))assert.equal(sha(fs.readFileSync(path.join(root,p))),h,'original/catalog source pin');
const {openLocalAuthorityIdentityControlPlane:openCP}=await import(pathToFileURL(sourcePath));
function key(){const pair=generateKeyPairSync('ed25519');return {...pair,spki:pair.publicKey.export({type:'spki',format:'der'}).toString('base64')};}
const rootKey=key(),ownerKeys=[key(),key()],tenant=randomUUID(),provisioner=randomUUID(),site=randomUUID(),department=randomUUID(),position=randomUUID();
const people=ownerKeys.map((k,n)=>({principalId:randomUUID(),employeeId:randomUUID(),identitySubject:'local-person:independent-'+randomUUID(),publicKeySpkiBase64:k.spki,n}));
const from='2026-10-28T07:00:00.000001Z',until='2026-10-28T07:20:00.000001Z',audit={created_at:from,updated_at:from,row_version:'1'},rows=[];
const add=(table,row)=>rows.push({table,row});
add('platform_tenant',{id:tenant,code:'INDEPENDENT',state:'active',created_at:from,lifecycle_version:'1'});
add('tenant',{id:tenant,...audit,code:'INDEPENDENT',name:'独立本地教学租户',timezone:'UTC',status:'active'});
add('site',{id:site,tenant_id:tenant,...audit,code:'SITE-I',name:'独立站点',timezone:'UTC',status:'active'});
add('department',{id:department,tenant_id:tenant,...audit,site_id:site,parent_id:null,code:'D-I',name:'独立部门',status:'active'});
add('position',{id:position,tenant_id:tenant,...audit,code:'POSITION-I',revision_no:1,name:'独立身份',department_id:department,base_salary:null,standard_minutes:null,status:'active'});
for(const p of people){add('employee',{id:p.employeeId,tenant_id:tenant,...audit,code:'E-I-'+p.n,name:'本地合成自然人'+p.n,department_id:department,hired_on:null,left_on:null,status:'active'});add('user_account',{id:p.principalId,tenant_id:tenant,...audit,login_name:'independent.'+p.n,display_name:'本地账号'+p.n,employee_id:p.employeeId,identity_subject:p.identitySubject,status:'active'});}
add('user_account',{id:provisioner,tenant_id:tenant,...audit,login_name:'independent.provisioner',display_name:'本地服务',employee_id:null,identity_subject:'local-service:'+randomUUID(),status:'active'});
add('legal_entity',{id:randomUUID(),tenant_id:tenant,created_at:from,created_by:provisioner,version:'1',status:'active',code:'LEGAL-I',name:'独立合成法人',tax_id:null,functional_currency:'CNY'});
const plan={tenantId:tenant,provisionerId:provisioner,rows};
const configuration={configurationVersion:'LOCAL-AUTHORITY-IDENTITY-SETUP.1',profile:catalog.profile,stage:'identity_setup_only',modelSha256:Object.values(catalog.sourcePins)[0],catalogCanonicalSha256:sha(canon(catalog)),implementationSha256:sourceSHA,validFrom:from,validUntil:until,nonce:randomUUID(),intentDigest:sha(canon(plan)),identityPlan:plan,owners:people.map(({principalId,identitySubject,publicKeySpkiBase64})=>({principalId,identitySubject,publicKeySpkiBase64})),localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
const signed=c=>({configuration:c,signatureBase64:sign(null,Buffer.from(canon(c)),rootKey.privateKey).toString('base64')});
const envelope=signed(configuration);
const open=(c=configuration,now=()=>from)=>openCP({signedConfiguration:signed(c),trustedRootPublicKeySpkiBase64:rootKey.spki,expectedImplementationSHA256:sourceSHA,now});
function statements(c,keys=ownerKeys){return c.owners.map((o,i)=>{const statement={schemaVersion:'LOCAL-IDENTITY-OWNER-ATTESTATION.1',profile:c.profile,stage:c.stage,tenantId:c.identityPlan.tenantId,principalId:o.principalId,identitySubject:o.identitySubject,nonce:c.nonce,identityIntentDigest:c.intentDigest,validFrom:c.validFrom,validUntil:c.validUntil,localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};return {statement,signatureBase64:sign(null,Buffer.from(canon(statement)),keys[i].privateKey).toString('base64')};});}
const results=[];
const base=await open();const installed=base.host.installIdentity(base.host.installationCapability);const ownerStatements=statements(configuration),verified=await base.host.verifyIdentityOwnerStatements(base.host.installationCapability,ownerStatements);
assert.equal(installed.status,'installed');assert.equal(verified.status,'verified');
assert(verify(null,Buffer.from(canon(configuration)),rootKey.publicKey,Buffer.from(envelope.signatureBase64,'base64')));
results.push({name:'independent root signature/full11rows/two real RAM owner key baseline',matched:true,installed,verified,audit:base.host.inspectAudit()});
// WebCrypto accepts BER nonminimal length encodings of the same Ed25519 SPKI.
const der=Buffer.from(ownerKeys[0].spki,'base64');assert.equal(der[0],0x30);assert(der[1]<128);
const alternate=Buffer.concat([der.subarray(0,1),Buffer.from([0x81,der[1]]),der.subarray(2)]).toString('base64');
const normalized=b=>createPublicKey({key:Buffer.from(b,'base64'),type:'spki',format:'der'}).export({type:'spki',format:'der'}).toString('base64');
assert.notEqual(alternate,ownerKeys[0].spki);assert.equal(normalized(alternate),normalized(ownerKeys[0].spki));
const reuse=structuredClone(configuration);reuse.owners[1].publicKeySpkiBase64=alternate;
let reuseResult,reuseAudit=null,reuseError=null;
try{const cp=await open(reuse);cp.host.installIdentity(cp.host.installationCapability);reuseResult=await cp.host.verifyIdentityOwnerStatements(cp.host.installationCapability,statements(reuse,[ownerKeys[0],ownerKeys[0]]));reuseAudit=cp.host.inspectAudit();}catch(e){reuseError=String(e.message);}
results.push({name:'two owners reuse one actual Ed25519 key via accepted nonminimal SPKI encoding',expected:'constructor or owner verification rejects repeated actual key',matched:reuseResult?.status!=='verified',result:reuseResult??null,error:reuseError,signedConfiguration:signed(reuse),ownerStatements:statements(reuse,[ownerKeys[0],ownerKeys[0]]),sameCanonicalPublicKey:normalized(alternate)===normalized(ownerKeys[0].spki),audit:reuseAudit});
let cp,clockCalls=0,nested=null;cp=await open(configuration,()=>{clockCalls++;if(clockCalls===2)nested=cp.host.installIdentity(cp.host.installationCapability);return from;});
const outer=cp.host.installIdentity(cp.host.installationCapability),reentrantAudit=cp.host.inspectAudit(),installs=reentrantAudit.events.filter(e=>e.kind==='identity_setup_atomically_installed');
results.push({name:'clock callback reenters second install after outer nonce check',expected:'one atomic installation/readView for same nonce and intent',matched:installs.length===1,outer,nested,clockCalls,installEventCount:installs.length,audit:reentrantAudit});
// Controlled host fault, not an ordinary business caller mutation.
const failing=await open(),descriptor=Object.getOwnPropertyDescriptor(globalThis.crypto,'randomUUID');let allocationError;
Object.defineProperty(globalThis.crypto,'randomUUID',{configurable:true,value:()=>{throw Error('independent controlled UUID allocation failure');}});
try{failing.host.installIdentity(failing.host.installationCapability);}catch(e){allocationError=String(e.message);}finally{if(descriptor)Object.defineProperty(globalThis.crypto,'randomUUID',descriptor);else delete globalThis.crypto.randomUUID;}
const faultAudit=failing.host.inspectAudit(),faultRead=failing.reader.readTable(failing.host.collectorCapability,'tenant');
results.push({name:'UUID failure during atomic install must not expose unjournaled identity rows',expected:'no actual installed row visible after failure',matched:Object.keys(faultAudit.rows).length===0&&faultRead.status!=='available',allocationError,audit:faultAudit,collectorRead:faultRead});
assert.equal(sha(fs.readFileSync(sourcePath)),sourceSHA,'implementation changed during round');assert.equal(sha(fs.readFileSync(catalogPath)),sha(catalogBytes));
const output={scope:'Independent actual synthetic local identity control-plane runtime; external root below is a RAM-only teaching anchor, not enterprise trust or auth416 approval',sourceSHA256:sourceSHA,catalogFileSHA256:sha(catalogBytes),scriptSHA256:sha(fs.readFileSync(fileURLToPath(import.meta.url))),publicRootSpkiBase64:rootKey.spki,signedConfiguration:envelope,results,matched:results.filter(x=>x.matched).length,red:results.filter(x=>!x.matched).length,privateKeysIncluded:false,privateKeysWritten:false,localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false,auth416GenesisExecuted:false};
const out=path.join(here,`identity-independent-${randomUUID()}.json`);fs.writeFileSync(out,JSON.stringify(output,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({sourceSHA256:sourceSHA,checks:results.length,red:output.red,redNames:results.filter(x=>!x.matched).map(x=>x.name),output:out}));
