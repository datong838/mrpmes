import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { inspectPurchaseBusiness } from './corePurchaseBody.js';
import { inspectPurchaseRoleSchema } from './corePurchaseRoleRegistry.js';
import { inspectActualLocalAuthorityCurrentFrame, qualifyActualLocalAuthorityCurrentFrame } from './coreLocalAuthorityCurrentFrame.js';

const NS = 'LOCAL-PURCHASE-REFERENCE-SOURCE.1', origins = new Set(), services = new WeakMap();
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x)), must = (x, why) => { if (!x) throw Error(why); };
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const positive = x => typeof x === 'string' && /^[1-9][0-9]{0,18}$/u.exec(x)?.[0] === x && BigInt(x) <= 9223372036854775807n;
const lower = x => x.toLowerCase(), same = (a, b) => typeof a === 'string' && typeof b === 'string' && lower(a) === lower(b);
export const LOCAL_PURCHASE_REFERENCE_PROFILE = freeze({ namespace: NS,
  rules: { site: ['site', 'cas'], item: ['item', 'cas'], productionOrder: ['production_order', 'cas'],
    requestedSupplier: ['business_partner', 'cas'], quantityUom: ['uom', 'cas'], requestedPriceUom: ['uom', 'cas'],
    draftPolicyRevision: ['business_rule_revision', 'immutable_identity'] },
  kinds: ['site', 'item', 'production_order', 'business_partner', 'uom', 'business_rule_revision', 'currency'],
  sourceUniverse: 'complete_owned_LOCAL_business_reference_namespace_only', subjectRegistry: 'LOCAL-business-subject-directory.1',
  supportedPurposeCodes: ['production', 'maintenance', 'office', 'other'], currencyLookup: 'exact_active_code',
  conversionPolicy: 'explicit_item_allowed_uoms_with_same_dimension_only_no_implicit_conversion',
  nativeSubjectRegistration: false, nativeBusinessPredicateQualification: false,
});
function bytes(s) { must(typeof s === 'string' && s.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(s)?.[0] === s, 'canonical_base64_required');
  const v = atob(s); must(btoa(v) === s, 'canonical_base64_required'); return Uint8Array.from(v, c => c.charCodeAt(0)); }
export function inspectActualLocalPurchaseReferenceSource(service) {
  const s = services.get(service); must(s, 'actual_registered_purchase_reference_source_required'); return s.descriptor;
}
export function qualifyActualLocalPurchaseReferenceFrame(service, frame) {
  const s = services.get(service); must(s, 'actual_registered_purchase_reference_source_required'); return s.qualify(frame);
}
export function assertActualLocalPurchaseReferenceFrameAt(service, frame, evaluatedAt, commonDigest) {
  const s = services.get(service); must(s, 'actual_registered_purchase_reference_source_required'); return s.assert(frame, evaluatedAt, commonDigest);
}

// Explicit synthetic business facts and an actual typed subject directory.
// These records are LOCAL carriers; none claims a native 161 row/DB birth.
export async function openLocalPurchaseReferenceSource({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, commonFrameService }) {
  const common = inspectActualLocalAuthorityCurrentFrame(commonFrameService), e = freeze(coreCopy(signedConfiguration)), c = e.configuration;
  must(closed(e, ['configuration', 'signatureBase64']) && closed(c, ['namespace', 'namespaceId', 'tenantId', 'implementationSHA256', 'profileDigest', 'facts',
    'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized']) && c.namespace === NS && uuid(c.namespaceId)
    && c.tenantId === common.tenantId && common.runtimeTrustRootSHA256 === sha256(trustedRootPublicKeySpkiBase64)
    && typeof expectedImplementationSHA256 === 'string' && /^[0-9a-f]{64}$/u.exec(expectedImplementationSHA256)?.[0] === expectedImplementationSHA256
    && c.implementationSHA256 === expectedImplementationSHA256 && c.profileDigest === hash(LOCAL_PURCHASE_REFERENCE_PROFILE)
    && Array.isArray(c.facts) && c.facts.length > 0 && c.localSimulationOnly === true
    && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false, 'signed_same_root_local_reference_facts_required');
  const root = await crypto.subtle.importKey('spki', bytes(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', root, bytes(e.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'reference_facts_signature_invalid');
  const origin = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId, namespaceId: lower(c.namespaceId) });
  must(!origins.has(origin), 'reference_origin_already_initialized');
  const facts = new Map(), subjects = new Map(), retired = new Set(), frames = new WeakMap();
  let active = true, epoch = 1n;
  const key = (kind, id) => kind + ':' + lower(id), kinds = LOCAL_PURCHASE_REFERENCE_PROFILE.kinds;
  function fact(kind, id) { const value = facts.get(key(kind, id)); must(value && value.state === 'active' && !retired.has(key(kind, id)), 'actual_active_reference_target_required:' + kind); return value; }
  for (const f of c.facts) {
    must(closed(f, ['id', 'subjectId', 'kind', 'tenantId', 'version', 'state', 'data']) && uuid(f.id) && uuid(f.subjectId) && kinds.includes(f.kind)
      && f.tenantId === c.tenantId && positive(f.version) && ['active', 'inactive'].includes(f.state) && f.data && typeof f.data === 'object'
      && !facts.has(key(f.kind, f.id)) && !subjects.has(lower(f.subjectId)), 'unique_typed_local_reference_fact_required');
    const d = f.data;
    const uuidArray = xs => Array.isArray(xs) && xs.length > 0 && xs.every(uuid) && new Set(xs.map(lower)).size === xs.length;
    const purposeArray = xs => Array.isArray(xs) && xs.length > 0 && xs.every(p => LOCAL_PURCHASE_REFERENCE_PROFILE.supportedPurposeCodes.includes(p)) && new Set(xs).size === xs.length;
    const dim = x => typeof x === 'string' && /^[a-z][a-z0-9_]{0,63}$/u.exec(x)?.[0] === x;
    if (f.kind === 'site') must(closed(d, ['legalEntityId']) && uuid(d.legalEntityId), 'typed_local_site_required');
    if (f.kind === 'uom') must(closed(d, ['dimensionCode', 'maxScale']) && dim(d.dimensionCode) && Number.isInteger(d.maxScale) && d.maxScale >= 0 && d.maxScale <= 6, 'typed_local_uom_required');
    if (f.kind === 'item') must(closed(d, ['quantityDimensionCode', 'priceDimensionCode', 'allowedQuantityUomIds', 'allowedPriceUomIds', 'purposeCodes', 'purchasingEnabled'])
      && dim(d.quantityDimensionCode) && dim(d.priceDimensionCode) && uuidArray(d.allowedQuantityUomIds) && uuidArray(d.allowedPriceUomIds)
      && purposeArray(d.purposeCodes) && typeof d.purchasingEnabled === 'boolean', 'typed_local_item_required');
    if (f.kind === 'business_partner') must(closed(d, ['legalEntityId', 'supplier', 'purchasingBlocked']) && uuid(d.legalEntityId)
      && typeof d.supplier === 'boolean' && typeof d.purchasingBlocked === 'boolean', 'typed_local_supplier_required');
    if (f.kind === 'production_order') must(closed(d, ['legalEntityId', 'siteId', 'itemId', 'closed']) && [d.legalEntityId, d.siteId, d.itemId].every(uuid)
      && typeof d.closed === 'boolean', 'typed_local_production_order_required');
    if (f.kind === 'business_rule_revision') must(closed(d, ['ruleCode', 'purposeCode', 'allowedPurposeCodes']) && d.ruleCode === 'purchase_request_draft'
      && d.purposeCode === 'purchase.draft.author' && purposeArray(d.allowedPurposeCodes), 'typed_local_draft_policy_required');
    if (f.kind === 'currency') must(closed(d, ['code']) && typeof d.code === 'string' && /^[A-Z]{3}$/u.exec(d.code)?.[0] === d.code, 'typed_local_currency_required');
    facts.set(key(f.kind, f.id), f); subjects.set(lower(f.subjectId), freeze({ namespace: 'LOCAL-business-subject-directory.1', id: f.subjectId,
      tenantId: f.tenantId, targetKind: f.kind, targetId: f.id, targetVersion: f.version, nativeBindingSatisfied: false }));
  }
  for (const f of facts.values()) if (f.kind === 'item') {
    for (const id of f.data.allowedQuantityUomIds) must(fact('uom', id).data.dimensionCode === f.data.quantityDimensionCode, 'quantity_uom_dimension_parent_required');
    for (const id of f.data.allowedPriceUomIds) must(fact('uom', id).data.dimensionCode === f.data.priceDimensionCode, 'price_uom_dimension_parent_required');
  } else if (f.kind === 'production_order') { fact('site', f.data.siteId); fact('item', f.data.itemId); }
  const currencies = [...facts.values()].filter(f => f.kind === 'currency');
  must(new Set(currencies.map(f => f.data.code)).size === currencies.length, 'unique_local_currency_code_required');
  origins.add(origin);
  const manager = Object.freeze({}), collector = Object.freeze({});
  function current(originalCommonFrame, savedEpoch) {
    const qualified = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, originalCommonFrame);
    must(active && (savedEpoch === undefined || epoch === savedEpoch), 'local_reference_lifecycle_changed'); return qualified;
  }
  const service = freeze({ host: { managementCapability: manager, collectorCapability: collector,
    retire(handle, kind, id) { must(handle === manager && facts.has(key(kind, id)), 'actual_reference_management_required'); retired.add(key(kind, id)); epoch++; },
    close(handle) { must(handle === manager, 'actual_reference_management_required'); active = false; epoch++; },
    inspect: () => freeze({ namespace: NS, namespaceId: c.namespaceId, configuration: e, epoch: String(epoch), active,
      facts: [...facts.values()], subjects: [...subjects.values()], retiredKeys: [...retired], nativeBindingSatisfied: false }),
  }, reader: { resolve(handle, originalCommonFrame, logicalRequest) {
    must(handle === collector, 'opaque_reference_collector_required');
    const logical = freeze(coreCopy(logicalRequest)), first = current(originalCommonFrame), savedEpoch = epoch;
    const o = first.observation, b = inspectPurchaseBusiness(logical.action, logical.originalBusiness), context = o.actorContext;
    must(b.originalBusinessShapePassed && b.candidateDraftProjection && b.candidateDraftProjection.representationIssues.length === 0
      && inspectPurchaseRoleSchema('urn:mrpmes:local-candidate:purchase-author-command:2:' + logical.action + '.logical', logical).status === 'shape_valid'
      && equalIdentity(logical.identity, o.parameters.entry) && same(logical.originalBusiness.payload.site.id, context.siteId), 'actual_same_frame_purchase_business_required');
    const references = b.referenceObligations.map(ref => {
      const rule = LOCAL_PURCHASE_REFERENCE_PROFILE.rules[ref.role]; must(rule, 'registered_reference_role_required');
      const f = fact(rule[0], ref.objectId), subject = subjects.get(lower(f.subjectId));
      const version = ref.expectedVersion === null && f.kind === 'uom' ? f.version : ref.expectedVersion;
      must(subject.targetKind === f.kind && same(subject.targetId, f.id) && (rule[1] === 'cas' ? version === f.version : version === null), 'exact_reference_kind_mode_version_required');
      return freeze({ path: ref.path, lineKey: ref.lineKey, role: ref.role, targetKind: f.kind, objectId: f.id,
        referenceMode: rule[1], expectedVersion: version, subjectId: f.subjectId, factDigest: hash(f), subjectDigest: hash(subject) });
    });
    must(new Set(references.map(r => r.path)).size === references.length, 'full_unique_reference_paths_required');
    const site = fact('site', context.siteId), policy = fact('business_rule_revision', logical.originalBusiness.payload.draftPolicyRevisionId);
    must(same(site.data.legalEntityId, context.legalEntityId), 'reference_site_legal_context_required');
    for (const line of logical.originalBusiness.payload.lines) {
      const item = fact('item', line.item.id), uom = fact('uom', line.quantity.uomId);
      must(item.data.purchasingEnabled && item.data.purposeCodes.includes(line.purpose) && policy.data.allowedPurposeCodes.includes(line.purpose)
        && item.data.allowedQuantityUomIds.some(id => same(id, uom.id)) && uom.data.dimensionCode === item.data.quantityDimensionCode
        && BigInt(line.quantity.value.replace('.', '')) > 0n && ((line.quantity.value.split('.')[1] || '').replace(/0+$/u, '').length <= uom.data.maxScale),
      'local_item_purpose_quantity_uom_predicates_required');
      const currency = currencies.filter(f => f.data.code === line.currencyCode); must(currency.length === 1, 'actual_currency_code_required'); fact('currency', currency[0].id);
      if (line.requestedPriceUomId !== null) { const priceUom = fact('uom', line.requestedPriceUomId);
        must(item.data.allowedPriceUomIds.some(id => same(id, priceUom.id)) && priceUom.data.dimensionCode === item.data.priceDimensionCode, 'local_price_uom_predicate_required'); }
      if (line.requestedSupplier) { const supplier = fact('business_partner', line.requestedSupplier.id);
        must(supplier.data.supplier && !supplier.data.purchasingBlocked && same(supplier.data.legalEntityId, context.legalEntityId), 'local_supplier_predicate_required'); }
      if (line.productionOrder) { const order = fact('production_order', line.productionOrder.id);
        must(!order.data.closed && same(order.data.siteId, context.siteId) && same(order.data.legalEntityId, context.legalEntityId)
          && same(order.data.itemId, line.item.id), 'local_production_reference_predicate_required'); }
    }
    const factRows = [...facts.values()].map(f => ({ fact: f, retired: retired.has(key(f.kind, f.id)) })), sourceDigest = hash(factRows);
    const final = current(originalCommonFrame, savedEpoch); must(first.observationDigest === final.observationDigest, 'same_common_reference_frame_required');
    const observation = freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId, epoch: String(epoch), sourceDigest,
      commonObservationDigest: final.observationDigest, logicalRequestDigest: hash(logical), evaluatedAt: final.evaluatedAt, validUntil: final.validUntil,
      references, facts: factRows, subjects: [...subjects.values()], resolutionComplete: true,
      sourceUniverse: LOCAL_PURCHASE_REFERENCE_PROFILE.sourceUniverse, nativeBindingSatisfied: false,
      nativeBusinessPredicateQualification: false, localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false });
    const frame = Object.freeze({}); frames.set(frame, { originalCommonFrame, savedEpoch, observation }); return freeze({ frame, observation });
  } } });
  services.set(service, { descriptor: freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId,
    runtimeTrustRootSHA256: common.runtimeTrustRootSHA256 }), qualify(frame) {
    const saved = frames.get(frame); must(saved, 'actual_reference_resolution_frame_required');
    const final = current(saved.originalCommonFrame, saved.savedEpoch);
    must(final.observationDigest === saved.observation.commonObservationDigest, 'current_reference_common_frame_required');
    return freeze({ observation: saved.observation, evaluatedAt: final.evaluatedAt, validUntil: final.validUntil, observationDigest: hash(saved.observation) });
  }, assert(frame, evaluatedAt, commonDigest) {
    const saved = frames.get(frame); must(saved && active && epoch === saved.savedEpoch && typeof evaluatedAt === 'string'
      && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(evaluatedAt)?.[0] === evaluatedAt
      && saved.observation.evaluatedAt <= evaluatedAt && evaluatedAt < saved.observation.validUntil
      && commonDigest === saved.observation.commonObservationDigest, 'current_reference_state_fence_required');
    return saved.observation;
  } });
  return service;
}
function equalIdentity(a, b) { return coreCanonical(a) === coreCanonical(b); }
