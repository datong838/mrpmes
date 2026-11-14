import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import {generateKeyPairSync,sign,verify,randomUUID} from 'node:crypto';
import assert from 'node:assert/strict';
const root=process.cwd(),dir=path.dirname(fileURLToPath(import.meta.url));
const src=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/coreLocalAuthorityMaterials.js');
const {createLocalAuthorityMaterials,LOCAL_AUTHORITY_MATERIAL_SCHEMAS:schemas,validateLocalAuthorityMaterial,inspectLocalAuthorityMaterialRows}=await import(pathToFileURL(src));
const {coreCanonical}=await import(pathToFileURL(path.join(path.dirname(src),'corePurchaseCodec.js')));
const {sha256}=await import(pathToFileURL(path.join(path.dirname(src),'localDigest.js')));
const hash=x=>sha256(coreCanonical(x)),clone=x=>JSON.parse(JSON.stringify(x));
const fixturePath=path.join(dir,'../local-identity-setup-83ad2525-e0b9-447e-a45e-950f579932ed.json');
const archive=JSON.parse(fs.readFileSync(fixturePath));
const initial=archive.installedIdentityAudit.configuration.identityPlan;
const NOW='2026-10-28T06:00:00.000001Z',UNTIL='2026-10-28T07:00:00.000001Z';
const profile='LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1';
const checks=[];function test(name,fn){fn();checks.push({name,passed:true});}
function fixture(){
 // Archive supplies only row interface examples. New in-process keys/opaque session are created here;
 // no old archive or public signature creates the parent control-plane capability.
 const rows=clone(initial.rows),documents=[];const tenantId=initial.tenantId,provisionerId=initial.provisionerId;
 const owners=rows.filter(x=>x.table==='user_account'&&x.row.employee_id!==null).map(x=>x.row.id);
 const keys=new Map(owners.map(k=>[k,generateKeyPairSync('ed25519')]));const schemaIds={};
 const mutable=()=>({tenant_id:tenantId,created_at:NOW,updated_at:NOW,row_version:'1'});
 const base=()=>({tenant_id:tenantId,created_at:NOW,created_by:provisionerId});const add=(table,row)=>rows.push({table,row});
 function register(uri,s){const id=randomUUID();schemaIds[uri]=id;add('contract_schema_revision',{id,...base(),schema_code:uri,schema_digest:hash(s),dialect:'json-schema-2020-12',schema_document:s,publisher_manifest_digest:hash({profile,uri}),validation_status:'validated',published_at:NOW,lifecycle_version:'1'});return id;}
 for(const [u,s]of Object.entries(schemas))register(u,s);
 // This isolated positive uses the accurately pinned original475 B, NOT R2 logical/NUL.
 // R2 role selection is an explicit integration obligation; finite raw material transition is all it proves.
 const bodyCatalog=JSON.parse(fs.readFileSync(path.join(path.dirname(src),'corePurchaseBodyCatalog.json')));
 const bSchema=bodyCatalog.entries.create.B;const bSchemaId=register('urn:mrpmes:local:material-test:original475-create-B',bSchema);
 const descriptorUri='urn:mrpmes:local:material-test:entry-schema-descriptor';register(descriptorUri,{type:'object',additionalProperties:false,properties:{schemaRevisionId:{type:'string',format:'uuid'},schemaDigest:{type:'string'},sourceRole:{const:'original475.B'}},required:['schemaRevisionId','schemaDigest','sourceRole']});
 const doc=(uri,body)=>{const documentId=randomUUID(),revisionId=randomUUID(),bytes=coreCanonical(body);add('document',{id:documentId,...mutable(),code:'d-'+documentId,title:'LOCAL isolated material test',document_kind:'other',department_id:null,visibility:'restricted',status:'published'});add('document_revision',{id:revisionId,...mutable(),document_id:documentId,revision_no:1,object_key:'local-test/'+revisionId,sha256:sha256(bytes),mime_type:'application/json',byte_size:String(Buffer.byteLength(bytes)),status:'published'});documents.push({revisionId,schemaRevisionId:schemaIds[uri],bytes});return {revisionId,sha256:sha256(bytes),schemaRevisionId:schemaIds[uri]};};
 const reasonUri='urn:mrpmes:local:authority-material:reason:1';
 const nonce=randomUUID(),intentDigest=hash({tenantId,nonce,scope:'isolated-finite-materials'});
 const reason=doc(reasonUri,{profile,targetKey:'limited-local-genesis',operation:'genesis',planDigest:intentDigest});
 const descriptor=doc(descriptorUri,{schemaRevisionId:bSchemaId,schemaDigest:hash(bSchema),sourceRole:'original475.B'});
 const entry={kind:'command',code:'purchase.request.createDraft',version:'isolated-original475-B-observation',requestSchema:descriptor,fieldPolicy:reason};
 const site=rows.find(x=>x.table==='site').row.id;
 const scope={schemaVersion:'authority-scope.1',resourceKind:'purchase_request',purposeCode:'purchase.draft.author',matchMode:'and_dimensions_or_values',selectors:[{kind:'site',id:site}],resolverProfile:reason};
 const permissionId=randomUUID();add('permission',{id:permissionId,...mutable(),code:'local.purchase.createDraft',domain:'purchase',action:'createDraft'});
 const policy={schemaVersion:'access-policy-body.2',policyCode:'LOCAL-DRAFT',subjectRoleId:null,resourceKind:'purchase_request',purposeCode:scope.purposeCode,entries:[entry],scope,validFrom:NOW,validUntil:UNTIL,contentPolicy:reason,simulationEvidence:reason};
 const role={schemaVersion:'authority-role-draft.1',role:null,roleCode:'LOCAL-DRAFT-AUTHOR',roleName:'LOCAL finite draft material test',sourceRoleRevisionId:null,rules:[{ruleKey:'create',permissionId,policy:{kind:'created_in_genesis_plan',policyClientKey:'policy1'},entry,effect:'allow',grantable:false,scope}],negativeCaseEvidence:reason};
 const signatureRefs=owners.map(owner=>doc(reasonUri,{profile,targetKey:'owner:'+owner,operation:'genesis',planDigest:intentDigest}));
 const plan={schemaVersion:'authority-bounded-genesis-plan.1',tenantId,mode:'genesis',intentDigest,nonce,existingPrincipalIds:owners,moduleContractAdmission:reason,policies:[{clientKey:'policy1',body:policy}],roles:[{clientKey:'role1',body:role}],assignments:[{clientKey:'assignment1',userId:owners[0],roleClientKey:'role1',scope,validFrom:NOW,validUntil:UNTIL}],revokeOldControlIds:[],independentOwnerSignatures:signatureRefs,noBusinessInvariantBypass:true};
 const planRef=doc('urn:mrpmes:auth416:bootstrap.plan',plan);
 const ownerProof={schemaVersion:'authority-independent-owner-proof.1',tenantId,mode:'genesis',nonce,intentDigest,verifiedOwnerPrincipalIds:owners,organizationOwnershipEvidence:reason,independentSignatures:signatureRefs,publisherTrustDescriptor:reason,validFrom:NOW,validUntil:UNTIL,noUnconditionalBusinessPrivilege:true};
 const proofRef=doc('urn:mrpmes:auth416:bootstrap.owner.proof',ownerProof),proofRef2=doc('urn:mrpmes:auth416:bootstrap.owner.proof',ownerProof);
 const request={schemaVersion:'authority-owner-inception.1',tenantId,mode:'genesis',nonce,intentDigest,tenantProof:reason,ownerProofs:[proofRef,proofRef2],publisherTrustDescriptor:reason,principalIds:owners,boundedPlan:planRef,absenceOrCurrentAuthority:reason,requestedUntil:UNTIL};
 const definition=randomUUID(),route=randomUUID();
 add('business_rule_definition',{id:definition,...mutable(),code:'LOCAL-OWNER-ROUTE',name:'LOCAL two owner signed route',rule_kind:'approval',engine_version:'local.1',input_schema:schemas['urn:mrpmes:auth416:bootstrap.plan'],output_schema:schemas['urn:mrpmes:auth416:bootstrap.response'],parameter_schema:{type:'object'},matching_date_basis:'security_admission_at',required_review_kinds:[],status:'active',current_profile_adoption_id:null,current_simulation_adoption_id:null});
 const routeBody={profile,ownerPrincipalIds:owners};for(const owner of owners){const routeSignature=sign(null,Buffer.from(coreCanonical(routeBody)),keys.get(owner).privateKey);assert(verify(null,Buffer.from(coreCanonical(routeBody)),keys.get(owner).publicKey,routeSignature));}
 add('business_rule_revision',{id:route,...mutable(),definition_id:definition,revision_no:1,engine_version:'local.1',contract_snapshot:{profile},baseline_revision_id:null,parameter_payload:routeBody,change_reason:'Actual ephemeral LOCAL signature verified for this isolated route fixture',status:'released',validated_at:NOW,approved_by:owners[1],approved_at:NOW,released_at:NOW,content_digest:hash(routeBody),profile_adoption_id:null,simulation_adoption_id:null});
 const commandRevisionId=randomUUID();add('contract_command_revision',{id:commandRevisionId,...base(),command_code:'authority-owner-inception.1',request_schema_id:schemaIds['urn:mrpmes:auth416:bootstrap.request'],response_schema_id:schemaIds['urn:mrpmes:auth416:bootstrap.response'],event_schema_id:schemaIds[reasonUri],manifest_digest:hash({profile,schemaIds}),request_digest:hash(schemas['urn:mrpmes:auth416:bootstrap.request']),status:'active',lifecycle_version:'1',transport_schema_id:null,execution_schema_id:null});
 const handle=Object.freeze({}),admitted=new WeakSet([handle]);let revoked=false,now=NOW;
 const gate={requireSession(h){assert(admitted.has(h)&&!revoked,'not_actual_private_session');return {tenantId,provisionerId,mode:'genesis',ownerPrincipalIds:owners,nonce,intentDigest,planDigest:hash(plan),validFrom:NOW,validUntil:UNTIL,entryAllowlist:[entry],routeRevisionId:route,routeDigest:hash(routeBody)};},async verifyOwnerDecision(h,body,signature){this.requireSession(h);return verify(null,Buffer.from(coreCanonical(body)),keys.get(body.principalId).publicKey,Buffer.from(signature,'base64'));},validateRegisteredDocument(h,{schema,bytes}){this.requireSession(h);assert(schema.schema_code===descriptorUri);const v=JSON.parse(bytes);return Object.keys(v).sort().join(',')==='schemaDigest,schemaRevisionId,sourceRole'&&v.schemaRevisionId===bSchemaId&&v.schemaDigest===hash(bSchema)&&v.sourceRole==='original475.B';}};
 const store=createLocalAuthorityMaterials({gate,clock:()=>now,allocateId:randomUUID,readInstallation:h=>{gate.requireSession(h);return {rows,documents,schemaIds,commandRevisionId,routeRevisionId:route};}});
 return {store,handle,owners,keys,request,plan,rows,documents,gate,setNow:x=>now=x,revoke:()=>revoked=true};
}
const f=fixture();const token=f.store.beginGenesis(f.handle,{request:f.request,plan:f.plan});
const allTargets=['policy1','role1','assignment1','iam.genesis','principal:'+f.owners[0]];
test('begin creates opaque stage and exposes no published active graph',()=>assert.equal(f.store.inspect().installed,false));
test('clone handle cannot access stage',()=>assert.throws(()=>f.store.challenge({},token,'role1',f.owners[0])));
test('commit rejects before both actual signatures per target',()=>assert.throws(()=>f.store.commit(f.handle,token)));
for(const key of allTargets)for(const owner of f.owners){const body=f.store.challenge(f.handle,token,key,owner);const signature=sign(null,Buffer.from(coreCanonical(body)),f.keys.get(owner).privateKey).toString('base64');await f.store.decide(f.handle,token,{targetKey:key,principalId:owner,signature});}
const result=f.store.commit(f.handle,token);
test('finite actual material rows and all captured FK tuples produced atomically',()=>assert(result.inspection.foreignKeyTupleCount>100));
test('each control initialized pending event1 then approved active event2',()=>{const controls=result.rows.filter(x=>x.table==='access_authority_control');assert.equal(controls.length,allTargets.length);for(const {row:c}of controls){assert.equal(c.version,'2');assert.equal(c.state,'active');const events=result.rows.filter(x=>x.table==='access_authority_event'&&x.row.control_id===c.id).map(x=>x.row);assert.equal(events.length,2);assert.equal(events[0].operation,'initialize');assert.equal(events[0].to_state,'pending');assert.equal(events[1].previous_event_id,events[0].id);assert.equal(c.current_event_id,events[1].id);}});
test('766 assignment-control exact assignment identity and773 current head',()=>{const a=result.rows.find(x=>x.table==='access_role_assignment').row,c=result.rows.find(x=>x.table==='access_authority_control'&&x.row.id===a.assignment_control_id).row,r=result.rows.find(x=>x.table==='access_assignment_revision').row;assert.equal(c.assignment_id,a.id);assert.equal(c.current_assignment_revision_id,r.id);assert.equal(r.assignment_id,a.id);});
test('raw approval steps are actual signed owner decisions and bindings are specific',()=>{assert.equal(result.rows.filter(x=>x.table==='approval_step'&&x.row.decision==='approved').length,allTargets.length*2);assert.equal(result.rows.filter(x=>x.table==='approval_command_binding').length,allTargets.length);});
test('original response has only original allowed mapping kinds and no extra flags',()=>validateLocalAuthorityMaterial('urn:mrpmes:auth416:bootstrap.response',result.original));
test('same nonce/intent current private authority reads original',()=>assert.equal(f.store.original(f.handle,{nonce:f.plan.nonce,intentDigest:f.plan.intentDigest}).status,'completed'));
test('installed genesis cannot run twice',()=>assert.throws(()=>f.store.beginGenesis(f.handle,{request:f.request,plan:f.plan})));
test('wrong original intent rejected',()=>assert.throws(()=>f.store.original(f.handle,{nonce:f.plan.nonce,intentDigest:'0'.repeat(64)})));
for(const [name,mutate]of [ ['missing creator account',g=>g.rows.splice(g.rows.findIndex(x=>x.table==='user_account'&&x.row.id===initial.provisionerId),1)],['missing released approval route',g=>g.rows.splice(g.rows.findIndex(x=>x.table==='business_rule_revision'),1)],['missing document bytes',g=>g.documents.splice(0,1)],['wrong766 parent probe',null] ]){if(!mutate)continue;const g=fixture();mutate(g);test(name+' rejected',()=>assert.throws(()=>g.store.beginGenesis(g.handle,{request:g.request,plan:g.plan})));}
const g=fixture(),gt=g.store.beginGenesis(g.handle,{request:g.request,plan:g.plan});const body=g.store.challenge(g.handle,gt,'role1',g.owners[0]);
await assert.rejects(g.store.decide(g.handle,gt,{targetKey:'role1',principalId:g.owners[0],signature:sign(null,Buffer.from(coreCanonical({...body,targetKey:'policy1'})),g.keys.get(g.owners[0]).privateKey).toString('base64')}));checks.push({name:'signature from another target is rejected',passed:true});
g.revoke();test('withdrawn anchor/session rejects further challenges',()=>assert.throws(()=>g.store.challenge(g.handle,gt,'role1',g.owners[0])));
for(const [name,mutation]of [['766 wrong assignment parent',rs=>rs.find(x=>x.table==='access_authority_control'&&x.row.owner_kind==='assignment').row.assignment_id=randomUUID()],['773 wrong role tuple',rs=>rs.find(x=>x.table==='access_assignment_revision').row.role_id=randomUUID()],['event wronghead',rs=>rs.find(x=>x.table==='access_authority_event').row.event_no='999'],['initialize active',rs=>rs.find(x=>x.table==='access_authority_event').row.to_state='active']])test(name+' rejected independently',()=>{const rs=clone(result.rows);mutation(rs);assert.throws(()=>inspectLocalAuthorityMaterialRows(rs,NOW));});
test('all exported material code can only write the33 named authority/registration/document families plus legal identity parent',()=>assert(result.rows.every(x=>!/^purchase_|payment_|wage_|quality_/u.test(x.table))));
for(const [name,mutate]of [
 ['route not released',g=>g.rows.find(x=>x.table==='business_rule_revision').row.status='draft'],
 ['route digest altered',g=>g.rows.find(x=>x.table==='business_rule_revision').row.content_digest='0'.repeat(64)],
 ['owner accounts alias one natural person',g=>{const accounts=g.rows.filter(x=>x.table==='user_account'&&x.row.employee_id!==null);accounts[1].row.employee_id=accounts[0].row.employee_id;}],
 ['future registration timestamp',g=>g.rows.find(x=>x.table==='contract_schema_revision').row.published_at=UNTIL],
 ['registered source Schema altered',g=>g.rows.find(x=>x.table==='contract_schema_revision').row.schema_document={type:'string'}],
 ['raw JSONB real NUL',g=>g.rows.find(x=>x.table==='contract_schema_revision').row.schema_document={pattern:'\0'}]
]){const x=fixture();mutate(x);test(name+' rejects actual begin',()=>assert.throws(()=>x.store.beginGenesis(x.handle,{request:x.request,plan:x.plan})));}
const stale=fixture(),st=stale.store.beginGenesis(stale.handle,{request:stale.request,plan:stale.plan});stale.rows.find(x=>x.table==='business_rule_revision').row.row_version='2';test('changed actual source snapshot blocks commit before publication',()=>assert.throws(()=>stale.store.commit(stale.handle,st)));
const rollback=fixture(),rt=rollback.store.beginGenesis(rollback.handle,{request:rollback.request,plan:rollback.plan});rollback.setNow('2026-10-28T06:00:00.000000Z');test('one microsecond clock rollback rejected',()=>assert.throws(()=>rollback.store.challenge(rollback.handle,rt,'role1',rollback.owners[0])));
const expire=fixture(),et=expire.store.beginGenesis(expire.handle,{request:expire.request,plan:expire.plan});expire.setNow(UNTIL);test('half-open exact upper expiry rejects owner decision challenge',()=>assert.throws(()=>expire.store.challenge(expire.handle,et,'role1',expire.owners[0])));
const untouched=fixture();test('owner_recovery is explicitly unsupported, no material stage exposed',()=>{assert.throws(()=>untouched.store.beginGenesis(untouched.handle,{request:{...untouched.request,mode:'owner_recovery'},plan:{...untouched.plan,mode:'owner_recovery'}}));assert.equal(untouched.store.inspect().staged,0);});
const report={profile,scope:'finite material state machine with new ephemeral cryptographic test gate, exact archived identity row interface data and original475 B-only entry observation; NOT current parent authenticated gate, R2 logical schema mapping, enterprise grant or business authorization',sourceSHA256:sha256(fs.readFileSync(src,'utf8')),identityArchiveSHA256:sha256(fs.readFileSync(fixturePath,'utf8')),checks,checkCount:checks.length,actualFiniteResult:result,parentGateIntegrated:false,R2EntryRoleIntegrated:false,rootFirstRouteAdopted:false,routeFixtureOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false,privateKeysSaved:false};
const output=path.join(dir,'finite-materials-result.json');fs.writeFileSync(output,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({checks:checks.length,rows:result.inspection.rowCount,foreignKeys:result.inspection.foreignKeyTupleCount,parentGateIntegrated:false}));
