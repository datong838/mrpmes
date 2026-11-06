import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { dirname, resolve, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { coreCanonical } from './corePurchaseCodec.js';

const domain = dirname(fileURLToPath(import.meta.url));
let root = domain;
while (!existsSync(resolve(root, 'HANDOFF.md'))) { const next = dirname(root); if (next === root) throw Error('project root unavailable'); root = next; }
const base = resolve(root, 'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理');
const roleDir = resolve(base, '完整作者命令角色候选-修订2'), formatDir = resolve(base, '采购正文注册完整候选');
const sha = value => createHash('sha256').update(value).digest('hex');
const pins = new Map(), resources = new Map();
function load(path, expected) {
  const raw = readFileSync(path), digest = sha(raw);
  if (expected && digest !== expected) throw Error(`source SHA changed: ${path}`);
  pins.set(relative(root, path), digest); return JSON.parse(raw);
}
const sealed = load(resolve(roleDir, '交审SHA.json'), 'cce369014444ff54f555bf57d8b41f0fc275e592c03fa27267a064d3b04d2fa9');
for (const entry of sealed.files) loadOrCheck(resolve(roleDir, entry.file), entry.sha256);
const frozenFormats = load(resolve(formatDir, '最终交审SHA.json'), '3aa9126c990b73eb368f017a1643c984ab1c8cc5c42760e2d7fc9fdae06587e0');
for (const entry of frozenFormats.files) loadOrCheck(resolve(formatDir, entry.file), entry.sha256);
function loadOrCheck(path, digest) { if (sha(readFileSync(path)) !== digest) throw Error(`sealed payload changed: ${path}`); }
const registry = load(resolve(roleDir, 'role-registry.candidate.json'));
const contractPin = load(resolve(roleDir, '准确原角色与物理注册表.json')).sourceCatalogPin;
const contract = load(resolve(root, contractPin.path), contractPin.sha256);
for (const item of contract.schemaResources) {
  load(resolve(root, item.pin.path), item.pin.sha256);
  resources.set(item.resourceId, item.schema);
}
for (const directory of [formatDir, roleDir]) for (const name of readdirSync(directory).filter(n => n.endsWith('.schema.json')).sort()) {
  const schema = load(resolve(directory, name));
  if (resources.has(schema.$id)) throw Error('duplicate actual Schema URI');
  resources.set(schema.$id, schema);
}
const roots = registry.schemas.map(x => x.code);
if (roots.length !== 14 || new Set(roots).size !== 14) throw Error('14 exact roles required');
for (const item of registry.schemas) {
  const actual = resources.get(item.code);
  if (!actual || sha(coreCanonical(actual)) !== item.schemaDigest) throw Error('role Schema canonical digest mismatch');
}
const known = new Set(['$id', '$schema', '$comment', '$ref', '$defs', 'type', 'additionalProperties', 'properties',
  'required', 'const', 'enum', 'format', 'pattern', 'title', 'minLength', 'maxLength', 'description',
  'not', 'minItems', 'maxItems', 'items', 'allOf', 'oneOf', 'anyOf', 'if', 'then', 'else']);
const closure = new Set(), keywordCounts = {}, edges = [];
function target(ref, baseUri) {
  const [uriPart, fragment = ''] = ref.split('#'), uri = uriPart || baseUri;
  let node = resources.get(uri); if (!node) throw Error(`unresolved resource: ${ref}`);
  if (fragment) {
    const pointer = decodeURIComponent(fragment);
    if (!pointer.startsWith('/')) throw Error('unregistered Schema anchor');
    for (const token of pointer.slice(1).split('/')) {
      const key = token.replaceAll('~1', '/').replaceAll('~0', '~');
      if (!node || !Object.hasOwn(node, key)) throw Error(`unresolved original pointer: ${ref}`);
      node = node[key];
    }
  }
  return { uri, node };
}
function scan(schema, baseUri) {
  if (typeof schema === 'boolean') return;
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) throw Error('invalid Schema position');
  const baseUriNow = schema.$id || baseUri;
  for (const key of Object.keys(schema)) { if (!known.has(key)) throw Error(`unsupported actual keyword: ${key}`); keywordCounts[key] = (keywordCounts[key] || 0) + 1; }
  if (schema.$ref) { const resolved = target(schema.$ref, baseUriNow); edges.push({ base: baseUriNow, ref: schema.$ref }); visit(resolved.uri); }
  for (const key of ['properties', '$defs']) for (const child of Object.values(schema[key] || {})) scan(child, baseUriNow);
  for (const key of ['allOf', 'oneOf', 'anyOf']) for (const child of schema[key] || []) scan(child, baseUriNow);
  for (const key of ['additionalProperties', 'items', 'not', 'if', 'then', 'else']) if (Object.hasOwn(schema, key)) scan(schema[key], baseUriNow);
}
function visit(uri) { if (closure.has(uri)) return; closure.add(uri); scan(resources.get(uri), uri); }
roots.forEach(visit);
const data = { catalogVersion: 'PurchaseAuthorRuntimeRoleCatalog.local.1',
  originalRoleAmendment: 2, authorRevision: 'Q1-PURCHASE-AUTHOR.local.1',
  canonicalBinding: 'MesCommandEnvelopeFixedEscapingBinding.local.1',
  frozenPackageSHA256: 'cce369014444ff54f555bf57d8b41f0fc275e592c03fa27267a064d3b04d2fa9',
  commands: registry.commands.map(x => ({ action: x.action, identity: x.identity, roles: x.roles })),
  roleSchemas: registry.schemas.map(x => ({ code: x.code, schemaDigest: x.schemaDigest })),
  resources: Object.fromEntries([...closure].sort().map(uri => [uri, resources.get(uri)])),
  compileEvidence: { sourcePins: Object.fromEntries([...pins].sort()), resourceCount: closure.size,
    resolvedReferenceCount: edges.length, keywordCounts, deepBusinessSourceOrIssuerQualification: false } };
const text = JSON.stringify(data, null, 2) + '\n', output = resolve(domain, 'corePurchaseRoleCatalog.json');
if (process.argv.includes('--check')) { if (readFileSync(output, 'utf8') !== text) throw Error('compiled role catalog changed'); }
else writeFileSync(output, text);
console.log(JSON.stringify({ resources: closure.size, roleSchemas: roots.length, referenceEdges: edges.length,
  fileSHA256: sha(text), canonicalSHA256: sha(coreCanonical(data)), runtimeIssuerQualified: false }));
