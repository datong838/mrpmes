import test from 'node:test';import assert from 'node:assert/strict';
import {evaluatePayrollConversionContent as convert,projectOriginalCurrencyPartition as partition,conversionRoundingCode,originalPartitionCode} from './reconciliationConversion.mjs';
const id=n=>`19600000-0000-4000-8000-${String(n).padStart(12,'0')}`;
function rate(){return{id:id(1),tenant_id:id(2),created_at:'2026-10-01T00:00:00Z',created_by:id(3),from_currency_code:'USD',to_currency_code:'EUR',rate:'0.900000',effective_at:'2026-10-01T00:00:00.000001Z',valid_until:'2026-11-01T00:00:00.000001Z',source_kind:'contract',source_key:'explicit-synthetic-fixed-rate',source_digest:'a'.repeat(64),policy_revision_id:id(4),approval_id:id(5)};}
const input=()=>({tenantId:id(2),payrollCurrencyCode:'EUR',paymentCurrencyCode:'USD',payrollAmount:'90.0000',paymentAmount:'100.0000',rate:rate(),observedAt:'2026-10-28T12:00:00.000001Z',roundingPolicyCode:conversionRoundingCode});
function original(payroll='90.0000',payment='100.0000'){return{id:id(10),tenant_id:id(2),statement_id:id(11),employee_id:id(12),legal_entity_id:id(13),liability_root_id:id(14),liability_period_id:id(15),payment_id:id(16),payment_counterparty_line_id:id(17),payroll_currency_code:'EUR',payment_currency_code:'USD',payroll_amount:payroll,payment_amount:payment,valuation_mode:'converted',fx_rate_revision_id:id(1),allocation_kind:'allocate',original_allocation_id:null};}
function unwind(o,n,kind,payroll,payment,currency='USD'){return{...o,id:id(n),allocation_kind:kind,original_allocation_id:o.id,payroll_amount:payroll,payment_amount:payment,payment_id:kind==='refund'?id(100+n):o.payment_id,payment_currency_code:currency};}
const run=(o,history)=>partition({original:o,history,roundingPolicyCode:originalPartitionCode});

test('fixed six-place rate orientation gives two actual original currencies without a book-FX assertion',()=>{
 const x=input(),r=convert(x);assert.equal(r.kind,'converted');assert.equal(r.orientation,'payment_to_payroll');assert.equal(r.formalBookFxAsserted,false);assert.equal(r.doesNotGrantExecution,true);
 x.rate.from_currency_code='EUR';x.rate.to_currency_code='USD';x.rate.rate='1.111111';assert.equal(convert(x).orientation,'payroll_to_payment');
 x.rate.to_currency_code='GBP';assert.throws(()=>convert(x),/率方向/);
});
test('same currency is equal positive components and explicit null rate; unknowns do not become one or zero',()=>{
 const x={...input(),paymentCurrencyCode:'EUR',paymentAmount:'90.0000',rate:null};assert.equal(convert(x).kind,'same_currency');
 for(const patch of [{rate:undefined},{rate:rate()},{paymentAmount:'89.9999'},{payrollAmount:'0'},{payrollAmount:null},{payrollAmount:90}])assert.throws(()=>convert({...x,...patch}));
 const cross=input();cross.rate=null;assert.throws(()=>convert(cross),/异币缺/);
});
test('source identity, explicit rounding and microsecond half-open rate window are all observed',()=>{
 const x=input();x.observedAt='2026-10-01T00:00:00.000000Z';assert.throws(()=>convert(x),/窗口/);x.observedAt='2026-10-01T00:00:00.000001Z';convert(x);x.observedAt='2026-11-01T00:00:00.000001Z';assert.throws(()=>convert(x),/窗口/);x.observedAt='2026-11-01T00:00:00.000000Z';convert(x);
 for(const patch of [{tenant_id:id(99)},{rate:'0'},{rate:'NaN'},{rate:'0.9000001'},{source_digest:'x'},{source_kind:'caller'},{valid_until:'2026-10-01T00:00:00Z'},{effective_at:'2026-02-30T00:00:00Z'}])assert.throws(()=>convert({...input(),rate:{...rate(),...patch}}));
 assert.throws(()=>convert({...input(),roundingPolicyCode:undefined}),/具名/);
});
test('original45 EUR reverse returns50 USD and final tail restores only remaining original share',()=>{
 const o=original(),a=unwind(o,20,'reverse','45.0000','50.0000'),b=unwind(o,21,'reverse','45.0000','50.0000'),r=run(o,[a,b]);assert.equal(r.releasedOriginalPayment,'100.0000');assert.equal(r.remainingPayrollAmount,'0.0000');assert.equal(r.originalPaymentStillConsumed,'0.0000');assert.equal(r.completeHistoryEstablished,false);
});
test('a new GBP refund retains its original USD partition; the final EUR reverse never releases that USD share',()=>{
 const o=original(),refund=unwind(o,20,'refund','45.0000','60.0000','GBP'),reverse=unwind(o,21,'reverse','45.0000','50.0000');const r=run(o,[refund,reverse]);assert.equal(r.refundRetainedOriginalShare,'50.0000');assert.equal(r.originalPaymentStillConsumed,'50.0000');assert.equal(r.parts[0].actualPaymentAmount,'60.0000');assert.equal(r.parts[0].releasedOriginalPayment,'0.0000');assert.equal(r.newIncomingConversionEstablished,false);
 reverse.payment_amount='100.0000';assert.throws(()=>run(o,[refund,reverse]),/退款份额/);
});
test('nonintegral original partition conserves the tail across ordered reverse/refund components',()=>{
 const o=original('3.0000','1.0000'),rows=[unwind(o,20,'reverse','1.0000','0.3333'),unwind(o,21,'refund','1.0000','7.0000','GBP'),unwind(o,22,'reverse','1.0000','0.3333')],r=run(o,rows);assert.deepEqual(r.parts.map(p=>p.originalPaymentPartition),['0.3333','0.3334','0.3333']);assert.equal(r.refundRetainedOriginalShare,'0.3334');assert.equal(r.originalPaymentStillConsumed,'0.3334');assert.equal(r.notYetPartitionedOriginalPayment,'0.0000');
 const bad=structuredClone(rows);bad[2].payment_amount='0.3334';assert.throws(()=>run(o,bad),/尾差/);
});
test('each reverse stays on its real original parent, stable line and fixed rate; repeated or excess facts reject',()=>{
 const o=original(),a=unwind(o,20,'reverse','45.0000','50.0000');
 for(const patch of [{statement_id:id(99)},{payment_id:id(99)},{payment_counterparty_line_id:id(99)},{fx_rate_revision_id:id(99)},{payment_currency_code:'GBP'},{original_allocation_id:id(99)},{payroll_amount:'90.0001'}])assert.throws(()=>run(o,[{...a,...patch}]));assert.throws(()=>run(o,[a,a]),/重复/);assert.throws(()=>partition({original:o,history:undefined,roundingPolicyCode:originalPartitionCode}),/数组/);
});
test('zero rounded physical reverse is rejected, and arithmetic near numeric20,4 stays exact',()=>{
 const o=original('1.0000','0.0001');assert.throws(()=>run(o,[unwind(o,20,'reverse','0.0001','0.0001')]),/尾差/);
 const big=original('9999999999999999.9999','9999999999999999.9999');big.payroll_currency_code='USD';big.valuation_mode='same_currency';big.fx_rate_revision_id=null;const r=run(big,[unwind(big,20,'reverse','9999999999999999.9999','9999999999999999.9999')]);assert.equal(r.releasedOriginalPayment,'9999999999999999.9999');assert.equal(r.originalPaymentStillConsumed,'0.0000');
});
test('a tiny refund explicitly reports zero rounded original share without itself releasing old payment',()=>{
 const o=original('3.0000','1.0000'),refund=unwind(o,20,'refund','0.0001','0.0001','GBP');
 const first=run(o,[refund]);assert.equal(first.originalPartitionPolicy.zeroVirtualRefundShareAllowed,true);assert.equal(first.originalPartitionPolicy.zeroVirtualRefundShareReleasesOriginalPayment,false);assert.deepEqual(first.roundedZeroRefundOriginalShareIds,[refund.id]);assert.equal(first.originalPaymentStillConsumed,'1.0000');assert.equal(first.releasedOriginalPayment,'0.0000');
 const after=run(o,[refund,unwind(o,21,'reverse','2.9999','1.0000')]);assert.equal(after.originalPaymentStillConsumed,'0.0000');assert.equal(after.refundRetainedOriginalShare,'0.0000');assert.equal(after.parts[0].releasedOriginalPayment,'0.0000');assert.equal(after.parts[1].releasedOriginalPayment,'1.0000');assert.equal(after.originalPartitionPolicy.formalPolicyAdopted,false);
});
