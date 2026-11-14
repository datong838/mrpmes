import imported from './coreGenericDraftRoleCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';
import { isCalendarDate } from '../../shared/calendarTime.js';

const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const hash = x => sha256(coreCanonical(x)), equal = (a, b) => coreCanonical(a) === coreCanonical(b);
const must = (x, why) => { if (!x) throw Error(why); };
const catalog = freeze(coreCopy(imported));
must(hash(catalog) === '83aad017acd30100ba0fdbbfc4a5f4d209a58c13ac40e2cc42fed5b43e9c821c', 'fixed_generic_draft_role_catalog_required');
const services = new WeakMap(), registryIds = new Set(), uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0] === x;
// Schema date-time requires seconds and permits arbitrary fractional precision.
// Do not route this through the UI time parser (optional seconds, <=9 digits).
function schemaDateTime(value) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(Z|([+-])(\d{2}):(\d{2}))$/iu.exec(value);
  if (!m || m[0] !== value) return false;
  // These uncommon calendar cases need a separate qualified implementation;
  // incomplete inspection must not become either a native rejection or a grant.
  must(!m[1].startsWith('0000-') && m[4] !== '60', 'generic_calendar_boundary_not_qualified');
  return isCalendarDate(m[1]) && Number(m[2]) < 24 && Number(m[3]) < 60 && Number(m[4]) < 60
    && (m[5].toUpperCase() === 'Z' || Number(m[7]) < 24 && Number(m[8]) < 60);
}
const keywords = new Set(['$schema', '$id', '$ref', '$defs', 'title', 'description', 'type', 'properties', 'required', 'additionalProperties',
  'const', 'enum', 'allOf', 'anyOf', 'oneOf', 'not', 'if', 'then', 'else', 'items', 'contains', 'minContains', 'maxContains',
  'minItems', 'maxItems', 'uniqueItems', 'minLength', 'maxLength', 'pattern', 'format', 'minimum',
  'x-current-adoption-contract-version', 'x-current-governance-contract-version', 'x-current-suite-contract-version']);
const types = new Set(['object', 'array', 'string', 'integer', 'number', 'boolean', 'null']);
const resources = new Map();
function add(uri, schema) {
  must(typeof uri === 'string' && uri.includes(':'), 'absolute_fixed_schema_uri_required');
  must(!resources.has(uri) || equal(resources.get(uri), schema), 'conflicting_fixed_generic_schema_uri'); resources.set(uri, schema);
}
for (const [uri, record] of Object.entries(catalog.resources)) {
  must(record.schema.$id === uri && hash(record.schema) === record.schemaDigest, 'actual_original_schema_digest_required'); add(uri, record.schema);
}
function children(schema) {
  return [...Object.values(schema.properties || {}), ...Object.values(schema.$defs || {}),
    ...['items', 'contains', 'additionalProperties', 'not', 'if', 'then', 'else'].filter(k => k in schema).map(k => schema[k]),
    ...(schema.allOf || []), ...(schema.anyOf || []), ...(schema.oneOf || [])].filter(x => typeof x === 'object' || typeof x === 'boolean');
}
function walk(schema, base, visitor) {
  if (typeof schema === 'boolean') return;
  must(schema && typeof schema === 'object' && !Array.isArray(schema), 'fixed_schema_object_required');
  const uri = schema.$id || base; visitor(schema, uri); for (const child of children(schema)) walk(child, uri, visitor);
}
for (const [uri, record] of Object.entries(catalog.resources)) walk(record.schema, uri, (schema, base) => { if (schema.$id) add(base, schema); });
function resolve(ref, base) {
  const [resource, fragment = ''] = ref.split('#'), uri = resource || base; let schema = resources.get(uri);
  must(schema !== undefined, 'unregistered_fixed_schema_ref');
  if (fragment) {
    const pointer = decodeURIComponent(fragment); must(pointer.startsWith('/'), 'unsupported_fixed_schema_anchor');
    for (const segment of pointer.slice(1).split('/')) {
      const key = segment.replaceAll('~1', '/').replaceAll('~0', '~'); must(schema && Object.hasOwn(schema, key), 'unresolved_fixed_schema_pointer'); schema = schema[key];
    }
  }
  return { schema, uri };
}
function inspectDefinition(schema, base) {
  walk(schema, base, (s, uri) => {
    for (const key of Object.keys(s)) must(keywords.has(key), 'unimplemented_generic_schema_keyword:' + key);
    if (s.type) must([].concat(s.type).every(t => types.has(t)), 'unimplemented_generic_schema_type');
    if (s.format) must(['uuid', 'date', 'date-time'].includes(s.format), 'unimplemented_generic_schema_format');
    if (s.pattern) new RegExp(s.pattern, 'u'); if (s.$ref) resolve(s.$ref, uri);
  });
}
for (const [uri, record] of Object.entries(catalog.resources)) inspectDefinition(record.schema, uri);
for (const c of catalog.commands) for (const v of Object.values(c.selectedNative)) {
  must(equal(resources.get(v.baseUri)?.oneOf?.[0], v.schema) && hash(v.schema) === v.schemaDigest, 'untouched_bind464_branch_zero_required'); inspectDefinition(v.schema, v.baseUri);
}
function errors(schema, value, base, path, budget, depth = 0) {
  must(++budget.steps <= 1000000 && depth <= 128, 'finite_generic_shape_budget');
  if (schema === true) return []; if (schema === false) return [path + ':false_schema'];
  const uri = schema.$id || base, out = [], next = (s, v = value, p = path, b = uri) => errors(s, v, b, p, budget, depth + 1);
  if (schema.$ref) { const target = resolve(schema.$ref, uri); out.push(...next(target.schema, value, path, target.uri)); }
  if (Object.hasOwn(schema, 'const') && !equal(value, schema.const)) out.push(path + ':const');
  if (schema.enum && !schema.enum.some(v => equal(v, value))) out.push(path + ':enum');
  if (schema.allOf) for (const s of schema.allOf) out.push(...next(s));
  if (schema.anyOf && !schema.anyOf.some(s => next(s).length === 0)) out.push(path + ':anyOf');
  if (schema.oneOf && schema.oneOf.filter(s => next(s).length === 0).length !== 1) out.push(path + ':oneOf');
  if (schema.not !== undefined && next(schema.not).length === 0) out.push(path + ':not');
  if (Object.hasOwn(schema, 'if')) { const branch = next(schema.if).length === 0 ? schema.then : schema.else; if (branch !== undefined) out.push(...next(branch)); }
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value === 'number' && Number.isInteger(value) ? 'integer' : typeof value;
  if (schema.type && ![].concat(schema.type).includes(type) && !(type === 'integer' && [].concat(schema.type).includes('number'))) return [...out, path + ':type'];
  if (type === 'object') {
    for (const key of schema.required || []) if (!Object.hasOwn(value, key)) out.push(path + ':required/' + key);
    for (const key of Object.keys(value)) {
      if (Object.hasOwn(schema.properties || {}, key)) out.push(...next(schema.properties[key], value[key], path + '/' + key));
      else if (schema.additionalProperties === false) out.push(path + ':additional/' + key);
      else if (typeof schema.additionalProperties === 'object') out.push(...next(schema.additionalProperties, value[key], path + '/' + key));
    }
  }
  if (type === 'array') {
    if (value.length < (schema.minItems ?? 0) || value.length > (schema.maxItems ?? Infinity)) out.push(path + ':array_count');
    if (schema.uniqueItems && new Set(value.map(v => coreCanonical(v))).size !== value.length) out.push(path + ':uniqueItems');
    if (schema.items !== undefined) value.forEach((v, i) => out.push(...next(schema.items, v, path + '/' + i)));
    if (schema.contains !== undefined) { const count = value.filter((v, i) => next(schema.contains, v, path + '/' + i).length === 0).length;
      if (count < (schema.minContains ?? 1) || count > (schema.maxContains ?? Infinity)) out.push(path + ':contains_count'); }
  }
  if (type === 'string') {
    const length = [...value].length;
    if (length < (schema.minLength ?? 0) || length > (schema.maxLength ?? Infinity)) out.push(path + ':text_length');
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) out.push(path + ':ECMA_pattern');
    if (schema.format === 'uuid' && !uuid(value) || schema.format === 'date' && !isCalendarDate(value)
      || schema.format === 'date-time' && !schemaDateTime(value)) out.push(path + ':format');
  }
  if ((type === 'integer' || type === 'number') && schema.minimum !== undefined && value < schema.minimum) out.push(path + ':minimum');
  return out;
}
function inspectShape(schema, value, base) {
  try { const fixed = coreCopy(value), issues = errors(schema, fixed, base, '$', { steps: 0 });
    return freeze({ status: issues.length ? 'rejected' : 'shape_valid', issues: issues.slice(0, 64), issueCount: issues.length,
      standardValidatorClaimed: false, executionAuthorized: false, reportAuthorized: false });
  } catch { return freeze({ status: 'incomplete', issues: ['fixed_generic_schema_inspection_unavailable'], executionAuthorized: false, reportAuthorized: false }); }
}
export const GENERIC_DRAFT_REGISTRATION_PROFILE = freeze({ namespace: 'LOCAL-GENERIC-DRAFT-ROLE-REGISTRY.1',
  catalogDigest: hash(catalog), originalResourceCount: 41, originalRoleCount: 25, commandCount: 5,
  selector: 'explicit_separate_untouched_bind464_oneOf0_shape_intersection',
  originalRolesRemainMultibranch: true, roleToOrdinaryProjectionImplemented: false,
  nativeDatabaseRegistration: false, executionAuthorized: false, reportAuthorized: false });
export function inspectActualGenericDraftRoleRegistry(service) {
  const s = services.get(service); must(s && s.active(), 'actual_active_generic_role_registry_required'); return s.descriptor;
}
export function createGenericDraftRoleRegistry({ allocateId = () => crypto.randomUUID() } = {}) {
  const used = new Set(), allocate = () => { const id = allocateId(); must(uuid(id) && !used.has(id.toLowerCase()), 'unique_generic_registry_identity_required'); used.add(id.toLowerCase()); return id.toLowerCase(); };
  const localRegistryId = allocate(), schemas = new Map(), commands = new Map(), manager = Object.freeze({}); let active = true;
  must(!registryIds.has(localRegistryId), 'generic_registry_already_initialized');
  for (const [schemaCode, r] of Object.entries(catalog.resources)) schemas.set(schemaCode, freeze({ schemaRevisionId: allocate(), schemaCode, schemaDigest: r.schemaDigest, source: r.source }));
  for (const c of catalog.commands) commands.set(c.identity.command, freeze({ commandRevisionId: allocate(), identity: c.identity,
    roles: Object.fromEntries(Object.entries(c.roles).map(([role, r]) => [role, schemas.get(r.schemaCode)])),
    selectedNative: Object.fromEntries(Object.entries(c.selectedNative).map(([kind, r]) => [kind, { source: r.source, schemaDigest: r.schemaDigest, baseUri: r.baseUri, branch: 0 }])),
    runtimeSelector: GENERIC_DRAFT_REGISTRATION_PROFILE.selector, originalRolesRemainMultibranch: true }));
  const snapshot = freeze({ ...GENERIC_DRAFT_REGISTRATION_PROFILE, localRegistryId, schemas: [...schemas.values()], commands: [...commands.values()] });
  const current = () => must(active, 'generic_role_registry_closed');
  const service = freeze({ host: { managementCapability: manager, close(handle) { must(handle === manager, 'actual_generic_registry_management_required'); active = false; },
    inspectHistoricalRegistration: () => snapshot },
    inspectLocalRegistry() { current(); return snapshot; },
    command(commandCode) { current(); return commands.get(commandCode) || null; },
    schemaDefinition(schemaCode) { current(); const row = schemas.get(schemaCode); return row ? freeze({ ...row, schema: catalog.resources[schemaCode].schema }) : null; },
    inspectOriginalRole(commandCode, role, value) { current(); const c = commands.get(commandCode), r = c?.roles[role];
      return r ? freeze({ ...inspectShape(catalog.resources[r.schemaCode].schema, value, r.schemaCode), originalRolesRemainMultibranch: true,
        ordinaryBranchLinkageEstablished: false }) : freeze({ status: 'unavailable', executionAuthorized: false }); },
    inspectSelectedNative(commandCode, kind, value) { current(); const c = catalog.commands.find(c => c.identity.command === commandCode), selected = c?.selectedNative[kind];
      return selected ? freeze({ ...inspectShape(selected.schema, value, selected.baseUri), branch: 0, selectionOnly: true,
        ordinaryBranchLinkageEstablished: false }) : freeze({ status: 'unavailable', executionAuthorized: false }); },
  });
  must(!registryIds.has(localRegistryId), 'generic_registry_already_initialized'); registryIds.add(localRegistryId);
  services.set(service, { active: () => active, descriptor: freeze({ namespace: GENERIC_DRAFT_REGISTRATION_PROFILE.namespace,
    localRegistryId, catalogDigest: hash(catalog), registryDigest: hash(snapshot), originalRoleCount: 25, commandCount: 5,
    executionAuthorized: false, reportAuthorized: false }) }); return service;
}
