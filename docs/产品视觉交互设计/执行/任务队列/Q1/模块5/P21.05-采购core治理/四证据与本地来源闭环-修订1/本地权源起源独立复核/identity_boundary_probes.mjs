import fs from 'node:fs';import path from 'node:path';import {fileURLToPath,pathToFileURL} from 'node:url';import {createHash,generateKeyPairSync,sign,randomUUID} from 'node:crypto';import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));let root=here;while(!fs.existsSync(path.join(root,'HANDOFF.md')))root=path.dirname(root);
const src=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentity.js'),cat=path.join(path.dirname(src),'coreLocalAuthorityIdentityCatalog.json'),sha=x=>createHash('sha256').update(x).digest('hex'),sourceSHA=sha(fs.readFileSync(src));
const canon=x=>x===null||typeof x!=='object'?JSON.stringify(x):Array.isArray(x)?'['+x.map(canon).join(',')+']':'{'+Object.keys(x).sort().map(k=>JSON.stringify(k)+':'+canon(x[k])).join(',')+'}';
const first=JSON.parse(fs.readFileSync(path.join(here,'identity-independent-1161a4a2-1b80-44b0-9843-c09080e6dfc3.json'))),catalog=JSON.parse(fs.readFileSync(cat)),base=structuredClone(first.signedConfiguration.configuration);
base.implementationSha256=sourceSHA;base.catalogCanonicalSha256=sha(canon(catalog));
const rootPair=generateKeyPairSync('ed25519'),rootPublic=rootPair.publicKey.export({format:'der',type:'spki'}).toString('base64'),envelope=c=>({configuration:c,signatureBase64:sign(null,Buffer.from(canon(c)),rootPair.privateKey).toString('base64')});
const {openLocalAuthorityIdentityControlPlane:open}=await import(pathToFileURL(src));
const cases=[],row=(c,t)=>c.identityPlan.rows.find(x=>x.table===t).row;
async function planCase(name,fn,expected='rejected'){
 const c=structuredClone(base);fn?.(c);c.intentDigest=sha(canon(c.identityPlan));const e=envelope(c);let actual,error=null,audit=null;
 try{const cp=await open({signedConfiguration:e,trustedRootPublicKeySpkiBase64:rootPublic,expectedImplementationSHA256:sourceSHA,now:()=>c.validFrom});const installed=cp.host.installIdentity(cp.host.installationCapability);actual=installed.status;audit=cp.host.inspectAudit();}catch(e){actual='rejected';error=String(e.message);}
 cases.push({name,expected,actual,matched:actual===expected,error,signedConfiguration:e,audit});
}
await planCase('full independent11row plan',null,'installed');
await planCase('missing original department FK',c=>{c.identityPlan.rows=c.identityPlan.rows.filter(x=>x.table!=='department');});
await planCase('legal_entity creator points outside actual account set',c=>{row(c,'legal_entity').created_by=randomUUID();});
await planCase('legal_entity creator is owner instead of root-required provisioner',c=>{row(c,'legal_entity').created_by=c.owners[0].principalId;});
await planCase('employee department missing exact parent',c=>{row(c,'employee').department_id=randomUUID();});
await planCase('cross-tenant site',c=>{row(c,'site').tenant_id=randomUUID();});
await planCase('unregistered purchase table',c=>{c.identityPlan.rows.push({table:'purchase_request',row:{}});});
await planCase('unregistered IAM table',c=>{c.identityPlan.rows.push({table:'access_authority_control',row:{}});});
await planCase('unregistered extra column in owner raw',c=>{row(c,'employee').future_field=true;});
await planCase('missing original nullable column',c=>{delete row(c,'employee').left_on;});
await planCase('UUID column LF',c=>{row(c,'site').id+='\n';});
await planCase('raw bigint number is not canonical decimal string',c=>{row(c,'tenant').row_version=1;});
await planCase('raw bigint signed64 overflow',c=>{row(c,'tenant').row_version='9223372036854775808';});
await planCase('raw bigint zero violates original CHECK',c=>{row(c,'tenant').row_version='0';});
await planCase('integer boolean',c=>{row(c,'position').revision_no=true;});
await planCase('integer fraction',c=>{row(c,'position').revision_no=1.5;});
await planCase('integer signed32 overflow',c=>{row(c,'position').revision_no=2147483648;});
await planCase('position original positive revision CHECK',c=>{row(c,'position').revision_no=0;});
await planCase('numeric NaN',c=>{row(c,'position').base_salary='NaN';});
await planCase('numeric too many fractional digits',c=>{row(c,'position').base_salary='1.00001';});
await planCase('NUL text forbidden by raw JSONB boundary',c=>{row(c,'employee').name='a\0b';});
await planCase('varchar code max exceeded',c=>{row(c,'employee').code='x'.repeat(65);});
await planCase('calendar February30',c=>{row(c,'employee').hired_on='2026-02-30';});
await planCase('invalid UTC6 suffix',c=>{row(c,'employee').created_at=c.validFrom+'\n';});
await planCase('audit updated before created',c=>{row(c,'employee').updated_at='2026-10-28T06:59:59.999999Z';});
await planCase('future created row cannot commit identities',c=>{row(c,'employee').created_at='2026-10-28T07:00:00.000002Z';row(c,'employee').updated_at='2026-10-28T07:00:00.000002Z';},'incomplete');
await planCase('original employee status CHECK',c=>{row(c,'employee').status='future';});
await planCase('UUID-equivalent legal PK collision',c=>{const item=structuredClone(c.identityPlan.rows.find(x=>x.table==='legal_entity'));item.row.id=item.row.id.toUpperCase();item.row.code+='-OTHER';c.identityPlan.rows.push(item);});
await planCase('same employee identity via two owner accounts',c=>{const accounts=c.identityPlan.rows.filter(x=>x.table==='user_account'&&x.row.employee_id!==null);accounts[1].row.employee_id=accounts[0].row.employee_id;});
await planCase('same natural person subject via two owner accounts',c=>{c.owners[1].identitySubject=c.owners[0].identitySubject;const account=c.identityPlan.rows.find(x=>x.table==='user_account'&&x.row.id===c.owners[1].principalId);account.row.identity_subject=c.owners[0].identitySubject;});
await planCase('same exact SPKI key',c=>{c.owners[1].publicKeySpkiBase64=c.owners[0].publicKeySpkiBase64;});
await planCase('local simulation flags cannot become enterprise grant',c=>{c.productionExecutionAuthorized=true;});
const cp=await open({signedConfiguration:envelope(base),trustedRootPublicKeySpkiBase64:rootPublic,expectedImplementationSHA256:sourceSHA,now:()=>base.validFrom});cp.host.installIdentity(cp.host.installationCapability);
for(const [name,cap,expected]of [['clone collector',structuredClone(cp.host.collectorCapability),'unavailable'],['proxy collector',new Proxy(cp.host.collectorCapability,{}),'unavailable'],['install cap cannot read',cp.host.installationCapability,'unavailable']]){const actual=cp.reader.readTable(cap,'tenant');cases.push({name,expected,actual:actual.status,matched:actual.status===expected,result:actual});}
const other=await open({signedConfiguration:envelope(base),trustedRootPublicKeySpkiBase64:rootPublic,expectedImplementationSHA256:sourceSHA,now:()=>base.validFrom});const cross=other.reader.readTable(cp.host.collectorCapability,'tenant');cases.push({name:'cross control-plane collector',expected:'unavailable',actual:cross.status,matched:cross.status==='unavailable',result:cross});
const reads=catalog.tableOrder.map(table=>cp.reader.readTable(cp.host.collectorCapability,table));assert(reads.every(x=>x.status==='available'&&x.rows.length===x.rowCount&&x.rowCount===x.totalCount&&x.terminalCursor===null&&x.rows.every((r,i)=>canon(r)===x.rowBytes[i])));
for(const table of ['purchase_request','domain_draft','access_authority_control']){const result=cp.reader.readTable(cp.host.collectorCapability,table);cases.push({name:'collector scope excludes '+table,expected:'unavailable',actual:result.status,matched:result.status==='unavailable',result});}
assert.equal(sha(fs.readFileSync(src)),sourceSHA,'source drift');
const report={scope:'Independent synthetic signed plans/opaque capability/read-only scopes; new teaching RAM root is not enterprise anchor. Selected8table full shape/FK/CHECK boundaries only, not auth416 genesis.',sourceSHA256:sourceSHA,scriptSHA256:sha(fs.readFileSync(fileURLToPath(import.meta.url))),publicRootSpkiBase64:rootPublic,privateKeysWritten:false,privateKeysIncluded:false,cases,fullEightTablePages:reads,matched:cases.filter(x=>x.matched).length,red:cases.filter(x=>!x.matched).length};
const out=path.join(here,`identity-boundary-${randomUUID()}.json`);fs.writeFileSync(out,JSON.stringify(report,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({sourceSHA256:sourceSHA,cases:cases.length,red:report.red,redNames:cases.filter(x=>!x.matched).map(x=>x.name),output:out}));
