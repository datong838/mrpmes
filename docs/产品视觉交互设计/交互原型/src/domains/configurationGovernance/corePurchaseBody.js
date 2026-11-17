import imported from './corePurchaseBodyCatalog.json' with { type: 'json' };
import { coreCopy, coreCanonical } from './corePurchaseCodec.js';
import { isCalendarDate, isOffsetDateTime } from '../../shared/calendarTime.js';

function freeze(x) { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; }
const catalog = freeze(coreCopy(imported));
const vocabulary = new Set(['type', 'additionalProperties', 'properties', 'required', 'const', 'enum', 'format', 'pattern', 'minLength', 'maxLength', 'minItems', 'maxItems', 'items', 'allOf', 'oneOf', 'if', 'then', 'else', 'not', 'description', 'title']);
function inspect(s) {
  if (typeof s === 'boolean') return;
  for (const key of Object.keys(s)) if (!vocabulary.has(key)) throw Error('475有限Shape关键字未证：' + key);
  if (s.type && !['object', 'array', 'string', 'boolean', 'integer', 'null'].includes(s.type)) throw Error('475有限Shape类型未证');
  if (s.format && !['uuid', 'date', 'date-time'].includes(s.format)) throw Error('475有限Shape格式未证');
  if (s.pattern) new RegExp(s.pattern, 'u');
  Object.values(s.properties || {}).forEach(inspect);
  for (const key of ['allOf', 'oneOf']) (s[key] || []).forEach(inspect);
  for (const key of ['items', 'if', 'then', 'else', 'not', 'additionalProperties']) if (key in s) inspect(s[key]);
}
Object.values(catalog.entries).forEach(entry => inspect(entry.B));
const equal = (a, b) => coreCanonical(a) === coreCanonical(b);
function shape(s, x, path = '$') {
  if (s === true) return [];
  if (s === false) return [path + ':forbidden'];
  const issues = [];
  if ('const' in s && !equal(s.const, x)) issues.push(path + ':const');
  if (s.enum && !s.enum.some(v => equal(v, x))) issues.push(path + ':enum');
  const type = x === null ? 'null' : Array.isArray(x) ? 'array' : typeof x === 'number' && Number.isInteger(x) ? 'integer' : typeof x;
  if (s.type && s.type !== type) return [...issues, path + ':type'];
  if (type === 'object') {
    const props = s.properties || {};
    for (const key of s.required || []) if (!Object.hasOwn(x, key)) issues.push(path + '.' + key + ':required');
    for (const key of Object.keys(x)) {
      if (Object.hasOwn(props, key)) issues.push(...shape(props[key], x[key], path + '.' + key));
      else if ('additionalProperties' in s) issues.push(...shape(s.additionalProperties, x[key], path + '.' + key));
    }
  }
  if (type === 'array') {
    if (x.length < (s.minItems || 0) || x.length > (s.maxItems ?? Infinity)) issues.push(path + ':array_length');
    if (s.items) x.forEach((v, i) => issues.push(...shape(s.items, v, `${path}[${i}]`)));
  }
  if (type === 'string') {
    if ([...x].length < (s.minLength || 0) || [...x].length > (s.maxLength ?? Infinity)) issues.push(path + ':length');
    if (s.pattern && !new RegExp(s.pattern, 'u').test(x)) issues.push(path + ':pattern');
    if (s.format === 'uuid' && !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x)) issues.push(path + ':uuid');
    if (s.format === 'date' && !isCalendarDate(x)) issues.push(path + ':date');
    if (s.format === 'date-time' && !(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.[0-9]{1,9})?(?:Z|[+-]\d{2}:\d{2})$/.test(x) && isOffsetDateTime(x))) issues.push(path + ':date_time');
  }
  for (const child of s.allOf || []) issues.push(...shape(child, x, path));
  if (s.oneOf && s.oneOf.filter(child => shape(child, x, path).length === 0).length !== 1) issues.push(path + ':oneOf');
  if (s.not && shape(s.not, x, path).length === 0) issues.push(path + ':not');
  if (s.if) { const branch = shape(s.if, x, path).length ? s.else : s.then; if (branch) issues.push(...shape(branch, x, path)); }
  return issues;
}

export function inspectPurchaseBusiness(action, value) {
  const failure = issues => ({ originalBusinessShapePassed: false, issues, sourcePin: null, candidateDraftProjection: null,
    referenceObligations: [], rawReferencesComplete: false, reportAuthorized: false });
  if (typeof action !== 'string' || !Object.hasOwn(catalog.entries, action)) return failure(['unregistered_action']);
  let B;
  try { B = coreCopy(value); } catch { return failure(['not_json_or_outside_local_byte_number_profile']); }
  const entry = catalog.entries[action], issues = shape(entry.B, B);
  if (issues.length) return { ...failure(issues), sourcePin: coreCopy(entry.pin) };
  if (action === 'submit') return { originalBusinessShapePassed: true, issues: [], sourcePin: coreCopy(entry.pin),
    candidateDraftProjection: null, referenceObligations: [], rawReferencesComplete: false, reportAuthorized: false,
    note: '475 submit只引用既有草稿/摘要/报告；它不是草稿正文，也不是完整477/485执行包' };
  const T = coreCopy(B.payload);
  if (action === 'revise') { delete T.draft; delete T.contentDigest; }
  const representationIssues = [], references = [];
  const ref = (path, role, value, lineKey = null) => references.push({ path, role, objectId: typeof value === 'string' ? value : value.id,
    expectedVersion: typeof value === 'string' ? null : value.expectedVersion, lineKey,
    resolvedSubjectId: null, registeredKindAndModeVerified: false });
  ref('/site', 'site', T.site);
  ref('/draftPolicyRevisionId', 'draftPolicyRevision', T.draftPolicyRevisionId);
  const seen = new Set();
  const lines = T.lines.map((line, i) => {
    const key = line.clientLineKey, path = `/lines/${i}`;
    if (seen.has(key)) representationIssues.push({ code: 'duplicate_stable_line_key', path });
    seen.add(key);
    if ([...key].length > 128 || key.includes('\u0000')) representationIssues.push({ code: 'line_key_not_representable_in_161', path });
    ref(path + '/item', 'item', line.item, key);
    ref(path + '/quantity/uomId', 'quantityUom', line.quantity.uomId, key);
    if (line.productionOrder) ref(path + '/productionOrder', 'productionOrder', line.productionOrder, key);
    if (line.requestedSupplier) ref(path + '/requestedSupplier', 'requestedSupplier', line.requestedSupplier, key);
    if (line.requestedPriceUomId !== null) ref(path + '/requestedPriceUomId', 'requestedPriceUom', line.requestedPriceUomId, key);
    return { clientLineKey: key, linePayload: coreCopy(line) };
  });
  return { originalBusinessShapePassed: true, issues: [], sourcePin: coreCopy(entry.pin), identity: coreCopy(entry.identity),
    candidateDraftProjection: { registration: coreCopy(catalog.typedDraftProjection), T, businessDate: B.businessDate,
      lines, representationIssues, revisionContentDigest: null, adopted: false },
    referenceObligations: references, rawReferencesComplete: false, reportAuthorized: false,
    pending: ['root_adoption_of_named_body_projection_and_final_digest_codec', 'real_line_reference_subject_rows_and_kind_mode_registry', 'business_targets_currency_uom_purpose_policy_iam_and_full_predicates'],
    scope: '精确475 B有限Shape及明确本地T候选展示；未创建raw草稿/line/reference或报告，不冒已发行T Schema' };
}
