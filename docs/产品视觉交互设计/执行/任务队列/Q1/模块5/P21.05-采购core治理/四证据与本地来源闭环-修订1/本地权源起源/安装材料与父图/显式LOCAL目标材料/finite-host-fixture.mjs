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
const fixturePath=path.join(dir,'../../local-identity-setup-83ad2525-e0b9-447e-a45e-950f579932ed.json');
const archive=JSON.parse(fs.readFileSync(fixturePath));
const initial=archive.installedIdentityAudit.configuration.identityPlan;
const NOW='2026-10-28T06:00:00.000001Z',UNTIL='2026-10-28T07:00:00.000001Z';
const profile='LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1';
const checks=[];function test(name,fn){fn();checks.push({name,passed:true});}
export function fixture(){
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
