import { coreCopy, coreDigest } from './corePurchaseCodec.js';
import { auditCoreDraftRows } from './coreDraftRows.js';
import { isOffsetDateTime } from '../../shared/calendarTime.js';

const TABLES = ['domain_draft', 'domain_draft_revision', 'domain_draft_line', 'domain_draft_reference', 'business_subject', 'draft_reference_kind_mode'];
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const idEqual = (a, b) => typeof a === 'string' && typeof b === 'string' && a.toLowerCase() === b.toLowerCase();
const version = x => typeof x === 'string' && /^[1-9][0-9]*$/.test(x) && BigInt(x) <= 9223372036854775807n;
function summary(issues, audit) {
  const limited = issues.slice(0, 64).map(issue => Object.fromEntries(Object.entries(issue).map(([key, value]) => [key, typeof value === 'string' ? value.slice(0, 512) : value])));
  const detailsTruncated = limited.some((issue, i) => Object.entries(issue).some(([key, value]) => value !== issues[i][key]));
  return { stage: 'draft-six-table-capture', issues: coreCopy(limited), issueCount: issues.length, issuesTruncated: issues.length > 64, detailsTruncated,
    structuralPassed: !!audit?.structuralPassed, requestedFrameMatched: issues.length === 0, sourceCaptureComplete: false,
    authorSourcesComplete: false, reportAuthorized: false,
    pending: ['external_fk_and_real_business_targets', 'typed_purchase_body_and_all_reference_paths', 'policies_iam_period_and_full_predicates'],
    scope: '私有同帧六表读取增量；不是完整采购checker、报告读取权限或业务producer' };
}

// Source-owner construction only: readSourceFrame must return one synchronous
// observation from an independent local source owner, never a browser B payload.
// No caller-supplied complete/count/passed/rows is accepted by capture().
// authorizePrivateRead is a fresh independent read observation, not permanent
// authority conferred by a historical capture. No App/UI imports this module yet.
export function createCoreDraftCollector({ readSourceFrame, authorizePrivateRead = () => false }) {
  if (typeof readSourceFrame !== 'function' || typeof authorizePrivateRead !== 'function') throw Error('缺独立当前来源reader');
  const originals = new WeakMap();
  function capture(selector) {
    let fixed;
    try { fixed = coreCopy(selector); } catch { return { token: null, summary: summary([{ code: 'selector_not_json' }]) }; }
    if (!fixed || Object.keys(fixed).sort().join(',') !== 'draftId,draftRevisionId,expectedVersion' || !uuid(fixed.draftId) || !uuid(fixed.draftRevisionId) || !version(fixed.expectedVersion)) return { token: null, summary: summary([{ code: 'invalid_closed_selector' }]) };
    // Freeze all source data before any later hashing/async work or UI changes.
    // A Promise, getter, non-JSON row or torn reader failure is a missing frame.
    let frame;
    try { frame = coreCopy(readSourceFrame()); } catch { return { token: null, summary: summary([{ code: 'source_frame_unavailable' }]) }; }
    const context = frame?.context, tables = frame?.tables;
    if (!context || Object.keys(context).sort().join(',') !== 'actorId,capturedAt,employeeId,purposeCode,tenantId' || !uuid(context.tenantId) || !uuid(context.actorId) || !uuid(context.employeeId) || typeof context.purposeCode !== 'string' || !context.purposeCode || !isOffsetDateTime(context.capturedAt) || !tables || typeof tables !== 'object' || Array.isArray(tables)) return { token: null, summary: summary([{ code: 'trusted_context_or_tables_missing' }]) };
    const missing = TABLES.filter(name => !Array.isArray(tables[name]));
    if (missing.length) return { token: null, summary: summary(missing.map(table => ({ code: 'required_table_not_captured', table }))) };
    if (TABLES.some(name => tables[name].length > 4000 || tables[name].some(row => !row || typeof row !== 'object' || Array.isArray(row)))) return { token: null, summary: summary([{ code: 'source_rows_invalid_or_truncated_budget' }]) };
    const withinTenant = row => idEqual(row.tenant_id, context.tenantId);
    const heads = tables.domain_draft.filter(row => withinTenant(row) && idEqual(row.id, fixed.draftId));
    const issues = [];
    if (heads.length !== 1) issues.push({ code: heads.length ? 'ambiguous_current_draft' : 'current_draft_not_captured' });
    const head = heads[0];
    if (head && head.version !== fixed.expectedVersion) issues.push({ code: 'draft_version_conflict' });
    if (head && !idEqual(head.current_revision_id, fixed.draftRevisionId)) issues.push({ code: 'current_revision_changed' });
    const revisions = tables.domain_draft_revision.filter(row => withinTenant(row) && idEqual(row.id, fixed.draftRevisionId));
    if (revisions.length !== 1) issues.push({ code: revisions.length ? 'ambiguous_revision' : 'revision_not_captured' });
    const lines = tables.domain_draft_line.filter(row => withinTenant(row) && idEqual(row.draft_revision_id, fixed.draftRevisionId));
    const references = tables.domain_draft_reference.filter(row => withinTenant(row) && idEqual(row.draft_revision_id, fixed.draftRevisionId));
    const subjects = tables.business_subject.filter(row => withinTenant(row) && references.some(ref => idEqual(ref.subject_id, row.id)));
    const modes = tables.draft_reference_kind_mode.filter(row => withinTenant(row) && references.some(ref => ref.target_kind === row.subject_kind && ref.reference_mode === row.reference_mode));
    const raw = { domain_draft: heads, domain_draft_revision: revisions, domain_draft_line: lines, domain_draft_reference: references, business_subject: subjects, draft_reference_kind_mode: modes };
    const audit = auditCoreDraftRows(raw);
    issues.push(...audit.issues);
    let record, frameDigest;
    try {
      record = coreCopy({ selector: fixed, context, rows: raw, audit });
      // Validate the final digest wrapper budget before publishing any token.
      frameDigest = coreDigest('input', record);
    } catch {
      return { token: null, summary: summary([{ code: 'assembled_frame_budget_exceeded' }]) };
    }
    const token = Object.freeze({});
    originals.set(token, { record, frameDigest });
    return { token, summary: summary(issues, audit) };
  }
  function readPrivate(token) {
    const stored = token && originals.get(token);
    if (!stored) return { status: 'unavailable', reason: 'original_frame_owner_missing', data: null };
    const original = stored.record;
    let allowed = false;
    // Only a narrow immutable context goes to the independent permission reader;
    // never pass the private original object to a callback that could mutate it.
    try { allowed = authorizePrivateRead(coreCopy(original.context)) === true; } catch { allowed = false; }
    if (!allowed) return { status: 'unavailable', reason: 'current_private_read_denied', data: null };
    try {
      return { status: 'captured', data: coreCopy(original), frameDigest: stored.frameDigest, reportAuthorized: false };
    } catch { return { status: 'unavailable', reason: 'original_frame_budget_unavailable', data: null }; }
  }
  return Object.freeze({ capture, readPrivate });
}
