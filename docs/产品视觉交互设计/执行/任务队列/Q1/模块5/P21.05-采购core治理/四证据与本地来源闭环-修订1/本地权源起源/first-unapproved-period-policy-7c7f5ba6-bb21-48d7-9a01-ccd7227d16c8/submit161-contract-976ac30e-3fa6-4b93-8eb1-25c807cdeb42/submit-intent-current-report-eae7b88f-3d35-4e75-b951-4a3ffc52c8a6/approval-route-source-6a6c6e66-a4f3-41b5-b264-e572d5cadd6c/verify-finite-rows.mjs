import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {pathToFileURL} from 'node:url';
const D=fs.readFileSync('/tmp/m5-approval-row-source-dir','utf8'),S=fs.readFileSync('/tmp/m5-approval-row-product-dir','utf8'),m=await import(pathToFileURL(path.join(S,'corePurchaseSubmitApprovalRows.js'))),{coreCanonical}=await import(pathToFileURL(path.join(S,'corePurchaseCodec.js'))),C=m.PURCHASE_SUBMIT_APPROVAL_ROW_CATALOG;
let seq=1;const uid=()=>`00000000-0000-4000-8000-${String(seq++).padStart(12,'0')}`,at='2026-10-29T00:00:00.000000Z';
function row(table){const t=C.tables[table],r=Object.fromEntries(t.definition.columns.map(c=>[c.name,c.nullable?null:c.type==='uuid'?uid():c.type==='bigint'?'1':c.type==='integer'?1:c.type==='boolean'?true:c.type==='jsonb'?{}:c.type==='bytea'?'\\x01':c.type.startsWith('timestamp')?at:c.type==='date'?'2026-10-29':c.type.startsWith('numeric')?'1':c.name.endsWith('digest')||c.type==='char(64)'?'a'.repeat(64):'finite-shape']));for(const g of t.generated)if(g.finiteEvaluationSupported)r[g.column]=g.constant;return r;}
const samples={};
samples.approval_instance={...row('approval_instance'),status:'pending'};
samples.approval_step={...row('approval_step'),decision:'pending'};
samples.approval_command_binding={...row('approval_command_binding'),state:'active',starts_at:at,expires_at:'2026-10-29T00:15:00.000000Z',draft_revision_id:uid(),dependency_snapshot_id:uid(),validation_report_id:uid(),validation_outcome:'passed'};
samples.business_rule_definition={...row('business_rule_definition'),rule_kind:'approval',matching_date_basis:'event_date',status:'active',required_review_kinds:[]};
samples.business_rule_revision={...row('business_rule_revision'),status:'draft'};
samples.approval_route_node={...row('approval_route_node'),approver_role_id:null,approver_user_id:uid()};
samples.rule_definition_profile_adoption=row('rule_definition_profile_adoption');
samples.rule_definition_simulation_adoption=row('rule_definition_simulation_adoption');
samples.rule_capability_profile_revision={...row('rule_capability_profile_revision'),purpose:'validation',parameter_family:'route_required',allowed_rule_kinds:['approval']};
samples.rule_simulation_profile_revision={...row('rule_simulation_profile_revision'),purpose:'business_simulation',allowed_rule_kinds:['approval']};
const results=[],inputs=[];function test(name,table,change,expected){const r=structuredClone(samples[table]);change(r);const actual=m.inspectPurchaseSubmitApprovalRow(table,r);results.push({name,expected,actual:actual.decoded,issues:actual.issues,unresolvedChecks:actual.unresolvedChecks,typedJsonbPending:actual.typedJsonbPending,qualified:actual.qualified});inputs.push({name,table,row:r,expected,jsDecoded:actual.decoded});if(actual.decoded!==expected)throw Error(name+': '+JSON.stringify(actual));return actual;}
let error=null;try{
for(const t of Object.keys(samples))test('synthetic_complete_'+t,t,()=>{},true);
test('missing_column','approval_step',r=>delete r.subject_row_version,false);
test('extra_column','approval_step',r=>r.passed=true,false);
test('wrong_enum','approval_step',r=>r.decision='approve',false);
test('step_zero','approval_step',r=>r.step_no=0,false);
test('row_version_zero','approval_instance',r=>r.row_version='0',false);
test('bigint_number','approval_step',r=>r.subject_row_version=1,false);
test('bigint_overflow','approval_step',r=>r.subject_row_version='9223372036854775808',false);
test('nonUTC6','approval_step',r=>r.created_at='2026-10-29T00:00:00Z',false);
test('calendar_invalid','approval_step',r=>r.created_at='2026-02-30T00:00:00.000000Z',false);
test('NUL','approval_step',r=>r.comment='a\u0000b',false);
test('route_XOR_both_NULL','approval_route_node',r=>r.approver_user_id=null,false);
test('route_XOR_both_present','approval_route_node',r=>r.approver_role_id=uid(),false);
test('released_missing_approver','business_rule_revision',r=>{r.status='released';r.validated_at=at;r.approved_at=at;r.content_digest='a'.repeat(64);r.released_at=at;},false);
test('binding_report_but_NULL_draft','approval_command_binding',r=>r.draft_revision_id=null,false);
test('binding_report_but_NULL_snapshot','approval_command_binding',r=>r.dependency_snapshot_id=null,false);
test('adoption_NULL_strong_execution','rule_definition_simulation_adoption',r=>r.execution_id=null,false);
test('adoption_NULL_profile','rule_definition_profile_adoption',r=>r.profile_revision_id=null,false);
test('adoption_wrong_generated_kind','rule_definition_profile_adoption',r=>r.formal_subject_kind='domain_draft',false);
test('simulation_previous_self_casefold','rule_definition_simulation_adoption',r=>{r.id='aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa';r.previous_adoption_id=r.id.toUpperCase();},false);
test('profile_empty_allowed_kinds','rule_capability_profile_revision',r=>r.allowed_rule_kinds=[],false);
const pending=test('typed_json_object_is_not_contract_qualification','business_rule_revision',()=>{},true);if(!pending.typedJsonbPending.length||pending.qualified)throw Error('typed JSON falsely qualified');
const arbitrary=test('well_shaped_foreign_UUID_is_not_parent_proof','approval_step',r=>r.instance_id=uid(),true);if(arbitrary.foreignKeysQualified)throw Error('FK falsely qualified');
for(const value of [null,[],1,'x']){const a=m.inspectPurchaseSubmitApprovalRow('business_rule_revision',value);results.push({name:'non_object_'+JSON.stringify(value),expected:false,actual:a.decoded,issues:a.issues});if(a.decoded)throw Error('non-object passed');}
const table='approval_step',r=samples[table],b=coreCanonical(r),e={table,modelPointer:C.tables[table].pointer,canonicalRowBytes:b,rowDigest:m.purchaseSubmitApprovalRowDigest(table,r)};for(const [name,change] of [['correct',()=>{}],['wrong_pointer',x=>x.modelPointer='/tables/107'],['wrong_digest_role',x=>x.rowDigest='0'.repeat(64)],['duplicate_key',x=>x.canonicalRowBytes=b.replace('{','{"id":"x",')],['noncanonical_whitespace',x=>x.canonicalRowBytes=' '+b],['extra_envelope',x=>x.passed=true]]){const x={...e};change(x);const a=m.decodePurchaseSubmitApprovalRow(x),expected=name==='correct';results.push({name:'decode_'+name,expected,actual:a.decoded,issues:a.issues});if(a.decoded!==expected)throw Error('decode_'+name);}
let calls=0;const getter={...r};Object.defineProperty(getter,'comment',{get(){calls++;return null;},enumerable:true});const g=m.inspectPurchaseSubmitApprovalRow(table,getter);results.push({name:'accessor_no_execution',expected:false,actual:g.decoded,calls});if(g.decoded||calls)throw Error('getter executed');
}catch(e){error=e.stack;}
const out={scope:'finite row shape and supported CHECK only; synthetic IDs are not actual parents',error,results,inputs,modelSHA256:C.model.sha256,tableCount:C.tableCount,products:Object.fromEntries(['corePurchaseSubmitApprovalRows.js','corePurchaseSubmitApprovalRowCatalog.json','corePurchaseSubmitApprovalRows.schema.json','buildCorePurchaseSubmitApprovalRows.py'].map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(path.join(S,n))).digest('hex')]))};const p=path.join(D,'finite-node-'+crypto.randomUUID()+'.json');fs.writeFileSync(p,JSON.stringify(out,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({output:p,error,results:results.length}));if(error)process.exitCode=1;
