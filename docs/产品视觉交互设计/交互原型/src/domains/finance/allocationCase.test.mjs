import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
import {resolve,dirname} from 'node:path';
import {createHash} from 'node:crypto';
import {shapeIssues} from '../configurationGovernance/schemaCheck.js';
import * as model from './allocationCase.mjs';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'../../../../../..');
const source='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json';
const originalBytes=readFileSync(resolve(root,source));
assert.equal(createHash('sha256').update(originalBytes).digest('hex'),'7cd8135b517ee809eab7b72f303aedbbfb17ace839c4d862ada4eeda86eff630','原B/R来源发生变化须重新读源');
const schema=JSON.parse(originalBytes);
function deref(value){if(Array.isArray(value))return value.map(deref);if(!value||typeof value!=='object')return value;if(value.$ref){assert.ok(value.$ref.startsWith('#/$defs/'));return deref(schema.$defs[value.$ref.split('/').at(-1)]);}return Object.fromEntries(Object.entries(value).map(([k,v])=>[k,deref(v)]));}
const input=(s,amount='2000.0000')=>model.allocateBusiness(s,{amount,date:'2026-10-27',reason:'员工普通应付有界核销 · Ω🙂',generation:s.generation});
const reverse=(s,amount='1000.0000')=>model.reverseBusiness(s,{allocationId:s.allocations[0].id,amount,date:'2026-10-27',reason:'原分配有界纠正',generation:s.generation});
const checks=[];
test('complete original B/R shapes, immutable payment, partial/final original five-axis reversal',async()=>{
 const s=await model.createCase(),b=input(s),s1=await model.executeLocal(s,b),r=s1.attempts[0].result,currentAfterAllocate=model.current(s1),b2=reverse(s1),s2=await model.executeLocal(s1,b2),r2=s2.attempts[1].result;
 for(const [name,value] of [['B-'+b.actionVariantKey,b],['R-'+b.actionVariantKey,r],['B-'+b2.actionVariantKey,b2],['R-'+b2.actionVariantKey,r2]])assert.deepEqual(shapeIssues(deref(schema.$defs[name]),value),[],name);
 assert.equal(s1.payment.version,'9007199254740993');assert.equal(s2.payment.version,s.payment.version);assert.equal(s2.allocations[0].version,'1');
 assert.deepEqual(currentAfterAllocate,{kind:'known',generation:'2',rootUsed:'7000.0000',lineUsed:'6000.0000',rootRemaining:'3000.0000',lineRemaining:'2000.0000',debtRemaining:'3000.0000'});
 assert.equal(model.current(s2).debtRemaining,'4000.0000');assert.equal(model.current(s2).lineRemaining,'3000.0000');assert.equal(model.current(s2).rootRemaining,'4000.0000');
 assert.deepEqual(r.purposeChanges,[]);assert.deepEqual(r2.purposeChanges,[]);assert.ok(!('scope'in s1.allocations[0]));assert.equal(r2.recipientOutcome.bankCommandSent,false);assert.equal(r2.effectiveDateUsed.effectiveDateApprovalBindingId,null);
 assert.equal(b2.payload.originalDigest,s1.allocations[0].valuation.contentDigest);assert.equal(r2.recovered.debtCarryingBase,'7100.0000');
 const s3=await model.executeLocal(s2,reverse(s2));assert.equal(model.current(s3).debtRemaining,'5000.0000');assert.deepEqual(s3.attempts[2].result.purposeChanges,[]);assert.equal(model.current(s3).rootRemaining,'5000.0000');assert.throws(()=>reverse(s3,'0.0010'),/不得超过/);
 for(const a of s3.allocations)model.assertFive(a.recovery);for(const r of s3.reversals)model.assertFive(r.recovery);for(const a of s3.attempts){assert.equal(a.requestDigest,await model.digest(a.business));const doc=s3.documents.find(d=>d.id===a.result.paymentBudgetAfter.documentRevisionId);assert.equal(doc.contentDigest,await model.digest(doc.content));const localSchema=s3.schemaCatalog.find(row=>row.id===doc.contentSchemaRevisionId);assert.ok(localSchema);assert.deepEqual(shapeIssues(localSchema.schema,doc.content),[]);assert.equal(localSchema.digest,await model.digest(localSchema.schema));}
 assert.equal(r.paymentBudgetAfter.documentRevisionId,s1.attempts[0].result.paymentBudgetAfter.documentRevisionId);assert.equal(s1.attempts[0].result.allocations[0].documentVersion,'9007199254741012');
 const bad=model.clone(b);bad.payload.allocations[0].paymentAmount=2000;assert.ok(shapeIssues(deref(schema.$defs['B-'+b.actionVariantKey]),bad).length);
 const out=resolve(root,'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04');mkdirSync(out,{recursive:true});writeFileSync(resolve(out,'局部模型原始BR.json'),JSON.stringify({scope:'local synthetic finite original schema shape and semantic checks; not production acceptance',caseId:s.caseId,inputs:[b,b2],results:[r,r2],documents:s3.documents,localContentSchemas:s3.schemaCatalog,seedFacts:s3.seedFacts,finalCurrent:model.current(s3)},null,2));checks.push('two original B/R shapes; partial+final reversal; same purpose; original digests; exact versions');
});
test('both budgets independently bounded, exact decimals and original valuation',async()=>{
 let s=await model.createCase();assert.throws(()=>input(s,'4000.0010'),/同时不超过/);const rootBound=await model.createCase({counterpartyKind:'business_partner',valuationCase:'cross'});assert.throws(()=>input(rootBound,'5500.0000'),/同时不超过/);
 assert.equal(model.decimal(model.units('9999999999999999.9999')),'9999999999999999.9999');assert.throws(()=>model.units('1.00001'));assert.throws(()=>model.units('1e3'));assert.throws(()=>input(s,'0'));assert.throws(()=>input(s,'0.0001'),/步长/);
 s=await model.createCase();s=await model.executeLocal(s,input(s,'0.0010'));assert.equal(s.allocations[0].recovery.debtCarryingBase,'0.0071');const b=reverse(s,'0.0010');assert.equal(b.payload.recovery.fxDifferenceBase,'-0.0001');
 const altered=model.clone(b);altered.payload.originalDigest='0'.repeat(64);await assert.rejects(model.executeLocal(s,altered),/原引用|原事实|原件/);checks.push('independent root/line bounds; exact >2^53 and decimals; altered original digest rejection');
});
test('missing/expired/offline/revoked/concurrent references never generate success',async()=>{
 const s=await model.createCase(),b=input(s);for(const gate of ['missing','expired','offline']){const fresh=await model.createCase(),blocked=model.transitionCase(fresh,{type:'gate',value:gate});assert.throws(()=>input(blocked));await assert.rejects(model.executeLocal(blocked,input(s)));}
 const denySource=await model.createCase(),denied=model.transitionCase(denySource,{type:'access',value:false});assert.throws(()=>input(denied));assert.equal(model.current(denied).kind,'denied');
 const concurrentSource=await model.createCase(),concurrent=model.transitionCase(concurrentSource,{type:'concurrent_allocation',amount:'100.0000'});assert.throws(()=>model.allocateBusiness(concurrent,{amount:'1.0000',date:'2026-10-27',reason:'x',generation:concurrentSource.generation}),/预算已变化/);
 const changed=model.clone(s);changed.debt.version='9007199254741012';await assert.rejects(model.executeLocal(changed,b),/原引用|原事实/);
 assert.throws(()=>model.allocateBusiness(s,{amount:'1.0000',date:'2026-02-30',reason:'x',generation:s.generation}));checks.push('gate failures, revocation, head and B reference changes');
});
test('unknown original identity/key, not_found blocked; lost response resolves without new effect',async()=>{
 const s=await model.createCase(),b=input(s);let lost=await model.executeLocal(s,b,{unknown:true,commitWhenUnknown:true}),key=lost.attempts[0].key;
 assert.equal(model.current(lost).kind,'unknown');assert.equal(model.visibleAttempt(lost,key).result,null);assert.ok(!('lookupResult'in model.visibleAttempt(lost,key)));assert.throws(()=>input(lost),/原结果未知/);
 lost=model.lookupOriginal(lost,key);const once=model.clone(lost);lost=model.lookupOriginal(lost,key);assert.deepEqual(lost.allocations,once.allocations);assert.equal(lost.attempts.length,1);assert.deepEqual(lost.attempts[0].business,b);assert.deepEqual(lost.attempts[0].identity,model.identities.allocate);
 assert.throws(()=>model.lookupOriginal(lost,'missing-original-key'),/原键不存在/);
});
test('not_found keeps original unknown and revocation hides/rejects lookup',async()=>{
 const s=await model.createCase();let out=await model.executeLocal(s,input(s),{unknown:true});const key=out.attempts[0].key;out=model.lookupOriginal(out,key);assert.equal(out.attempts[0].lookup,'not_found_keep_unknown');assert.throws(()=>input(out),/原结果未知/);assert.equal(out.attempts[0].result,null);assert.equal(model.visibleAttempt({...out,access:false},key),null);assert.throws(()=>model.lookupOriginal({...out,access:false},key),/无权/);assert.equal(out.allocations.length,0);checks.push('unknown found/not_found; no replay; revoked lookup');
});
test('business_partner never invents employee lines; recipient NA keeps full original B/R',async()=>{
 const s=await model.createCase({counterpartyKind:'business_partner'});assert.equal(s.line,null);assert.equal(s.otherLine,null);assert.ok(!('employeeId'in s));assert.ok(!('employeeId'in s.payment));assert.equal(model.current(s).lineUsed,null);assert.equal(model.current(s).lineRemaining,null);
 const b=input(s),s1=await model.executeLocal(s,b),r=s1.attempts[0].result,b2=reverse(s1),s2=await model.executeLocal(s1,b2),r2=s2.attempts[1].result;
 for(const [name,value] of [['B-'+b.actionVariantKey,b],['R-'+b.actionVariantKey,r],['B-'+b2.actionVariantKey,b2],['R-'+b2.actionVariantKey,r2]])assert.deepEqual(shapeIssues(deref(schema.$defs[name]),value),[]);
 for(const result of [r,r2])assert.deepEqual(result.recipientOutcome,{schemaVersion:'payment-recipient-outcome.1',registeredLineIds:[],lineRevisionIds:[],actualAllocationBindings:[],recipientCoverage:'not_applicable',bankCommandSent:false,replayedAsNewEffect:false});
 assert.equal(r.allocations[0].interestProjection.reason,'payable_document');assert.equal(r2.interestProjection.reason,'payable_document');assert.equal(model.current(s2).rootRemaining,'4000.0000');assert.equal(model.current(s2).lineRemaining,null);assert.equal(model.current(s2).debtRemaining,'4000.0000');
 const out=resolve(root,'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/02-供应商无员工行');mkdirSync(out,{recursive:true});writeFileSync(resolve(out,'局部模型原始BR.json'),JSON.stringify({scope:'business_partner local synthetic branch; no employee line; not production acceptance',caseId:s.caseId,inputs:[b,b2],results:[r,r2],documents:s2.documents,schemas:s2.schemaCatalog,finalCurrent:model.current(s2)},null,2));
});
test('161 signed five-axis CHECK rejects preserved old sign and conserves partial/final negative recovery',async()=>{
 const modelPath=resolve(root,'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json'),bytes=readFileSync(modelPath);
 assert.equal(createHash('sha256').update(bytes).digest('hex'),'46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63');const original=JSON.parse(bytes);
 for(const table of ['allocation_valuation_snapshot','settlement_allocation_reversal'])assert.ok(original.tables.find(t=>t.name===table).check_constraints.some(c=>c.expression==='payment_carrying_base-debt_carrying_base=fx_difference_base'));
 const evidence=resolve(root,'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/03-五维汇差方向修正'),red=JSON.parse(readFileSync(resolve(evidence,'首红-员工模型原始BR.json'),'utf8')).inputs[1].payload.recovery;
 assert.notEqual(model.units(red.paymentCarryingBase)-model.units(red.debtCarryingBase),model.signedUnits(red.fxDifferenceBase));assert.throws(()=>model.assertFive(red),/不守恒/);
 let s=await model.createCase();s=await model.executeLocal(s,input(s));assert.equal(s.allocations[0].recovery.fxDifferenceBase,'-200.0000');
 let recoveredPayment=0n;for(const amount of ['500.0000','700.0000','800.0000']){
   const b=reverse(s,amount),five=b.payload.recovery;
   assert.equal(model.units(five.paymentCarryingBase)-model.units(five.debtCarryingBase),model.signedUnits(five.fxDifferenceBase));
   s=await model.executeLocal(s,b);recoveredPayment+=model.units(amount);assert.equal(model.current(s).rootRemaining,model.decimal(30000000n+recoveredPayment));assert.equal(model.current(s).lineRemaining,model.decimal(20000000n+recoveredPayment));
 }
 assert.equal(s.reversals.reduce((sum,r)=>sum+model.signedUnits(r.recovery.fxDifferenceBase),0n),-2000000n);assert.equal(model.current(s).debtRemaining,'5000.0000');assert.equal(s.attempts[0].result.paymentVersion,'9007199254740993');
 assert.throws(()=>model.units('-1.0000'));assert.equal(model.signedUnits('-0.0001'),-1n);assert.throws(()=>model.allocateBusiness({...s,modelVersion:undefined},{amount:'1.0000',date:'2026-10-27',reason:'x',generation:s.generation}),/只读/);
 writeFileSync(resolve(evidence,'校正模型原始BR.json'),JSON.stringify({modelVersion:s.modelVersion,sourceCheck:'payment_carrying_base-debt_carrying_base=fx_difference_base',scope:'161 exact signed arithmetic only; no physical SQL writer',attempts:s.attempts,originalValuation:s.allocations[0].recovery,finalCurrent:model.current(s)},null,2));
});
test('converted USD to EUR keeps original rate direction, original valuations and negative FX independently',async()=>{
 const s=await model.createCase({counterpartyKind:'business_partner',valuationCase:'cross'}),b=input(s);
 assert.equal(b.payload.paymentCurrencyCode,'USD');assert.equal(b.payload.allocations[0].documentCurrencyCode,'EUR');assert.equal(b.payload.allocations[0].documentAmount,'1800.0000');assert.deepEqual(b.payload.allocations[0].conversion,{kind:'converted',rateRevisionId:s.conversionRate.id,rate:'0.900000'});
 let s1=await model.executeLocal(s,b);assert.deepEqual(s1.allocations[0].recovery,{documentCurrencyCode:'EUR',paymentCurrencyCode:'USD',functionalCurrencyCode:'CNY',documentAmount:'1800.0000',paymentAmount:'2000.0000',paymentCarryingBase:'14000.0000',debtCarryingBase:'14220.0000',fxDifferenceBase:'-220.0000'});
 const b2=reverse(s1),s2=await model.executeLocal(s1,b2),r=s1.attempts[0].result,r2=s2.attempts[1].result;assert.equal(r2.recovered.documentAmount,'900.0000');assert.equal(r2.recovered.debtCarryingBase,'7110.0000');assert.equal(r2.recovered.fxDifferenceBase,'-110.0000');assert.equal(model.current(s2).rootRemaining,'4000.0000');assert.equal(model.current(s2).debtRemaining,'4400.0000');assert.equal(model.current(s2).lineRemaining,null);
 for(const [name,value] of [['B-'+b.actionVariantKey,b],['R-'+b.actionVariantKey,r],['B-'+b2.actionVariantKey,b2],['R-'+b2.actionVariantKey,r2]])assert.deepEqual(shapeIssues(deref(schema.$defs[name]),value),[]);
 const fresh=await model.createCase({counterpartyKind:'business_partner',valuationCase:'cross'}),bad=model.clone(input(fresh));bad.payload.allocations[0].conversion={kind:'identity'};await assert.rejects(model.executeLocal(fresh,bad),/原引用/);const wrong=model.clone(fresh);wrong.documents.find(d=>d.id===wrong.conversionRate.id).content.fromCurrencyCode='EUR';assert.throws(()=>input(wrong),/方向|原事实|原件/);assert.throws(()=>input(fresh,'0.0010'),/步长/);
 const missing=model.clone(fresh);missing.conversionRate=null;assert.throws(()=>input(missing),/缺少|原件/);s1=await model.executeLocal(s2,reverse(s2,'1000.0000'));assert.equal(model.current(s1).debtRemaining,'5300.0000');
 const out=resolve(root,'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/04-跨币原估值');mkdirSync(out,{recursive:true});writeFileSync(resolve(out,'局部模型原始BR.json'),JSON.stringify({scope:'local synthetic converted branch; source rates unapproved; no production writer',inputs:[b,b2],results:[r,r2],originalValuation:s2.allocations[0].recovery,documents:s2.documents,schemas:s2.schemaCatalog,finalCurrent:model.current(s2)},null,2));
});
test('complete async frame captures caller B, source, and options once; only one in-flight effect',async()=>{
 const s=await model.createCase(),b=input(s),originalId=s.payment.id,options={unknown:true,commitWhenUnknown:true};
 const pending=model.executeLocal(s,b,options);
 b.payload.allocations[0].paymentAmount='3000.0000';b.reason='changed after first await';s.payment.id=model.uid();s.documents[0].content.rate='99.000000';options.unknown=false;
 const out=await pending,a=out.attempts[0];assert.equal(a.status,'unknown');assert.equal(a.business.payload.allocations[0].paymentAmount,'2000.0000');assert.notEqual(a.business.reason,b.reason);
 const recovered=model.lookupOriginal(out,a.key);assert.equal(recovered.attempts[0].result.paymentId,originalId);assert.equal(recovered.attempts[0].result.allocations[0].paymentAmount,'2000.0000');assert.equal(recovered.allocations[0].recovery.paymentCarryingBase,'14000.0000');assert.ok(Object.isFrozen(out.attempts[0].business.payload.allocations[0]));
 const t=await model.createCase(),request=input(t),one=model.executeLocal(t,request),two=model.executeLocal(t,request);await assert.rejects(two,/正在封存/);const first=await one;assert.equal(first.allocations.length,1);assert.equal(first.attempts.length,1);
 await assert.rejects(model.executeLocal(model.clone(t),request),/旧状态/);assert.equal(model.current(t).kind,'incomplete');
});
test('private original capsule rejects rehashed B/R, promoted status, swapped keys, dropped history and altered originals',async()=>{
 const s=await model.createCase(),lost=await model.executeLocal(s,input(s),{unknown:true,commitWhenUnknown:true}),key=lost.attempts[0].key;
 const wrongB=model.clone(lost);wrongB.attempts[0].business.reason='replacement plus a matching public digest';wrongB.attempts[0].requestDigest=await model.digest(wrongB.attempts[0].business);assert.throws(()=>model.lookupOriginal(wrongB,key),/封存不符/);assert.equal(wrongB.attempts[0].status,'unknown');
 const wrongR=model.clone(lost);wrongR.attempts[0].lookupResult.paymentId=model.uid();wrongR.attempts[0].resultDigest=await model.digest(wrongR.attempts[0].lookupResult);assert.throws(()=>model.lookupOriginal(wrongR,key),/封存不符/);
 const promote=model.clone(lost);promote.attempts[0].result=promote.attempts[0].lookupResult;delete promote.attempts[0].lookupResult;promote.attempts[0].status='recorded';assert.throws(()=>model.lookupOriginal(promote,key),/读取状态/);
 const other=await model.createCase(),foreign=model.clone(lost);foreign.caseId=other.caseId;assert.throws(()=>model.lookupOriginal(foreign,key),/旧状态|私有封存/);
 const correct=model.lookupOriginal(lost,key);assert.equal(correct.attempts[0].resultDigest,await model.digest(correct.attempts[0].result));
 const dropped=model.clone(correct);dropped.attempts=[];assert.throws(()=>input(dropped),/旧状态/);const changed=model.clone(correct);changed.allocations[0].recovery.paymentAmount='1.0000';assert.throws(()=>reverse(changed),/原事实/);assert.equal(model.visibleAttempt(wrongB,key),null);
 const clean=model.lookupOriginal(correct,key);assert.deepEqual(clean.allocations,correct.allocations);assert.equal(clean.attempts.length,1);
 const absent=await model.createCase(),unknown=await model.executeLocal(absent,input(absent),{unknown:true});const noKey=unknown.attempts[0].key;const noResult=model.lookupOriginal(unknown,noKey);assert.equal(noResult.attempts[0].status,'unknown');assert.equal(noResult.attempts[0].result,null);
 const freshModule=await import('./allocationCase.mjs?private-vault-isolation');assert.throws(()=>freshModule.lookupOriginal(JSON.parse(JSON.stringify(lost)),key),/私有原包不可用/);assert.equal(lost.attempts[0].status,'unknown');
});
test('complete private current head rejects source deletion, inflated budgets, identity/rate/date/gen patches; named transitions work',async()=>{
 const s=await model.createCase(),out=await model.executeLocal(s,input(s));
 const mutations=[
   x=>{x.seedFacts.priorAllocations=[];x.seedFacts.directUses=[];},x=>{x.line.successAmount='10000.0000';},x=>{x.otherLine.employeeId=model.uid();},x=>{x.debt.amount='20000.0000';x.debt.currency='EUR';},x=>{x.entityId=model.uid();},x=>{x.employeeId=model.uid();},x=>{x.paymentValuation.id=model.uid();},x=>{x.cancellation.id=model.uid();},x=>{x.dateBasis.id=model.uid();},x=>{x.generation='999';},x=>{x.gate='missing';},
 ];
 for(const mutate of mutations){const changed=model.clone(out);mutate(changed);assert.equal(model.current(changed).kind,'incomplete');assert.throws(()=>input(changed,'6000.0000'),/私有当前头/);await assert.rejects(model.executeLocal(changed,out.attempts[0].business),/私有当前头/);}
 const concurrent=model.transitionCase(out,{type:'concurrent_allocation',amount:'100.0000'});assert.equal(model.current(concurrent).rootRemaining,'2900.0000');assert.equal(model.current(concurrent).lineRemaining,'1900.0000');assert.equal(model.current(out).kind,'incomplete');
 const denied=model.transitionCase(concurrent,{type:'access',value:false});assert.equal(model.current(denied).kind,'denied');assert.throws(()=>model.lookupOriginal(denied,denied.attempts[0].key),/无权/);assert.throws(()=>input({...denied,access:true}),/私有当前头/);assert.equal(model.visibleAttempt(concurrent,concurrent.attempts[0].key),null);assert.equal(model.visibleAttempt({...denied,access:true},denied.attempts[0].key),null);assert.equal(model.canReadCase(concurrent),false);assert.equal(model.canReadCase({...denied,access:true}),false);
 const restored=model.transitionCase(denied,{type:'access',value:true});assert.equal(model.current(restored).rootRemaining,'2900.0000');const missing=model.transitionCase(restored,{type:'gate',value:'missing'});assert.equal(model.current(missing).kind,'incomplete');const ready=model.transitionCase(missing,{type:'gate',value:'ready'});assert.equal(model.current(ready).rootRemaining,'2900.0000');
 assert.throws(()=>model.transitionCase(ready,{type:'arbitrary_patch',value:{amount:'999'}}),/不接受任意/);const r=model.lookupOriginal(ready,ready.attempts[0].key);assert.equal(r.attempts[0].result.paymentId,s.payment.id);
});
test('purpose changes require complete positive/negative source evidence, independent of counterparty kind',async()=>{
 const results=[];
 for(const counterpartyKind of ['employee','business_partner']){
   for(const purposeCase of ['absent','persistent_unmapped','incomplete']){
     const s=await model.createCase({counterpartyKind,purposeCase}),capture=s.documents.find(row=>row.id===s.purposeEvidence.id).content;
     assert.equal(capture.paymentId,s.payment.id);assert.equal(capture.targetDocumentId,s.debt.id);assert.equal(capture.enterpriseCollectorVerified,false);
     if(purposeCase==='absent'){
       assert.ok(capture.sourceSets.every(set=>set.complete&&Array.isArray(set.members)));assert.deepEqual(capture.matches,[]);
       const out=await model.executeLocal(s,input(s)),r=out.attempts[0].result,after=await model.executeLocal(out,reverse(out));
       assert.deepEqual(r.purposeChanges,[]);assert.deepEqual(after.attempts[1].result.purposeChanges,[]);assert.ok(!('scope'in out.allocations[0]));assert.equal(model.current(after).rootRemaining,'4000.0000');
       results.push({counterpartyKind,purposeCase,localPurposeEvidence:capture,inputs:after.attempts.map(a=>a.business),results:after.attempts.map(a=>a.result),current:model.current(after)});
     }else{
       assert.equal(model.current(s).kind,'incomplete');assert.throws(()=>input(s),purposeCase==='persistent_unmapped'?/PERSISTENT_PURPOSE_TYPED_PARENT_MISSING/:/PURPOSE_SOURCE_INCOMPLETE/);
       const bypass=model.clone(s);bypass.purposeCase='absent';bypass.documents.find(row=>row.id===s.purposeEvidence.id).content.matches=[];assert.throws(()=>input(bypass),/私有当前头/);assert.equal(s.attempts.length,0);assert.equal(s.allocations.length,0);
       const toggled=model.transitionCase(s,{type:'gate',value:'ready'});assert.throws(()=>input(toggled),/PURPOSE_/);results.push({counterpartyKind,purposeCase,status:'incomplete_no_B_no_R',localPurposeEvidence:capture});
     }
   }
 }
 const out=resolve(root,'docs/产品视觉交互设计/执行/任务队列/Q5/P17.04/06-独立用途来源条件');mkdirSync(out,{recursive:true});writeFileSync(resolve(out,'六分支模型证据.json'),JSON.stringify({scope:'377 conditional design in explicit synthetic universe; no enterprise zero/collector or typed parent authority',results},null,2));
});
