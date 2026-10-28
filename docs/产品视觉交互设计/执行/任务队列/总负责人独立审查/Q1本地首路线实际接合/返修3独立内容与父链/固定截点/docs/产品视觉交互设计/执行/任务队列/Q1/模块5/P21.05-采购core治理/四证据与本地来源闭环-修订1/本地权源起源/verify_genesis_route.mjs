import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { offlineIdentityFixture as f } from './create_offline_identity_fixture.mjs';
import { openLocalAuthorityIdentitySource, readLocalAuthorityIdentityWitness } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentitySource.js';
import { openLocalAuthorityGenesisRoute, LOCAL_GENESIS_ROUTE_SCHEMAS, LOCAL_GENESIS_ROUTE_RUNNERS, localGenesisRouteIntent } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = b => createHash('sha256').update(b).digest('hex'), hash = x => sha(coreCanonical(x));
const code = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js');
const rootDecision = resolve(here, '../../../../../总负责人独立审查/Q1本地权源bootstrap定位/根LOCAL首路线起源采用与执行门.md');
let clock = f.at;
const source = await openLocalAuthorityIdentitySource(f.identityOptions(() => clock));
const cp = source.host.identityControlPlane;
assert.equal(cp.host.installIdentity(cp.host.installationCapability).status, 'installed');
const witness = source.host.mintWitness(cp.host.installationCapability).witness;
const identity = readLocalAuthorityIdentityWitness(witness, 'bounded_genesis_identity_source');
const commands = [
  { command: 'purchase.request.createDraft', unit: 'UNIT515-f431da9ad1840f6387e1d3bb', av: 'AV458-049e95d0a3755c9f0069' },
  { command: 'purchase.request.reviseDraft', unit: 'UNIT515-8b90c72aaf382a7fb7512235', av: 'AV458-c02a25b13c904d7efc97' },
];
const body = { namespace: 'LOCAL-AUTHORITY-GENESIS-ROUTE.1', tenantId: f.tenantId, version: 1, ruleKind: 'approval',
  scope: { tenantId: f.tenantId, siteIds: [f.siteId], legalEntityIds: [f.legalId], departmentIds: [f.departmentId], positionIds: [f.positionId],
    principalIds: f.owners.map(x => x.principalId), targetKinds: ['role', 'assignment'], purposes: ['genesis.role.publish', 'genesis.assignment.grant'],
    authorEntries: commands, authorCapabilities: ['draft', 'read'], validFrom: f.at, validUntil: f.until },
  requiredReviewKinds: ['validation', 'simulation', 'scope'], nodes: f.owners.map((o, i) => ({ stepNo: i + 1, approverRoleId: null,
    principalId: o.principalId, requiredApprovals: 1, condition: { kind: 'always' } })) };
const boundedPlan = { stage: 'route_stage_only_not_auth416_genesis', tenantId: f.tenantId,
  existingPrincipalIds: f.owners.map(x => x.principalId), plannedTargetKinds: ['role', 'assignment'], authorEntries: commands };
const c = { configurationVersion: body.namespace, profile: 'LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1', rootDecisionSHA256: sha(readFileSync(rootDecision)),
  modelSHA256: identity.modelSHA256, implementationSHA256: sha(readFileSync(code)), identityIntentDigest: identity.identityIntentDigest,
  identityReadViewId: identity.readViewId, routeBody: body, nonce: randomUUID(), intentDigest: hash({ boundedPlan, routeBody: body }), planDigest: hash(boundedPlan),
  moduleContractAdmissionDigest: hash({ decision: sha(readFileSync(rootDecision)), routeBody: body, schemas: LOCAL_GENESIS_ROUTE_SCHEMAS, runners: LOCAL_GENESIS_ROUTE_RUNNERS }),
  validFrom: f.at, validUntil: f.until, schemaDigests: Object.fromEntries(Object.values(LOCAL_GENESIS_ROUTE_SCHEMAS).map(s => [s.$id, hash(s)])),
  runnerAdoptions: LOCAL_GENESIS_ROUTE_RUNNERS, localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
c.intentDigest = localGenesisRouteIntent(c);
const clone = x => JSON.parse(JSON.stringify(x));
const options = config => ({ signedConfiguration: f.signConfiguration(config), trustedRootPublicKeySpkiBase64: f.publicRootKeySpkiBase64,
  expectedImplementationSHA256: c.implementationSHA256, identityWitness: witness, boundedPlan, now: () => clock });
const checks = [];
async function check(name, fn) { await fn(); checks.push({ name, passed: true }); }
await check('same shape unsigned configuration rejected', async () => {
  const o = options(c); o.signedConfiguration.configuration.nonce = randomUUID(); o.signedConfiguration.configuration.intentDigest = localGenesisRouteIntent(o.signedConfiguration.configuration); await assert.rejects(openLocalAuthorityGenesisRoute(o), /signature_invalid/);
});
await check('caller rows cannot substitute opaque live identity source', async () => {
  await assert.rejects(openLocalAuthorityGenesisRoute({ ...options(c), identityWitness: identity }), /identity_source_required/);
});
await check('genuine signature cannot approve SQL condition, duplicate person or future role', async () => {
  for (const mutation of ['script', 'same-person', 'future-role']) {
    const changed = clone(c);
    if (mutation === 'script') changed.routeBody.nodes[0].condition = { kind: 'sql', text: 'select true' };
    if (mutation === 'same-person') changed.routeBody.nodes[1].principalId = changed.routeBody.nodes[0].principalId;
    if (mutation === 'future-role') { changed.routeBody.nodes[0].approverRoleId = randomUUID(); changed.routeBody.nodes[0].principalId = null; }
    changed.intentDigest = localGenesisRouteIntent(changed);
    await assert.rejects(openLocalAuthorityGenesisRoute(options(changed)), /typed_current_route_body_invalid/);
  }
});
await check('wrong adoption purpose or changed case pre-expectations rejected', async () => {
  const changed = clone(c); changed.runnerAdoptions.simulation = changed.runnerAdoptions.validation;
  await assert.rejects(openLocalAuthorityGenesisRoute(options(changed)), /configuration_mismatch/);
});
const route = await openLocalAuthorityGenesisRoute(options(c)), cap = route.host.sessionCapability;
await check('serialized session does not prepare or read', () => assert.throws(() => route.host.prepare({}), /opaque_route_session/));
const prepared = route.host.prepare(cap);
await check('three actual local evaluations capture full input, expected and actual cases', () => {
  assert.equal(prepared.status, 'prepared'); assert.equal(prepared.evaluations.length, 3);
  for (const e of prepared.evaluations) { const input = JSON.parse(e.inputBytes), output = JSON.parse(e.outputBytes);
    assert.equal(output.status, 'passed'); assert.equal(output.kind, e.kind); assert(output.cases.length >= 5);
    assert(output.cases.every(x => x.matched && JSON.parse(x.inputBytes)));
    assert.equal(e.digest, hash({ input, output })); }
});
await check('unapproved or one-owner route cannot publish', async () => {
  assert.throws(() => route.host.publish(cap, prepared.token), /all_independent/);
  const first = f.owners[0].principalId, statement = { ...clone(prepared.challenge), principalId: first, decision: 'approved' };
  assert.equal((await route.host.decide(cap, prepared.token, first, f.signOwner(first, statement))).status, 'verified');
  assert.throws(() => route.host.publish(cap, prepared.token), /all_independent/);
});
await check('signature over altered route plan digest and reused first signature rejected', async () => {
  const second = f.owners[1].principalId, statement = { ...clone(prepared.challenge), principalId: second, decision: 'approved' };
  statement.planDigest = hash('wrong actual plan');
  await assert.rejects(route.host.decide(cap, prepared.token, second, f.signOwner(second, statement)), /signature_invalid/);
  const first = f.owners[0].principalId;
  await assert.rejects(route.host.decide(cap, prepared.token, first, f.signOwner(first, { ...clone(prepared.challenge), principalId: first, decision: 'approved' })), /distinct_route_decision/);
});
const second = f.owners[1].principalId;
await route.host.decide(cap, prepared.token, second, f.signOwner(second, { ...clone(prepared.challenge), principalId: second, decision: 'approved' }));
const published = route.host.publish(cap, prepared.token);
await check('actual ordered stages, signatures, local registration and atomic publication retained', () => {
  assert.equal(published.status, 'published'); const p = published.publication;
  assert.deepEqual(p.stages.map(x => x.state), ['draft', 'validated', 'owner_decision', 'owner_decision', 'published']);
  assert.equal(p.ownerDecisions.length, 2); assert.equal(p.schemaRegistrations.length, 3); assert.equal(p.runnerAdoptions.length, 3);
  assert.equal(p.nativeBindingSatisfied, false); assert.equal(p.route.status, 'published');
});
const lookup = { tenantId: f.tenantId, nonce: c.nonce, intentDigest: c.intentDigest };
const projection = route.reader.readPublishedRoute(cap, lookup);
await check('trusted reader returns exact finite local projection and original result', () => {
  assert.equal(projection.id, published.publication.route.id); assert.equal(projection.nodes.length, 2);
  assert.equal(route.reader.original(cap, lookup).publication.receiptId, published.publication.receiptId);
  assert.throws(() => route.reader.readPublishedRoute(cap, { ...lookup, nonce: randomUUID() }), /not_found/);
});
await check('same tenant genesis cannot republish by a new open or nonce', async () => {
  assert.throws(() => route.host.prepare(cap), /already_closed/);
  const changed = clone(c); changed.nonce = randomUUID(); changed.intentDigest = localGenesisRouteIntent(changed); const next = await openLocalAuthorityGenesisRoute(options(changed));
  assert.throws(() => next.host.prepare(next.host.sessionCapability), /already_closed/);
});
await check('separate collector capability reads route and cannot mint installation session', () => {
  assert.equal(route.reader.readPublishedRoute(route.host.collectorCapability, lookup).id, projection.id);
  assert.throws(() => route.gate.requireSession(route.host.collectorCapability), /opaque_route_session/);
  assert.throws(() => route.gate.requireSourceSession(cap), /opaque_route_collector/);
});
const claimContext = { namespace: 'LOCAL-AUTHORITY-TARGET-MATERIALS.1', tenantId: f.tenantId,
  nonce: c.nonce, intentDigest: c.intentDigest, planDigest: c.planDigest };
let claim;
await check('wrong plan or clone cannot claim target genesis and real claim is opaque', () => {
  assert.throws(() => route.gate.claimGenesis({}, claimContext), /opaque_route_session/);
  assert.throws(() => route.gate.claimGenesis(cap, { ...claimContext, planDigest: hash('other plan') }), /exact_target_genesis_claim/);
  claim = route.gate.claimGenesis(cap, claimContext);
  assert.deepEqual(JSON.parse(JSON.stringify(claim)), {});
});
const competing = await openLocalAuthorityGenesisRoute(options(c));
await check('same tenant target lock excludes second materializer instance', () => {
  assert.throws(() => competing.gate.claimGenesis(competing.host.sessionCapability, claimContext), /already_attempted/);
});
let installedPointer = null, calls = 0;
const mechanicsResult = { namespace: 'LOCAL-AUTHORITY-TARGET-MATERIALS.1', nativeBindingSatisfied: false,
  testScope: 'gate_atomic_pointer_mechanics_only', auth416GenesisExecuted: false };
await check('invalid final result or cloned claim never runs install callback', () => {
  assert.throws(() => route.gate.commitGenesis(cap, {}, () => calls++, mechanicsResult), /current_target_claim/);
  assert.throws(() => route.gate.commitGenesis(cap, claim, () => calls++, { namespace: 'native161' }), /explicit_local_target_result/);
  assert.equal(calls, 0); assert.equal(installedPointer, null);
});
await check('single synchronous target pointer installation retains exact original result', () => {
  const original = route.gate.commitGenesis(cap, claim, () => { installedPointer = mechanicsResult; calls++; }, mechanicsResult);
  assert.equal(calls, 1); assert.deepEqual(original, mechanicsResult);
  assert.deepEqual(route.gate.readGenesisOriginal(route.host.collectorCapability, lookup).original, mechanicsResult);
  assert.throws(() => route.gate.commitGenesis(cap, claim, () => calls++, mechanicsResult), /current_target_claim/);
  assert.equal(calls, 1);
});
await check('route alone cannot verify a target absent from the bound actual plan', async () => {
  const owner = f.owners[0].principalId, challenge = { namespace: 'LOCAL-AUTHORITY-TARGET-MATERIALS.1', profile: c.profile,
    tenantId: f.tenantId, mode: 'genesis', nonce: c.nonce, intentDigest: c.intentDigest, planDigest: c.planDigest,
    principalId: owner, decision: 'approved', validUntil: f.until, routeDigest: hash(projection), targetKey: 'funds.pay',
    bodyDigest: hash({ amount: 1 }), scopeDigest: hash({}) };
  await assert.rejects(route.gate.verifyOwnerDecision(cap, challenge, f.signOwner(owner, challenge)), /full_auth416_plan_required|exact_bounded_plan_target/);
});
const revocable = await openLocalAuthorityGenesisRoute(options(c));
await check('root revocation denies published reads and never clears original state', () => {
  revocable.host.revoke(); assert.throws(() => revocable.reader.readPublishedRoute(revocable.host.sessionCapability, lookup), /window_unavailable/);
  assert.equal(revocable.host.inspect().publication.receiptId, published.publication.receiptId);
});
await check('half-open expiry denies published and original reads', () => {
  clock = f.until; assert.throws(() => route.reader.readPublishedRoute(cap, lookup), /identity_source_required|window_unavailable/);
  assert.equal(route.reader.original(cap, lookup).status, 'unavailable');
});
assert.equal(sha(readFileSync(code)), c.implementationSHA256);
const result = { namespace: body.namespace, stage: 'actual_local_route_only', checks, signedConfiguration: f.signConfiguration(c),
  publicRootKeySpkiBase64: f.publicRootKeySpkiBase64, routeSourceSHA256: c.implementationSHA256, publication: published.publication,
  projection, privateKeyHandling: f.privateKeyHandling, localSimulationOnly: true, enterpriseOwnershipVerified: false,
  productionExecutionAuthorized: false, auth416GenesisExecuted: false, roleOrAssignmentInstalled: false };
const path = resolve(here, 'genesis-route-' + randomUUID() + '.json');
writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, actualEvaluations: 3, independentlySignedOwners: 2, outputPath: path }));
