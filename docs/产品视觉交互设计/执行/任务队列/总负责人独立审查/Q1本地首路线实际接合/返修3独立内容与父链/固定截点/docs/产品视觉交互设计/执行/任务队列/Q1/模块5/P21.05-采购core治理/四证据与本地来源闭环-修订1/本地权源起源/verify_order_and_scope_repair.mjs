import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createScopeRepairFixture } from './create_scope_repair_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex');
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const pins = Object.fromEntries(['coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js'].map(n => [n, sha(readFileSync(resolve(src, n)))]));
const checks = [], accepted = [];
async function check(name, run) { await run(); checks.push({ name, passed: true }); }
const x = await createScopeRepairFixture({ extraSite: true, targetSecondSite: false, extraDimensions: true });
const m = x.materials, h = x.cap, token = m.begin(h, { request: x.inputs.request, plan: x.inputs.plan });
const targets = [...x.inputs.plan.roles, ...x.inputs.plan.assignments], [first, second] = x.f.owners;
const signed = (fixture, materialToken, key, owner) => {
  const challenge = fixture.materials.challenge(fixture.cap, materialToken, key, owner.principalId);
  return { targetKey: key, principalId: owner.principalId, signature: fixture.f.signOwner(owner.principalId, challenge), challenge };
};
async function approve(key, owner) { const s = signed(x, token, key, owner); await m.decide(h, token, s); accepted.push(s); }
for (const target of targets) await check('step2 cannot precede same target step1 ' + target.clientKey, async () => {
  const s = signed(x, token, target.clientKey, second); await assert.rejects(m.decide(h, token, s), /previous_target_steps/);
});
await approve(targets[0].clientKey, first);
await check('approved role predecessor cannot satisfy another target approval', async () => {
  await assert.rejects(m.decide(h, token, signed(x, token, targets[1].clientKey, second)), /previous_target_steps/);
});
await approve(targets[0].clientKey, second);
await check('duplicate approved owner cannot create another decision', async () => {
  await assert.rejects(m.decide(h, token, signed(x, token, targets[0].clientKey, first)), /pending_target_step/);
});
const firstAssignment = signed(x, token, targets[1].clientKey, first), pending = m.decide(h, token, firstAssignment);
await check('concurrent following decision rejected while real signature is pending', async () => {
  await assert.rejects(m.decide(h, token, signed(x, token, targets[1].clientKey, second)), /busy_or_unavailable/);
});
await pending; accepted.push(firstAssignment); await approve(targets[1].clientKey, second);
await check('a genuine signature from another target cannot approve current target', async () => {
  const expected = signed(x, token, targets[2].clientKey, first);
  await assert.rejects(m.decide(h, token, { ...expected, signature: accepted[0].signature }), /signature|not_verified/);
});
await approve(targets[2].clientKey, first); await approve(targets[2].clientKey, second);
const out = m.commit(h, token);
await check('normal A still installs exactly three two-step approvals with no rejected-attempt journal effects', () => {
  assert.equal(accepted.length, 6); assert.equal(out.records.length, 61);
  assert.equal(out.journal.filter(j => j.phase === 'owner_decision_actually_verified').length, 6);
  for (const target of out.records.filter(r => r.carrierKind === 'target')) {
    const approval = out.records.find(r => r.carrierKind === 'approval' && r.id === target.body.approvalId);
    const ids = approval.body.stepIds;
    const observed = out.journal.filter(j => j.phase === 'owner_decision_actually_verified' && ids.includes(j.stepId));
    assert.deepEqual(observed.map(j => j.stepId), ids);
  }
  assert.equal(out.scopeBindings.bindings.length, 4);
});
const role = x.inputs.plan.roles[0], assignment = x.inputs.plan.assignments[0], rule = role.body.rules[0], routeScope = x.c.routeBody.scope;
const candidate = { consumerProfile: 'LOCAL-PURCHASE-AUTHOR-SCOPE-CONSUMER.1', roleTargetKey: role.clientKey,
  assignmentTargetKey: assignment.clientKey, ruleKey: rule.ruleKey, context: { actorId: assignment.userId,
    siteId: routeScope.siteIds[0], legalEntityId: routeScope.legalEntityIds[0], departmentId: routeScope.departmentIds[0],
    positionId: routeScope.positionIds[0], entry: routeScope.authorEntries.find(e => e.command === rule.entry.code) } };
let within;
await check('actual consumer intersects original scopes with all route caps for A without claiming missing IAM', () => {
  within = x.controller.reader.assessScopedAuthorUse(x.controller.host.collectorCapability, candidate);
  assert.equal(within.scopeIntersectionWithin, true); assert.equal(within.status, 'incomplete');
  assert.equal(within.authorityDecisionProduced, false); assert.equal(within.currentEmploymentVerified, false);
});
const rejectionObservations = [];
for (const dimension of ['siteId', 'legalEntityId', 'departmentId', 'positionId']) await check('actual consumer rejects outside ' + dimension, () => {
  const copy = structuredClone(candidate); copy.context[dimension] = dimension === 'siteId' ? x.extraSiteId : x.extraDimensionIds[dimension];
  const result = x.controller.reader.assessScopedAuthorUse(x.controller.host.collectorCapability, copy);
  assert.equal(result.status, 'outside'); assert.equal(result.scopeIntersectionWithin, false); rejectionObservations.push({ dimension, result });
});
await check('unknown consumer, null context and wrong opaque capability cannot bypass scope binding', () => {
  const read = input => x.controller.reader.assessScopedAuthorUse(x.controller.host.collectorCapability, input);
  assert.throws(() => read({ ...candidate, consumerProfile: 'unrecognized-reader' }), /known_scope/);
  assert.throws(() => read({ ...candidate, context: null }), /candidate_scope_context/);
  assert.throws(() => x.controller.reader.assessScopedAuthorUse({}, candidate), /opaque_route_collector/);
});
const outside = await createScopeRepairFixture({ extraSite: true, targetSecondSite: true });
await check('root and both route owners signing actual B plan cannot override published A route or leave half installation', () => {
  assert.throws(() => outside.materials.begin(outside.cap, { request: outside.inputs.request, plan: outside.inputs.plan }), /site_outside_route/);
  assert.equal(outside.materials.inspect().installed, false); assert.equal(outside.materials.inspect().staged, 0);
  assert.equal(outside.allocationCalls(), 0);
  assert.equal(outside.controller.host.observeOrigin(outside.cap).targetQuery.totalCount, 0);
});
const withdrawn = await createScopeRepairFixture();
const wt = withdrawn.materials.begin(withdrawn.cap, { request: withdrawn.inputs.request, plan: withdrawn.inputs.plan });
const decision = signed(withdrawn, wt, withdrawn.inputs.plan.roles[0].clientKey, withdrawn.f.owners[0]);
const verifying = withdrawn.materials.decide(withdrawn.cap, wt, decision);
withdrawn.x.source.host.close();
await check('actual source withdrawal during signature verification does not publish target state', async () => {
  await assert.rejects(verifying, /required|unavailable/); assert.equal(withdrawn.materials.inspect().installed, false);
});
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin, 'source changed during repair verification');
const output = { scriptSHA256:sha(readFileSync(fileURLToPath(import.meta.url))), fixtureSHA256:sha(readFileSync(resolve(here,'create_scope_repair_fixture.mjs'))), scope: 'principal cross-check of actual ordered target approvals and scope-enforcing consumer', sourcePins: pins, checks,
  actualAcceptedTargetDecisions: accepted, actualNormalPublication: out, actualNormalRoute: x.routePublication, actualNormalInputPlan: x.inputs.plan, actualOutsideRoute: outside.routePublication,
  actualOutsideSignedPlan: outside.inputs.plan, scopeConsumerWithin: within, scopeConsumerOutside: rejectionObservations,
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  currentCompleteIAMQualified: false, ordinarySubmitAuthorized: false };
const path = resolve(here, 'order-scope-repair-' + randomUUID() + '.json');
writeFileSync(path, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, outputPath: path }));
