import imported from './corePurchaseRoleCatalog.json' with { type: 'json' };
import { coreCanonical, coreCopy } from './corePurchaseCodec.js';
import { sha256 } from './localDigest.js';

const freeze = x => { if (x && typeof x === 'object') { Object.values(x).forEach(freeze); Object.freeze(x); } return x; };
const catalog = freeze(coreCopy(imported));
if (sha256(coreCanonical(catalog)) !== 'ab3203700d74dbb7fd0ec955cd6bfa652ae69c5e19b33484dcec8508ddcd67b9') throw Error('frozen_purchase_role_catalog_changed');
const uuid = x => typeof x === 'string' && /^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(x);
const same = (a, b) => coreCanonical(a) === coreCanonical(b);
const closed = (x, keys) => x && typeof x === 'object' && !Array.isArray(x) && Object.keys(x).sort().join(',') === [...keys].sort().join(',');
const date = x => typeof x === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(x)
  && Number(x.slice(0, 4)) >= 1
  && Number.isFinite(Date.parse(x + 'T00:00:00.000Z')) && new Date(x + 'T00:00:00.000Z').toISOString().slice(0, 10) === x;
function format(code, x) {
  if (code === 'uuid') return uuid(x);
  if (code === 'date') return date(x);
  if (code === 'date-time') {
    const m = /^(\d{4}-\d{2}-\d{2})[Tt](\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:[Zz]|[+-](\d{2}):(\d{2}))$/.exec(x);
    return !!m && date(m[1]) && +m[2] <= 23 && +m[3] <= 59 && +m[4] <= 59
      && (m[5] === undefined || +m[5] <= 23 && +m[6] <= 59) && Number.isFinite(Date.parse(x));
  }
  throw Error('unimplemented_actual_format');
}
function resolveSchema(ref, base) {
  const [part, fragment = ''] = ref.split('#'), uri = part || base;
  let schema = catalog.resources[uri]; if (schema === undefined) throw Error('unregistered_schema_resource');
  if (fragment) {
    const pointer = decodeURIComponent(fragment); if (!pointer.startsWith('/')) throw Error('unregistered_schema_anchor');
    for (const raw of pointer.slice(1).split('/')) { const key = raw.replaceAll('~1', '/').replaceAll('~0', '~');
      if (!schema || !Object.hasOwn(schema, key)) throw Error('unresolved_schema_pointer'); schema = schema[key]; }
  }
  return { schema, uri };
}
// Implements exactly the keyword set of the compiled 20 resources. The builder
// rejects any newly appearing keyword instead of silently ignoring it. This is
// a finite runtime checker, separately cross-checked with the standard engine.
function errors(schema, value, base, path = '$', depth = 0) {
  if (depth > 128) throw Error('finite_schema_recursion_budget');
  if (schema === true) return []; if (schema === false) return [path + ':false_schema'];
  const uri = schema.$id || base, out = [], descend = (s, v = value, p = path) => errors(s, v, uri, p, depth + 1);
  if (schema.$ref) { const target = resolveSchema(schema.$ref, uri); out.push(...errors(target.schema, value, target.uri, path, depth + 1)); }
  if (Object.hasOwn(schema, 'const') && !same(value, schema.const)) out.push(path + ':const');
  if (schema.enum && !schema.enum.some(x => same(value, x))) out.push(path + ':enum');
  if (schema.allOf) schema.allOf.forEach(s => out.push(...descend(s)));
  if (schema.oneOf && schema.oneOf.filter(s => !descend(s).length).length !== 1) out.push(path + ':oneOf');
  if (schema.anyOf && !schema.anyOf.some(s => !descend(s).length)) out.push(path + ':anyOf');
  if (schema.not && !descend(schema.not).length) out.push(path + ':not');
  if (Object.hasOwn(schema, 'if')) { const branch = !descend(schema.if).length ? schema.then : schema.else; if (branch !== undefined) out.push(...descend(branch)); }
  const type = value === null ? 'null' : Array.isArray(value) ? 'array' : typeof value === 'number' && Number.isInteger(value) ? 'integer' : typeof value;
  const types = schema.type === undefined ? null : [].concat(schema.type);
  if (types && !types.includes(type) && !(type === 'integer' && types.includes('number'))) return [...out, path + ':type'];
  if (type === 'object') {
    for (const key of schema.required || []) if (!Object.hasOwn(value, key)) out.push(path + ':required/' + key);
    for (const key of Object.keys(value)) {
      if (Object.hasOwn(schema.properties || {}, key)) out.push(...descend(schema.properties[key], value[key], path + '/' + key));
      else if (schema.additionalProperties === false) out.push(path + ':additional/' + key);
      else if (schema.additionalProperties && typeof schema.additionalProperties === 'object') out.push(...descend(schema.additionalProperties, value[key], path + '/' + key));
    }
  }
  if (type === 'array') {
    if (value.length < (schema.minItems ?? 0) || value.length > (schema.maxItems ?? Infinity)) out.push(path + ':array_count');
    if (schema.items !== undefined) value.forEach((v, n) => out.push(...descend(schema.items, v, path + '/' + n)));
  }
  if (type === 'string') {
    const length = [...value].length;
    if (length < (schema.minLength ?? 0) || length > (schema.maxLength ?? Infinity)) out.push(path + ':text_length');
    if (schema.pattern && !new RegExp(schema.pattern, 'u').test(value)) out.push(path + ':ECMA_pattern');
    if (schema.format && !format(schema.format, value)) out.push(path + ':format');
  }
  return out;
}

export function inspectPurchaseRoleSchema(schemaCode, value) {
  try {
    if (!Object.hasOwn(catalog.resources, schemaCode)) return freeze({ status: 'unavailable', issues: ['unregistered_schema_code'] });
    const fixed = coreCopy(value), issues = errors(catalog.resources[schemaCode], fixed, schemaCode);
    return freeze({ status: issues.length ? 'rejected' : 'shape_valid', issues });
  } catch { return freeze({ status: 'incomplete', issues: ['finite_runtime_schema_or_input_unavailable'] }); }
}

// A local registry actually allocates IDs. The caller cannot submit a manifest
// with fewer/duplicate roles or a second create action and call it complete.
export function createPurchaseRoleRegistry({ allocateId = () => globalThis.crypto.randomUUID() } = {}) {
  const ids = new Set(), schemas = new Map(), commands = new Map();
  function allocate() { const id = allocateId(); if (!uuid(id) || ids.has(id.toLowerCase())) throw Error('local_registration_id_collision'); ids.add(id.toLowerCase()); return id.toLowerCase(); }
  for (const entry of catalog.roleSchemas) {
    if (schemas.has(entry.code) || sha256(coreCanonical(catalog.resources[entry.code])) !== entry.schemaDigest) throw Error('role_registration_mismatch');
    schemas.set(entry.code, freeze({ schemaCode: entry.code, schemaDigest: entry.schemaDigest, schemaRevisionId: allocate() }));
  }
  if (schemas.size !== 14) throw Error('exact_14_schema_roles_required');
  for (const entry of catalog.commands) {
    if (commands.has(entry.action) || !['create', 'revise'].includes(entry.action)) throw Error('exact_two_actions_required');
    const roles = Object.fromEntries(Object.entries(entry.roles).map(([role, code]) => [role, schemas.get(code)]));
    if (Object.values(roles).some(x => !x)) throw Error('role_dependencies_unregistered');
    commands.set(entry.action, freeze({ action: entry.action, identity: coreCopy(entry.identity), commandRevisionId: allocate(), roles }));
  }
  if (commands.size !== 2) throw Error('exact_two_actions_required');
  const registryId = allocate();
  function declarations() {
    return { schemaDeclarations: [...schemas.values()].map(({ schemaCode, schemaDigest }) => ({ code: schemaCode, schemaDigest })),
      commandDeclarations: [...commands.values()].map(c => ({ action: c.action, commandCode: c.identity.command,
        unit: c.identity.unit, av: c.identity.av, roles: Object.fromEntries(Object.entries(c.roles).map(([role, s]) => [role, { schemaCode: s.schemaCode, schemaDigest: s.schemaDigest }])) })) };
  }
  function inspectDeclarations(value) {
    try {
      const fixed = coreCopy(value), expected = declarations();
      if (!closed(fixed, ['schemaDeclarations', 'commandDeclarations']) || !Array.isArray(fixed.schemaDeclarations)
          || fixed.schemaDeclarations.length !== 14 || !Array.isArray(fixed.commandDeclarations) || fixed.commandDeclarations.length !== 2) throw Error('complete_exact_declarations_required');
      const byCode = new Map();
      for (const s of fixed.schemaDeclarations) { if (!closed(s, ['code', 'schemaDigest']) || byCode.has(s.code)) throw Error('duplicate_schema_declaration'); byCode.set(s.code, s); }
      for (const s of expected.schemaDeclarations) if (!same(byCode.get(s.code), s)) throw Error('exact_schema_digest_required');
      const byAction = new Map();
      for (const c of fixed.commandDeclarations) { if (byAction.has(c.action)) throw Error('duplicate_command_action'); byAction.set(c.action, c); }
      for (const c of expected.commandDeclarations) if (!same(byAction.get(c.action), c)) throw Error('exact_command_identity_and_roles_required');
      return freeze({ status: 'exact_declarations', localRegistryId: registryId });
    } catch { return freeze({ status: 'rejected', issues: ['inexact_or_duplicate_publisher_declarations'] }); }
  }
  return Object.freeze({
    inspectDeclarations,
    declarations: () => freeze(coreCopy(declarations())),
    schemaDefinition: code => schemas.has(code) ? freeze({ ...coreCopy(schemas.get(code)), schema: coreCopy(catalog.resources[code]) }) : null,
    command: action => commands.has(action) ? freeze(coreCopy(commands.get(action))) : null,
    inspectRole(action, role, value) { const c = commands.get(action), s = c?.roles[role];
      if (!s) return freeze({ status: 'unavailable', issues: ['unregistered_action_or_role'] });
      return inspectPurchaseRoleSchema(s.schemaCode, value); },
    inspectLocalRegistry: () => freeze({ localRegistryId: registryId, catalogVersion: catalog.catalogVersion,
      schemas: [...schemas.values()].map(coreCopy), commands: [...commands.values()].map(coreCopy),
      dependencyResourceCount: Object.keys(catalog.resources).length,
      enterpriseRegistration: false, completeFourBodySourceQualification: false }),
  });
}
