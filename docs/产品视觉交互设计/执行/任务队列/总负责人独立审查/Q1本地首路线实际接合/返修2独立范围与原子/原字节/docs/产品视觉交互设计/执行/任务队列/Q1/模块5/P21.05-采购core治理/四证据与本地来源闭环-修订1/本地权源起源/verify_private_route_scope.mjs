import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { freshTargetFixture } from '../../../../../总负责人独立审查/Q1本地首路线实际接合/原子安装与恢复/freshTargetFixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = value => createHash('sha256').update(value).digest('hex'), hash = value => sha(coreCanonical(value));
const code = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js');
const pin = sha(readFileSync(code));
const checks = [], observations = [];
function check(name, fn) { fn(); checks.push({ name, passed: true }); }
const normal = await freshTargetFixture();
function request(x, kind, target) { return { targetKey: target.clientKey, targetKind: kind,
  scope: kind === 'role' ? target.body.rules[0].scope : kind === 'assignment' ? target.scope : target.body.scope,
  validFrom: x.f.at, validUntil: x.f.until }; }
for (const [kind, targets] of [['policy_support', normal.inputs.plan.policies], ['role', normal.inputs.plan.roles], ['assignment', normal.inputs.plan.assignments]]) {
  for (const target of targets) check('actual route A admits bounded ' + kind + ' ' + target.clientKey, () => {
    const input = request(normal, kind, target), a = normal.controller.gate.requireTargetRouteScope(normal.cap, input);
    assert.equal(a.consumerMustEnforceIntersection, true); assert.equal(a.currentEmploymentVerified, false); assert.equal(a.authorityDecisionProduced, false);
    assert.deepEqual(a.effectiveCaps.siteIds, normal.c.routeBody.scope.siteIds.map(x => x.toLowerCase()).sort());
    assert.equal(a.effectiveCaps.legalEntityIds.length, 1); assert.equal(a.effectiveCaps.positionIds.length, 1);
    assert.equal(a.perRuleCaps.length, kind === 'role' ? 2 : 0);
    const current = normal.controller.gate.requireTargetRouteScope(normal.controller.host.collectorCapability, input);
    assert.equal(hash(current), hash(a)); observations.push(a);
  });
}
const role = normal.inputs.plan.roles[0], base = request(normal, 'role', role);
check('clone/cross-purpose handle cannot attest scope', () => assert.throws(() => normal.controller.gate.requireTargetRouteScope({}, base), /opaque_route_session/));
check('random target key and changed caller scope cannot replace actual plan target', () => {
  assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, { ...base, targetKey: 'unadopted' }), /bounded_scope_target/);
  assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, { ...base, scope: null }), /original_target_scope/);
  assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, { ...base, scope: { ...base.scope, selectors: [] } }), /original_target_scope/);
});
check('target kind cannot turn policy support into ordinary policy publish', () => assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, { ...base, targetKind: 'policy' }), /scope_request/));
check('target timeframe cannot exceed route or become empty', () => {
  assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, { ...base, validUntil: '2026-10-28T05:10:00.000002Z' }), /window_outside/);
  assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, { ...base, validUntil: base.validFrom }), /window_outside/);
});
const outside = await freshTargetFixture({ extraSite: true });
for (const [kind, targets] of [['policy_support', outside.inputs.plan.policies], ['role', outside.inputs.plan.roles], ['assignment', outside.inputs.plan.assignments]]) {
  for (const target of targets) check('root and owner signed full plan B still rejected for ' + kind + ' ' + target.clientKey, () => {
    assert(!outside.c.routeBody.scope.siteIds.includes(outside.extraSiteId));
    assert.throws(() => outside.controller.gate.requireTargetRouteScope(outside.cap, request(outside, kind, target)), /site_outside_route/);
    assert.equal(outside.materials.inspect().installed, false);
  });
}
check('expired actual identity/route invalidates a formerly valid scope assessment', () => {
  normal.setTime(normal.f.until); assert.throws(() => normal.controller.gate.requireTargetRouteScope(normal.cap, base), /unavailable|required/);
});
assert.equal(sha(readFileSync(code)), pin);
const result = { scope: 'actual private route content guard only; target material integration is tested separately', routeSHA256: pin, checks,
  actualBoundedAssessments: observations, actualOutsideSignedPlan: outside.inputs.plan, actualOutsideRoute: outside.routePublication,
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  currentCompleteIAMQualified: false };
const path = resolve(here, 'private-route-scope-' + randomUUID() + '.json');
writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, outputPath: path }));
