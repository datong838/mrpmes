import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { createPurchaseRoleRegistry } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js';
import { createPurchaseEvidenceRuntime } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceRuntime.js';
import { inspectPurchaseEvidenceBody } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceBodies.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { createRegisteredPurchaseEvidenceContentCase } from '../四正文/create-registered-content-case.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const sha = x => createHash('sha256').update(x).digest('hex'), clone = x => JSON.parse(JSON.stringify(x));
const at = '2026-10-28T05:00:00.000001Z';
const paths = {
  store: '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalEvidenceStore.js',
  runtime: '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceRuntime.js',
  roles: '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js',
  bodies: '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceBodies.js',
  factory: '../四正文/create-registered-content-case.mjs',
};
const beforePins = Object.fromEntries(Object.entries(paths).map(([k, p]) => [k, sha(readFileSync(resolve(here, p)))]));
const checks = [], runs = [];
function check(name, fn) { fn(); checks.push({ name, passed: true }); }
function create({ lifetimeMicros = '300000000', wrapCase, otherRegistry } = {}) {
  const registry = createPurchaseRoleRegistry(), source = createRegisteredPurchaseEvidenceContentCase({ roleRegistry: registry, registeredAt: at });
  let clock = at;
  const actualCase = wrapCase ? wrapCase(source) : source;
  const runtime = createPurchaseEvidenceRuntime({ roleRegistry: otherRegistry || registry, sourceCase: actualCase,
    lifetimeMicros, now: () => clock });
  return { registry, source, runtime, setClock: value => { clock = value; } };
}
const sample = create(), issued = sample.runtime.client.captureAndIssue(), read = sample.runtime.client.readCurrent();
check('actual four typed originals issued and current same-frame reader available', () => {
  assert.equal(issued.status, 'issued'); assert.equal(read.status, 'available');
  assert.equal(sample.runtime.host.inspectAudit().evidenceStore.originals.length, 4);
});
check('all four original exact bytes independently SHA checked and content consumer zero-gap', () => {
  for (const original of Object.values(read.originals)) {
    assert.equal(sha(original.bodyBytes), original.original.contentDigest);
    assert.equal(coreCanonical(JSON.parse(original.bodyBytes)), original.bodyBytes);
    const inspected = inspectPurchaseEvidenceBody(original.schemaCode, original.body);
    assert.equal(inspected.shapeValid, true); assert.equal(inspected.semanticConsistent, true);
    assert.deepEqual(inspected.issues, []); assert.deepEqual(inspected.gaps, []);
  }
});
check('actual 14 Schema and two command registrations match source carrier and planned write', () => {
  const s = read.originals.current_source.body, carrier = s.localRegistrations;
  assert.equal(carrier.registryId, sample.registry.inspectLocalRegistry().localRegistryId);
  assert.equal(carrier.schemas.length, 14); assert.equal(carrier.commands.length, 2);
  assert.equal(read.originals.write_plan.body.physicalAssembly.commandRevisionId, sample.registry.command('create').commandRevisionId);
  assert.equal(read.originals.authorization.body.requestSchemaRevisionId, sample.registry.command('create').roles.logical.schemaRevisionId);
});
check('59 actual private source collections and terminal counts preserved', () => {
  const sets = read.originals.current_source.body.sourceSets;
  assert.equal(sets.length, 59); assert.equal(new Set(sets.map(s => s.table)).size, 59);
  for (const set of sets) { assert.equal(set.rows.length, set.read.totalCount); assert.equal(set.rows.length, set.read.rowCount); assert.equal(set.read.terminalCursor, null); }
});
check('exact NUL-bearing role documents use named local bytes carrier, not fake JSONB rows', () => {
  const s = read.originals.current_source.body;
  assert.equal(s.sourceSets.find(x => x.table === 'contract_schema_revision').rows.length, 2);
  assert.equal(s.sourceSets.find(x => x.table === 'contract_command_revision').rows.length, 0);
  const inspect = inspectPurchaseEvidenceBody(s.schemaCode, s);
  assert.equal(inspect.derived.localRuntimeRegistrations.physical161SchemaMirrors.filter(x => !x.physical161SchemaMirrorCompatible).length, 4);
});
check('repeat capture of available originals returns same set without another issuance', () => {
  assert.deepEqual(sample.runtime.client.captureAndIssue(), issued);
  assert.equal(sample.runtime.host.inspectAudit().evidenceStore.originals.length, 4);
});
check('client exposes no owner, issuer, frame capability, sourceCase, host or journal API', () => {
  assert.deepEqual(Object.keys(sample.runtime.client).sort(), ['captureAndIssue', 'close', 'readCurrent']);
  assert(!Object.hasOwn(issued, 'token')); assert(!Object.hasOwn(issued.frame, 'token'));
});
check('public copies cannot alter retained actual source bytes', () => {
  assert.throws(() => { read.originals.current_source.body.localRegistrations.schemas.pop(); });
  assert.equal(sample.runtime.client.readCurrent().originals.current_source.bodyBytes, read.originals.current_source.bodyBytes);
});
check('other actual registry cannot inherit this source registration and future plan', () => {
  const x = create({ otherRegistry: createPurchaseRoleRegistry() });
  assert.equal(x.runtime.client.captureAndIssue().status, 'incomplete');
  assert.equal(x.runtime.host.inspectAudit().evidenceStore.originals.length, 0);
  runs.push({ kind: 'wrong_registry', audit: x.runtime.host.inspectAudit() });
});
check('torn authorization source registry locator cannot be signed as the same private snapshot', () => {
  const x = create({ wrapCase: source => ({ context: source.context, captureEvidenceBodies(frame) {
    const bodies = source.captureEvidenceBodies(frame);
    bodies.authorization.source.localRegistrations.registryId = randomUUID(); return bodies;
  } }) });
  assert.equal(x.runtime.client.captureAndIssue().status, 'incomplete');
  assert.equal(x.runtime.host.inspectAudit().evidenceStore.originals.length, 0);
  runs.push({ kind: 'torn_sources', audit: x.runtime.host.inspectAudit() });
});
check('registration one microsecond in the future cannot be issued even with four consistent source copies', () => {
  const x = create({ wrapCase: source => ({ context: source.context, captureEvidenceBodies(frame) {
    const b = source.captureEvidenceBodies(frame), changed = clone(b.current_source);
    changed.localRegistrations.registeredAt = '2026-10-28T05:00:00.000002Z';
    b.current_source = changed; b.authorization.source = clone(changed);
    b.reference_resolution.source = clone(changed); b.write_plan.source = clone(changed);
    b.write_plan.references = clone(b.reference_resolution); return b;
  } }) });
  assert.equal(x.runtime.client.captureAndIssue().status, 'incomplete');
  assert.equal(x.runtime.host.inspectAudit().evidenceStore.originals.length, 0);
  runs.push({ kind: 'future_registration_microsecond', audit: x.runtime.host.inspectAudit() });
});
check('registration and observation after the seed time are valid in their actual chronological order', () => {
  const registry = createPurchaseRoleRegistry();
  const source = createRegisteredPurchaseEvidenceContentCase({ roleRegistry: registry, registeredAt: '2026-10-28T05:00:00.000002Z' });
  const runtime = createPurchaseEvidenceRuntime({ roleRegistry: registry, sourceCase: source,
    now: () => '2026-10-28T05:00:00.000003Z' });
  assert.equal(runtime.client.captureAndIssue().status, 'issued');
  assert.equal(runtime.client.readCurrent().status, 'available');
  runs.push({ kind: 'actual_later_registration_and_observation', audit: runtime.host.inspectAudit() });
});
check('closing owner denies client reads while preserving host-only audit originals', () => {
  const x = create(); assert.equal(x.runtime.client.captureAndIssue().status, 'issued');
  const originals = x.runtime.host.inspectAudit().evidenceStore.originals;
  x.runtime.client.close(); assert.equal(x.runtime.client.readCurrent().reason, 'owner_unavailable');
  assert.equal(x.runtime.client.captureAndIssue().reason, 'owner_unavailable');
  assert.deepEqual(x.runtime.host.inspectAudit().evidenceStore.originals, originals);
  runs.push({ kind: 'owner_closed', audit: x.runtime.host.inspectAudit() });
});
check('actual issuer revocation prevents old reads and reissue without rewriting bytes', () => {
  const x = create(); assert.equal(x.runtime.client.captureAndIssue().status, 'issued');
  const originals = x.runtime.host.inspectAudit().evidenceStore.originals;
  x.runtime.host.revokeIssuer(); assert.equal(x.runtime.client.readCurrent().reason, 'issuer_revoked');
  assert.equal(x.runtime.client.captureAndIssue().status, 'unavailable');
  assert.deepEqual(x.runtime.host.inspectAudit().evidenceStore.originals, originals);
  runs.push({ kind: 'issuer_revoked', audit: x.runtime.host.inspectAudit() });
});
check('epoch advance reads fresh private state and creates new originals, retains old originals', () => {
  const x = create(), a = x.runtime.client.captureAndIssue(); x.runtime.host.advanceOwner();
  assert.equal(x.runtime.client.readCurrent().status, 'incomplete');
  const b = x.runtime.client.captureAndIssue(); assert.equal(b.status, 'issued');
  assert.notEqual(a.evidence.current_source.original.id, b.evidence.current_source.original.id);
  assert.equal(b.frame.epoch, '2'); assert.equal(x.runtime.host.inspectAudit().evidenceStore.originals.length, 8);
  runs.push({ kind: 'epoch_refresh', audit: x.runtime.host.inspectAudit() });
});
check('exact half-open original TTL still applies to real four-body source set', () => {
  const x = create({ lifetimeMicros: '10' }); assert.equal(x.runtime.client.captureAndIssue().status, 'issued');
  x.setClock('2026-10-28T05:00:00.000010Z'); assert.equal(x.runtime.client.readCurrent().status, 'available');
  x.setClock('2026-10-28T05:00:00.000011Z'); assert.equal(x.runtime.client.readCurrent().reason, 'original_expired');
  runs.push({ kind: 'exact_expiry', audit: x.runtime.host.inspectAudit() });
});
const audit = sample.runtime.host.inspectAudit();
check('new local success does not claim enterprise or database effects/final writer', () => {
  assert.equal(audit.enterpriseIssuerAuthorized, false); assert.equal(audit.formalDatabaseEffects, false);
  assert.equal(audit.finalWriterImplementedHere, false);
});
for (const [key, path] of Object.entries(paths)) assert.equal(sha(readFileSync(resolve(here, path))), beforePins[key], 'source changed during run: ' + key);
const runId = randomUUID(), output = { profile: 'PurchaseAuthorActualFourEvidenceRuntimeProof.local.1', runId,
  recordedAtUTC: new Date().toISOString(), controlledCaseClockUTC6: at,
  scope: 'actual registered local create-case four originals and current reader; no final WU/R/event/UI success asserted',
  beforePins, checks, issued, currentRead: read, actualSourceRegistration: sample.source.inspectSourceRegistration(), audit, negativeAndLifecycleRuns: runs };
const path = resolve(here, `actual-four-originals-${runId}.json`);
writeFileSync(path, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, actualFourOriginalsIssued: true, actualCurrentReaderAvailable: true,
  formalDatabaseEffects: false, finalWriterImplementedHere: false, outputPath: path }));
