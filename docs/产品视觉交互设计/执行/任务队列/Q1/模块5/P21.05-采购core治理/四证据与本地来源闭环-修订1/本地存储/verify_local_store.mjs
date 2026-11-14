import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { writeFileSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';
import { createCoreLocalEvidenceStore, PURCHASE_EVIDENCE_ROLES } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalEvidenceStore.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url));
const sha = x => createHash('sha256').update(x).digest('hex');
const clone = x => JSON.parse(JSON.stringify(x));
const codes = Object.values(PURCHASE_EVIDENCE_ROLES), roles = Object.keys(PURCHASE_EVIDENCE_ROLES);
// These deliberately small schemas exercise the private store mechanics only.
// They do NOT validate the real four purchase source/authorization bodies.
const definitions = codes.map((schemaCode, n) => {
  const schema = { $schema: 'https://json-schema.org/draft/2020-12/schema',
    $id: `urn:mrpmes:test-only:local-store-mechanics:${n}`, type: 'object',
    additionalProperties: false, required: ['frame', 'label', 'ordinal'],
    properties: { frame: { type: 'object' }, label: { const: 'store-mechanics-only' }, ordinal: { const: n } } };
  return { schemaCode, schema, schemaDigest: sha(coreCanonical(schema)) };
});
const inspect = (code, body) => ({ shapeValid: body?.label === 'store-mechanics-only',
  semanticConsistent: body?.ordinal === codes.indexOf(code), issues: [], gaps: [], derived: null });
const context = { tenantId: randomUUID(), actorId: randomUUID(), legalEntityId: randomUUID(),
  site: { id: randomUUID(), expectedVersion: '9007199254740993' },
  purposeCode: 'purchase.author.local.store-mechanics', action: 'create', logicalRequestDigest: sha('mechanics-only-L') };
let checks = [];
const check = (name, fn) => { fn(); checks.push({ name, passed: true }); };
function setup(extra = {}) {
  let clock = '2026-10-28T08:00:00.000001Z';
  const store = createCoreLocalEvidenceStore({ definitions: clone(definitions), inspectBody: inspect,
    captureEvidenceBodies: frame => bodies(frame), now: () => clock, lifetimeMicros: '10', ...extra });
  const owner = store.host.openOwner(context), issuer = store.host.createIssuer();
  return { ...store, owner, issuer, setClock: value => { clock = value; } };
}
const bodies = frame => Object.fromEntries(roles.map((r, n) => [r, { frame: clone(frame), label: 'store-mechanics-only', ordinal: n }]));
function issue(s) {
  const frame = s.host.beginFrame(s.owner);
  assert.equal(frame.status, 'opened');
  return { frame, answer: s.host.issueSet(s.issuer, s.owner, frame.token, bodies(frame.frame)) };
}
const s = setup(), first = issue(s);
check('four local Schema registrations allocate actual distinct UUIDs and exact schema bytes', () => {
  const j = s.host.inspectLocalJournal();
  assert.equal(j.schemas.length, 4); assert.equal(new Set(j.schemas.map(x => x.contentSchemaRevisionId)).size, 4);
  j.schemas.forEach(x => assert.equal(sha(coreCanonical(x.schema)), x.schemaDigest));
});
check('actual four-original atomic issuance and full UTF8/hash roundtrip', () => {
  assert.equal(first.answer.status, 'issued');
  const j = s.host.inspectLocalJournal(); assert.equal(j.originals.length, 4);
  for (const d of j.originals) { assert.equal(sha(d.bodyBytes), d.original.contentDigest); assert.equal(coreCanonical(JSON.parse(d.bodyBytes)), d.bodyBytes); }
  assert.equal(s.reader.readSet(s.owner, first.answer.evidence).status, 'available');
});
check('owner locator or cloned object is not an opaque owner capability', () => {
  assert.equal(s.reader.readSet({}, first.answer.evidence).status, 'unavailable');
  assert.equal(s.reader.readSet({ ownerId: first.answer.frame.ownerId }, first.answer.evidence).status, 'unavailable');
});
check('other same-context owner cannot inherit old originals', () => {
  const other = s.host.openOwner(context);
  assert.equal(s.reader.readSet(other, first.answer.evidence).status, 'unavailable');
});
check('a cloned frame token cannot issue originals', () => {
  const opened = s.host.beginFrame(s.owner);
  assert.equal(s.host.issueSet(s.issuer, s.owner, {}, bodies(opened.frame)).status, 'unavailable');
});
check('complete four-role set and exact closed reference shape required', () => {
  assert.equal(s.reader.readSet(s.owner, {}).status, 'unavailable');
  const partial = clone(first.answer.evidence); delete partial.write_plan;
  assert.equal(s.reader.readSet(s.owner, partial).status, 'unavailable');
  const forged = clone(first.answer.evidence); forged.authorization.original.granted = true;
  assert.equal(s.reader.readSet(s.owner, forged).status, 'unavailable');
});
check('changed digest and role cannot select a weaker original', () => {
  const forged = clone(first.answer.evidence); forged.current_source.original.contentDigest = sha('forged');
  assert.equal(s.reader.readSet(s.owner, forged).status, 'unavailable');
  const wrongRole = clone(first.answer.evidence); wrongRole.authorization = clone(wrongRole.current_source);
  assert.equal(s.reader.readSet(s.owner, wrongRole).status, 'unavailable');
});
check('read results are immutable copies with retained original full bytes', () => {
  const read = s.reader.readSet(s.owner, first.answer.evidence), old = read.originals.current_source.bodyBytes;
  assert.throws(() => { read.originals.current_source.body.label = 'changed'; });
  assert.equal(s.reader.readSet(s.owner, first.answer.evidence).originals.current_source.bodyBytes, old);
});
check('mixed documents from two real frames are rejected', () => {
  const second = issue(s); assert.equal(second.answer.status, 'issued');
  const mixed = clone(first.answer.evidence); mixed.write_plan = clone(second.answer.evidence.write_plan);
  assert.equal(s.reader.readSet(s.owner, mixed).reason, 'same_private_source_frame_required');
});
check('last valid microsecond readable and exact expiry denied', () => {
  s.setClock('2026-10-28T08:00:00.000010Z'); assert.equal(s.reader.readSet(s.owner, first.answer.evidence).status, 'available');
  s.setClock('2026-10-28T08:00:00.000011Z'); assert.equal(s.reader.readSet(s.owner, first.answer.evidence).reason, 'original_expired');
});
check('a spent private frame cannot issue another set', () => {
  assert.equal(s.host.issueSet(s.issuer, s.owner, first.frame.token, bodies(first.frame.frame)).status, 'unavailable');
});
check('rotating owner epoch invalidates old bytes without deleting their history', () => {
  const x = setup(), a = issue(x); x.host.rotateOwner(x.owner, context);
  assert.equal(x.reader.readSet(x.owner, a.answer.evidence).status, 'unavailable');
  assert.equal(x.host.inspectLocalJournal().originals.length, 4);
});
check('revoking local issuer denies old reads and preserves all original bytes', () => {
  const x = setup(), a = issue(x), before = x.host.inspectLocalJournal().originals;
  x.host.revokeIssuer(x.issuer);
  assert.equal(x.reader.readSet(x.owner, a.answer.evidence).reason, 'issuer_revoked');
  assert.deepEqual(x.host.inspectLocalJournal().originals, before);
});
check('closing owner does not recover it from journal or same-context new owner', () => {
  const x = setup(), a = issue(x); x.host.closeOwner(x.owner);
  assert.equal(x.reader.readSet(x.owner, a.answer.evidence).reason, 'owner_unavailable');
  const next = x.host.openOwner(context); assert.equal(x.reader.readSet(next, a.answer.evidence).status, 'unavailable');
});
check('one semantic gap leaves zero originals published', () => {
  const x = setup({ inspectBody: (code, body) => ({ ...inspect(code, body), gaps: code === codes[2] ? ['missing_actual_target'] : [] }) });
  assert.equal(issue(x).answer.status, 'incomplete'); assert.equal(x.host.inspectLocalJournal().originals.length, 0);
});
check('truthy or malformed inspector output is not a source qualification', () => {
  const x = setup({ inspectBody: () => true });
  assert.equal(issue(x).answer.status, 'incomplete'); assert.equal(x.host.inspectLocalJournal().originals.length, 0);
});
check('owner change during actual inspector callback prevents atomic publish', () => {
  let x;
  x = setup({ inspectBody: (code, body) => { if (code === codes[0]) x.host.rotateOwner(x.owner, context); return inspect(code, body); } });
  assert.equal(issue(x).answer.status, 'unavailable'); assert.equal(x.host.inspectLocalJournal().originals.length, 0);
});
check('mutating public frame does not change real private frame', () => {
  const x = setup(), f = x.host.beginFrame(x.owner), changed = bodies(f.frame);
  changed.current_source.frame.epoch = '2';
  assert.equal(x.host.issueSet(x.issuer, x.owner, f.token, changed).status, 'incomplete');
  assert.equal(x.host.inspectLocalJournal().originals.length, 0);
});
check('accessor payload is rejected without running its getter', () => {
  const x = setup(), f = x.host.beginFrame(x.owner), data = bodies(f.frame); let calls = 0;
  Object.defineProperty(data.current_source, 'label', { enumerable: true, get() { calls++; return 'store-mechanics-only'; } });
  assert.equal(x.host.issueSet(x.issuer, x.owner, f.token, data).status, 'incomplete'); assert.equal(calls, 0);
});
check('clock rollback cannot expose previously valid originals', () => {
  const x = setup(), a = issue(x); x.setClock('2026-10-28T08:00:00.000000Z');
  assert.equal(x.reader.readSet(x.owner, a.answer.evidence).status, 'unavailable');
});
check('schema bytes cannot drift after local registration', () => {
  const defs = clone(definitions), x = setup({ definitions: defs });
  defs[0].schema.properties.label.const = 'changed';
  assert.equal(x.host.inspectLocalJournal().schemas[0].schema.properties.label.const, 'store-mechanics-only');
});
check('duplicate or missing profile bootstrap is rejected', () => {
  assert.throws(() => setup({ definitions: [definitions[0], definitions[0], definitions[2], definitions[3]] }));
  assert.throws(() => setup({ definitions: definitions.slice(1) }));
});
check('reentrant issue cannot publish a second set', () => {
  let x, f, nested;
  x = setup({ inspectBody: (code, body) => { if (code === codes[0]) nested = x.host.issueSet(x.issuer, x.owner, f.token, bodies(f.frame)); return inspect(code, body); } });
  f = x.host.beginFrame(x.owner);
  assert.equal(x.host.issueSet(x.issuer, x.owner, f.token, bodies(f.frame)).status, 'issued');
  assert.equal(nested.reason, 'reentrant_issue_rejected'); assert.equal(x.host.inspectLocalJournal().originals.length, 4);
});
check('expired frame cannot produce late new originals', () => {
  const x = setup(), f = x.host.beginFrame(x.owner); x.setClock('2026-10-28T08:00:00.000011Z');
  assert.equal(x.host.issueSet(x.issuer, x.owner, f.token, bodies(f.frame)).reason, 'source_frame_expired');
  assert.equal(x.host.inspectLocalJournal().originals.length, 0);
});
check('syntactically acceptable caller bodies cannot replace the actual private capture', () => {
  const x = setup(), f = x.host.beginFrame(x.owner), forged = bodies(f.frame);
  forged.current_source.terminalCount = 0;
  assert.equal(x.host.issueSet(x.issuer, x.owner, f.token, forged).reason, 'body_not_actual_private_capture');
  assert.equal(x.host.inspectLocalJournal().originals.length, 0);
});
check('publishing without caller bodies consumes only the captured private originals', () => {
  const x = setup(), f = x.host.beginFrame(x.owner);
  const issued = x.host.issueSet(x.issuer, x.owner, f.token);
  assert.equal(issued.status, 'issued'); assert.equal(x.reader.readSet(x.owner, issued.evidence).status, 'available');
});
check('private capture reader is mandatory, never inferred from frame locator', () => {
  assert.throws(() => setup({ captureEvidenceBodies: undefined }));
});
const output = { scope: 'actual local store mechanics with deliberately test-only body schemas and controlled clock; NOT real four-body source qualification',
  realFourBodyConsumerQualified: false, enterpriseIssuerAuthorized: false, formalDatabaseEffects: false,
  checks, journal: s.host.inspectLocalJournal(), actualRunId: randomUUID(),
  sourceSHA256: sha(readFileSync(resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalEvidenceStore.js'))) };
const outputPath = resolve(here, `store-mechanics-run-${output.actualRunId}.json`);
writeFileSync(outputPath, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, passed: true, realFourBodyConsumerQualified: false, outputPath }));
