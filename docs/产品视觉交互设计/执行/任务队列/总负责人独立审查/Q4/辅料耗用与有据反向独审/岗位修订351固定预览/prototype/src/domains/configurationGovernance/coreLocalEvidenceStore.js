import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';

// New, explicitly local prototype store. A public UUID is a locator; authority
// comes only from the private instance's owner/issuer/frame object identities.
// Nothing here grants enterprise Schema registration or database write rights.
export const LOCAL_EVIDENCE_STORE = 'PurchaseAuthorLocalEvidenceStore.local.1';
export const PURCHASE_EVIDENCE_ROLES = Object.freeze({
  current_source: 'PurchaseAuthorCurrentSource.local.1',
  authorization: 'PurchaseAuthorCurrentAuthorization.local.1',
  reference_resolution: 'PurchaseAuthorReferenceResolution.local.1',
  write_plan: 'PurchaseAuthorAtomicWritePlan.local.1',
});
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const hash = x => typeof x === 'string' && /^[0-9a-f]{64}$/.test(x);
const pos = x => typeof x === 'string' && /^[1-9][0-9]{0,18}$/.test(x) && BigInt(x) <= 9223372036854775807n;
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x)
  && Object.keys(x).sort().join(',') === [...keys].sort().join(',');
const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const result = (status, reason, extra = {}) => freeze({ status, reason, ...extra });

function micros(stamp) {
  if (typeof stamp !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/.test(stamp)) throw Error('clock_requires_exact_UTC6');
  const base = stamp.slice(0, 19), fraction = stamp.slice(20, 26);
  const ms = Date.parse(`${base}.000Z`);
  if (!Number.isFinite(ms) || new Date(ms).toISOString() !== `${base}.000Z` || ms < 0) throw Error('local_clock_outside_supported_calendar');
  return BigInt(ms) * 1000n + BigInt(fraction);
}
function stamp(micro) {
  const ms = Number(micro / 1000n);
  const iso = new Date(ms).toISOString();
  const value = `${iso.slice(0, 19)}.${String(micro % 1000000n).padStart(6, '0')}Z`;
  if (micros(value) !== micro) throw Error('local_clock_overflow');
  return value;
}
function fixedContext(value) {
  const c = coreCopy(value);
  if (!closed(c, ['tenantId', 'actorId', 'legalEntityId', 'site', 'purposeCode', 'action', 'logicalRequestDigest'])
      || ![c.tenantId, c.actorId, c.legalEntityId].every(uuid)
      || !closed(c.site, ['id', 'expectedVersion']) || !uuid(c.site.id) || !pos(c.site.expectedVersion)
      || typeof c.purposeCode !== 'string' || !c.purposeCode || [...c.purposeCode].length > 128
      || !['create', 'revise'].includes(c.action) || !hash(c.logicalRequestDigest)) throw Error('closed_local_owner_context_required');
  for (const k of ['tenantId', 'actorId', 'legalEntityId']) c[k] = c[k].toLowerCase();
  c.site.id = c.site.id.toLowerCase();
  return freeze(c);
}

// Only the case host receives `host`. UI/domain consumers receive `reader`
// plus an existing opaque owner token; never expose host to business input.
// definitions are fixed by the importing producer module, not accepted from a
// request. A validator must compute consistency/gaps; a passed boolean is not
// an accepted result. Complete source trust still belongs to that validator.
export function createCoreLocalEvidenceStore({ definitions, inspectBody, captureEvidenceBodies,
  now = () => new Date().toISOString().replace(/\.(\d{3})Z$/, '.$1000Z'),
  allocateId = () => globalThis.crypto.randomUUID(), lifetimeMicros = '300000000' } = {}) {
  if (typeof inspectBody !== 'function' || typeof captureEvidenceBodies !== 'function'
      || !pos(lifetimeMicros) || BigInt(lifetimeMicros) > 3600000000n) throw Error('local_store_configuration_required');
  const fixedDefinitions = coreCopy(definitions);
  if (!Array.isArray(fixedDefinitions) || fixedDefinitions.length !== 4) throw Error('exact_four_evidence_definitions_required');
  const expected = new Set(Object.values(PURCHASE_EVIDENCE_ROLES)), profiles = new Map(), ids = new Set();
  function allocate() {
    const id = allocateId();
    if (!uuid(id) || ids.has(id.toLowerCase())) throw Error('local_allocated_identity_collision');
    ids.add(id.toLowerCase()); return id.toLowerCase();
  }
  for (const entry of fixedDefinitions) {
    if (!closed(entry, ['schemaCode', 'schema', 'schemaDigest']) || !expected.has(entry.schemaCode)
        || profiles.has(entry.schemaCode) || !hash(entry.schemaDigest)
        || !entry.schema || entry.schema.$schema !== 'https://json-schema.org/draft/2020-12/schema'
        || sha256(coreCanonical(entry.schema)) !== entry.schemaDigest) throw Error('fixed_schema_identity_or_digest_mismatch');
    profiles.set(entry.schemaCode, freeze({ ...entry, contentSchemaRevisionId: allocate() }));
  }
  if (profiles.size !== 4) throw Error('evidence_profile_set_incomplete');
  const registryId = allocate(), owners = new WeakMap(), issuers = new WeakMap(), frames = new WeakMap();
  const documents = new Map(), events = [];
  let sequence = 0n, latestClock = null, writing = false, capturing = false;
  function clock() {
    const observedAt = now(), value = micros(observedAt);
    if (latestClock !== null && value < latestClock) throw Error('local_clock_moved_backwards');
    latestClock = value;
    return { observedAt, value };
  }
  function log(kind, details) { sequence++; events.push(freeze({ sequence: String(sequence), kind, ...coreCopy(details) })); }
  for (const profile of profiles.values()) log('local_schema_registered', {
    registryId, schemaCode: profile.schemaCode, contentSchemaRevisionId: profile.contentSchemaRevisionId,
    schemaDigest: profile.schemaDigest,
  });
  function owner(token) { const o = owners.get(token); return o?.active ? o : null; }
  function profileRef(record) { return { id: record.id, contentSchemaRevisionId: record.contentSchemaRevisionId, contentDigest: record.contentDigest }; }
  function publicFrame(f) { return freeze({ frameId: f.id, ownerId: f.ownerId, epoch: f.epoch,
    observedAt: f.observedAt, ...coreCopy(f.context) }); }
  function sameFrame(f, o, token) { return f && f.ownerToken === token && f.ownerId === o.id && f.epoch === String(o.epoch); }
  function readOne(o, ownerToken, original, code, at) {
    if (!closed(original, ['id', 'contentSchemaRevisionId', 'contentDigest'])
        || !uuid(original.id) || !uuid(original.contentSchemaRevisionId) || !hash(original.contentDigest)) return result('unavailable', 'closed_original_ref_required');
    const d = documents.get(original.id.toLowerCase()), p = profiles.get(code);
    if (!d || !p || d.schemaCode !== code || d.ownerToken !== ownerToken || d.ownerEpoch !== String(o.epoch)
        || d.contentSchemaRevisionId !== original.contentSchemaRevisionId.toLowerCase()
        || d.contentDigest !== original.contentDigest) return result('unavailable', 'original_not_owned_or_not_exact');
    const issuer = issuers.get(d.issuerToken);
    if (!issuer?.active || !issuer.codes.has(code)) return result('unavailable', 'issuer_revoked');
    if (at.value >= d.validUntilMicros) return result('unavailable', 'original_expired');
    if (sha256(d.bodyBytes) !== d.contentDigest) return result('unavailable', 'stored_bytes_integrity_failure');
    return result('available', 'exact_local_original', { original: profileRef(d), schemaCode: code,
      localRegistryId: registryId, localIssuerId: issuer.id, frame: publicFrame(d.frame),
      bodyBytes: d.bodyBytes, body: coreCopy(d.body), issuedAt: d.issuedAt, validUntil: d.validUntil });
  }
  const host = Object.freeze({
    openOwner(context) {
      const at = clock(), fixed = fixedContext(context), token = Object.freeze({});
      const o = { id: allocate(), epoch: 1n, context: fixed, active: true };
      owners.set(token, o); log('owner_opened', { ownerId: o.id, epoch: '1', observedAt: at.observedAt, context: fixed });
      return token;
    },
    rotateOwner(token, context) {
      const o = owner(token); if (!o) return result('unavailable', 'owner_unavailable');
      const fixed = fixedContext(context), at = clock();
      o.epoch++; o.context = fixed;
      log('owner_epoch_advanced', { ownerId: o.id, epoch: String(o.epoch), observedAt: at.observedAt, context: fixed });
      return result('advanced', 'old_frames_and_documents_unavailable', { epoch: String(o.epoch) });
    },
    closeOwner(token) {
      const o = owner(token); if (!o) return result('unavailable', 'owner_unavailable');
      const at = clock(); o.active = false; o.epoch++;
      log('owner_closed', { ownerId: o.id, epoch: String(o.epoch), observedAt: at.observedAt });
      return result('closed', 'originals_retained_without_read_authority');
    },
    createIssuer() {
      const token = Object.freeze({}), at = clock(), i = { id: allocate(), active: true, codes: new Set(profiles.keys()) };
      issuers.set(token, i); log('local_issuer_created', { localIssuerId: i.id, observedAt: at.observedAt, schemaCodes: [...i.codes] });
      return token;
    },
    revokeIssuer(token) {
      const i = issuers.get(token); if (!i?.active) return result('unavailable', 'issuer_unavailable');
      const at = clock(); i.active = false; log('local_issuer_revoked', { localIssuerId: i.id, observedAt: at.observedAt });
      return result('revoked', 'old_bytes_retained_without_current_issuer_authority');
    },
    beginFrame(token) {
      if (capturing || writing) return result('incomplete', 'reentrant_capture_rejected');
      capturing = true;
      try {
        const o = owner(token); if (!o) return result('unavailable', 'owner_unavailable');
        const at = clock(), frameToken = Object.freeze({});
        const f = { id: allocate(), ownerToken: token, ownerId: o.id, epoch: String(o.epoch), context: o.context,
          observedAt: at.observedAt, validUntilMicros: at.value + BigInt(lifetimeMicros), consumed: false };
        // This reader is held by the case host. Never obtain it or its result
        // from public business input, public owner IDs, flags or page counts.
        const captured = freeze(coreCopy(captureEvidenceBodies(publicFrame(f))));
        if (!closed(captured, Object.keys(PURCHASE_EVIDENCE_ROLES))) return result('incomplete', 'private_reader_requires_four_bodies');
        const final = clock();
        if (!owner(token) || !sameFrame(f, o, token) || final.value >= f.validUntilMicros) return result('unavailable', 'owner_or_time_changed_during_capture');
        for (const role of Object.keys(PURCHASE_EVIDENCE_ROLES)) if (!equal(captured[role]?.frame, publicFrame(f))) return result('incomplete', 'private_reader_frame_mismatch');
        f.capturedBodies = captured;
        frames.set(frameToken, f); log('source_frame_opened', { ...publicFrame(f), validUntil: stamp(f.validUntilMicros) });
        return Object.freeze({ status: 'opened', token: frameToken, frame: publicFrame(f) });
      } catch { return result('incomplete', 'private_source_capture_failed'); }
      finally { capturing = false; }
    },
    issueSet(issuerToken, ownerToken, frameToken, evidenceBodies) {
      if (writing || capturing) return result('incomplete', 'reentrant_issue_rejected');
      writing = true;
      try {
        const o = owner(ownerToken), i = issuers.get(issuerToken), f = frames.get(frameToken);
        if (!o || !i?.active || !sameFrame(f, o, ownerToken) || f.consumed) return result('unavailable', 'issuer_owner_or_frame_unavailable');
        const at = clock();
        if (at.value >= f.validUntilMicros) return result('unavailable', 'source_frame_expired');
        const fixed = coreCopy(evidenceBodies === undefined ? f.capturedBodies : evidenceBodies), expectedFrame = publicFrame(f), prepared = [];
        if (!closed(fixed, Object.keys(PURCHASE_EVIDENCE_ROLES))) return result('incomplete', 'exact_four_evidence_bodies_required');
        if (!equal(fixed, f.capturedBodies)) return result('incomplete', 'body_not_actual_private_capture');
        for (const [role, code] of Object.entries(PURCHASE_EVIDENCE_ROLES)) {
          const body = freeze(fixed[role]);
          if (!body || !equal(body.frame, expectedFrame)) return result('incomplete', 'body_frame_not_actual_private_frame');
          const check = coreCopy(inspectBody(code, body));
          if (!closed(check, ['shapeValid', 'semanticConsistent', 'issues', 'gaps', 'derived'])
              || check.shapeValid !== true || check.semanticConsistent !== true
              || !Array.isArray(check.issues) || check.issues.length || !Array.isArray(check.gaps) || check.gaps.length) return result('incomplete', 'evidence_body_incomplete', { schemaCode: code, inspection: check });
          const bytes = coreCanonical(body);
          prepared.push({ role, code, body, bytes, contentDigest: sha256(bytes) });
        }
        const allocatedIds = prepared.map(() => allocate());
        const final = clock();
        if (!owner(ownerToken) || !i.active || !sameFrame(f, o, ownerToken) || f.consumed
            || final.value >= f.validUntilMicros) return result('unavailable', 'frame_changed_during_inspection');
        const records = prepared.map((p, n) => ({ id: allocatedIds[n], schemaCode: p.code,
          contentSchemaRevisionId: profiles.get(p.code).contentSchemaRevisionId, contentDigest: p.contentDigest,
          issuerToken, ownerToken, ownerEpoch: f.epoch, frame: f, body: p.body, bodyBytes: p.bytes,
          issuedAt: final.observedAt, validUntil: stamp(f.validUntilMicros), validUntilMicros: f.validUntilMicros }));
        // No document is published until all four validate and all IDs allocate.
        for (const d of records) documents.set(d.id, d);
        f.consumed = true;
        const evidence = {};
        records.forEach((d, n) => { const role = prepared[n].role;
          evidence[role] = { role, schemaCode: d.schemaCode, original: profileRef(d) }; });
        log('evidence_set_issued', { frameId: f.id, ownerId: o.id, epoch: f.epoch, localIssuerId: i.id,
          issuedAt: final.observedAt, validUntil: stamp(f.validUntilMicros), evidence });
        return result('issued', 'four_actual_local_originals', { evidence, frame: expectedFrame });
      } catch { return result('incomplete', 'local_issue_decode_or_inspection_failure'); }
      finally { writing = false; }
    },
    inspectLocalJournal() {
      return freeze({ storeProfile: LOCAL_EVIDENCE_STORE, localRegistryId: registryId,
        registrySequence: String(sequence), schemas: [...profiles.values()].map(coreCopy), events: events.map(coreCopy),
        originals: [...documents.values()].map(d => ({ original: profileRef(d), schemaCode: d.schemaCode,
          localIssuerId: issuers.get(d.issuerToken).id, ownerId: d.frame.ownerId, ownerEpoch: d.ownerEpoch,
          frame: publicFrame(d.frame), bodyBytes: d.bodyBytes, issuedAt: d.issuedAt, validUntil: d.validUntil })),
        enterpriseIssuerAuthorized: false, formalDatabaseEffects: false });
    },
    readLifecyclePage({ afterSequence = '0', limit = 1000 } = {}) {
      if (typeof afterSequence !== 'string' || !/^(?:0|[1-9][0-9]{0,18})$/.test(afterSequence)
          || BigInt(afterSequence) > sequence || !Number.isSafeInteger(limit) || limit < 1 || limit > 1000) return result('unavailable', 'invalid_lifecycle_cursor_or_limit');
      const observedSequence = sequence;
      const page = events.filter(e => BigInt(e.sequence) > BigInt(afterSequence)).slice(0, limit).map(coreCopy);
      const nextCursor = page.length ? page[page.length - 1].sequence : afterSequence;
      return result('available', 'complete_lifecycle_page', { localRegistryId: registryId,
        afterSequence, observedSequence: String(observedSequence), nextCursor,
        terminal: BigInt(nextCursor) === observedSequence, events: page });
    },
  });
  const reader = Object.freeze({
    assertReadSetAt(ownerToken, evidence, evaluatedAt) {
      // Protected composers call this only after their own final qualified
      // source observation. This is a pure private owner/issuer/original fence.
      try {
        const o = owner(ownerToken); if (!o) return result('unavailable', 'owner_unavailable');
        const value = micros(evaluatedAt);
        if (latestClock !== null && value < latestClock) return result('unavailable', 'current_fence_time_moved_backwards');
        const refs = coreCopy(evidence), originals = {}, frameIds = new Set(), documentIds = new Set();
        if (!closed(refs, Object.keys(PURCHASE_EVIDENCE_ROLES))) return result('unavailable', 'exact_four_evidence_roles_required');
        for (const [role, code] of Object.entries(PURCHASE_EVIDENCE_ROLES)) {
          const ref = refs[role];
          if (!closed(ref, ['role', 'schemaCode', 'original']) || ref.role !== role || ref.schemaCode !== code) return result('unavailable', 'evidence_role_mismatch');
          const item = readOne(o, ownerToken, ref.original, code, { value, observedAt: evaluatedAt });
          if (item.status !== 'available') return item;
          originals[role] = item; frameIds.add(item.frame.frameId); documentIds.add(item.original.id);
        }
        if (frameIds.size !== 1 || documentIds.size !== 4) return result('unavailable', 'same_private_source_frame_required');
        return result('available', 'exact_four_originals_at_qualified_composer_fence', { originals, observedAt: evaluatedAt });
      } catch { return result('unavailable', 'pure_original_fence_decode_failure'); }
    },
    readSet(ownerToken, evidence) {
      try {
        const o = owner(ownerToken); if (!o) return result('unavailable', 'owner_unavailable');
        const epoch = String(o.epoch), at = clock(), refs = coreCopy(evidence);
        if (!closed(refs, Object.keys(PURCHASE_EVIDENCE_ROLES))) return result('unavailable', 'exact_four_evidence_roles_required');
        const originals = {}, frameIds = new Set(), documentIds = new Set();
        for (const [role, code] of Object.entries(PURCHASE_EVIDENCE_ROLES)) {
          const ref = refs[role];
          if (!closed(ref, ['role', 'schemaCode', 'original']) || ref.role !== role || ref.schemaCode !== code) return result('unavailable', 'evidence_role_mismatch');
          const item = readOne(o, ownerToken, ref.original, code, at);
          if (item.status !== 'available') return item;
          frameIds.add(item.frame.frameId); documentIds.add(item.original.id); originals[role] = item;
        }
        if (frameIds.size !== 1 || documentIds.size !== 4 || !owner(ownerToken) || String(o.epoch) !== epoch) return result('unavailable', 'same_private_source_frame_required');
        return result('available', 'exact_four_current_local_originals', { originals,
          frame: originals.current_source.frame, observedAt: at.observedAt, registrySequence: String(sequence) });
      } catch { return result('unavailable', 'local_read_decode_or_clock_failure'); }
    },
  });
  return Object.freeze({ host, reader });
}
