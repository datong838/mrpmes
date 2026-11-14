import { coreCanonical } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { inspectActualGenericDraftAuthorityCurrentFrame, qualifyActualGenericDraftAuthorityCurrentFrame,
  assertActualGenericDraftAuthorityCurrentFrameAt } from './coreGenericDraftAuthorityCurrentFrame.js';
import { inspectActualLocalAuthorityCurrentFrame, qualifyActualLocalAuthorityCurrentFrame } from './coreLocalAuthorityCurrentFrame.js';
import { inspectActualLocalPurchaseWritePlan, qualifyActualLocalPurchaseCommittedDraftFrame,
  assertActualLocalPurchaseCommittedDraftFrameAt } from './coreLocalPurchaseWritePlan.js';

const NS = 'LOCAL-GENERIC-DRAFT-CURRENT-RESOURCE-FRAME.1';
const services = new WeakMap();
const hash = value => sha256(coreCanonical(value));
const must = (value, reason) => { if (!value) throw Error(reason); };
const freeze = value => { if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); } return value; };
const sameId = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
export function inspectActualGenericDraftCurrentResourceFrame(service) {
  const state = services.get(service); must(state, 'actual_joint_resource_service_required'); return state.descriptor;
}
export function qualifyActualGenericDraftCurrentResourceFrame(service, frame) {
  const state = services.get(service); must(state, 'actual_joint_resource_service_required'); return state.qualify(frame);
}

// Protected-host composition only. The original author authority permits reading
// the actual stored resource; its allow is never a generic governance decision.
export function createGenericDraftCurrentResourceFrame({ genericCommon, authorCommon, purchaseWriter }) {
  const generic = inspectActualGenericDraftAuthorityCurrentFrame(genericCommon);
  const author = inspectActualLocalAuthorityCurrentFrame(authorCommon);
  const writer = inspectActualLocalPurchaseWritePlan(purchaseWriter);
  must(generic.tenantId === author.tenantId && author.tenantId === writer.tenantId
    && generic.runtimeTrustRootSHA256 === author.runtimeTrustRootSHA256
    && author.runtimeTrustRootSHA256 === writer.runtimeTrustRootSHA256
    && generic.identityReadViewId === author.identityReadViewId && generic.identityRowsDigest === author.identityRowsDigest
    && generic.employmentNamespaceId === author.employmentNamespaceId,
  'same_actual_identity_root_and_employment_for_joint_resource_required');
  const descriptor = freeze({ namespace: NS, tenantId: generic.tenantId, writerNamespaceId: writer.namespaceId,
    genericSemanticNamespaceId: generic.semanticNamespaceId, authorSemanticNamespaceId: author.semanticNamespaceId,
    employmentNamespaceId: generic.employmentNamespaceId, identityReadViewId: generic.identityReadViewId,
    identityRowsDigest: generic.identityRowsDigest, runtimeTrustRootSHA256: generic.runtimeTrustRootSHA256 });
  const collector = Object.freeze({}), frames = new WeakMap();
  function observe(input) {
    // Perform all external observations before either final private check. The
    // last actual observer is the original author common source of this SAME
    // identity origin. Both roots remain independently owned and revocable.
    const beforeGeneric = qualifyActualGenericDraftAuthorityCurrentFrame(genericCommon, input.genericFrame);
    const beforeResource = qualifyActualLocalPurchaseCommittedDraftFrame(purchaseWriter, input.resourceFrame);
    const finalAuthor = qualifyActualLocalAuthorityCurrentFrame(authorCommon, input.authorFrame);
    const resource = assertActualLocalPurchaseCommittedDraftFrameAt(purchaseWriter, input.resourceFrame,
      finalAuthor.evaluatedAt, finalAuthor.observationDigest);
    const current = assertActualGenericDraftAuthorityCurrentFrameAt(genericCommon, input.genericFrame, finalAuthor.evaluatedAt);
    must(current.observationDigest === beforeGeneric.observationDigest
      && hash(resource) === beforeResource.observationDigest
      && resource.commonObservationDigest === finalAuthor.observationDigest
      && resource.writerNamespaceId === writer.namespaceId && resource.tenantId === descriptor.tenantId,
    'same_actual_resource_and_generic_frames_after_final_observation_required');
    const o = current.observation, head = resource.selected.head, revision = resource.selected.revision;
    must(o.identityReadViewId === descriptor.identityReadViewId && o.identityRowsDigest === descriptor.identityRowsDigest
      && finalAuthor.observation.identityReadViewId === descriptor.identityReadViewId
      && finalAuthor.observation.identityRowsDigest === descriptor.identityRowsDigest
      && sameId(head.tenant_id, descriptor.tenantId) && sameId(revision.tenant_id, descriptor.tenantId)
      && sameId(head.current_revision_id, revision.id) && sameId(revision.draft_id, head.id)
      && sameId(revision.legal_entity_id, o.actorContext.legalEntityId)
      && sameId(revision.payload.site.id, o.actorContext.siteId), 'actual_purchase_resource_outside_generic_actor_context');
    return { generic: current, resource, resourceDigest: hash(resource), author: finalAuthor,
      evaluatedAt: finalAuthor.evaluatedAt, validUntil: [current.validUntil, beforeResource.validUntil, finalAuthor.validUntil].sort()[0] };
  }
  function checkedInput(input) {
    const keys = ['genericFrame', 'resourceFrame', 'authorFrame'];
    must(input && typeof input === 'object' && Reflect.ownKeys(input).length === keys.length,
      'exact_joint_frame_capabilities_required');
    const d = Object.getOwnPropertyDescriptors(input);
    must(keys.every(key => d[key]?.enumerable && Object.hasOwn(d[key], 'value')), 'joint_frame_accessors_forbidden');
    return Object.freeze(Object.fromEntries(keys.map(key => [key, d[key].value])));
  }
  function observation(live) {
    return freeze({ ...descriptor, evaluatedAt: live.evaluatedAt, validUntil: live.validUntil,
      actorContext: live.generic.observation.actorContext, resourceObservedBy: live.resource.actorId,
      genericCommonObservation: live.generic.observation, genericCommonObservationDigest: live.generic.observationDigest,
      resourceObservation: live.resource, resourceObservationDigest: live.resourceDigest,
      authorReadCommonObservationDigest: live.author.observationDigest,
      finalObserver: 'actual_original_author_common_same_identity_origin',
      sourceUniverse: 'complete_owned_LOCAL_origin_namespace_only', localSimulationOnly: true,
      authorityDecisionProduced: false, checkerReportAuthorized: false, approvalAuthorized: false,
      productionExecutionAuthorized: false, nativeBindingSatisfied: false });
  }
  const service = freeze({ host: { collectorCapability: collector }, reader: {
    collect(handle, input) {
      must(handle === collector, 'actual_joint_collector_required');
      const capabilities = checkedInput(input), live = observe(capabilities), o = observation(live), frame = Object.freeze({});
      frames.set(frame, { capabilities, observation: o });
      return freeze({ frame, observation: o, observationDigest: hash(o) });
    },
    readOriginal(handle, frame) {
      must(handle === collector && frames.has(frame), 'actual_joint_original_required');
      return freeze({ kind: 'immutable_historical_observation', observation: frames.get(frame).observation });
    },
  } });
  services.set(service, { descriptor, qualify(frame) {
    const saved = frames.get(frame); must(saved, 'actual_joint_resource_frame_required');
    const live = observe(saved.capabilities), o = saved.observation;
    must(live.generic.observationDigest === o.genericCommonObservationDigest && live.resourceDigest === o.resourceObservationDigest
      && live.author.observationDigest === o.authorReadCommonObservationDigest
      && o.evaluatedAt <= live.evaluatedAt && live.evaluatedAt < o.validUntil, 'joint_resource_frame_no_longer_current');
    return freeze({ observation: o, observationDigest: hash(o), evaluatedAt: live.evaluatedAt,
      validUntil: o.validUntil < live.validUntil ? o.validUntil : live.validUntil });
  } });
  return service;
}
