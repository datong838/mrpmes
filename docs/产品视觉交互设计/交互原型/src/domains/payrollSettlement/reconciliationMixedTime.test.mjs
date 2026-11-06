import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {mixedFactMicroseconds,assertPaymentFactsOccurred} from './reconciliationMixedTime.mjs';
import {verifyReconciliationEffectContent} from './reconciliationMixedEffect.mjs';
test('actual preserved first receipt before mixed bank fact is rejected, never rewritten into a later success',async()=>{
 const o=JSON.parse(readFileSync(new URL('../../../../执行/任务队列/Q5/P19.03/02-原发布责任与原款清偿核实/混合用途接续/四源私有写者作者原件/05-首完整原B与原R.json',import.meta.url))),e=o.effect,source=e.documents.find(d=>d.reference.documentRevisionId===e.traceBody.inputSourceFrame.documentRevisionId).body;
 assert.throws(()=>assertPaymentFactsOccurred(source.actualCurrentData,e.result.paymentId,e.receiptRow.created_at),/晚于/);await assert.rejects(verifyReconciliationEffectContent(e),/晚于/);
});
test('timezone-equivalent cutoffs are exact and a one-microsecond future source cannot hide in millisecond truncation',()=>{
 const t='2026-10-28T13:11:00.000000+08:00',u='2026-10-28T05:11:00.000000Z';assert.equal(mixedFactMicroseconds(t),mixedFactMicroseconds(u));assert.equal(mixedFactMicroseconds('2026-10-28T13:11:00.000001+08:00')-mixedFactMicroseconds(u),1n);
 const data={payments:[{id:'p',created_at:t,updated_at:t}],valuations:[],lines:[],revisions:[],bankEvents:[],cashMovements:[]};assertPaymentFactsOccurred(data,'p',u);data.payments[0].updated_at='2026-10-28T13:11:00.000001+08:00';assert.throws(()=>assertPaymentFactsOccurred(data,'p',u),/晚于/);for(const v of ['2026-02-30T13:00:00Z','2026-10-28T25:00:00Z','2026-10-28T13:00:00.0000001Z'])assert.throws(()=>mixedFactMicroseconds(v));
});
