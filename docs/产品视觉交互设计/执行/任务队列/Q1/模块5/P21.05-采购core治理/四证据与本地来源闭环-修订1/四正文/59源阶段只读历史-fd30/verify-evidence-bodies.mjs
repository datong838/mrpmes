import fs from 'node:fs';
import path from 'node:path';
import {fileURLToPath,pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
const here=path.dirname(fileURLToPath(import.meta.url));let root=here;while(!fs.existsSync(path.join(root,'HANDOFF.md')))root=path.dirname(root);
const dir=path.join(root,'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance');
const E=await import(pathToFileURL(path.join(dir,'corePurchaseEvidenceBodies.js')));
const C=await import(pathToFileURL(path.join(dir,'corePurchaseCodec.js')));
const H=await import(pathToFileURL(path.join(dir,'localDigest.js')));
const A=await import(pathToFileURL(path.join(dir,'corePurchaseAuthorCodec.js')));
const ROLE=await import(pathToFileURL(path.join(dir,'corePurchaseRoleRegistry.js')));
const roleCatalog=JSON.parse(fs.readFileSync(path.join(dir,'corePurchaseRoleCatalog.json'),'utf8'));
let registrationCounter=2000;const actualRegistry=ROLE.createPurchaseRoleRegistry({allocateId:()=>u(++registrationCounter)}),registrySnapshot=actualRegistry.inspectLocalRegistry(),actualCommand=actualRegistry.command('create');
const authorCatalog=JSON.parse(fs.readFileSync(path.join(dir,'corePurchaseAuthorCatalog.json'),'utf8'));
const source=JSON.parse(fs.readFileSync(path.join(dir,'corePurchaseSourceRowCatalog.json'),'utf8'));
const witness=JSON.parse(fs.readFileSync(path.join(root,'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/完整作者命令角色候选-修订2/物理接缝正反例/physical-positive-witness.json'),'utf8'));
const model=JSON.parse(fs.readFileSync(path.join(root,'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'),'utf8'));
const clone=x=>structuredClone(x);
function u(n){return 'b8800000-0000-4000-8000-'+String(n).padStart(12,'0');}
const now='2026-10-28T05:00:00.000001Z',tenant=u(1),actor=u(2),legal=u(3);
const B=clone(witness.actions.create.logical.originalBusiness);B.payload.lines=[B.payload.lines[2]];B.payload.lines[0].item.expectedVersion='1';B.payload.site.expectedVersion='1';
const L={...clone(witness.actions.create.logical),idempotencyKey:'LOCAL-FOUR-BODY-TEST-1',originalBusiness:B};
const frame={frameId:u(4),ownerId:u(5),epoch:'1',observedAt:now,tenantId:tenant,actorId:actor,legalEntityId:legal,site:clone(B.payload.site),purposeCode:'purchase.request.author',action:'create',logicalRequestDigest:H.sha256(C.coreCanonical(L))};
// This fixture is a named local CONTENT test, not a registered issuer/opaque
// owner or existing database. Each raw column is explicitly generated here.
function raw(table,idValue,values={}){
 const tableIndex=model.tables.findIndex(t=>t.name===table),def=model.tables[tableIndex],row={};
 for(const col of def.columns){let v;
  if(Object.hasOwn(values,col.name))v=values[col.name];
  else if(col.name==='id')v=idValue;
  else if(col.name==='tenant_id')v=tenant;
  else if(col.nullable)v=null;
  else if(col.type==='uuid')v=u(999);
  else if(col.type==='bigint')v='1';
  else if(col.type==='integer')v=1;
  else if(col.type==='boolean')v=false;
  else if(col.type==='timestamptz')v=now;
  else if(col.type==='date')v='2026-10-28';
  else if(col.type==='jsonb')v={};
  else if(col.type.startsWith('numeric'))v='1';
  else if(col.name.includes('digest'))v='1'.repeat(64);
  else if(col.name==='status')v='active';
  else v='local';
  row[col.name]=v;
 }
 const modelPointer='/tables/'+tableIndex;
 return {table,modelPointer,canonicalRowBytes:C.coreCanonical(row),rowDigest:C.coreDigest('input',{profile:'q1.purchase.source-row.candidate.1',table,modelPointer,row})};
}
const sets=E.PURCHASE_EVIDENCE_TABLES.map(table=>({table,read:{queryDigest:E.purchaseEvidenceSetQueryDigest(frame,table),observedAt:now,rowCount:0,totalCount:0,pageCount:1,terminalCursor:null},rows:[]}));
function add(table,idValue,values){const row=raw(table,idValue,values),set=sets.find(s=>s.table===table);set.rows.push(row);set.read.rowCount++;set.read.totalCount++;return row;}
add('tenant',tenant);add('site',frame.site.id);add('legal_entity',legal,{functional_currency:'CNY'});
add('employee',u(607));add('employee',u(608));add('user_account',actor,{employee_id:u(607),identity_subject:'local-content-case.actor-person'});add('user_account',u(102),{employee_id:u(608),identity_subject:'local-content-case.independent-policy-person'});
add('item',B.payload.lines[0].item.id,{item_kind:'spare',tracking_mode:'none',primary_uom_id:B.payload.lines[0].quantity.uomId});add('uom',B.payload.lines[0].quantity.uomId,{dimension:'count'});
const payload={schemaCode:'PurchaseAuthorDraftPolicyBody.local.1',family:'purchase.request',allowedCurrencies:['CNY'],ordinaryPurposeAllowed:true,productionPurposeAllowed:false,maxLines:20};
const contract={schemaCode:'PurchaseAuthorDraftPolicyContract.local.1',parameterSchemaCode:payload.schemaCode,parameterBodyDigest:H.sha256(C.coreCanonical(payload))};
add('business_rule_revision',B.payload.draftPolicyRevisionId,{parameter_payload:payload,contract_snapshot:contract,status:'released',content_digest:H.sha256(C.coreCanonical(payload)),validated_at:now,approved_by:u(102),approved_at:now,released_at:now});
add('rule_revision_control',u(100),{rule_revision_id:B.payload.draftPolicyRevisionId,phase:'released'});
add('business_rule_binding',u(101),{revision_id:B.payload.draftPolicyRevisionId,site_id:frame.site.id,legal_entity_id:legal,purpose_code:null,status:'active',starts_at:'2026-10-28T00:00:00.000000Z',ends_at:'2026-10-29T00:00:00.000000Z'});
const targets=[['site',frame.site.id],['item',B.payload.lines[0].item.id],['uom',B.payload.lines[0].quantity.uomId],['business_rule_revision',B.payload.draftPolicyRevisionId]];
for(const [i,[kind,obj]]of targets.entries())add('business_subject',u(200+i),{subject_kind:kind,object_id:obj});
const localRegistrations={schemaCode:E.PURCHASE_LOCAL_REGISTRY_CARRIER_CODE,frame:clone(frame),registryId:registrySnapshot.localRegistryId,registeredAt:now,schemas:registrySnapshot.schemas.map(s=>({...s,schemaDocumentBytes:C.coreCanonical(roleCatalog.resources[s.schemaCode])})),commands:clone(registrySnapshot.commands)};
const body={schemaCode:E.PURCHASE_EVIDENCE_CODES.source,frame,businessBytes:C.coreCanonical(B),logicalRequestBytes:C.coreCanonical(L),localRegistrations,sourceSets:sets,typedCells:[['parameter_payload',payload],['contract_snapshot',contract]].map(([column,value])=>({table:'business_rule_revision',rowId:B.payload.draftPolicyRevisionId,column,schemaCode:value.schemaCode,canonicalBodyBytes:C.coreCanonical(value)}))};
const results=[];
function check(name,input,assertion,code=E.PURCHASE_EVIDENCE_CODES.source){const actual=E.inspectPurchaseEvidenceBody(code,input);try{assertion(actual);}catch(e){console.error(name,JSON.stringify(actual));throw e;}results.push({name,actual});return actual;}
check('complete local source CONTENT positive, no issuer qualification',body,x=>{assert.equal(x.shapeValid,true);assert.equal(x.semanticConsistent,true);assert.deepEqual(x.gaps,[]);});
check('no top-level passed escape',{...body,passed:true},x=>assert.equal(x.shapeValid,false));
check('missing one of59 source sets',{...body,sourceSets:sets.slice(1)},x=>assert(x.gaps.some(g=>g.code==='all_59_sets_required')));
check('duplicate source set',{...body,sourceSets:[...sets.slice(1),sets[1]]},x=>assert.equal(x.semanticConsistent,false));
let bad=clone(body);bad.sourceSets[0].read.totalCount++;check('truncated terminal count',bad,x=>assert(x.gaps.some(g=>g.code==='read_not_terminal_full_count')));
bad=clone(body);bad.sourceSets[0].read.observedAt='2026-10-28T05:00:00.000002Z';check('one microsecond torn frame',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);bad.frame.logicalRequestDigest='2'.repeat(64);check('author localL cannot replace physical L',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);bad.typedCells=[];check('generic JSONB does not count as typed',bad,x=>assert(x.gaps.some(g=>g.code==='named_jsonb_body_missing')));
bad=clone(body);bad.typedCells[0].schemaCode='caller.unregistered';check('unknown typed JSONB consumer',bad,x=>assert(x.gaps.some(g=>g.code==='named_jsonb_consumer_not_implemented')));
bad=clone(body);bad.frame.site.expectedVersion='2';check('site version is observed not caller replaceable',bad,x=>assert.equal(x.semanticConsistent,false));
function changeRow(sourceBody,table,rowId,change){const set=sourceBody.sourceSets.find(s=>s.table===table),i=set.rows.findIndex(e=>JSON.parse(e.canonicalRowBytes).id===rowId),r=JSON.parse(set.rows[i].canonicalRowBytes);change(r);set.rows[i]=raw(table,r.id,r);}
bad=clone(body);changeRow(bad,'business_rule_revision',B.payload.draftPolicyRevisionId,r=>{r.approved_at=null;});check('unsupported old decoder CHECK now evaluated and rejects missing original approval',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);changeRow(bad,'business_rule_binding',u(101),r=>{r.purpose_code=frame.purposeCode;});check('purchase purpose cannot be invented in original161 seven-value binding enum',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);changeRow(bad,'legal_entity',legal,r=>{r.status='inactive';});check('repaired first red: current legal entity inactive',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);const scaleB=JSON.parse(bad.businessBytes);scaleB.payload.lines[0].quantity.value='2.11';bad.businessBytes=C.coreCanonical(scaleB);const scaleL=JSON.parse(bad.logicalRequestBytes);scaleL.originalBusiness=scaleB;bad.logicalRequestBytes=C.coreCanonical(scaleL);bad.frame.logicalRequestDigest=H.sha256(bad.logicalRequestBytes);check('actual UOM scale rejects excessive exact fractional quantity',bad,x=>assert(x.issues.some(i=>i.code==='quantity_exceeds_actual_uom_scale')));
let getterCalls=0;const accessor={...body};Object.defineProperty(accessor,'passed',{enumerable:true,get(){getterCalls++;return true;}});check('accessor refused without execution',accessor,x=>{assert.equal(x.shapeValid,false);assert.equal(getterCalls,0);});
bad=clone(body);bad.businessBytes='{"businessDate":"2026-10-27","businessDate":"2026-10-27"}';check('duplicate JSON business keys rejected',bad,x=>assert.equal(x.semanticConsistent,false));
const supplierSource=clone(body),supplierId=u(350),supplierB=JSON.parse(supplierSource.businessBytes);supplierB.payload.lines[0].requestedSupplier={id:supplierId,expectedVersion:'1'};supplierSource.businessBytes=C.coreCanonical(supplierB);const supplierL=JSON.parse(supplierSource.logicalRequestBytes);supplierL.originalBusiness=supplierB;supplierSource.logicalRequestBytes=C.coreCanonical(supplierL);supplierSource.frame.logicalRequestDigest=H.sha256(supplierSource.logicalRequestBytes);
supplierSource.localRegistrations.frame=clone(supplierSource.frame);
for(const [table,idValue,values]of [['business_partner',supplierId,{supplier_enabled:true,currency_code:'CNY',payment_terms_days:30}],['business_subject',u(351),{subject_kind:'business_partner',object_id:supplierId}]]){const set=supplierSource.sourceSets.find(s=>s.table===table);set.rows.push(raw(table,idValue,values));set.read.rowCount++;set.read.totalCount++;}
check('59th business_partner original13 full row supplier positive',supplierSource,x=>{assert.equal(x.semanticConsistent,true);assert.deepEqual(x.gaps,[]);});
bad=clone(supplierSource);changeRow(bad,'business_partner',supplierId,r=>{r.supplier_enabled=false;});check('supplier flag alone false rejects actual requestedSupplier',bad,x=>assert.equal(x.semanticConsistent,false));
for(const input of [null,{},[],{...body,frame:{...frame,epoch:'1\n'}},{...body,frame:{...frame,observedAt:'2026-02-30T00:00:00.000000Z'}}])check('closed/date/integer negative',input,x=>assert.equal(x.shapeValid,false));
const resolutions=[{path:'/site',lineKey:null,role:'site',targetKind:'site',referenceMode:'cas',objectId:frame.site.id,expectedVersion:'1',subjectId:u(200)},{path:'/draftPolicyRevisionId',lineKey:null,role:'draftPolicyRevision',targetKind:'business_rule_revision',referenceMode:'immutable_identity',objectId:B.payload.draftPolicyRevisionId,expectedVersion:null,subjectId:u(203)},{path:'/lines/0/item',lineKey:'C',role:'item',targetKind:'item',referenceMode:'cas',objectId:B.payload.lines[0].item.id,expectedVersion:'1',subjectId:u(201)},{path:'/lines/0/quantity/uomId',lineKey:'C',role:'quantityUom',targetKind:'uom',referenceMode:'cas',objectId:B.payload.lines[0].quantity.uomId,expectedVersion:'1',subjectId:u(202)}];
const refs={schemaCode:E.PURCHASE_EVIDENCE_CODES.references,frame,source:body,resolutions};
check('reference full set positive',refs,x=>{assert.equal(x.semanticConsistent,true);assert.deepEqual(x.gaps,[]);},refs.schemaCode);
check('missing referenced line obligation',{...refs,resolutions:resolutions.slice(1)},x=>assert.equal(x.semanticConsistent,false),refs.schemaCode);
bad=clone(refs);bad.resolutions[0].subjectId=u(201);check('wrong true subject',bad,x=>assert.equal(x.semanticConsistent,false),refs.schemaCode);
bad=clone(refs);bad.resolutions[1].referenceMode='cas';bad.resolutions[1].expectedVersion='1';check('immutable policy cannot self-approve via CAS',bad,x=>assert.equal(x.semanticConsistent,false),refs.schemaCode);
const auth={schemaCode:E.PURCHASE_EVIDENCE_CODES.authorization,frame,source:body,fieldPaths:['/businessDate','/payload','/reason'],requestSchemaRevisionId:actualCommand.roles.logical.schemaRevisionId,entryVersion:'Q1-PURCHASE-AUTHOR.local.1'};
check('no IAM rows -> explicit gap, never caller granted',auth,x=>{assert.equal(x.shapeValid,true);assert(x.gaps.some(g=>g.code==='current_iam_no_exact_allow'));},auth.schemaCode);
check('grant boolean cannot authorize',{...auth,granted:true},x=>assert.equal(x.shapeValid,false),auth.schemaCode);
const authSource=clone(body),authFrame=clone(frame),roleId=u(601),assignmentId=u(602),assignmentControl=u(603),roleRevision=u(604),scopeId=u(605),policyId=u(606),employee=u(607),roleControl=u(608),userRole=u(609),job=u(610);
const from='2026-10-28T00:00:00.000000Z',until='2026-10-29T00:00:00.000000Z';
function authAdd(table,idValue,values){const row=raw(table,idValue,values),set=authSource.sourceSets.find(s=>s.table===table);if(set.rows.some(r=>JSON.parse(r.canonicalRowBytes).id===idValue))return row;set.rows.push(row);set.read.rowCount++;set.read.totalCount++;return row;}
authAdd('employee',employee);authAdd('user_account',actor,{employee_id:employee});
authAdd('access_role_assignment',assignmentId,{user_role_id:userRole,user_id:actor,role_id:roleId,assignment_control_id:assignmentControl,scope_revision_id:scopeId,validity_mode:'finite',valid_from:from,valid_until:until});
function control(idValue,ownerKind,values){return authAdd('access_authority_control',idValue,{owner_kind:ownerKind,state:'active',domain_code:null,principal_user_id:null,role_id:null,policy_revision_id:null,assignment_id:null,delegation_id:null,emergency_request_id:null,emergency_grant_id:null,current_role_revision_id:null,current_assignment_revision_id:null,...values});}
control(assignmentControl,'assignment',{assignment_id:userRole,current_assignment_revision_id:assignmentId});control(roleControl,'role',{role_id:roleId,current_role_revision_id:roleRevision});control(u(620),'tenant_domain',{domain_code:'purchase'});control(u(621),'principal',{principal_user_id:actor});control(u(622),'policy',{policy_revision_id:policyId});
authAdd('access_role_revision',roleRevision,{role_id:roleId,role_control_id:roleControl});
const scopeBody={schemaCode:'PurchaseAuthorFieldScope.local.1',tenantId:tenant,legalEntityId:legal,siteId:frame.site.id,purposeCode:frame.purposeCode,actionCodes:['purchase.request.createDraft'],fieldPaths:clone(auth.fieldPaths)};
authAdd('access_policy_revision',policyId,{status:'active',subject_role_id:roleId,resource_kind:'domain_draft',action_code:'purchase.request.createDraft',field_purpose:frame.purposeCode,scope_schema:scopeBody,valid_from:from,valid_to:until});
authSource.typedCells.push({table:'access_policy_revision',rowId:policyId,column:'scope_schema',schemaCode:scopeBody.schemaCode,canonicalBodyBytes:C.coreCanonical(scopeBody)});
authAdd('access_scope_revision',scopeId,{resource_kind:'domain_draft',purpose_code:frame.purposeCode,selector_count:1,match_mode:'and_dimensions_or_values'});
authAdd('access_scope_selector',u(612),{scope_revision_id:scopeId,selector_kind:'site',site_id:frame.site.id});
authAdd('access_role_rule',u(613),{role_revision_id:roleRevision,role_id:roleId,policy_revision_id:policyId,scope_revision_id:scopeId,resource_kind:'domain_draft',purpose_code:frame.purposeCode,entry_kind:'command',entry_code:'purchase.request.createDraft',entry_version:auth.entryVersion,request_schema_revision_id:auth.requestSchemaRevisionId,rule_effect:'allow',grantable:false});
authAdd('employment_assignment',job,{employee_id:employee,assignment_kind:'primary',legal_entity_id:legal,effective_from_at:from,effective_to_at:until});authAdd('employment_assignment_scope',u(614),{assignment_id:job,legal_entity_id:legal,site_id:frame.site.id,status:'active',effective_from_at:from,effective_to_at:until});
const completeAuth={...auth,source:authSource};
check('local seven-set current authorization CONTENT positive',completeAuth,x=>{assert.equal(x.semanticConsistent,true);assert.deepEqual(x.gaps,[]);},auth.schemaCode);
bad=clone(completeAuth);bad.fieldPaths=['/payload'];check('caller cannot weaken required field-purpose projection',bad,x=>assert.equal(x.semanticConsistent,false),auth.schemaCode);
function mutateAuthRow(value,table,rowId,change){const set=value.source.sourceSets.find(s=>s.table===table),i=set.rows.findIndex(e=>JSON.parse(e.canonicalRowBytes).id===rowId),r=JSON.parse(set.rows[i].canonicalRowBytes);change(r);set.rows[i]=raw(table,r.id,r);}
bad=clone(completeAuth);mutateAuthRow(bad,'access_role_rule',u(613),r=>{r.rule_effect='deny';r.grantable=false;});check('deny rule overrides allow path',bad,x=>assert(x.issues.some(i=>i.code==='current_iam_deny')),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'access_role_assignment',assignmentId,r=>{r.valid_until=now;});check('exact microsecond exclusive until boundary',bad,x=>assert(x.gaps.some(g=>g.code==='current_iam_no_exact_allow')),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'access_authority_control',u(621),r=>{r.state='revoked';});check('principal revoked cannot regain by grant bool',bad,x=>assert(x.gaps.some(g=>g.code==='current_iam_no_exact_allow')),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'access_authority_control',u(621),r=>{r.role_id=roleId;});check('modern authority root cannot carry two owners',bad,x=>assert.equal(x.semanticConsistent,false),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'access_role_rule',u(613),r=>{r.role_id=u(699);});check('independent repair: role-rule exact revision and role tuple',bad,x=>assert(x.issues.some(i=>i.code==='role_rule_role_revision_composite_parent')),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'access_role_revision',roleRevision,r=>{r.role_control_id=u(621);});check('independent repair: role revision cannot point at principal control',bad,x=>assert(x.issues.some(i=>i.code==='role_revision_role_control_composite_parent')),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'employment_assignment_scope',u(614),r=>{r.position_id=u(699);});check('independent repair: assignment legal position composite tuple',bad,x=>assert(x.issues.some(i=>i.code==='employment_scope_assignment_legal_position_composite_parent')),auth.schemaCode);
bad=clone(completeAuth);mutateAuthRow(bad,'access_role_rule',u(613),r=>{r.rule_effect='deny';r.grantable=false;});mutateAuthRow(bad,'access_policy_revision',policyId,r=>{r.scope_schema.fieldPaths=['/payload'];});bad.source.typedCells.find(c=>c.table==='access_policy_revision'&&c.rowId===policyId).canonicalBodyBytes=C.coreCanonical({...scopeBody,fieldPaths:['/payload']});check('independent repair: deny for any requested field applies',bad,x=>assert(x.issues.some(i=>i.code==='current_iam_deny')),auth.schemaCode);
const physicalAssembly={profile:'PurchaseAuthorDeferredPhysicalAssembly.local.1',phase:'after_four_evidence_issuance',commandRevisionId:actualCommand.commandRevisionId,schemaRoles:Object.fromEntries(Object.entries(actualCommand.roles).map(([role,s])=>[role,{schemaCode:s.schemaCode,schemaRevisionId:s.schemaRevisionId}])),receiptId:u(703),snapshotId:u(704),executionBindingId:u(705),outboxId:u(706),logicalRequestDigest:frame.logicalRequestDigest,completedAtSource:'final_server_clock',evidenceSource:'same_frame_atomic_issued_four_DocRefs',finalRows:['command_receipt','command_receipt_snapshot','command_execution_binding','outbox_event'],finalDocuments:['business_result','source_used'],finalValidation:'exact_registered_Schema_bytes_digests_full_members_before_atomic_publish'};
const plan={schemaCode:E.PURCHASE_EVIDENCE_CODES.writePlan,frame,source:body,references:refs,writes:[],businessResultBytes:'{}',physicalAssembly,draftId:u(500),revisionId:u(501)};
check('empty atomic plan cannot pass',plan,x=>assert.equal(x.semanticConsistent,false),plan.schemaCode);
const writeSource=clone(authSource),bodySchemaId=u(700),lineSchemaId=u(701),commandId=actualCommand.commandRevisionId,receiptId=u(703),snapshotId=u(704),bindingId=u(705),eventId=u(706),subjectId=u(707),stateEventId=u(708),lineId=u(709);
for(const [file,schemaId]of [['body.local.schema.json',bodySchemaId],['line.local.schema.json',lineSchemaId]]){
 const entry=authorCatalog.entries[file],set=writeSource.sourceSets.find(s=>s.table==='contract_schema_revision');
 set.rows.push(raw('contract_schema_revision',schemaId,{schema_code:entry.pin.code,schema_digest:entry.pin.schemaDigest,dialect:'json-schema-2020-12',schema_document:entry.schema,validation_status:'validated',published_at:now}));set.read.rowCount++;set.read.totalCount++;
 writeSource.typedCells.push({table:'contract_schema_revision',rowId:schemaId,column:'schema_document',schemaCode:entry.pin.code,canonicalBodyBytes:C.coreCanonical(entry.schema)});
}
const writeRefs={...refs,source:writeSource},writePlan={...plan,source:writeSource,references:writeRefs};
function write(table,idValue,values){const after=raw(table,idValue,values);writePlan.writes.push({table,operation:'insert',before:null,after});return JSON.parse(after.canonicalRowBytes);}
const T=B.payload, lineProjection={lineSchema:{code:authorCatalog.schemaPins.lineCode,digest:authorCatalog.schemaPins.lineDigest},clientLineKey:'C',lineKind:'flat',linePayload:T.lines[0]},logicalRefs=resolutions.map(({path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion})=>({path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion}));
const content={schemaPins:authorCatalog.schemaPins,tenantId:tenant,legalEntityId:legal,businessDate:B.businessDate,T,lines:[lineProjection],references:logicalRefs},contentDigest=A.purchaseAuthorDigest('content',content);
write('domain_draft',writePlan.draftId,{draft_kind:'purchase.request',create_key:L.idempotencyKey,creator_id:actor,current_revision_id:writePlan.revisionId,version:'1',state:'draft',converted_receipt_id:null});
write('domain_draft_revision',writePlan.revisionId,{draft_id:writePlan.draftId,revision_no:1,command_revision_id:commandId,schema_revision_id:bodySchemaId,previous_revision_id:null,payload:T,content_digest:contentDigest,legal_entity_id:legal,business_date:B.businessDate});
write('domain_draft_line',lineId,{draft_revision_id:writePlan.revisionId,client_line_key:'C',line_no:1,schema_revision_id:lineSchemaId,line_payload:T.lines[0],line_digest:A.purchaseAuthorDigest('line',lineProjection),line_kind:'flat',parent_line_id:null,parent_line_kind:null});
for(const [i,ref]of resolutions.entries())write('domain_draft_reference',u(720+i),{draft_revision_id:writePlan.revisionId,draft_line_id:ref.lineKey===null?null:lineId,reference_path:ref.path,reference_kind:ref.role,subject_id:ref.subjectId,expected_version:ref.expectedVersion,purpose:frame.purposeCode,target_kind:ref.targetKind,reference_mode:ref.referenceMode,content_schema_revision_id:null,content_digest:null});
write('business_subject',subjectId,{subject_kind:'domain_draft',object_id:writePlan.draftId});write('business_state_event',stateEventId,{subject_id:subjectId,sequence_no:'1'});
const br={draftId:writePlan.draftId,draftVersion:'1',currentRevisionId:writePlan.revisionId,contentDigest,formalObjectsCreated:false,committedBusinessObjects:writePlan.writes.filter(w=>['domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference'].includes(w.table)).map(w=>{const r=JSON.parse(w.after.canonicalRowBytes);return {objectType:w.table,objectKey:{tenant_id:tenant,id:r.id},...(w.table==='domain_draft'?{versionKind:'physical_column',version:'1',versionColumn:'version'}:{versionKind:'no_independent_version'})};}),authorRevision:'Q1-PURCHASE-AUTHOR.local.1',action:'create',bodySchemaRevisionId:bodySchemaId,lineSchemaRevisionId:lineSchemaId,scopeDigest:E.derivePurchaseEvidenceScopeDigest(writeSource)};
writePlan.businessResultBytes=C.coreCanonical(br);
check('complete planned raw write set positive',writePlan,x=>{assert.equal(x.shapeValid,true);assert.equal(x.semanticConsistent,true);assert.deepEqual(x.gaps,[]);},plan.schemaCode);
bad=clone(writePlan);bad.writes=bad.writes.filter(w=>w.table!=='domain_draft_line');check('missing one stable line rejected',bad,x=>assert.equal(x.semanticConsistent,false),plan.schemaCode);
bad=clone(writePlan);delete bad.physicalAssembly;check('physical obligation cannot be omitted',bad,x=>assert.equal(x.shapeValid,false),plan.schemaCode);
bad=clone(writePlan);bad.physicalAssembly.finalExecution={writePlanDigest:'f'.repeat(64)};check('final self-referential E forbidden in phase1 plan',bad,x=>assert.equal(x.shapeValid,false),plan.schemaCode);
bad=clone(writePlan);bad.references.resolutions.reverse();check('reference full set still requires original traversal',bad,x=>assert.equal(x.semanticConsistent,false),plan.schemaCode);
bad=clone(writePlan);const historicalEvent=raw('business_state_event',stateEventId,{subject_id:u(200),sequence_no:'1'}),historySet=bad.source.sourceSets.find(s=>s.table==='business_state_event');historySet.rows.push(historicalEvent);historySet.read.rowCount++;historySet.read.totalCount++;bad.references.source=clone(bad.source);check('known prior state-event PK cannot be inserted again',bad,x=>assert(x.issues.some(i=>i.code==='known_existing_insert_pk_conflict')),plan.schemaCode);
bad=clone(writePlan);let closedResult=JSON.parse(bad.businessResultBytes);closedResult.committedBusinessObjects[0].objectKey.hidden='extra';bad.businessResultBytes=C.coreCanonical(closedResult);check('committed metadata is closed at nested objectKey',bad,x=>assert(x.issues.some(i=>i.code==='committed_object_closed_shape')),plan.schemaCode);
check('unknown schema code',body,x=>assert.equal(x.shapeValid,false),'unknown');
bad=clone(body);bad.localRegistrations.schemas.pop();check('runtime carrier exact 14 actual Schema members required',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);bad.localRegistrations.commands[1]=clone(bad.localRegistrations.commands[0]);check('two create declarations cannot replace exact create and revise',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);bad.localRegistrations.schemas[0].schemaDocumentBytes='{}';check('actual Schema document cannot be replaced by matching caller label',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);bad.localRegistrations.frame.epoch='2';check('local registry carrier is same actual source frame',bad,x=>assert.equal(x.semanticConsistent,false));
bad=clone(body);bad.localRegistrations.physical161SchemaMirrorCompatible=true;check('physical JSONB compatibility cannot be self reported',bad,x=>assert.equal(x.shapeValid,false));
bad=clone(writePlan);bad.physicalAssembly.commandRevisionId=u(702);check('teaching command UUID cannot replace actual registered command',bad,x=>assert.equal(x.semanticConsistent,false),plan.schemaCode);
const schemaFiles=[];
for(const [code,schema]of Object.entries({...E.PURCHASE_EVIDENCE_SCHEMAS,...E.PURCHASE_EVIDENCE_TYPED_SCHEMAS})){
 const filename=code+'.schema.json',text=JSON.stringify({$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:mrpmes:local:'+code,...schema},null,2)+'\n';schemaFiles.push(filename);
 if(process.argv.includes('--check'))assert.equal(fs.readFileSync(path.join(here,filename),'utf8'),text);else fs.writeFileSync(path.join(here,filename),text);
}
const fixtureText=JSON.stringify({scope:'named local CONTENT fixture; not store registration/issuer/opaque owner or database',currentSource:writeSource,referenceResolution:writeRefs,authorization:{...completeAuth,source:writeSource},atomicWritePlan:writePlan},null,2)+'\n';
const reportText=JSON.stringify({tests:results.length,results,schemaFiles,formalBusinessEffect:false,issuerQualificationTested:false},null,2)+'\n';
for(const [filename,text]of [['具名本地正文测试输入.json',fixtureText],['程序正反例结果.json',reportText]])if(process.argv.includes('--check'))assert.equal(fs.readFileSync(path.join(here,filename),'utf8'),text);else fs.writeFileSync(path.join(here,filename),text);
console.log(JSON.stringify({tests:results.length,checkMode:process.argv.includes('--check')}));
