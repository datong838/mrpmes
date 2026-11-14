import test from 'node:test';
import assert from 'node:assert/strict';
import {createPayrollReportSourceCase as create,payrollReportSourceView as view,transitionPayrollReportSourceCase as move,preparePayrollReportCapture as prepare,executePayrollReportCapture as execute,lookupPayrollReportCapture as lookup,payrollReportCaptureOriginal as original,reservePayrollReportCapture as reserve,checkPayrollReportCapture as check} from './payrollReportSourceCase.mjs';
import {projectPayrollReportPreviewContent as project} from './payrollReportPreview.mjs';
import {canonical,digest} from '../payrollCalculation/payrollExact.mjs';
const copy=x=>structuredClone(x);
async function ready(){let s=await create();s=await prepare(s,view(s).queryDefaults);return s;}
async function capture(){let s=await ready();s=await execute(s);return s;}
const key=s=>s.attempts.at(-1).key;

test('actual new private source captures its own complete packet; historical paid30 survives replacement120 once',async()=>{
 let s=await capture();const o=original(s,key(s),true),body=o.effect.document.body,p=await project(body.sourcePacket);
 assert.equal(o.effect.document.reference.digest,await digest(body));assert.equal(o.requestDigest,await digest(o.business));assert.equal(o.effect.resultDigest,await digest(o.effect.result));
 assert.equal(body.sourceCaseId,s.caseId);assert.equal(body.sourceViewId,view(s).sourceViewId);assert.equal(body.fixedCutMeaning,'declared_LOCAL_universe_not_database_consistent_snapshot');
 assert.deepEqual(p.summaryContext.map(r=>[r.currentLiability.value,r.paidNet.value,r.remaining.value]),[['120.0000','30.0000','90.0000'],['80.0000','0.0000','80.0000']]);
 assert.equal(o.effect.result.completeWithinDeclaredUniverse,true);assert.equal(body.sourceCompletenessEstablished,false);assert.equal(body.nativeCollectorQualified,false);assert.equal(body.formalIssuerIssued,false);
 const other=await create();assert.notEqual(s.caseId,other.caseId);assert.notEqual(view(s).sourceViewId,view(other).sourceViewId);
});
test('original result-only lookup survives both source and capture withdrawal; restoration never restores the other permission',async()=>{
 let s=await ready();const preparedKey=view(s).prepared.key;s=await execute(s,{loseResponse:true});assert.equal(key(s),preparedKey);assert.equal(view(s).sourceReadable,false);
 s=move(s,'revoke_source');s=move(s,'revoke_capture');s=lookup(s,preparedKey);assert.equal(s.attempts[0].status,'recorded');assert.equal(original(s,preparedKey).effect.document,undefined);assert.throws(()=>original(s,preparedKey,true),/职责/);assert.throws(()=>reserve(()=>s,preparedKey),/职责/);
 s=move(s,'restore_source');assert.equal(view(s).permissions.capture,false);assert(original(s,preparedKey,true).effect.document);await assert.rejects(prepare(s,view(s).queryDefaults),/职责/);
 const token=reserve(()=>s,preparedKey);assert.equal(check(token).doesNotGrantExecution,true);s=move(s,'restore_capture');assert.throws(()=>check(token),/已变/);
});
test('uncommitted lost response looks up same original key to not_found without a fabricated effect or automatic replay',async()=>{
 let s=await ready();const k=view(s).prepared.key;s=await execute(s,{commit:false,loseResponse:true});await assert.rejects(prepare(s,view(s).queryDefaults),/未决|未知/);assert.throws(()=>lookup(s,'0'.repeat(32)),/准确原键/);
 s=lookup(s,k);assert.equal(s.attempts[0].status,'not_found');assert.equal(original(s,k,true).effect,null);assert.throws(()=>reserve(()=>s,k),/已知捕获/);s=await prepare(s,view(s).queryDefaults);assert.notEqual(view(s).prepared.key,k);
});
test('two transaction construction failures publish neither attempt nor capture and preserve exact prepared key for retry',async()=>{
 let s=await ready();const before=canonical(s),k=view(s).prepared.key;
 for(const failAt of ['snapshot','receipt']){await assert.rejects(execute(s,{failAt}),/全部不发布/);assert.equal(canonical(s),before);assert.equal(view(s).prepared.key,k);assert.throws(()=>original(s,k,true),/无此/);}
 s=await execute(s);assert.equal(key(s),k);assert.equal(s.attempts.length,1);
});
test('async revoke and restore ABA invalidates the old capture transaction at commit, with zero published effects',async()=>{
 let s=await ready();const stale=s,k=view(s).prepared.key,pending=execute(stale);s=move(s,'revoke_capture');s=move(s,'restore_capture');await assert.rejects(pending,/当前头/);assert.equal(view(s).attempts.length,0);assert.equal(view(s).prepared,null);assert.throws(()=>original(s,k,true),/无此/);
 s=await prepare(s,view(s).queryDefaults);s=await execute(s);assert.notEqual(key(s),k);
});
test('overlapping prepare or execute requests cannot overwrite a transaction or double-publish',async()=>{
 let s=await create();const q=view(s).queryDefaults,pending=prepare(s,q);await assert.rejects(prepare(s,q),/捕获中/);s=await pending;const run=execute(s);await assert.rejects(execute(s),/未决/);s=await run;assert.equal(s.attempts.length,1);
});
test('async preparation snapshots query input and rejects a changed current owner before storing preparation',async()=>{
 let s=await create(),q=copy(view(s).queryDefaults),pending=prepare(s,q);q.selectedColumns=['paidAmount'];s=await pending;assert.equal(view(s).prepared.business.query.selectedColumns.length,7);
 s=move(s,'reobserve');q=copy(view(s).queryDefaults);pending=prepare(s,q);s=move(s,'revoke_source');await assert.rejects(pending,/当前头/);assert.equal(view(s).prepared,null);
});
test('explicit employee narrowing closes all internal row dependencies and does not return the other employee or their statement',async()=>{
 let s=await create();const [employeeA,employeeB]=view(s).queryDefaults.employeeIds,otherStatement=view(s).queryDefaults.statementIds[1];s=move(s,'employee_scope',[employeeA]);s=await prepare(s,view(s).queryDefaults);s=await execute(s);
 const packet=original(s,key(s),true).effect.document.body.sourcePacket;assert.deepEqual(packet.scope.employeeIds,[employeeA]);assert.equal(JSON.stringify(packet).includes(employeeB),false);assert.equal(JSON.stringify(packet).includes(otherStatement),false);const p=await project(packet);assert.equal(p.summaryContext.length,1);assert.equal(p.summaryContext[0].remaining.value,'90.0000');assert.equal(packet.tables.payroll_line.length,5);
 assert.throws(()=>move(s,'employee_scope',['ffffffff-ffff-4fff-8fff-ffffffffffff']),/分配/);
});
test('withheld payment table is incomplete and yields unknown paid/remaining; complete empty B is known zero only before withholding',async()=>{
 let s=await create();s=move(s,'withhold_table','payroll_payment_allocation');s=await prepare(s,view(s).queryDefaults);s=await execute(s);const data=original(s,key(s),true),packet=data.effect.document.body.sourcePacket,p=await project(packet);
 assert.equal(packet.complete.payroll_payment_allocation,false);assert.equal(data.effect.result.completeWithinDeclaredUniverse,false);assert(p.summaryContext.every(r=>r.paidNet.state==='unknown'&&r.remaining.state==='unknown'));
 const old=key(s);s=move(s,'restore_table','payroll_payment_allocation');assert.throws(()=>reserve(()=>s,old),/当前view/);assert(original(s,old,true).effect.document);s=await prepare(s,view(s).queryDefaults);s=await execute(s);assert.notEqual(key(s),old);
});
test('current getter capability cannot survive revocation, purpose change, reobserve, archive serialization or a different owner',async()=>{
 let s=await capture();const k=key(s),token=reserve(()=>s,k);assert.equal(check(token).sourceCaseId,s.caseId);assert.throws(()=>check(copy(token)),/同realm/);
 s=move(s,'revoke_source');assert.throws(()=>check(token),/职责/);s=move(s,'restore_source');assert.throws(()=>check(token),/已变/);
 const fresh=reserve(()=>s,k);s=move(s,'purpose','print');assert.throws(()=>check(fresh));assert.throws(()=>reserve(()=>s,k),/目的/);s=move(s,'purpose','report_view');const t=reserve(()=>s,k);s=move(s,'reobserve');assert.throws(()=>check(t),/已变/);assert.throws(()=>reserve(()=>s,k),/当前view/);
 s=await create();assert.throws(()=>original(s,k,true),/无此/);
});
test('read withdrawal, offline and unsupported purpose block original lookup and all source reads until explicitly restored',async()=>{
 let s=await capture();const k=key(s);s=move(s,'revoke_read');assert.equal(view(s).kind,'restricted');assert.throws(()=>original(s,k),/职责/);assert.throws(()=>lookup(s,k),/职责/);s=move(s,'restore_read');s=move(s,'online',false);assert.equal(view(s).kind,'restricted');assert.throws(()=>lookup(s,k),/连接/);s=move(s,'online',true);s=move(s,'purpose','management');assert.equal(view(s).kind,'restricted');s=move(s,'purpose','report_view');assert.equal(original(s,k).effect.result.key,k);
});
test('public frame tampering and non-JSON arrays, accessors, hidden values or cycles cannot mint a new current source',async()=>{
 const s=await create(),bad=copy(s);bad.permissions.capture=false;assert.throws(()=>view(bad),/当前头/);assert.throws(()=>view({...s,caseId:'ffffffff-ffff-4fff-8fff-ffffffffffff'}),/当前头/);
 for(const alter of [q=>q.selectedColumns.extra=true,q=>delete q.selectedColumns[0],q=>Object.defineProperty(q,'hidden',{value:true}),q=>Object.defineProperty(q,'asOf',{enumerable:true,get(){throw Error('must not execute getter');}}),q=>q.extra=q]){const q=copy(view(s).queryDefaults);alter(q);await assert.rejects(prepare(s,q),/JSON/);}
});
test('query rejects alternate cuts, scopes, extra fields and duplicate grains instead of silently filtering or reconstructing',async()=>{
 const s=await create();for(const alter of [q=>q.asOf='2026-10-30T00:00:00Z',q=>q.employeeIds.reverse(),q=>q.extra=true,q=>q.grainVariants.push('component'),q=>q.selectedColumns=['typo'],q=>q.statementIds.pop()]){const q=copy(view(s).queryDefaults);alter(q);await assert.rejects(prepare(s,q));}assert.equal(view(s).stage,'source_ready');assert.equal(view(s).prepared,null);
});
test('preserved independent accessor reentry red rejects before executing the getter or touching current source',async()=>{
 let s=await create();const before=canonical(s),employee=view(s).queryDefaults.employeeIds[0],value=[employee];let invoked=false;
 Object.defineProperty(value,'0',{enumerable:true,get(){invoked=true;s=move(s,'revoke_source');return employee;}});
 assert.throws(()=>move(s,'employee_scope',value),/访问器/);assert.equal(invoked,false);assert.equal(canonical(s),before);assert.equal(view(s).permissions.sourceRead,true);
 for(const action of ['actor','purpose','online','withhold_table','restore_table'])assert.throws(()=>move(s,action,value),/访问器/);
 s=move(s,'revoke_source');assert.equal(view(s).permissions.sourceRead,false);
});
