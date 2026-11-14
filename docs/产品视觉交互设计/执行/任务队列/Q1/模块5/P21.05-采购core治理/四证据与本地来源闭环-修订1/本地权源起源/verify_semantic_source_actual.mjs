import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createScopeRepairFixture } from './create_scope_repair_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalAuthoritySemanticSource, LOCAL_AUTHORITY_SEMANTIC_SCHEMAS, LOCAL_AUTHORITY_SEMANTIC_QUERIES, LOCAL_AUTHORITY_SEMANTIC_SETS } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthoritySemanticSource.js';
const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
async function fixture({ shortAssignment = false } = {}) {
  const x = await createScopeRepairFixture({ shortAssignment });
  const m = x.materials, token = m.begin(x.cap, { request: x.inputs.request, plan: x.inputs.plan });
  for (const target of [...x.inputs.plan.roles, ...x.inputs.plan.assignments]) for (const owner of x.f.owners) {
    const challenge = m.challenge(x.cap, token, target.clientKey, owner.principalId);
    await m.decide(x.cap, token, { targetKey: target.clientKey, principalId: owner.principalId, signature: x.f.signOwner(owner.principalId, challenge) });
  }
  m.commit(x.cap, token);
  const base = m.readCurrent(x.controller.host.collectorCapability), identity = x.x.identity;
  const configuration = { configurationVersion: 'LOCAL-CURRENT-AUTHORITY-SOURCE.1', profile: 'LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1',
    implementationSHA256: pins['coreLocalAuthoritySemanticSource.js'], modelSHA256: identity.modelSHA256, tenantId: x.f.tenantId, namespaceId: randomUUID(),
    targetReceiptId: base.snapshot.original.receiptId, targetSnapshotDigest: base.snapshotDigest, identityReadViewId: identity.readViewId,
    identityRowsDigest: identity.rowsDigest, registryDigest: hash(x.registry.inspectLocalRegistry()), validFrom: x.f.at, validUntil: x.f.until,
    schemaDigests: Object.fromEntries(LOCAL_AUTHORITY_SEMANTIC_SETS.map(s => [s, hash(LOCAL_AUTHORITY_SEMANTIC_SCHEMAS[s])])),
    queryDigests: Object.fromEntries(LOCAL_AUTHORITY_SEMANTIC_SETS.map(s => [s, hash(LOCAL_AUTHORITY_SEMANTIC_QUERIES[s])])),
    auxiliaryOrigins: Object.fromEntries(['denies', 'delegations', 'emergency_grants', 'object_acls'].map(s => [s, { mode: 'new_immutable_owned_origin_collection', initialRows: [] }])),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let onClock = null, onAllocate = null;
  const options = { signedConfiguration: x.f.signConfiguration(configuration), trustedRootPublicKeySpkiBase64: x.f.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalAuthoritySemanticSource.js'], identityWitness: x.x.witness, sourceCapability: x.controller.host.collectorCapability,
    gate: x.controller.gate, readCommittedTargets: m.readCurrent, readDocument: x.inputs.readDocument, roleRegistry: x.registry,
    now: () => { onClock?.(); return x.settings.clock(); }, allocateId: () => { onAllocate?.(); return randomUUID(); } };
  const service = await openLocalAuthoritySemanticSource(options);
  const parameters = { tenantId: x.f.tenantId, actorId: x.f.owners[0].principalId, entry: x.x.commands[0], purposeCode: 'purchase.draft.author', scope: x.inputs.scope };
  return { x, service, options, parameters, setClockHook: f => { onClock = f; }, setAllocateHook: f => { onAllocate = f; } };
}
const checks = [], artifacts = {};
const check = (name, f) => { f(); checks.push({ name, passed: true }); };
const f = await fixture(), { service: s } = f, collector = s.host.collectorCapability;
const capture = s.reader.beginSnapshot(collector, f.parameters), pages = {};
for (const set of LOCAL_AUTHORITY_SEMANTIC_SETS) {
  let cursor = null; const all = [], trace = [];
  do { const page = s.reader.readSet(collector, capture.snapshot, set, { cursor, limit: 3 });
    assert.equal(page.offset, all.length); assert.equal(page.readViewId, capture.readViewId); all.push(...page.rows); trace.push({ offset: page.offset, count: page.rows.length, terminal: page.terminal });
    assert.equal(page.sourceUniverse, 'complete_owned_LOCAL_origin_namespace_only'); cursor = page.nextCursor;
    if (page.terminal) { assert.equal(all.length, page.totalCount); assert.equal(hash(all), page.rowSetDigest); }
  } while (cursor);
  pages[set] = { all, trace };
}
check('seven actual registered queries fully paginate one frame', () => assert.equal(Object.keys(pages).length, 7));
check('four empty stores prove only their named owned LOCAL namespace', () => {
  for (const set of ['denies', 'delegations', 'emergency_grants', 'object_acls']) assert.equal(pages[set].all.length, 0);
  assert.equal(s.host.inspect().auxiliaryStores.length, 4);
});
check('all four actual scope bindings survive semantic collection', () => {
  const bindings = [...pages.memberships.all, ...pages.policies.all].filter(r => r.sourceName === 'target.scope_binding').map(r => JSON.parse(r.rowBytes));
  assert.equal(bindings.length, 4); assert(bindings.some(b => b.assessment.perRuleCaps.length === 2));
});
check('serialized snapshot cannot replace opaque frame', () => assert.throws(() => s.reader.readSet(collector, {}, 'policies')));
s.host.withdrawSet(s.host.managementCapability, 'denies');
check('withdrawal invalidates previously captured frame', () => assert.throws(() => s.reader.readSet(collector, capture.snapshot, 'policies')));
await assert.rejects(openLocalAuthoritySemanticSource(f.options), /already_initialized/u); checks.push({ name: 'same signed adoption cannot recreate withdrawn stores', passed: true });
artifacts.normal = { capture: { ...capture, snapshot: 'opaque capability omitted' }, pages, inspection: s.host.inspect() };
const short = await fixture({ shortAssignment: true });
const shortFrame = short.service.reader.beginSnapshot(short.service.host.collectorCapability, short.parameters);
check('earliest assignment window bounds entire seven-set frame', () => assert.equal(shortFrame.earliestExpiry, '2026-10-28T05:00:10.000001Z'));
short.x.setTime(shortFrame.earliestExpiry);
check('exact assignment expiry rejects old frame', () => assert.throws(() => short.service.reader.readSet(short.service.host.collectorCapability, shortFrame.snapshot, 'organization')));
const allocation = await fixture(); allocation.setAllocateHook(() => allocation.service.host.close(allocation.service.host.managementCapability));
check('allocator-triggered close cannot publish captured frame', () => assert.throws(() => allocation.service.reader.beginSnapshot(allocation.service.host.collectorCapability, allocation.parameters)));
const revoked = await fixture(); revoked.setClockHook(() => revoked.x.controller.host.revoke());
check('source-clock route revocation rejects same capture', () => assert.throws(() => revoked.service.reader.beginSnapshot(revoked.service.host.collectorCapability, revoked.parameters)));
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const output = resolve(here, 'semantic-source-actual-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourcePins: pins, checks, artifacts, scope: 'LOCAL owned source collection only; no employment or IAM allow qualification', currentEmploymentQualified: false, authorityDecisionProduced: false }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, counts: Object.fromEntries(Object.entries(pages).map(([s, p]) => [s, p.all.length])), output }));
