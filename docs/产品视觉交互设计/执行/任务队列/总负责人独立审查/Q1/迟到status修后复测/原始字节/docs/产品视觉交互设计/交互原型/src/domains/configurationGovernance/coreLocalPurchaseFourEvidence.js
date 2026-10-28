import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { createCoreLocalEvidenceStore, PURCHASE_EVIDENCE_ROLES } from './coreLocalEvidenceStore.js';
import { inspectActualLocalPurchaseWritePlan, qualifyActualLocalPurchaseWritePlan } from './coreLocalPurchaseWritePlan.js';

const NS = 'LOCAL-PURCHASE-FOUR-EVIDENCE.1', REV = 'PurchaseAuthorEvidence.LOCAL-current.3', origins = new Set(), services = new WeakMap();
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x)), must = (x, why) => { if (!x) throw Error(why); };
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const id = { type: 'string', format: 'uuid' }, text = { type: 'string' }, digest = { type: 'string', pattern: '^[0-9a-f]{64}$' };
const utc6 = { type: 'string', format: 'date-time', pattern: '^\\d{4}-\\d{2}-\\d{2}T\\d{2}:\\d{2}:\\d{2}\\.\\d{6}Z$' };
const object = properties => ({ type: 'object', additionalProperties: false, properties, required: Object.keys(properties) });
const frameSchema = object({ frameId: id, ownerId: id, epoch: { type: 'string', pattern: '^[1-9][0-9]*$' }, observedAt: utc6,
  tenantId: id, actorId: id, legalEntityId: id, site: object({ id, expectedVersion: { type: 'string', pattern: '^[1-9][0-9]*$' } }),
  purposeCode: { const: 'purchase.draft.author' }, action: { enum: ['create', 'revise'] }, logicalRequestDigest: digest });
export const LOCAL_PURCHASE_FOUR_SCHEMAS = freeze(Object.fromEntries(Object.entries(PURCHASE_EVIDENCE_ROLES).map(([role, schemaCode]) => [schemaCode, {
  $schema: 'https://json-schema.org/draft/2020-12/schema', $id: 'urn:mrpmes:local:purchase-author-evidence:3:' + role,
  ...object({ namespace: { const: NS }, bodyRevision: { const: REV }, schemaCode: { const: schemaCode }, role: { const: role },
    frame: frameSchema, producerNamespaceId: id, writerNamespaceId: id, commonObservationDigest: digest,
    writePlanDigest: digest, canonicalPayloadBytes: text, payloadDigest: digest,
    localSimulationOnly: { const: true }, enterpriseOwnershipVerified: { const: false }, productionExecutionAuthorized: { const: false }, nativeBindingSatisfied: { const: false } }),
}])));
export const LOCAL_PURCHASE_FOUR_PROFILE = freeze({ namespace: NS, bodyRevision: REV, roles: PURCHASE_EVIDENCE_ROLES,
  canonicalPayload: 'core-canonical exact UTF8 JSON; decode and compare to actual private qualified plan material',
  sourceScope: 'owned LOCAL namespaces only; not current-assignment.local.2 native61 qualification',
  registration: 'four distinct new schema revisions; immutable prior schema UUIDs and bodies',
  completeness: 'four actual private material roles; no business effect until late assembly and atomic commit',
});
function bytes(s) { must(typeof s === 'string' && s.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(s)?.[0] === s, 'canonical_base64_required');
  const raw = atob(s); must(btoa(raw) === s, 'canonical_base64_required'); return Uint8Array.from(raw, c => c.charCodeAt(0)); }
const micros = s => BigInt(Date.parse(s.slice(0, 19) + '.000Z')) * 1000n + BigInt(s.slice(20, 26));
export function inspectActualLocalPurchaseFourEvidence(service) { const s = services.get(service); must(s, 'actual_registered_four_evidence_producer_required'); return s.descriptor; }
export function assertActualLocalPurchaseFourEvidenceAt(service, planToken, evidence, evaluatedAt) {
  const s = services.get(service); must(s, 'actual_registered_four_evidence_producer_required'); return s.assert(planToken, evidence, evaluatedAt);
}

export async function openLocalPurchaseFourEvidence({ signedConfiguration, trustedRootPublicKeySpkiBase64, expectedImplementationSHA256,
  writePlanService, writePlanToken, allocateId = () => crypto.randomUUID() }) {
  const writer = inspectActualLocalPurchaseWritePlan(writePlanService), initial = qualifyActualLocalPurchaseWritePlan(writePlanService, writePlanToken), p = initial.observation;
  const envelope = freeze(coreCopy(signedConfiguration)), c = envelope.configuration;
  const schemaDigests = Object.fromEntries(Object.entries(LOCAL_PURCHASE_FOUR_SCHEMAS).map(([code, schema]) => [code, hash(schema)]));
  must(closed(envelope, ['configuration', 'signatureBase64']) && closed(c, ['namespace', 'namespaceId', 'tenantId', 'writerNamespaceId', 'implementationSHA256',
    'profileDigest', 'schemaDigests', 'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized']) && c.namespace === NS
    && typeof c.namespaceId === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(c.namespaceId)?.[0] === c.namespaceId
    && c.tenantId === writer.tenantId && c.writerNamespaceId === writer.namespaceId && writer.runtimeTrustRootSHA256 === sha256(trustedRootPublicKeySpkiBase64)
    && /^[0-9a-f]{64}$/u.exec(expectedImplementationSHA256)?.[0] === expectedImplementationSHA256 && c.implementationSHA256 === expectedImplementationSHA256
    && c.profileDigest === hash(LOCAL_PURCHASE_FOUR_PROFILE) && equal(c.schemaDigests, schemaDigests)
    && c.localSimulationOnly === true && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false, 'exact_signed_four_evidence_adoption_required');
  const root = await crypto.subtle.importKey('spki', bytes(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', root, bytes(envelope.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'four_evidence_signature_invalid');
  const origin = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId, namespaceId: c.namespaceId.toLowerCase() });
  must(!origins.has(origin), 'four_evidence_namespace_already_initialized'); origins.add(origin);
  const planDigest = initial.observationDigest;
  const payloads = freeze({
    current_source: { common: p.commonObservation, referenceFacts: p.referenceObservation.facts, referenceSubjects: p.referenceObservation.subjects,
      referenceSourceDigest: p.referenceObservation.sourceDigest, referenceEpoch: p.referenceObservation.epoch,
      ownedWriterState: p.currentOwnedState, ownedWriterEpoch: p.stateEpoch, publisherManifest: p.publisherManifest },
    authorization: { original: p.authorizationOriginal, body: p.authorizationBody },
    reference_resolution: { commonObservationDigest: p.commonObservationDigest, logicalRequestDigest: p.logicalRequestDigest,
      sourceDigest: p.referenceObservation.sourceDigest, sourceEpoch: p.referenceObservation.epoch, references: p.referenceObservation.references },
    write_plan: { stateEpoch: p.stateEpoch, logicalRequest: p.logicalRequest, oldObservation: p.oldObservation, writes: p.writes,
      contentPreimage: p.contentPreimage, scopePreimage: p.scopePreimage, response: p.response, assembly: p.assembly,
      registration: p.registration, contentSchemas: p.contentSchemas, physicalAudit: p.audit },
  });
  let closedProducer = false;
  function qualified() {
    must(!closedProducer, 'four_evidence_producer_closed'); const current = qualifyActualLocalPurchaseWritePlan(writePlanService, writePlanToken);
    must(!closedProducer && current.observationDigest === planDigest && current.evaluatedAt < initial.validUntil, 'same_current_private_write_plan_required'); return current;
  }
  function body(frame, role) {
    const canonicalPayloadBytes = coreCanonical(payloads[role]);
    return freeze({ namespace: NS, bodyRevision: REV, schemaCode: PURCHASE_EVIDENCE_ROLES[role], role, frame,
      producerNamespaceId: c.namespaceId, writerNamespaceId: writer.namespaceId, commonObservationDigest: p.commonObservationDigest,
      writePlanDigest: planDigest, canonicalPayloadBytes, payloadDigest: sha256(canonicalPayloadBytes),
      localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, nativeBindingSatisfied: false });
  }
  const lifetime = micros(initial.validUntil) - micros(initial.evaluatedAt);
  must(lifetime > 0n && lifetime <= 3600000000n, 'finite_four_source_lifetime_required');
  const store = createCoreLocalEvidenceStore({ definitions: Object.entries(LOCAL_PURCHASE_FOUR_SCHEMAS).map(([schemaCode, schema]) => ({ schemaCode, schema, schemaDigest: hash(schema) })),
    now: () => qualified().evaluatedAt, allocateId, lifetimeMicros: String(lifetime),
    captureEvidenceBodies(frame) { qualified(); return Object.fromEntries(Object.keys(PURCHASE_EVIDENCE_ROLES).map(role => [role, body(frame, role)])); },
    inspectBody(code, value) {
      const role = Object.keys(PURCHASE_EVIDENCE_ROLES).find(r => PURCHASE_EVIDENCE_ROLES[r] === code);
      const issues = [], gaps = [];
      try {
        must(role && equal(value, body(value.frame, role)) && equal(JSON.parse(value.canonicalPayloadBytes), payloads[role])
          && sha256(value.canonicalPayloadBytes) === value.payloadDigest, 'exact_private_material_body_required'); qualified();
      } catch (e) { issues.push({ code: e.message }); }
      return { shapeValid: issues.length === 0, semanticConsistent: issues.length === 0, issues, gaps,
        derived: { bodyRevision: REV, scope: 'declared owned LOCAL material, not native61', writePlanDigest: planDigest } };
    },
  });
  const context = { tenantId: p.tenantId, actorId: p.actorId, legalEntityId: p.scopePreimage.legalEntityId, site: p.logicalRequest.originalBusiness.payload.site,
    purposeCode: 'purchase.draft.author', action: p.logicalRequest.action, logicalRequestDigest: p.logicalRequestDigest };
  const owner = store.host.openOwner(context), issuer = store.host.createIssuer(); let issued = null;
  const service = freeze({ client: {
    captureAndIssue() { qualified(); if (issued) { const read = store.reader.readSet(owner, issued.evidence); return read.status === 'available' ? coreCopy(issued) : read; }
      const opened = store.host.beginFrame(owner); if (opened.status !== 'opened') return opened;
      const result = store.host.issueSet(issuer, owner, opened.token); if (result.status === 'issued') issued = result; return result; },
    readCurrent() { qualified(); return issued ? store.reader.readSet(owner, issued.evidence) : freeze({ status: 'incomplete', reason: 'four_originals_not_issued' }); },
  }, host: {
    revokeIssuer: () => store.host.revokeIssuer(issuer), closeOwner: () => store.host.closeOwner(owner),
    close() { closedProducer = true; }, inspect: () => store.host.inspectLocalJournal(),
  } });
  services.set(service, { descriptor: freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId,
    writerNamespaceId: writer.namespaceId, runtimeTrustRootSHA256: writer.runtimeTrustRootSHA256 }),
    assert(plan, evidence, at) {
      must(plan === writePlanToken && !closedProducer && issued && equal(evidence, issued.evidence), 'exact_issued_four_originals_and_plan_required');
      const read = store.reader.assertReadSetAt(owner, evidence, at); must(read.status === 'available', 'four_original_private_state_unavailable');
      for (const [role, original] of Object.entries(read.originals)) must(equal(original.body, body(original.frame, role)), 'four_original_body_not_exact_private_material');
      return read;
    } });
  return service;
}
