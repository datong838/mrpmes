import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { createPurchaseRoleRegistry } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js';
import { createPurchaseEvidenceRuntime } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceRuntime.js';
import { PURCHASE_EVIDENCE_BODY_REVISION, PURCHASE_EVIDENCE_TABLES, PURCHASE_EVIDENCE_IAM_TABLES,
  PURCHASE_EVIDENCE_SCHEMA_DOCUMENTS, inspectPurchaseEvidenceBody } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseEvidenceBodies.js';
import { createRegisteredPurchaseEvidenceContentCase } from '../四正文/create-registered-content-case.mjs';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex');
const oldPath = resolve(here, 'actual-four-originals-6949b2c3-60df-4ed7-8898-4a593208f8fe.json');
const before = readFileSync(oldPath), old = JSON.parse(before), checks = [];
function check(name, fn) { fn(); checks.push({ name, passed: true }); }
const oldBody = old.currentRead.originals.current_source.body;
const legacyResult = inspectPurchaseEvidenceBody(oldBody.schemaCode, oldBody);
check('new revision rejects archived 59-source body instead of relabelling its old Schema UUID', () => {
  assert.equal(oldBody.sourceSets.length, 59);
  assert.equal(legacyResult.shapeValid, false);
  assert.notEqual(oldBody.bodyRevision, PURCHASE_EVIDENCE_BODY_REVISION);
});
check('new exact source vocabulary includes current assignment and current authority head event', () => {
  assert(PURCHASE_EVIDENCE_TABLES.includes('access_assignment_revision'));
  assert(PURCHASE_EVIDENCE_TABLES.includes('access_authority_event'));
  assert.equal(PURCHASE_EVIDENCE_TABLES.length, 61);
  assert.equal(PURCHASE_EVIDENCE_IAM_TABLES.length, 9);
});
check('new actual Schema documents have explicit revision-specific identities', () => {
  for (const schema of Object.values(PURCHASE_EVIDENCE_SCHEMA_DOCUMENTS)) {
    assert.equal(schema.$schema, 'https://json-schema.org/draft/2020-12/schema');
    assert(schema.$id.endsWith(':current-assignment.2'));
    assert.equal(schema.properties.bodyRevision.const, PURCHASE_EVIDENCE_BODY_REVISION);
  }
});
// This remains the legacy seeded fixture; no missing approval/doc/current-head
// parents are manufactured merely to obtain a successful new-source example.
const registry = createPurchaseRoleRegistry(), sourceCase = createRegisteredPurchaseEvidenceContentCase({ roleRegistry: registry,
  registeredAt: '2026-10-28T05:00:00.000001Z' });
const runtime = createPurchaseEvidenceRuntime({ roleRegistry: registry, sourceCase,
  now: () => '2026-10-28T05:00:00.000001Z' });
const attempted = runtime.client.captureAndIssue(), audit = runtime.host.inspectAudit();
check('legacy fixture cannot mint new qualified originals while required actual parents are missing', () => {
  assert.notEqual(attempted.status, 'issued');
  assert.equal(audit.evidenceStore.originals.length, 0);
  assert.equal(runtime.client.readCurrent().status, 'incomplete');
});
check('no old original byte or digest is rewritten during the upgrade attempt', () => {
  assert.equal(sha(readFileSync(oldPath)), sha(before));
});
const runId = randomUUID();
const output = { scope: 'upgrade rejection and no-publication gate only; not a successful 61-source bootstrap',
  bodyRevision: PURCHASE_EVIDENCE_BODY_REVISION, actualCurrentIAMQualified: false,
  oldActualRunFile: oldPath, oldActualRunSHA256: sha(before), oldValidatorResult: legacyResult,
  checks, attempted, audit, runId };
const path = resolve(here, `current-source-upgrade-gate-${runId}.json`);
writeFileSync(path, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, noNewOriginalsOnIncompleteSource: true,
  bodyRevision: PURCHASE_EVIDENCE_BODY_REVISION, outputPath: path }));
