import test from 'node:test';
import assert from 'node:assert/strict';
import { readTaskRoute, taskHref } from '../src/shared/taskRoute.js';
import { readRecoveryHandoff } from '../src/shared/recoveryTaskRead.js';
import { initialRemainderState, remainderReducer } from '../src/domains/productionRemainder/remainderModel.js';

function actualReopen(id = 'reopen') {
  let s = initialRemainderState();
  for (const e of [{ type: 'select', id }, { type: 'read' }, { type: 'ack', value: true }, { type: 'submit' }]) s = remainderReducer(s, e);
  return s.cases[id];
}
test('opaque task routing survives query; unsupported routes and ambiguous/unknown task references fail closed', () => {
  assert.equal(readTaskRoute(taskHref()).taskKey, 'recovery-five');
  assert.equal(readTaskRoute(taskHref('production-remainder')).route, 'production-remainder');
  assert.equal(readTaskRoute('#finance?task=recovery-five').taskUnavailable, true);
  assert.equal(readTaskRoute('#task-route?task=private-object').taskUnavailable, true);
  assert.equal(readTaskRoute('#task-route?task=recovery-five&task=recovery-five').taskUnavailable, true);
  assert.equal(readTaskRoute('#finance').taskRequested, false);
});
test('receiver reads actual same-writer child identity and leaves primary R and prior facts intact', () => {
  const c = actualReopen();
  const before = structuredClone(c);
  const r = readRecoveryHandoff(c);
  assert.equal(r.ok, true);
  assert.equal(r.value.line.id, c.history[0].postReadProjection.newIntents[0].id);
  assert.equal(r.value.capacity.id, c.history[0].postReadProjection.newIntents[0].capacityId);
  assert.deepEqual(Object.keys(r.value.origin.result).sort(), ['actionSnapshotId', 'capacityCount', 'intentCount', 'reopenId']);
  assert.equal(r.value.oldBalance.closed_qty, '20');
  assert.equal(r.value.oldBalance.remaining_qty, '30');
  assert.equal(r.value.priorIntent.used, '3');
  assert.deepEqual(c, before);
  r.value.capacity.used = '5';
  assert.equal(c.newIntents[0].used, '0');
});
test('a count-only result, missing versions and a different DEMO original cannot become a downstream task', () => {
  assert.equal(readRecoveryHandoff(initialRemainderState().cases.reopen).ok, false);
  assert.equal(readRecoveryHandoff(actualReopen('reopenSplit')).ok, false);
  const mutations = [
    c => { delete c.assignment; },
    c => { delete c.oldIntent; },
    c => { delete c.history[0].postReadProjection.closure.capacity; },
    c => { delete c.history[0].idempotencyKey; },
    c => { c.history[0].result.reopenId = 'OTHER-REOPEN'; },
    c => { c.newIntents[0].quantity = '9'; },
    c => { c.history[0].input.payload.reason = 'CHANGED'; },
    c => { c.oldIntent.used = '0'; },
    c => { delete c.history[0].postReadProjection; },
    c => { delete c.history[0].original; },
    c => { c.history[0].postReadProjection.newIntents = []; },
    c => { delete c.history[0].postReadProjection.newIntents[0].capacityVersion; },
    c => { c.history[0].postReadProjection.newIntents[0].closureItemId = 'OTHER-CLOSURE'; },
    c => { c.history[0].result.actionSnapshotId = 'OTHER-SNAPSHOT'; },
    c => { c.history[0].result.intentCount = 2; },
    c => { c.history[0].postReadProjection.balance.remaining_qty = '35'; },
    c => { c.history[0].postReadProjection.newIntents[0].used = '1'; },
  ];
  for (const mutate of mutations) { const c = actualReopen(); mutate(c); assert.equal(readRecoveryHandoff(c).ok, false); }
});
