import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualCurrentActorFixture } from './create_actual_current_actor_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalPurchaseReferenceSource, qualifyActualLocalPurchaseReferenceFrame, LOCAL_PURCHASE_REFERENCE_PROFILE } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseReferenceSource.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const code = resolve(src, 'coreLocalPurchaseReferenceSource.js'), pin = sha(readFileSync(code));
async function setup(mutate = () => {}) {
  const x = await createActualCurrentActorFixture(), tenantId = x.f.x.f.tenantId, cxt = x.context;
  const ids = { item: randomUUID(), quantity: randomUUID(), price: randomUUID(), supplier: randomUUID(), order: randomUUID(), policy: randomUUID(), currency: randomUUID() };
  const facts = [], add = (kind, id, data, version = '1') => facts.push({ id, kind, tenantId, subjectId: randomUUID(), version, state: 'active', data });
  add('site', cxt.siteId, { legalEntityId: cxt.legalEntityId });
  add('uom', ids.quantity, { dimensionCode: 'mass', maxScale: 3 }, '3'); add('uom', ids.price, { dimensionCode: 'mass', maxScale: 6 }, '4');
  add('item', ids.item, { quantityDimensionCode: 'mass', priceDimensionCode: 'mass', allowedQuantityUomIds: [ids.quantity], allowedPriceUomIds: [ids.price],
    purposeCodes: ['production', 'office'], purchasingEnabled: true });
  add('business_partner', ids.supplier, { legalEntityId: cxt.legalEntityId, supplier: true, purchasingBlocked: false });
  add('production_order', ids.order, { legalEntityId: cxt.legalEntityId, siteId: cxt.siteId, itemId: ids.item, closed: false });
  add('business_rule_revision', ids.policy, { ruleCode: 'purchase_request_draft', purposeCode: 'purchase.draft.author', allowedPurposeCodes: ['production', 'office'] }, '2');
  add('currency', ids.currency, { code: 'CNY' }); mutate(facts);
  const c = { namespace: 'LOCAL-PURCHASE-REFERENCE-SOURCE.1', namespaceId: randomUUID(), tenantId, implementationSHA256: pin,
    profileDigest: hash(LOCAL_PURCHASE_REFERENCE_PROFILE), facts, localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  const options = { signedConfiguration: x.f.x.f.signConfiguration(c), trustedRootPublicKeySpkiBase64: x.f.x.f.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pin, commonFrameService: x.common };
  const source = await openLocalPurchaseReferenceSource(options), capture = x.common.reader.collect(x.common.host.collectorCapability, x.f.parameters, cxt);
  const firstLine = { clientLineKey: 'prod-1', item: { id: ids.item, expectedVersion: '1' }, purpose: 'production', quantity: { value: '2.5', uomId: ids.quantity },
    neededOn: '2026-10-29', productionOrder: { id: ids.order, expectedVersion: '1' }, requestedSupplier: { id: ids.supplier, expectedVersion: '1' },
    requestedUnitPrice: '10.250001', currencyCode: 'CNY', requestedPriceUomId: ids.price };
  const secondLine = { clientLineKey: 'office-2', item: { id: ids.item, expectedVersion: '1' }, purpose: 'office', quantity: { value: '1', uomId: ids.quantity },
    neededOn: '2026-10-30', currencyCode: 'CNY', requestedPriceUomId: null };
  const logical = { authorRevision: 'Q1-PURCHASE-AUTHOR.local.1', action: 'create', identity: x.f.parameters.entry, idempotencyKey: 'REF-' + randomUUID(),
    originalBusiness: { businessDate: '2026-10-28', reason: 'LOCAL full reference traversal', payload: { site: { id: cxt.siteId, expectedVersion: '1' },
      requestedOn: '2026-10-28', draftPolicyRevisionId: ids.policy, lines: [firstLine, secondLine] } } };
  return { x, source, capture, logical, ids, options, facts };
}
const checks = [], pass = name => checks.push({ name, passed: true }), artifacts = {};
const n = await setup(), cap = n.source.host.collectorCapability, result = n.source.reader.resolve(cap, n.capture.frame, n.logical);
assert.equal(result.observation.references.length, 9); assert.equal(result.observation.facts.length, 8);
assert.equal(result.observation.resolutionComplete, true); assert.equal(result.observation.nativeBusinessPredicateQualification, false);
assert(result.observation.references.some(r => r.role === 'quantityUom' && r.expectedVersion === '3'));
assert(result.observation.references.some(r => r.role === 'draftPolicyRevision' && r.expectedVersion === null && r.referenceMode === 'immutable_identity'));
pass('entire two-line T yields nine exact kind/mode/subject references with actual uom versions'); artifacts.normal = result.observation;
assert.throws(() => n.source.reader.resolve({}, n.capture.frame, n.logical)); pass('opaque collector required');
assert.throws(() => qualifyActualLocalPurchaseReferenceFrame({ ...n.source }, result.frame)); pass('registered reference source identity required');
await assert.rejects(openLocalPurchaseReferenceSource(n.options), /already_initialized/u); pass('signed reference origin replay cannot reset lifecycle');
for (const [name, mutate] of [
  ['wrong item version', l => { l.originalBusiness.payload.lines[1].item.expectedVersion = '2'; }],
  ['zero quantity', l => { l.originalBusiness.payload.lines[1].quantity.value = '0'; }],
  ['unsupported quantity precision', l => { l.originalBusiness.payload.lines[1].quantity.value = '1.0001'; }],
  ['absent supplier kind target', l => { l.originalBusiness.payload.lines[0].requestedSupplier.id = n.ids.item; }],
  ['unknown currency', l => { l.originalBusiness.payload.lines[1].currencyCode = 'USD'; }],
  ['unknown uom', l => { l.originalBusiness.payload.lines[1].quantity.uomId = randomUUID(); }],
  ['missing required production parent', l => { delete l.originalBusiness.payload.lines[0].productionOrder; }],
  ['duplicate stable line key', l => { l.originalBusiness.payload.lines[1].clientLineKey = l.originalBusiness.payload.lines[0].clientLineKey; }],
  ['unknown L field', l => { l.extra = true; }],
]) { const l = structuredClone(n.logical); mutate(l); assert.throws(() => n.source.reader.resolve(cap, n.capture.frame, l)); pass(name + ' rejected'); }
n.source.host.retire(n.source.host.managementCapability, 'item', n.ids.item);
assert.throws(() => qualifyActualLocalPurchaseReferenceFrame(n.source, result.frame)); pass('actual item retirement invalidates retained resolution frame');
let measuredCalls = 0; const m = await setup(); m.x.f.setReaderHook(() => { measuredCalls++; }); m.source.reader.resolve(m.source.host.collectorCapability, m.capture.frame, m.logical);
for (const mode of ['retire', 'close', 'employment', 'route', 'expiry']) {
  const f = await setup(); let calls = 0, fired = false;
  f.x.f.setReaderHook(() => { if (++calls !== measuredCalls) return; fired = true;
    if (mode === 'retire') f.source.host.retire(f.source.host.managementCapability, 'item', f.ids.item);
    else if (mode === 'close') f.source.host.close(f.source.host.managementCapability);
    else if (mode === 'employment') f.x.employment.host.close(f.x.employment.host.managementCapability);
    else if (mode === 'route') f.x.f.x.controller.host.revoke();
    else f.x.f.x.setTime('2026-10-28T05:00:10.000001Z');
  });
  assert.throws(() => f.source.reader.resolve(f.source.host.collectorCapability, f.capture.frame, f.logical)); assert(fired);
  pass('last actual source callback ' + mode + ' rejects same reference resolution');
}
assert.equal(sha(readFileSync(code)), pin);
const output = resolve(here, 'local-purchase-reference-source-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourceSHA256: pin, checks, measuredCalls, artifacts,
  limits: ['explicit signed LOCAL facts/subject directory only', 'not native161 subject registration or all business predicate qualification', 'not four evidence issuance or final business writer'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, measuredCalls, output }));
