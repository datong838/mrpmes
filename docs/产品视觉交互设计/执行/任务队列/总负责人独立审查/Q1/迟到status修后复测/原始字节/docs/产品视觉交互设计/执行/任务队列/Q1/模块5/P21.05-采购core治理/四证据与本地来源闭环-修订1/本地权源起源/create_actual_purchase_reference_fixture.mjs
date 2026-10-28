// Actual signed LOCAL reference store and full two-line request.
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
export async function createActualPurchaseReferenceFixture(mutate = () => {}) {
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
