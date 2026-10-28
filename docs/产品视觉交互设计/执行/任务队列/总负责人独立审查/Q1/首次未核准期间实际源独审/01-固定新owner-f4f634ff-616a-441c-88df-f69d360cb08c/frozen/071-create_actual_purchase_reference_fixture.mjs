// Isolated shared-actor variant; original fixture remains read-only.
// Actual signed LOCAL reference store and full two-line request.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualCurrentActorFixture } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/create_actual_current_actor_fixture.mjs";
import { coreCanonical } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js";
import { openLocalPurchaseReferenceSource, qualifyActualLocalPurchaseReferenceFrame, LOCAL_PURCHASE_REFERENCE_PROFILE } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseReferenceSource.js";
const here = dirname(fileURLToPath(import.meta.url)), src = "/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance";
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const code = resolve(src, 'coreLocalPurchaseReferenceSource.js'), pin = sha(readFileSync(code));
export async function createActualPurchaseReferenceFixture({actorFixture,mutate=()=>{}}={}) {
  assert(actorFixture?.common&&actorFixture?.employment,"actual_shared_actor_required");
  const x = actorFixture, tenantId = x.f.x.f.tenantId, cxt = x.context;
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
