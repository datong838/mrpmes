import catalog from './corePurchaseCheckerCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';
import { inspectActualLocalAuthorityCurrentFrame, qualifyActualLocalAuthorityCurrentFrame } from './coreLocalAuthorityCurrentFrame.js';

const NS = 'LOCAL-PURCHASE-GOVERNANCE-POLICY-SOURCE.1', services = new WeakMap(), origins = new Set();
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x)), must = (x, why) => { if (!x) throw Error(why); };
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join('|') === [...keys].sort().join('|');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
const digest = x => typeof x === 'string' && /^[0-9a-f]{64}$/u.exec(x)?.[0] === x;
const utc6 = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0] === x
  && +x.slice(0, 4) > 0 && isCalendarDate(x.slice(0, 10)) && +x.slice(11, 13) < 24 && +x.slice(14, 16) < 60 && +x.slice(17, 19) < 60;
const flags = freeze({ localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  nativeBindingSatisfied: false, checkerExecutionAuthoritySatisfied: false, reportAuthorized: false, approvalAuthorized: false });
const fixed = freeze(coreCopy(catalog));
const definitions = [
  ['validation_policy', 'validation-policy', '11ac353bf5c5e557b6ea55d5759de0988b727956f85a15e2c8cd7c8223425304', 'ee660bbbc0f658c23b4d9d0657d396f47cd72749fbabe625297fa3275e269d1b'],
  ['approval_workflow', 'approval-workflow', '1d33e77d995e476b7ccd53eb6f0347fa4044130a541aa4b774a04be100b050d4', 'be6fb5a3213c1e8aaa9aded8c8482ba327398f3c7cfca811263b740add36387c'],
].map(([role, file, bodyDigest, schemaDigest]) => {
  const b = fixed.inputs[file + '.body.json'], s = fixed.inputs[file + '.schema.json'];
  must(hash(b.value) === bodyDigest && hash(s.value) === schemaDigest, 'fixed_independent_policy_originals_required');
  return freeze({ role, policyCode: b.value.policyCode, body: b.value, schema: s.value, bodyDigest, schemaDigest,
    originalBodyFile: b.pin, originalSchemaFile: s.pin });
});
export const LOCAL_PURCHASE_GOVERNANCE_POLICY_PROFILE = freeze({ namespace: NS,
  adoptionLevel: 'outside-selected-public-author-issuance', originKind: 'explicit_signed_LOCAL_genesis',
  modelSHA256: '46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63',
  targetCommand: 'purchase.submitRequestDraft', universe: 'exact_two_owned_LOCAL_policy_originals_only',
  policies: definitions.map(({ role, policyCode, bodyDigest, schemaDigest, originalBodyFile, originalSchemaFile }) =>
    ({ role, policyCode, bodyDigest, schemaDigest, originalBodyFile, originalSchemaFile })),
  authorityBoundary: 'policy_facts_only; no_checker_execution_or_native_policy_publication_grant',
});
function bytes(s) {
  must(typeof s === 'string' && s.length > 0 && /^(?:[A-Za-z0-9+/]{4})*(?:[A-Za-z0-9+/]{2}==|[A-Za-z0-9+/]{3}=)?$/u.exec(s)?.[0] === s, 'canonical_base64_required');
  const raw = atob(s); must(btoa(raw) === s, 'canonical_base64_required'); return Uint8Array.from(raw, c => c.charCodeAt(0));
}
export function inspectActualLocalPurchaseGovernancePolicySource(service) {
  const s = services.get(service); must(s, 'actual_registered_governance_policy_source_required'); return s.descriptor;
}
export function qualifyActualLocalPurchaseGovernancePolicyFrame(service, frame) {
  const s = services.get(service); must(s, 'actual_registered_governance_policy_source_required'); return s.qualify(frame);
}
export function assertActualLocalPurchaseGovernancePolicyFrameAt(service, frame, evaluatedAt, commonDigest) {
  // Pure local fence for a protected composer after its final actual common
  // source qualification. This helper alone cannot establish external liveness.
  const s = services.get(service); must(s, 'actual_registered_governance_policy_source_required'); return s.assert(frame, evaluatedAt, commonDigest);
}

// Protected host initialization of an explicitly adopted LOCAL genesis. These
// are actual independent policy documents, not invented native publish/review
// history, checker permission, report, approval instance or future binding.
export async function openLocalPurchaseGovernancePolicySource({ signedConfiguration, trustedRootPublicKeySpkiBase64,
  expectedImplementationSHA256, commonFrameService, initializationFrame, allocateId = () => crypto.randomUUID() }) {
  const common = inspectActualLocalAuthorityCurrentFrame(commonFrameService), e = freeze(coreCopy(signedConfiguration)), c = e.configuration;
  must(closed(e, ['configuration', 'signatureBase64']) && closed(c, ['namespace', 'namespaceId', 'tenantId', 'semanticNamespaceId', 'employmentNamespaceId',
    'implementationSHA256', 'profileDigest', 'policyDigests', 'schemaDigests', 'validFrom', 'validUntil', 'adoptionLevel',
    'localSimulationOnly', 'enterpriseOwnershipVerified', 'productionExecutionAuthorized'])
    && c.namespace === NS && uuid(c.namespaceId) && c.tenantId === common.tenantId
    && c.semanticNamespaceId === common.semanticNamespaceId && c.employmentNamespaceId === common.employmentNamespaceId
    && common.runtimeTrustRootSHA256 === sha256(trustedRootPublicKeySpkiBase64)
    && digest(expectedImplementationSHA256) && c.implementationSHA256 === expectedImplementationSHA256
    && c.profileDigest === hash(LOCAL_PURCHASE_GOVERNANCE_POLICY_PROFILE)
    && closed(c.policyDigests, definitions.map(d => d.role)) && closed(c.schemaDigests, definitions.map(d => d.role))
    && definitions.every(d => c.policyDigests[d.role] === d.bodyDigest && c.schemaDigests[d.role] === d.schemaDigest)
    && utc6(c.validFrom) && utc6(c.validUntil) && c.validFrom < c.validUntil
    && c.adoptionLevel === LOCAL_PURCHASE_GOVERNANCE_POLICY_PROFILE.adoptionLevel
    && c.localSimulationOnly === true && c.enterpriseOwnershipVerified === false && c.productionExecutionAuthorized === false,
  'explicit_same_root_policy_genesis_required');
  const root = await crypto.subtle.importKey('spki', bytes(trustedRootPublicKeySpkiBase64), { name: 'Ed25519' }, false, ['verify']);
  must(await crypto.subtle.verify('Ed25519', root, bytes(e.signatureBase64), new TextEncoder().encode(coreCanonical(c))), 'policy_genesis_signature_invalid');
  const originKey = hash({ root: trustedRootPublicKeySpkiBase64, tenantId: c.tenantId.toLowerCase(), namespaceId: c.namespaceId.toLowerCase() });
  must(!origins.has(originKey), 'policy_namespace_already_initialized');
  const first = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, initializationFrame);
  must(c.validFrom <= first.evaluatedAt && first.evaluatedAt < c.validUntil, 'policy_genesis_outside_validity_window');
  const allocated = new Set(), allocate = () => { const id = allocateId(); must(uuid(id) && !allocated.has(id.toLowerCase()), 'unique_policy_genesis_identity_required'); allocated.add(id.toLowerCase()); return id.toLowerCase(); };
  const registryId = allocate(), schemaRegistry = new Map(), revisions = new Map(), controls = new Map(), documents = new Map();
  for (const d of definitions) {
    const schemaRevisionId = allocate(), documentId = allocate(), documentRevisionId = allocate(), controlId = allocate(), revisionId = allocate();
    const schemaBytes = coreCanonical(d.schema), bodyBytes = coreCanonical(d.body);
    schemaRegistry.set(d.role, freeze({ id: schemaRevisionId, registryId, schemaCode: d.schema.$id, schemaDigest: d.schemaDigest,
      schemaDocumentBytes: schemaBytes, registeredFrom: 'explicit_signed_LOCAL_genesis' }));
    const original = freeze({ id: documentRevisionId, documentId, contentSchemaRevisionId: schemaRevisionId, contentDigest: sha256(bodyBytes) });
    documents.set(d.role, freeze({ original, bodyBytes }));
    revisions.set(d.role, freeze({ id: revisionId, policyCode: d.policyCode, role: d.role, controlId, revisionNo: 1,
      documentRevisionId, schemaRevisionId, bodyDigest: d.bodyDigest, originKind: 'explicit_signed_LOCAL_genesis' }));
    controls.set(d.role, { id: controlId, policyCode: d.policyCode, currentRevisionId: revisionId, version: '1', state: 'active',
      validFrom: c.validFrom, validUntil: c.validUntil });
  }
  // No allocation or external callback follows this actual root qualification.
  const initialized = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, initializationFrame);
  must(first.observationDigest === initialized.observationDigest && c.validFrom <= initialized.evaluatedAt && initialized.evaluatedAt < c.validUntil
    && !origins.has(originKey), 'policy_genesis_source_changed_before_install');
  origins.add(originKey);
  let active = true, epoch = 1n;
  const collector = Object.freeze({}), manager = Object.freeze({}), frames = new WeakMap();
  const contextAt = at => must(active && utc6(at) && c.validFrom <= at && at < c.validUntil
    && definitions.every(d => controls.get(d.role).state === 'active'), 'policy_source_lifecycle_or_window_changed');
  function actualPolicies() {
    return definitions.map(d => ({ role: d.role, schemaRegistration: schemaRegistry.get(d.role), control: coreCopy(controls.get(d.role)),
      revision: revisions.get(d.role), original: documents.get(d.role).original, bodyBytes: documents.get(d.role).bodyBytes }));
  }
  function assertFrame(frame, evaluatedAt, commonDigest) {
    const saved = frames.get(frame); must(saved, 'actual_opaque_policy_frame_required'); contextAt(evaluatedAt);
    must(saved.epoch === epoch && commonDigest === saved.observation.commonObservationDigest
      && saved.observation.capturedAt <= evaluatedAt && evaluatedAt < saved.observation.validUntil
      && definitions.every(d => controls.get(d.role).currentRevisionId === saved.revisionIds[d.role]), 'policy_frame_epoch_or_current_revision_changed');
    return saved.observation;
  }
  function qualify(frame) {
    const saved = frames.get(frame); must(saved, 'actual_opaque_policy_frame_required');
    const final = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, saved.commonFrame);
    const observation = assertFrame(frame, final.evaluatedAt, final.observationDigest);
    return freeze({ observation, observationDigest: hash(observation), evaluatedAt: final.evaluatedAt, validUntil: observation.validUntil });
  }
  const service = freeze({ host: { collectorCapability: collector, managementCapability: manager,
    retirePolicy(handle, role) { must(handle === manager && controls.has(role) && active, 'actual_policy_management_required');
      const control = controls.get(role); control.state = 'retired'; control.version = String(BigInt(control.version) + 1n); epoch++; },
    close(handle) { must(handle === manager, 'actual_policy_management_required'); active = false; epoch++; },
    inspectHistoricalOriginals: () => freeze({ kind: 'immutable_LOCAL_policy_genesis_originals', originals: [...documents.values()] }),
    inspect: () => freeze({ namespace: NS, namespaceId: c.namespaceId, originKey, configuration: e, registryId,
      sourceEpoch: String(epoch), active, policies: actualPolicies(), initializedAt: initialized.evaluatedAt, ...flags }),
  }, reader: {
    capture(handle, commonFrame) {
      must(handle === collector, 'opaque_policy_collector_required');
      const first = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, commonFrame), savedEpoch = epoch;
      contextAt(first.evaluatedAt);
      const policies = freeze(coreCopy(actualPolicies()));
      const final = qualifyActualLocalAuthorityCurrentFrame(commonFrameService, commonFrame);
      contextAt(final.evaluatedAt);
      must(epoch === savedEpoch && first.observationDigest === final.observationDigest, 'policy_source_changed_during_capture');
      const observation = freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId, registryId,
        sourceEpoch: String(savedEpoch), commonObservationDigest: final.observationDigest, capturedAt: final.evaluatedAt,
        validUntil: final.validUntil < c.validUntil ? final.validUntil : c.validUntil, policies,
        adoptionLevel: c.adoptionLevel, genesisConfigurationDigest: hash(c), originKind: 'explicit_signed_LOCAL_genesis', ...flags });
      const frame = Object.freeze({}); frames.set(frame, { epoch: savedEpoch, commonFrame, observation,
        revisionIds: Object.fromEntries(policies.map(p => [p.role, p.revision.id])) });
      return freeze({ frame, observation, observationDigest: hash(observation) });
    },
    readOriginal(handle, frame, reference) {
      must(handle === collector, 'opaque_policy_collector_required'); const ref = freeze(coreCopy(reference));
      const saved = frames.get(frame); must(saved, 'actual_opaque_policy_frame_required');
      const matches = saved.observation.policies.filter(p => coreCanonical(p.original) === coreCanonical(ref));
      must(matches.length === 1, 'exact_registered_policy_original_required');
      const selected = matches[0], result = freeze({ status: 'available', original: selected.original, bodyBytes: selected.bodyBytes,
        schemaRegistration: selected.schemaRegistration, revision: selected.revision, ...flags });
      qualify(frame); return result;
    },
  } });
  services.set(service, { descriptor: freeze({ namespace: NS, namespaceId: c.namespaceId, tenantId: c.tenantId, registryId,
    runtimeTrustRootSHA256: common.runtimeTrustRootSHA256, semanticNamespaceId: common.semanticNamespaceId,
    employmentNamespaceId: common.employmentNamespaceId, adoptionLevel: c.adoptionLevel }), qualify, assert: assertFrame });
  return service;
}
