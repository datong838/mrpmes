import imported from './corePurchaseAuthorCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy, coreDigest } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { inspectPurchaseBusiness } from './corePurchaseBody.js';
import { decodeCorePurchaseSourceRow } from './corePurchaseSourceRows.js';

const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const catalog = freeze(coreCopy(imported));
// Bind the entire generated candidate, including its derived pins and role map.
// Per-schema hashes alone do not bind those duplicated projections.
if (sha256(coreCanonical(catalog)) !== '82df996811a6e15ab15b0ef2b1453be3be566f014660af1714064ca0e2cec294') throw Error('作者完整目录与冻结候选不符');
export const PURCHASE_AUTHOR_REVISION = catalog.authorRevision;
export const PURCHASE_AUTHOR_PROFILE = catalog.profile;
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const sameId = (a, b) => uuid(a) && uuid(b) && a.toLowerCase() === b.toLowerCase();
const positive = x => typeof x === 'string' && /^[1-9][0-9]*$/.test(x) && BigInt(x) <= 9223372036854775807n;
const hash = x => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);
for (const item of Object.values(catalog.entries)) if (sha256(coreCanonical(item.schema)) !== item.pin.schemaDigest) throw Error('作者规范Schema摘要与冻结候选不符');
const roles = new Set(['B', 'L', 'T', 'line', 'reference', 'content', 'scope']);
export function purchaseAuthorDigest(role, value) {
  if (!roles.has(role)) throw Error('未注册采购作者摘要角色');
  return coreDigest(role, { profile: PURCHASE_AUTHOR_PROFILE, value });
}

// Codec/preimage implementation only, behind an independent synchronous reader.
// It has no write, receipt, registration, approve or public-result capability.
// Logical projections are not business_subject or domain_draft_reference rows.
export function createPurchaseAuthorCodec({ readSourceFrame }) {
  if (typeof readSourceFrame !== 'function') throw Error('缺独立本地source reader');
  function prepare(action, business, idempotencyKey) {
    const out = { authorRevision: PURCHASE_AUTHOR_REVISION, profile: PURCHASE_AUTHOR_PROFILE,
      status: 'incomplete', issues: [], candidateDigests: {}, projections: null, oldObservation: null,
      logicalReferenceProjectionComplete: false, typedTargetsVerified: false,
      adopted: false, runtimeRegistered: false, authorSourcesComplete: false,
      actualFixedContentDigest: null, scopeDigest: null, reportAuthorized: false,
      pending: ['actual_schema_command_and_issuer_registration', 'trusted_full_targets_kind_mode_and_policy_iam_sources', 'atomic_raw_writer_and_original_attempt_store'],
      scope: '未发行本地作者codec/前像；候选content摘要不等已登记revision.content_digest或源资格' };
    const fail = code => { out.issues.push({ code }); return freeze(out); };
    try {
      // Freeze the entire intent before calling any observer, not after it.
      const fixedBusiness = coreCopy(business);
      if (!['create', 'revise'].includes(action)) return fail('submit_or_unknown_is_not_body_author');
      if (typeof idempotencyKey !== 'string' || !idempotencyKey || [...idempotencyKey].length > 128 || idempotencyKey.includes('\u0000')) return fail('invalid_local_original_key');
      const analyzed = inspectPurchaseBusiness(action, fixedBusiness);
      if (!analyzed.originalBusinessShapePassed || !analyzed.candidateDraftProjection) return fail('original_business_shape_invalid');
      if (analyzed.candidateDraftProjection.representationIssues.length) return fail('local128_or_stable_line_representation_rejected');
      const identity = analyzed.identity, T = coreCopy(analyzed.candidateDraftProjection.T);
      const B = { identity, originalBusiness: fixedBusiness };
      const L = { authorRevision: PURCHASE_AUTHOR_REVISION, action, identity, idempotencyKey, originalBusiness: fixedBusiness };
      const lineProjections = T.lines.map(linePayload => ({ lineSchema: { code: catalog.schemaPins.lineCode, digest: catalog.schemaPins.lineDigest },
        clientLineKey: linePayload.clientLineKey, lineKind: 'flat', linePayload: coreCopy(linePayload) }));
      out.projections = { B, L, T, lines: lineProjections, references: null, content: null, candidateScope: null };
      Object.assign(out.candidateDigests, { B: purchaseAuthorDigest('B', B), L: purchaseAuthorDigest('L', L), T: purchaseAuthorDigest('T', T),
        lines: lineProjections.map(line => ({ clientLineKey: line.clientLineKey, digest: purchaseAuthorDigest('line', line) })) });
      let frame;
      try { frame = coreCopy(readSourceFrame()); } catch { return fail('source_frame_unavailable'); }
      if (!frame || Object.keys(frame).sort().join(',') !== 'currentHead,currentRevision,legalEntityId,scopeObservation,tenantId,uomRows' || !uuid(frame.tenantId) || !uuid(frame.legalEntityId) || !Array.isArray(frame.uomRows)) return fail('closed_source_frame_required');
      if (action === 'create') {
        if (frame.currentHead !== null || frame.currentRevision !== null) return fail('create_does_not_replace_existing_head');
        // Null is a supplied absence observation, never authorization to create.
        out.pending.push('independent_complete_creation_absence_proof');
      } else {
        const head = decodeCorePurchaseSourceRow(frame.currentHead), revision = decodeCorePurchaseSourceRow(frame.currentRevision);
        if (!head.decoded || !revision.decoded || frame.currentHead.table !== 'domain_draft' || frame.currentRevision.table !== 'domain_draft_revision') return fail('old_raw_head_revision_unavailable');
        const h = head.row, r = revision.row, observed = fixedBusiness.payload;
        if (h.draft_kind !== 'purchase.request') return fail('old_head_not_purchase_request');
        if (!sameId(h.tenant_id, frame.tenantId) || !sameId(r.tenant_id, frame.tenantId) || !sameId(h.id, observed.draft.id) || !sameId(r.draft_id, h.id) || !sameId(h.current_revision_id, r.id) || r.legal_entity_id !== null && !sameId(r.legal_entity_id, frame.legalEntityId)) return fail('old_observation_same_parent_mismatch');
        if (h.state !== 'draft' || h.converted_receipt_id !== null) return fail('old_head_not_editable');
        if (h.version !== observed.draft.expectedVersion || r.content_digest !== observed.contentDigest) return fail('old_fixed_digest_or_cas_mismatch');
        out.oldObservation = { draftId: h.id, expectedVersion: h.version, currentRevisionId: r.id, fixedContentDigest: r.content_digest };
        // Old bytes are never reinterpreted or rehashed under this new profile.
        out.pending.push('old_schema_codec_current_authority_and_original_owner_proof');
      }
      const uom = new Map();
      for (const raw of frame.uomRows) {
        const decoded = decodeCorePurchaseSourceRow(raw);
        if (!decoded.decoded || raw.table !== 'uom' || !sameId(decoded.row.tenant_id, frame.tenantId)) return fail('uom_raw_source_unavailable');
        const key = decoded.row.id.toLowerCase();
        if (uom.has(key)) return fail('duplicate_uom_source_identity');
        uom.set(key, decoded.row);
      }
      // No caller reference array is accepted. Always traverse the entire T.
      const logicalReferences = [];
      for (const obligation of analyzed.referenceObligations) {
        const rule = catalog.referenceRules[obligation.role];
        if (!rule) return fail('reference_role_not_registered_in_candidate');
        let expectedVersion = obligation.expectedVersion;
        if (rule.targetKind === 'uom') {
          const actual = uom.get(obligation.objectId.toLowerCase());
          if (!actual || !positive(actual.row_version)) return fail('uom_actual_version_not_captured');
          expectedVersion = actual.row_version;
        }
        if (rule.referenceMode === 'cas' ? !positive(expectedVersion) : expectedVersion !== null) return fail('reference_mode_version_observation_incomplete');
        logicalReferences.push({ path: obligation.path, lineKey: obligation.lineKey, role: obligation.role,
          targetKind: rule.targetKind, referenceMode: rule.referenceMode, objectId: obligation.objectId, expectedVersion });
      }
      if (new Set(logicalReferences.map(ref => ref.path)).size !== logicalReferences.length) return fail('reference_path_not_unique');
      out.projections.references = logicalReferences;
      out.logicalReferenceProjectionComplete = true;
      out.candidateDigests.reference = purchaseAuthorDigest('reference', logicalReferences);
      const content = { schemaPins: coreCopy(catalog.schemaPins), tenantId: frame.tenantId, legalEntityId: frame.legalEntityId,
        businessDate: fixedBusiness.businessDate, T, lines: lineProjections, references: logicalReferences };
      out.projections.content = content;
      out.candidateDigests.content = purchaseAuthorDigest('content', content);
      if (frame.scopeObservation !== null) {
        const scope = frame.scopeObservation;
        if (Object.keys(scope).sort().join(',') !== 'authorizationContextDigest,fieldPurposeContextDigest,legalEntityId,purposeCode,site,tenantId' || !sameId(scope.tenantId, frame.tenantId) || !sameId(scope.legalEntityId, frame.legalEntityId) || coreCanonical(scope.site) !== coreCanonical(T.site) || typeof scope.purposeCode !== 'string' || !scope.purposeCode || !hash(scope.fieldPurposeContextDigest) || !hash(scope.authorizationContextDigest)) return fail('candidate_scope_context_mismatch');
        out.projections.candidateScope = coreCopy(scope);
        out.candidateDigests.scope = purchaseAuthorDigest('scope', scope);
      }
      out.status = 'candidate-preimages-computed';
      return freeze(out);
    } catch { return fail('codec_budget_or_decode_unavailable'); }
  }
  return Object.freeze({ prepare });
}
