import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID, generateKeyPairSync } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualCurrentActorFixture } from './create_actual_current_actor_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { inspectActualLocalAuthorityCurrentFrame } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js';
import { openLocalPurchaseAuthorizationIssuer, LOCAL_PURCHASE_AUTHORIZATION_PROFILE, LOCAL_PURCHASE_AUTHORIZATION_SCHEMA } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseAuthorizationIssuer.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalAuthorityCurrentFrame.js', 'coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityEmploymentSource.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
async function setup() {
  const f = await createActualCurrentActorFixture(), d = inspectActualLocalAuthorityCurrentFrame(f.common), x = f.f.x;
  const c = { namespace: 'LOCAL-PURCHASE-AUTHORIZATION-ISSUER.1', issuerNamespaceId: randomUUID(), tenantId: d.tenantId,
    semanticNamespaceId: d.semanticNamespaceId, employmentNamespaceId: d.employmentNamespaceId,
    implementationSHA256: pins[names[0]], profileDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_PROFILE), schemaDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_SCHEMA),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let onAllocate = null;
  const options = { signedConfiguration: x.f.signConfiguration(c), trustedRootPublicKeySpkiBase64: x.f.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins[names[0]], commonFrameService: f.common, allocateId: () => { onAllocate?.(); return randomUUID(); } };
  const issuer = await openLocalPurchaseAuthorizationIssuer(options), owner = issuer.host.openOwner(f.context.actorId);
  const capture = f.common.reader.collect(f.common.host.collectorCapability, f.f.parameters, f.context);
  const logical = { authorRevision: 'Q1-PURCHASE-AUTHOR.local.1', action: 'create', identity: f.f.parameters.entry, idempotencyKey: 'LOCAL-AUTH-' + randomUUID(),
    originalBusiness: { businessDate: '2026-10-28', reason: 'LOCAL 合成采购草稿授权测试', payload: { site: { id: f.context.siteId, expectedVersion: '1' },
      requestedOn: '2026-10-28', draftPolicyRevisionId: randomUUID(), lines: [{ clientLineKey: 'line-1', item: { id: randomUUID(), expectedVersion: '1' },
        purpose: 'office', quantity: { value: '1', uomId: randomUUID() }, neededOn: '2026-10-29', currencyCode: 'CNY', requestedPriceUomId: null }] } } };
  return { f, issuer, owner, capture, logical, options, onAllocate: fn => { onAllocate = fn; } };
}
const checks = [], artifacts = {}; const pass = name => checks.push({ name, passed: true });
const normal = await setup(), issued = normal.issuer.client.issue(normal.owner, normal.capture.frame, normal.logical);
assert.equal(issued.status, 'issued'); const current = normal.issuer.client.readCurrent(normal.owner, issued.original);
assert.equal(current.body.decision, 'allow_local_draft_authoring'); assert.equal(sha(current.bodyBytes), issued.original.contentDigest);
assert.equal(current.body.nativeBindingSatisfied, false); assert.equal(current.body.productionExecutionAuthorized, false);
pass('actual named registry issuer creates exact owned LOCAL authorization original from registered current actor frame');
artifacts.normal = { issued, current, registry: normal.issuer.host.inspect(), profile: LOCAL_PURCHASE_AUTHORIZATION_PROFILE };
assert.throws(() => normal.issuer.client.issue({}, normal.capture.frame, normal.logical)); pass('public owner identity cannot grant issuance');
assert.throws(() => normal.issuer.client.issue(normal.owner, {}, normal.logical)); pass('public common-frame JSON cannot grant issuance');
assert.throws(() => normal.issuer.client.readCurrent(normal.owner, { ...issued.original, contentDigest: '0'.repeat(64) })); pass('exact original bytes digest is required');
for (const [name, mutate] of [
  ['unknown logical field', l => { l.extra = true; }],
  ['site outside captured actor frame', l => { l.originalBusiness.payload.site.id = randomUUID(); }],
  ['submit entry', l => { l.identity.command = 'purchase.request.submit'; }],
  ['wrong Unit', l => { l.identity.unit = 'UNIT515-fake'; }],
]) { const logical = structuredClone(normal.logical); mutate(logical); assert.throws(() => normal.issuer.client.issue(normal.owner, normal.capture.frame, logical)); pass(name + ' rejected'); }
const before = normal.issuer.host.inspect().originalCount;
normal.issuer.host.closeOwner(normal.owner); assert.throws(() => normal.issuer.client.readCurrent(normal.owner, issued.original));
assert.equal(normal.issuer.host.inspectHistoricalOriginals().originals.length, before); pass('owner closure revokes current read and retains historical exact bytes');
await assert.rejects(openLocalPurchaseAuthorizationIssuer(normal.options), /already_initialized/u); pass('signed issuer namespace replay cannot reset lifecycle');
const wrongRoot = generateKeyPairSync('ed25519').publicKey.export({ format: 'der', type: 'spki' }).toString('base64');
await assert.rejects(openLocalPurchaseAuthorizationIssuer({ ...normal.options, trustedRootPublicKeySpkiBase64: wrongRoot }), /trusted_root/u);
pass('issuer root must equal both actual current sources root');
await assert.rejects(openLocalPurchaseAuthorizationIssuer({ ...normal.options, commonFrameService: { ...normal.f.common } }), /registered_common_frame/u);
pass('common-frame facade cannot substitute for registered private service');
const measure = await setup(); let measuredCalls = 0; measure.f.f.setReaderHook(() => { measuredCalls++; });
measure.issuer.client.issue(measure.owner, measure.capture.frame, measure.logical); assert(measuredCalls > 0);
for (const mode of ['issuer', 'owner', 'employment', 'semantic', 'route', 'identity', 'expiry']) {
  const x = await setup(); let calls = 0, fired = false;
  x.f.f.setReaderHook(() => { if (++calls !== measuredCalls) return; fired = true;
    if (mode === 'issuer') x.issuer.host.revoke();
    else if (mode === 'owner') x.issuer.host.closeOwner(x.owner);
    else if (mode === 'employment') x.f.employment.host.close(x.f.employment.host.managementCapability);
    else if (mode === 'semantic') x.f.f.service.host.close(x.f.f.service.host.managementCapability);
    else if (mode === 'route') x.f.f.x.controller.host.revoke();
    else if (mode === 'identity') x.f.f.x.x.source.host.identityControlPlane.host.revokeAnchor();
    else x.f.f.x.setTime('2026-10-28T05:00:10.000001Z');
  });
  assert.throws(() => x.issuer.client.issue(x.owner, x.capture.frame, x.logical)); assert(fired); assert.equal(x.issuer.host.inspect().originalCount, 0);
  pass('last measured current-source callback ' + mode + ' rejects same issuance with zero originals');
}
const allocation = await setup(); allocation.onAllocate(() => allocation.issuer.host.revoke());
assert.throws(() => allocation.issuer.client.issue(allocation.owner, allocation.capture.frame, allocation.logical));
assert.equal(allocation.issuer.host.inspect().originalCount, 0); pass('allocator revocation cannot publish original');
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const output = resolve(here, 'local-authorization-issuer-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourcePins: pins, measuredCalls, checks, artifacts, schema: LOCAL_PURCHASE_AUTHORIZATION_SCHEMA,
  limits: ['one current authorization original, not four evidence issuance', 'signed explicit LOCAL profile only, not native modern field policy', 'business reference resolution and writer not implemented here'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, measuredCalls, output }));
