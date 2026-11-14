import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { initialState, bodyFromForm, copy, validate, scaled, saveLocal, queryOriginal, submitReadiness, createBusiness, digest, hasUnsaved, identities } from './requestDraftModel.js';
const checks = [];
function check(name, fn) { fn(); checks.push({ name, passed: true }); }
const initial = initialState();
check('three independent source lines; no combined kg/piece total', () => {
  assert.deepEqual(validate(initial), []); const b = bodyFromForm(initial);
  assert.notEqual(b.lines[0].productionOrder.id, b.lines[1].productionOrder.id);
  assert.equal(b.lines[1].productionOrder.expectedVersion, '9007199254740995');
  assert.equal(b.site.expectedVersion, '9007199254740993');
  assert.equal(Object.hasOwn(b.lines[2], 'productionOrder'), false);
  assert.equal(Object.hasOwn(b.lines[1], 'requestedUnitPrice'), false); assert.equal(b.lines[1].requestedPriceUomId, null);
});
check('decimal max, last micro unit, and invalid overflow/exponent/zero', () => {
  assert.equal(scaled('99999999999999.999999'), 99999999999999999999n);
  assert.equal(scaled('60.000001') + scaled('40.000002'), 100000003n);
  for (const v of ['100000000000000', '1.0000001', '1e3', '-1', '01', 'NaN']) assert.throws(() => scaled(v));
  const s = copy(initial); s.lines[0].quantity = '0'; assert.ok(validate(s).some(x => x.includes('大于0')));
});
check('real calendar and Unicode reason; duplicate and source gates', () => {
  const s = copy(initial); s.requestedOn = '2026-02-30'; assert.ok(validate(s).length);
  s.requestedOn = '2026-10-27'; s.reason = '😀'.repeat(2000); assert.deepEqual(validate(s), []);
  s.reason += '😀'; assert.ok(validate(s).length);
  s.reason = '原因'; s.lines[1].clientLineKey = s.lines[0].clientLineKey; assert.ok(validate(s).some(x => x.includes('稳定行键')));
  s.lines[1].clientLineKey = 'A'.repeat(129); assert.ok(validate(s).some(x => x.includes('稳定行键')));
});
check('price omitted versus explicit zero and required price unit', () => {
  const s = copy(initial); s.lines[1].price = '0'; assert.ok(validate(s).some(x => x.includes('计价单位')));
  s.lines[1].priceUomId = s.lines[1].uomId; assert.deepEqual(validate(s), []);
  assert.equal(bodyFromForm(s).lines[1].requestedUnitPrice, '0');
});
let saved = saveLocal(initial, { nonce: 'model-1' });
check('save and complete revision preserve former bytes, source and CAS', () => {
  assert.equal(saved.saved.length, 1); const old = JSON.stringify(saved.saved[0]);
  const edited = { ...saved, lines: saved.lines.map((l, i) => i ? l : { ...l, quantity: '61.000001' }) };
  const failed = saveLocal(edited, { nonce: 'conflict', expectedVersion: '0' }); assert.equal(failed.saved.length, 1);
  saved = saveLocal(edited, { nonce: 'model-2' }); assert.equal(saved.saved.length, 2);
  assert.equal(JSON.stringify(saved.saved[0]), old); assert.equal(saved.saved[1].business.payload.draft.expectedVersion, '1');
  assert.equal(saved.saved[1].body.lines.length, 3); assert.equal(saved.saved[1].formalObjectsCreated, false);
  assert.equal(saved.saved[1].contentDigest, digest(saved.saved[1].body));
});
check('reason and business date changes invalidate unsaved state without redefining payload digest', () => {
  assert.equal(hasUnsaved(saved), false);
  for (const update of [{ reason: '新的独立编制原因' }, { businessDate: '2026-10-28' }]) {
    const edited = { ...saved, ...update };
    assert.equal(digest(bodyFromForm(edited)), saved.saved.at(-1).contentDigest);
    assert.equal(hasUnsaved(edited), true);
    assert.ok(submitReadiness(edited).some(x => x.includes('编辑已变化')));
    const next = saveLocal(edited, { nonce: `root-fields-${Object.keys(update)[0]}` });
    assert.equal(hasUnsaved(next), false);
  }
});
check('unknown freezes identity/input/key; denied read and query do not resubmit', () => {
  const pending = saveLocal(saved, { nonce: 'lost', scenario: 'lost' }); const frozen = JSON.stringify(pending.pending);
  const blocked = saveLocal(pending, { nonce: 'new-key' }); assert.equal(JSON.stringify(blocked.pending), frozen);
  const denied = queryOriginal(pending, false); assert.equal(JSON.stringify(denied.pending), frozen);
  const read = queryOriginal(denied); assert.equal(read.saved.length, 3); assert.equal(read.pending, null);
  assert.equal(read.saved[2].key, 'Q4-LOCAL-lost'); assert.equal(queryOriginal(read).saved.length, 3);
});
check('independent root five original-package mutations remain unknown; public rehash cannot reseal', () => {
  const mutations = [p => {p.key='OTHER-ORIGINAL-KEY';}, p => {p.action='revise';}, p => {p.business.reason='其它原意图';}, p => {p.record.body.lines[0].quantity='999';}, p => {p.record.identity={...identities.revise};}];
  for (let i=0;i<mutations.length;i++) { const s=saveLocal(initialState(),{nonce:`mutation-${i}`,scenario:'lost'}), before=s.saved.length, altered=copy(s); mutations[i](altered.pending); const result=queryOriginal(altered); assert.ok(result.pending); assert.equal(result.saved.length,before); }
  const s=saveLocal(initialState(),{nonce:'public-rehash',scenario:'lost'}), altered=copy(s);
  altered.pending.business.reason='双方公开字段一起改'; altered.pending.record.business.reason=altered.pending.business.reason; altered.pending.record.reason=altered.pending.business.reason;
  altered.pending.record.body.lines[0].quantity='999'; altered.pending.business.payload.lines[0].quantity.value='999'; altered.pending.record.business.payload.lines[0].quantity.value='999'; altered.pending.record.contentDigest=digest(altered.pending.record.body);
  assert.ok(queryOriginal(altered).pending); assert.equal(queryOriginal(altered).saved.length,0);
});
check('missing/stale/conflict/offline inputs never save; submit never fabricates report', () => {
  for (const scenario of ['missing', 'stale', 'conflict', 'denied', 'offline']) assert.equal(saveLocal(initial, { scenario, nonce: scenario }).saved.length, 0);
  assert.ok(submitReadiness(saved).some(x => x.includes('校验报告'))); assert.ok(submitReadiness(saved).some(x => x.includes('approval_binding_id')));
  assert.equal(Object.hasOwn(createBusiness(saved).payload, 'validationReportId'), false);
});
const output = { scope: 'local author semantics only; not complete five-role R / independent review / browser acceptance', checks, businessExamples: [ saved.saved[0].business, saved.saved[1].business ] };
if (process.argv[2]) writeFileSync(process.argv[2], JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({ passed: checks.length, scope: output.scope }));
