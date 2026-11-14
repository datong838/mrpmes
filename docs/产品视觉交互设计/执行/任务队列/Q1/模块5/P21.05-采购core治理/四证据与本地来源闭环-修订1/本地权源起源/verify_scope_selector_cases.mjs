import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createScopeRepairFixture } from './create_scope_repair_fixture.mjs';

const here = dirname(fileURLToPath(import.meta.url)), sha = b => createHash('sha256').update(b).digest('hex');
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const pins = Object.fromEntries(['coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js'].map(n => [n, sha(readFileSync(resolve(src, n)))]));
const checks = [], refused = [];
for (const [mode, reason] of [['mixed_sites', /site_outside_route/], ['tenant_all', /tenant_all_exceeds/], ['subject_unknown', /subject_resolution_incomplete/]]) {
  const x = await createScopeRepairFixture({ extraSite: true, targetSecondSite: false, selectorMode: mode });
  assert.throws(() => x.materials.begin(x.cap, { request: x.inputs.request, plan: x.inputs.plan }), reason);
  assert.equal(x.allocationCalls(), 0); assert.equal(x.materials.inspect().staged, 0); assert.equal(x.materials.inspect().installed, false);
  assert.equal(x.controller.host.observeOrigin(x.cap).targetQuery.totalCount, 0);
  refused.push({ mode, actualSignedPlan: x.inputs.plan, actualRoute: x.routePublication.route });
  checks.push({ name: mode + ' rejected without allocation or root claim', passed: true });
}
for (const mode of ['empty', 'null_selectors']) {
  await assert.rejects(createScopeRepairFixture({ extraSite: true, targetSecondSite: false, selectorMode: mode }), /material_schema_invalid/);
  checks.push({ name: mode + ' rejected by exact original scope schema before full controller setup', passed: true });
}
const d = await createScopeRepairFixture({ extraSite: true, targetSecondSite: false, selectorMode: 'department_a' });
const token = d.materials.begin(d.cap, { request: d.inputs.request, plan: d.inputs.plan });
for (const target of [...d.inputs.plan.roles, ...d.inputs.plan.assignments]) for (const owner of d.f.owners) {
  const challenge = d.materials.challenge(d.cap, token, target.clientKey, owner.principalId);
  await d.materials.decide(d.cap, token, { targetKey: target.clientKey, principalId: owner.principalId, signature: d.f.signOwner(owner.principalId, challenge) });
}
const publication = d.materials.commit(d.cap, token);
assert.equal(publication.records.length, 61);
assert(publication.scopeBindings.bindings.every(x => x.assessment.effectiveCaps.siteIds.includes(d.f.siteId)));
checks.push({ name: 'department A resolves through actual directory to A cap and installs six ordered decisions', passed: true });
const role = d.inputs.plan.roles[0], assignment = d.inputs.plan.assignments[0], rule = role.body.rules[0], upper = d.c.routeBody.scope;
const input = { consumerProfile: 'LOCAL-PURCHASE-AUTHOR-SCOPE-CONSUMER.1', roleTargetKey: role.clientKey, assignmentTargetKey: assignment.clientKey,
  ruleKey: rule.ruleKey, context: { actorId: assignment.userId, siteId: d.f.siteId, legalEntityId: upper.legalEntityIds[0],
    departmentId: d.f.departmentId, positionId: upper.positionIds[0], entry: upper.authorEntries.find(x => x.command === rule.entry.code) } };
const a = d.controller.reader.assessScopedAuthorUse(d.controller.host.collectorCapability, input);
assert.equal(a.scopeIntersectionWithin, true); assert.equal(a.status, 'incomplete');
const b = structuredClone(input); b.context.siteId = d.extraSiteId;
assert.equal(d.controller.reader.assessScopedAuthorUse(d.controller.host.collectorCapability, b).status, 'outside');
checks.push({ name: 'original department scope cannot erase inherited business-site cap; no employment/allow inferred', passed: true });
const short = await createScopeRepairFixture({ shortAssignment: true });
const st = short.materials.begin(short.cap, { request: short.inputs.request, plan: short.inputs.plan });
for (const target of [...short.inputs.plan.roles, ...short.inputs.plan.assignments]) for (const owner of short.f.owners) {
  const challenge = short.materials.challenge(short.cap, st, target.clientKey, owner.principalId);
  await short.materials.decide(short.cap, st, { targetKey: target.clientKey, principalId: owner.principalId, signature: short.f.signOwner(owner.principalId, challenge) });
}
const shortPublication = short.materials.commit(short.cap, st);
const sr = short.inputs.plan.roles[0], sa = short.inputs.plan.assignments[0], upperShort = short.c.routeBody.scope;
const shortInput = { consumerProfile: 'LOCAL-PURCHASE-AUTHOR-SCOPE-CONSUMER.1', roleTargetKey: sr.clientKey, assignmentTargetKey: sa.clientKey,
  ruleKey: sr.body.rules[0].ruleKey, context: { actorId: sa.userId, siteId: short.f.siteId, legalEntityId: upperShort.legalEntityIds[0],
    departmentId: short.f.departmentId, positionId: upperShort.positionIds[0], entry: upperShort.authorEntries[0] } };
assert.equal(short.controller.reader.assessScopedAuthorUse(short.controller.host.collectorCapability, shortInput).scopeIntersectionWithin, true);
short.setTime(sa.validUntil);
const expired = short.controller.reader.assessScopedAuthorUse(short.controller.host.collectorCapability, shortInput);
assert.equal(expired.status, 'outside'); assert.equal(expired.scopeIntersectionWithin, false);
assert.throws(() => short.materials.readCurrent(short.controller.host.collectorCapability), /window|expired/);
checks.push({ name: 'shorter assignment cap expires at exact UTC6 boundary even while route and bundle remain current', passed: true });
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const result = { scope: 'additional actual signed selector cases, typed failures separate from containment failures', sourcePins: pins, checks, refused,
  actualDepartmentPublication: publication, departmentWithinAssessment: a, actualShortWindowPublication: shortPublication, expiredScopeConsumer: expired, currentEmploymentVerified: false,
  currentCompleteIAMQualified: false, localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  scriptSHA256: sha(readFileSync(fileURLToPath(import.meta.url))), fixtureSHA256: sha(readFileSync(resolve(here, 'create_scope_repair_fixture.mjs'))) };
const path = resolve(here, 'scope-selector-cases-' + randomUUID() + '.json'); writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, outputPath: path }));
