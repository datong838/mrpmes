import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';
import { createPurchaseRoleRegistry } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js';
import { coreCanonical, coreDigest } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { decodeCorePurchaseSourceRow } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseSourceRows.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = b => createHash('sha256').update(b).digest('hex');
const fixture = JSON.parse(readFileSync(resolve(here, '../四正文/具名本地正文测试输入.json')));
const baseline = fixture.currentSource.sourceSets.find(x => x.table === 'contract_schema_revision').rows[0];
assert.equal(decodeCorePurchaseSourceRow(baseline).decoded, true);
const baseRow = JSON.parse(baseline.canonicalRowBytes), registry = createPurchaseRoleRegistry();
function nulPaths(value, path = '') {
  if (typeof value === 'string') return value.includes('\0') ? [path] : [];
  if (value && typeof value === 'object') return Object.entries(value).flatMap(([k, v]) => nulPaths(v, path + '/' + k.replaceAll('~', '~0').replaceAll('/', '~1')));
  return [];
}
const cases = registry.inspectLocalRegistry().schemas.map(meta => {
  const definition = registry.schemaDefinition(meta.schemaCode), paths = nulPaths(definition.schema);
  const row = { ...baseRow, id: meta.schemaRevisionId, schema_code: meta.schemaCode,
    schema_document: definition.schema, schema_digest: meta.schemaDigest };
  const envelope = { table: baseline.table, modelPointer: baseline.modelPointer,
    canonicalRowBytes: coreCanonical(row), rowDigest: coreDigest('input', {
      profile: 'q1.purchase.source-row.candidate.1', table: baseline.table, modelPointer: baseline.modelPointer, row }) };
  const decoded = decodeCorePurchaseSourceRow(envelope);
  assert.equal(decoded.decoded, paths.length === 0, 'original JSONB NUL gate: ' + meta.schemaCode);
  assert.equal(sha(coreCanonical(definition.schema)), meta.schemaDigest);
  return { schemaCode: meta.schemaCode, actualLocalSchemaId: meta.schemaRevisionId,
    schemaDigest: meta.schemaDigest, canonicalSchemaDocumentBytes: coreCanonical(definition.schema),
    actualNulPaths: paths, original161RawDecodeResult: decoded,
    physical161SchemaMirrorCompatible: paths.length === 0,
    scope: 'candidate raw projection rejection, not an executed SQL insert' };
});
assert.equal(cases.filter(x => !x.physical161SchemaMirrorCompatible).length, 4);
const output = { profile: 'PurchaseAuthorSchemaJSONBBoundary.local.1',
  originalR2OrSourceDecoderModified: false, actualSQLExecuted: false, localRegistry: registry.inspectLocalRegistry(), cases };
const path = resolve(here, '14角色原Schema字节与JSONB边界.json');
writeFileSync(path, JSON.stringify(output, null, 2) + '\n');
console.log(JSON.stringify({ schemas: cases.length, originalNulRejected: 4, outputPath: path }));
