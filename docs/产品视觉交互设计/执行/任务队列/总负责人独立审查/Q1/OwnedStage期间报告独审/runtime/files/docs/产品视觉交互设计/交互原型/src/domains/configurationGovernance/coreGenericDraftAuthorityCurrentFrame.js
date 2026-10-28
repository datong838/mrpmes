// Independent common frame for actual generic semantic brand; explicit employment source remains shared read-only.
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { GENERIC_DRAFT_AUTHORITY_SEMANTIC_SETS, inspectActualGenericDraftAuthoritySemanticSource, qualifyActualGenericDraftAuthoritySemanticFrame, assertActualGenericDraftAuthoritySemanticFrameAt } from './coreGenericDraftAuthoritySemanticSource.js';
import { inspectActualLocalAuthorityEmploymentSource, assertActualLocalAuthorityEmploymentFrame } from './coreLocalAuthorityEmploymentSource.js';

const hash = x => sha256(coreCanonical(x));
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const must = (x, why) => { if (!x) throw Error(why); };
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const services = new WeakMap();
export function inspectActualGenericDraftAuthorityCurrentFrame(service) {
  const state = services.get(service); must(state, 'actual_registered_common_frame_service_required'); return state.descriptor;
}
export function qualifyActualGenericDraftAuthorityCurrentFrame(service, frame) {
  const state = services.get(service); must(state, 'actual_registered_common_frame_service_required'); return state.qualify(frame);
}

// Not a new identity observation: use after a genuine same-origin final read.
export function assertActualGenericDraftAuthorityCurrentFrameAt(service, frame, observedAt) {
  const state = services.get(service); must(state, 'actual_registered_common_frame_service_required');
  return state.assertAt(frame, observedAt);
}

// Constructed only by the protected host with its actual service instances.
// The final page observes the private root after all composable ports. The
// employment assertion then checks only private epoch/window, without callbacks.
export function createGenericDraftAuthorityCurrentFrame({ semanticSource, employmentSource }) {
  const semanticHost = semanticSource.host, employmentHost = employmentSource.host;
  const sourceConfig = inspectActualGenericDraftAuthoritySemanticSource(semanticSource);
  const employmentConfig = inspectActualLocalAuthorityEmploymentSource(employmentSource);
  must(sourceConfig.tenantId === employmentConfig.tenantId && sourceConfig.identityReadViewId === employmentConfig.identityReadViewId
    && sourceConfig.identityRowsDigest === employmentConfig.identityRowsDigest && sourceConfig.runtimeTrustRootSHA256 === employmentConfig.runtimeTrustRootSHA256,
  'same_actual_identity_for_composed_sources_required');
  const semanticCap = semanticHost.collectorCapability, employmentCap = employmentHost.collectorCapability;
  const collector = Object.freeze({}), frames = new WeakMap();
  function collect(handle, parameters, actorContext) {
    must(handle === collector, 'opaque_common_frame_collector_required');
    const p = freeze(coreCopy(parameters)), context = freeze(coreCopy(actorContext));
    must(context && Object.keys(context).sort().join('|') === ['actorId', 'departmentId', 'legalEntityId', 'positionId', 'siteId'].sort().join('|')
      && context.actorId === p.actorId, 'exact_current_actor_context_required');
    const employment = employmentSource.reader.captureCurrent(employmentCap);
    const captured = semanticSource.reader.beginSnapshot(semanticCap, p);
    const sets = {}, headers = {}; let finalObservedAt = null, sourceFence = null;
    for (const setCode of GENERIC_DRAFT_AUTHORITY_SEMANTIC_SETS) {
      const rows = []; let cursor = null, first = null;
      do {
        const page = semanticSource.reader.readSet(semanticCap, captured.snapshot, setCode, { cursor, limit: 50 });
        must(page.namespace === 'LOCAL-GENERIC-DRAFT-CURRENT-AUTHORITY-SOURCE.1' && page.namespaceId === sourceConfig.namespaceId
          && page.sourceUniverse === 'complete_owned_LOCAL_origin_namespace_only' && page.setCode === setCode
          && page.readViewId === captured.readViewId && equal(page.parameters, p) && page.parameterDigest === hash(p)
          && page.capturedAt === captured.capturedAt && page.earliestExpiry === captured.earliestExpiry
          && page.offset === rows.length && page.evaluatedAt >= captured.capturedAt
          && (finalObservedAt === null || finalObservedAt <= page.evaluatedAt), 'same_current_semantic_page_context_required');
        if (sourceFence === null) sourceFence = page.sourceFence;
        must(page.sourceFence === sourceFence, 'same_seven_source_fence_required');
        if (first === null) first = { count: page.totalCount, digest: page.rowSetDigest, query: page.queryDefinitionId, schema: page.schemaRegistrationId };
        must(first.count === page.totalCount && first.digest === page.rowSetDigest && first.query === page.queryDefinitionId
          && first.schema === page.schemaRegistrationId, 'same_registered_page_set_required');
        for (const row of page.rows) must(hash(JSON.parse(row.rowBytes)) === row.rowDigest, 'exact_current_source_row_bytes_required');
        rows.push(...page.rows); finalObservedAt = page.evaluatedAt; cursor = page.nextCursor;
        must(page.terminal === (cursor === null), 'terminal_page_marker_required');
      } while (cursor !== null);
      must(rows.length === first.count && hash(rows) === first.digest, 'complete_current_semantic_set_required');
      sets[setCode] = rows; headers[setCode] = first;
    }
    // Direct private registry lookup bypasses composable reader adapters. This
    // is the final root observation after all seven public pages have returned.
    const final = qualifyActualGenericDraftAuthoritySemanticFrame(semanticSource, captured.snapshot);
    must(final.evaluatedAt >= finalObservedAt && final.sourceFence === sourceFence && final.namespaceId === sourceConfig.namespaceId
      && final.identityReadViewId === sourceConfig.identityReadViewId && final.identityRowsDigest === sourceConfig.identityRowsDigest,
    'actual_final_common_source_frame_required');
    finalObservedAt = final.evaluatedAt;
    // Pure private-state check after the LAST root observation. In particular,
    // retirement/close during any semantic reader callback invalidates this frame.
    const employmentFence = assertActualLocalAuthorityEmploymentFrame(employmentSource, employment.frame, finalObservedAt);
    must(employmentFence.rowSetDigest === employment.observation.rowSetDigest
      && employment.observation.identityRowsDigest === sourceConfig.identityRowsDigest
      && employment.observation.identityReadViewId === sourceConfig.identityReadViewId
      && employment.observation.namespaceId === employmentConfig.namespaceId && employmentFence.namespaceId === employmentConfig.namespaceId
      && employment.observation.originKey === employmentFence.originKey, 'same_employment_frame_required');
    const matches = employment.observation.rows.filter(row => row.actorId === context.actorId && row.departmentId === context.departmentId
      && row.positionId === context.positionId && row.legalEntityId === context.legalEntityId && row.siteId === context.siteId);
    must(matches.length === 1, 'one_explicit_current_employment_context_required');
    for (const row of employment.observation.rows) sets.organization.push({ sourceName: 'local_current_employment', sourceKey: row.id,
      rowBytes: coreCanonical(row), rowDigest: hash(row) });
    const observation = freeze({ namespace: 'LOCAL-GENERIC-DRAFT-AUTHORITY-COMMON-FRAME.1', tenantId: sourceConfig.tenantId,
      semanticNamespaceId: sourceConfig.namespaceId, employmentNamespaceId: employmentConfig.namespaceId,
      identityReadViewId: sourceConfig.identityReadViewId, identityRowsDigest: sourceConfig.identityRowsDigest,
      capturedAt: captured.capturedAt, evaluatedAt: finalObservedAt,
      earliestExpiry: captured.earliestExpiry < employment.observation.earliestExpiry ? captured.earliestExpiry : employment.observation.earliestExpiry,
      sourceFence, employmentEpoch: employmentFence.sourceEpoch, employmentRowSetDigest: employmentFence.rowSetDigest,
      parameters: p, actorContext: context, employmentAssignmentId: matches[0].id, sourceHeaders: headers, sets,
      localEmploymentContextVerified: true, completeOwnedNamespaceSources: true, authorityDecisionProduced: false,
      sourceUniverse: 'complete_owned_LOCAL_origin_namespace_only', localSimulationOnly: true,
      enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, nativeBindingSatisfied: false });
    const frame = Object.freeze({}); frames.set(frame, { observation, semanticFrame: captured.snapshot, employmentFrame: employment.frame });
    return freeze({ frame, observation });
  }
  const service = freeze({ host: { collectorCapability: collector }, reader: { collect,
    readOriginal(handle, frame) { must(handle === collector && frames.has(frame), 'opaque_original_common_frame_required');
      return freeze({ kind: 'immutable_historical_observation', observation: coreCopy(frames.get(frame).observation) }); },
  } });
  services.set(service, { descriptor: freeze({ namespace: 'LOCAL-GENERIC-DRAFT-AUTHORITY-COMMON-FRAME.1', tenantId: sourceConfig.tenantId,
    semanticNamespaceId: sourceConfig.namespaceId, employmentNamespaceId: employmentConfig.namespaceId,
    identityReadViewId: sourceConfig.identityReadViewId, identityRowsDigest: sourceConfig.identityRowsDigest,
    runtimeTrustRootSHA256: sourceConfig.runtimeTrustRootSHA256 }),
  assertAt(frame, observedAt) {
    const saved = frames.get(frame); must(saved, 'actual_common_frame_required');
    const final = assertActualGenericDraftAuthoritySemanticFrameAt(semanticSource, saved.semanticFrame, observedAt);
    return finishQualification(saved, final);
  },
  qualify(frame) {
    const saved = frames.get(frame); must(saved, 'actual_common_frame_required');
    const final = qualifyActualGenericDraftAuthoritySemanticFrame(semanticSource, saved.semanticFrame);
    return finishQualification(saved, final);
  } });
  function finishQualification(saved, final) {
    const job = assertActualLocalAuthorityEmploymentFrame(employmentSource, saved.employmentFrame, final.evaluatedAt);
    const o = saved.observation;
    must(final.sourceFence === o.sourceFence && final.identityRowsDigest === o.identityRowsDigest
      && final.namespaceId === o.semanticNamespaceId && job.namespaceId === o.employmentNamespaceId
      && job.sourceEpoch === o.employmentEpoch && job.rowSetDigest === o.employmentRowSetDigest
      && o.evaluatedAt <= final.evaluatedAt && final.evaluatedAt < o.earliestExpiry, 'original_common_frame_no_longer_current');
    return freeze({ observation: o, observationDigest: hash(o), evaluatedAt: final.evaluatedAt, validUntil: o.earliestExpiry });
  }
  return service;
}
