import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseReferenceFixture } from './create_actual_purchase_reference_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { inspectActualLocalAuthorityCurrentFrame } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js';
import { openLocalPurchaseAuthorizationIssuer, inspectActualLocalPurchaseAuthorizationIssuer, LOCAL_PURCHASE_AUTHORIZATION_PROFILE, LOCAL_PURCHASE_AUTHORIZATION_SCHEMA } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseAuthorizationIssuer.js';
import { inspectActualLocalPurchaseReferenceSource } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseReferenceSource.js';
import { openLocalPurchaseWritePlan, qualifyActualLocalPurchaseWritePlan, LOCAL_PURCHASE_WRITE_PROFILE } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseWritePlan.js';
import { encodePurchasePhysical, auditPurchaseWriteState, assertPurchaseWriteRow } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseWriteCodec.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalPurchaseWriteCatalog.json', 'coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalPurchaseReferenceSource.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
async function setup() {
  const f = await createActualPurchaseReferenceFixture(), actor = f.x.context.actorId, common = f.x.common,
    d = inspectActualLocalAuthorityCurrentFrame(common), r = inspectActualLocalPurchaseReferenceSource(f.source), root = f.x.f.x.f;
  const ac = { namespace: 'LOCAL-PURCHASE-AUTHORIZATION-ISSUER.1', issuerNamespaceId: randomUUID(), tenantId: d.tenantId,
    semanticNamespaceId: d.semanticNamespaceId, employmentNamespaceId: d.employmentNamespaceId,
    implementationSHA256: pins['coreLocalPurchaseAuthorizationIssuer.js'], profileDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_PROFILE), schemaDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_SCHEMA),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  const issuer = await openLocalPurchaseAuthorizationIssuer({ signedConfiguration: root.signConfiguration(ac), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalPurchaseAuthorizationIssuer.js'], commonFrameService: common });
  const authOwner = issuer.host.openOwner(actor), auth = issuer.client.issue(authOwner, f.capture.frame, f.logical), a = inspectActualLocalPurchaseAuthorizationIssuer(issuer);
  const reference = f.source.reader.resolve(f.source.host.collectorCapability, f.capture.frame, f.logical);
  const wc = { namespace: 'LOCAL-PURCHASE-WRITE-PLAN.1', namespaceId: randomUUID(), tenantId: d.tenantId,
    implementationSHA256: pins['coreLocalPurchaseWritePlan.js'], profileDigest: hash(LOCAL_PURCHASE_WRITE_PROFILE), modelSHA256: LOCAL_PURCHASE_WRITE_PROFILE.modelSHA256,
    semanticNamespaceId: d.semanticNamespaceId, employmentNamespaceId: d.employmentNamespaceId, referenceNamespaceId: r.namespaceId, issuerNamespaceId: a.issuerNamespaceId,
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let onAllocate = null;
  const options = { signedConfiguration: root.signConfiguration(wc), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalPurchaseWritePlan.js'], commonFrameService: common, referenceSource: f.source, authorizationIssuer: issuer,
    allocateId: () => { onAllocate?.(); return randomUUID(); } };
  const writer = await openLocalPurchaseWritePlan(options), owner = writer.host.openOwner(actor);
  const input = { commonFrame: f.capture.frame, referenceFrame: reference.frame, authorizationOwner: authOwner, authorizationOriginal: auth.original, logicalRequest: f.logical };
  return { f, issuer, writer, owner, input, options, onAllocate: fn => { onAllocate = fn; } };
}
const checks = [], pass = name => checks.push({ name, passed: true }), artifacts = {};
const n = await setup(), result = n.writer.reader.prepare(n.owner, n.input), p = result.observation;
assert.equal(p.businessCommitted, false); assert.equal(n.writer.host.inspect().stateEpoch, '0');
assert.equal(p.response.result.committedBusinessObjects.length, 13); assert.equal(p.writes.filter(w => w.table === 'domain_draft_reference').length, 9);
assert(p.writes.some(w => w.table === 'business_state_event')); assert(p.writes.some(w => w.table === 'business_state_event_data'));
assert(p.writes.some(w => w.table === 'command_receipt_snapshot')); assert.equal(p.assembly.lateTables.length, 6);
pass('real empty namespace creates full two-line nine-reference proposed write set, paired event and exact original R without business effect');
artifacts.normal = p;
assert.equal(qualifyActualLocalPurchaseWritePlan(n.writer, result.token).observationDigest, hash(p)); pass('actual opaque prepared plan remains current');
assert.throws(() => qualifyActualLocalPurchaseWritePlan({ ...n.writer }, result.token)); pass('writer facade rejected');
assert.throws(() => n.writer.reader.prepare({}, n.input)); pass('public owner rejected');
await assert.rejects(openLocalPurchaseWritePlan(n.options), /already_initialized/u); pass('same signed writer namespace cannot reset absence');
const bad = structuredClone(n.input.logicalRequest); bad.originalBusiness.payload.lines[1].quantity.value = '2';
assert.throws(() => n.writer.reader.prepare(n.owner, { ...n.input, logicalRequest: bad })); pass('reference and authorization digests cannot be borrowed for another L');
const line = p.writes.find(w => w.table === 'domain_draft_line').after;
assert.throws(() => assertPurchaseWriteRow('domain_draft_line', { ...line, client_line_key: '😀'.repeat(129) })); pass('physical varchar uses Unicode codepoints and rejects129');
assertPurchaseWriteRow('domain_draft_line', { ...line, client_line_key: '😀'.repeat(128) }); pass('physical varchar128 accepts128 emoji codepoints');
const encoded = encodePurchasePhysical({ '10': '😀\n', '2': 'é/é', a: '\u0000' });
assert.equal(encoded.bytes, '{"10":"😀\\n","2":"é/é","a":"\\u0000"}'); assert.equal(encoded.jsonbRepresentable, false); pass('adopted bytes preserve Unicode/ASCII key order and separately reject physical NUL');
const maps = structuredClone(n.writer.host.inspect().rows);
for (const w of p.writes) maps[w.table].push(structuredClone(w.after));
auditPurchaseWriteState(maps); const eventData = maps.business_state_event_data[0]; eventData.subject_id = randomUUID();
assert.throws(() => auditPurchaseWriteState(maps)); pass('paired event same-parent FK cannot be replaced');
const measure = await setup(); let measuredCalls = 0; measure.f.x.f.setReaderHook(() => { measuredCalls++; }); measure.writer.reader.prepare(measure.owner, measure.input);
for (const mode of ['writer', 'owner', 'issuer', 'reference', 'employment', 'route', 'expiry']) {
  const f = await setup(); let calls = 0, fired = false;
  f.f.x.f.setReaderHook(() => { if (++calls !== measuredCalls) return; fired = true;
    if (mode === 'writer') f.writer.host.close(f.writer.host.managementCapability);
    else if (mode === 'owner') f.writer.host.closeOwner(f.owner);
    else if (mode === 'issuer') f.issuer.host.revoke();
    else if (mode === 'reference') f.f.source.host.close(f.f.source.host.managementCapability);
    else if (mode === 'employment') f.f.x.employment.host.close(f.f.x.employment.host.managementCapability);
    else if (mode === 'route') f.f.x.f.x.controller.host.revoke();
    else f.f.x.f.x.setTime('2026-10-28T05:00:10.000001Z');
  });
  assert.throws(() => f.writer.reader.prepare(f.owner, f.input)); assert(fired); assert.equal(f.writer.host.inspect().stateEpoch, '0');
  pass('last measured source callback ' + mode + ' rejects plan publication without business effect');
}
const alloc = await setup(); alloc.onAllocate(() => alloc.issuer.host.revoke()); assert.throws(() => alloc.writer.reader.prepare(alloc.owner, alloc.input));
assert.equal(alloc.writer.host.inspect().stateEpoch, '0'); pass('allocation side effect invalidates plan before publication');
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const output = resolve(here, 'local-purchase-write-plan-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourcePins: pins, measuredCalls, checks, artifacts,
  limits: ['proposed rows are not committed receipts or business effects', 'late847/documents/outbox and four evidence issuance still pending', 'native external parent qualification not claimed'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, measuredCalls, output }));
