import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseWriteFixture } from './create_actual_purchase_write_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalPurchaseFourEvidence, assertActualLocalPurchaseFourEvidenceAt, LOCAL_PURCHASE_FOUR_PROFILE, LOCAL_PURCHASE_FOUR_SCHEMAS } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseFourEvidence.js';
import { qualifyActualLocalPurchaseWritePlan } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseWritePlan.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseFourEvidence.js', 'coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalEvidenceStore.js', 'coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalPurchaseReferenceSource.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
async function setup() {
  const f = await createActualPurchaseWriteFixture(), prepared = f.writer.reader.prepare(f.owner, f.input), root = f.f.x.f.x.f;
  const c = { namespace: 'LOCAL-PURCHASE-FOUR-EVIDENCE.1', namespaceId: randomUUID(), tenantId: prepared.observation.tenantId,
    writerNamespaceId: prepared.observation.namespaceId, implementationSHA256: pins[names[0]], profileDigest: hash(LOCAL_PURCHASE_FOUR_PROFILE),
    schemaDigests: Object.fromEntries(Object.entries(LOCAL_PURCHASE_FOUR_SCHEMAS).map(([code, s]) => [code, hash(s)])),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let failAfter = null, onAllocate = null, allocations = 0;
  const options = { signedConfiguration: root.signConfiguration(c), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins[names[0]], writePlanService: f.writer, writePlanToken: prepared.token,
    allocateId: () => { allocations++; onAllocate?.(); if (failAfter !== null && --failAfter < 0) throw Error('ACTUAL_TEST_ALLOCATION_FAILURE'); return randomUUID(); } };
  const producer = await openLocalPurchaseFourEvidence(options);
  return { f, prepared, producer, options, allocations: () => allocations, failAfter: n => { failAfter = n; }, onAllocate: f => { onAllocate = f; } };
}
const checks = [], pass = name => checks.push({ name, passed: true }), artifacts = {};
const n = await setup(), issued = n.producer.client.captureAndIssue(); assert.equal(issued.status, 'issued');
assert.equal(Object.keys(issued.evidence).length, 4); assert.equal(n.producer.host.inspect().originals.length, 4);
const read = n.producer.client.readCurrent(); assert.equal(read.status, 'available');
const frameIds = new Set();
for (const [role, original] of Object.entries(read.originals)) {
  assert.equal(original.body.bodyRevision, 'PurchaseAuthorEvidence.LOCAL-current.3'); assert.equal(original.body.role, role);
  assert.equal(sha(original.bodyBytes), original.original.contentDigest); assert.equal(hash(JSON.parse(original.body.canonicalPayloadBytes)), original.body.payloadDigest);
  frameIds.add(original.frame.frameId);
}
assert.equal(frameIds.size, 1); assert.equal(n.f.writer.host.inspect().stateEpoch, '0'); pass('four exact new schema originals atomically issued from one actual private frame without business effect');
const qualified = qualifyActualLocalPurchaseWritePlan(n.f.writer, n.prepared.token);
assert.equal(assertActualLocalPurchaseFourEvidenceAt(n.producer, n.prepared.token, issued.evidence, qualified.evaluatedAt).status, 'available'); pass('final private composer fence verifies all four exact original refs and plan');
assert.throws(() => assertActualLocalPurchaseFourEvidenceAt({ ...n.producer }, n.prepared.token, issued.evidence, qualified.evaluatedAt)); pass('producer facade cannot supply four qualifications');
const altered = structuredClone(issued.evidence); altered.write_plan.original.contentDigest = '0'.repeat(64);
assert.throws(() => assertActualLocalPurchaseFourEvidenceAt(n.producer, n.prepared.token, altered, qualified.evaluatedAt)); pass('one changed original invalidates entire exact four set');
await assert.rejects(openLocalPurchaseFourEvidence(n.options), /already_initialized/u); pass('signed namespace replay cannot reset original store');
const cached = n.producer.client.captureAndIssue(); assert.deepEqual(cached.evidence, issued.evidence); assert.equal(n.producer.host.inspect().originals.length, 4); pass('same current cached set preserves exact four originals');
artifacts.normal = { issued, read, journal: n.producer.host.inspect(), proposedWritePlan: n.prepared.observation };
n.producer.host.revokeIssuer(); assert.notEqual(n.producer.client.readCurrent().status, 'available'); assert.notEqual(n.producer.client.captureAndIssue().status, 'issued');
assert.equal(n.producer.host.inspect().originals.length, 4); pass('issuer revocation rejects current read and cached issuance while retaining all original bytes');
const failed = await setup(); failed.failAfter(2); const aborted = failed.producer.client.captureAndIssue();
assert.notEqual(aborted.status, 'issued'); assert.equal(failed.producer.host.inspect().originals.length, 0); pass('mid-allocation failure publishes zero documents');
const measure = await setup(); let measuredCalls = 0; measure.f.f.x.f.setReaderHook(() => { measuredCalls++; }); measure.producer.client.captureAndIssue(); assert(measuredCalls > 0);
for (const mode of ['producer', 'owner', 'issuer', 'writer', 'reference', 'employment', 'route', 'expiry']) {
  const x = await setup(); let calls = 0, fired = false;
  x.f.f.x.f.setReaderHook(() => { if (++calls !== measuredCalls) return; fired = true;
    if (mode === 'producer') x.producer.host.close();
    else if (mode === 'owner') x.producer.host.closeOwner();
    else if (mode === 'issuer') x.producer.host.revokeIssuer();
    else if (mode === 'writer') x.f.writer.host.close(x.f.writer.host.managementCapability);
    else if (mode === 'reference') x.f.f.source.host.close(x.f.f.source.host.managementCapability);
    else if (mode === 'employment') x.f.f.x.employment.host.close(x.f.f.x.employment.host.managementCapability);
    else if (mode === 'route') x.f.f.x.f.x.controller.host.revoke();
    else x.f.f.x.f.x.setTime('2026-10-28T05:00:10.000001Z');
  });
  let result = null; try { result = x.producer.client.captureAndIssue(); } catch (e) { result = { status: 'unavailable', reason: e.message }; }
  assert(fired); assert.notEqual(result.status, 'issued'); assert.equal(x.producer.host.inspect().originals.length, 0); assert.equal(x.f.writer.host.inspect().stateEpoch, '0');
  pass('last qualified source callback ' + mode + ' rejects four issuance with zero documents and zero business effects');
}
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const output = resolve(here, 'local-purchase-four-evidence-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourcePins: pins, measuredCalls, checks, artifacts, schemas: LOCAL_PURCHASE_FOUR_SCHEMAS,
  limits: ['new explicit LOCAL-current.3; not native61 current-assignment.local.2', 'four actual private material originals; not business commit', 'late847/two result documents/outbox and original B-R unknown UI still pending'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, measuredCalls, output }));
