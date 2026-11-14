import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseCommitFixture } from './create_actual_purchase_commit_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalPurchaseFourEvidence, LOCAL_PURCHASE_FOUR_PROFILE, LOCAL_PURCHASE_FOUR_SCHEMAS } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseFourEvidence.js';
import { auditPurchaseWriteState } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseWriteCodec.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const pins = Object.fromEntries(['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseFourEvidence.js'].map(n => [n, sha(readFileSync(resolve(src, n)))]));
const n = await createActualPurchaseCommitFixture(), w = n.f.writer, owner = n.f.owner, refCase = n.f.f,
  actorCase = refCase.x, common = actorCase.common, issuer = n.f.issuer, root = actorCase.f.x.f;
const created = w.reader.commit(owner, n.prepared.token, n.producer, n.issued.evidence);
const originalRows = structuredClone(w.host.inspect().rows), originalBytes = created.originalResponseBytes;
async function revision(baseResult, key, quantity) {
  const entry = n.prepared.observation.registration.commands.find(c => c.action === 'revise').identity;
  const parameters = { ...actorCase.f.parameters, entry };
  const capture = common.reader.collect(common.host.collectorCapability, parameters, actorCase.context);
  const logical = structuredClone(n.f.input.logicalRequest); logical.action = 'revise'; logical.identity = entry; logical.idempotencyKey = key;
  logical.originalBusiness.payload.draft = { id: baseResult.draftId, expectedVersion: baseResult.draftVersion };
  logical.originalBusiness.payload.contentDigest = baseResult.contentDigest;
  logical.originalBusiness.payload.lines[0].quantity.value = quantity;
  const auth = issuer.client.issue(n.f.input.authorizationOwner, capture.frame, logical);
  const reference = refCase.source.reader.resolve(refCase.source.host.collectorCapability, capture.frame, logical);
  const input = { commonFrame: capture.frame, referenceFrame: reference.frame, authorizationOwner: n.f.input.authorizationOwner,
    authorizationOriginal: auth.original, logicalRequest: logical };
  const prepared = w.reader.prepare(owner, input);
  const c = { namespace: 'LOCAL-PURCHASE-FOUR-EVIDENCE.1', namespaceId: randomUUID(), tenantId: prepared.observation.tenantId,
    writerNamespaceId: prepared.observation.namespaceId, implementationSHA256: pins['coreLocalPurchaseFourEvidence.js'], profileDigest: hash(LOCAL_PURCHASE_FOUR_PROFILE),
    schemaDigests: Object.fromEntries(Object.entries(LOCAL_PURCHASE_FOUR_SCHEMAS).map(([code, s]) => [code, hash(s)])),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  const producer = await openLocalPurchaseFourEvidence({ signedConfiguration: root.signConfiguration(c), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalPurchaseFourEvidence.js'], writePlanService: w, writePlanToken: prepared.token });
  const issued = producer.client.captureAndIssue(); assert.equal(issued.status, 'issued'); return { input, prepared, producer, issued };
}
const checks = [], pass = name => checks.push({ name, passed: true }), artifacts = { created };
const a = await revision(created.response.result, 'REVISE-A', '3'), b = await revision(created.response.result, 'REVISE-B', '4');
const updated = w.reader.commit(owner, a.prepared.token, a.producer, a.issued.evidence);
assert.equal(updated.response.result.draftVersion, '2'); assert.equal(w.host.inspect().rows.domain_draft.length, 1);
assert.equal(w.host.inspect().rows.domain_draft_revision.length, 2); assert.equal(w.host.inspect().rows.domain_draft_revision[1].previous_revision_id, created.response.result.currentRevisionId);
assert.equal(w.host.inspect().rows.domain_draft_revision[0].content_digest, originalRows.domain_draft_revision[0].content_digest);
assert.equal(w.host.inspect().originalAttempts[0].responseBytes, originalBytes); pass('actual full revise advances head CAS and appends immutable revision/lines/refs while preserving original R');
assert.throws(() => w.reader.commit(owner, b.prepared.token, b.producer, b.issued.evidence));
assert.equal(w.host.inspect().stateEpoch, '2'); assert.equal(w.host.inspect().rows.command_receipt.length, 2); pass('second simultaneously prepared plan with old state epoch cannot commit any effect');
await assert.rejects(revision(created.response.result, 'REVISE-STALE', '5')); assert.equal(w.host.inspect().stateEpoch, '2'); pass('old version and old content digest rejected from real current head');
const c = await revision(updated.response.result, 'REVISE-SAME', '6'), d = await revision(updated.response.result, 'REVISE-SAME', '6');
const sameFirst = w.reader.commit(owner, c.prepared.token, c.producer, c.issued.evidence), sameReplay = w.reader.commit(owner, d.prepared.token, d.producer, d.issued.evidence);
assert.equal(sameFirst.response.result.draftVersion, '3'); assert.equal(sameReplay.delivery, 'replayed'); assert.equal(sameFirst.originalResponseBytes, sameReplay.originalResponseBytes);
assert.equal(w.host.inspect().rows.command_receipt.length, 3); pass('two fresh private plans for same L/key produce exactly one revision and preserve first original response');
const e = await revision(sameFirst.response.result, 'REVISE-CONFLICT', '7'), f = await revision(sameFirst.response.result, 'REVISE-CONFLICT', '8');
const last = w.reader.commit(owner, e.prepared.token, e.producer, e.issued.evidence);
assert.throws(() => w.reader.commit(owner, f.prepared.token, f.producer, f.issued.evidence), /payload_conflict/u);
assert.equal(last.response.result.draftVersion, '4'); assert.equal(w.host.inspect().rows.command_receipt.length, 4); pass('same original key with another full logical body conflicts without another revision');
const state = w.host.inspect(); auditPurchaseWriteState(state.rows);
assert.equal(state.rows.domain_draft[0].version, '4'); assert.equal(state.rows.domain_draft_revision.length, 4);
assert.equal(state.rows.domain_draft_line.length, 8); assert.equal(state.rows.domain_draft_reference.length, 36);
assert.equal(state.rows.command_result_document.length, 8); assert.equal(state.rows.outbox_event.length, 4);
assert.deepEqual(state.rows.business_state_event.map(e => e.sequence_no), ['1', '2', '3', '4']); pass('all four actual commits preserve complete16-table internal parents, append-only events and exact row counts');
const proof = { commonFrameService: common, commonFrame: n.f.input.commonFrame, authorizationIssuer: issuer,
  authorizationOwner: n.f.input.authorizationOwner, authorizationOriginal: n.f.input.authorizationOriginal };
assert.equal(w.reader.readOriginal(owner, n.f.input.logicalRequest.identity.command, n.f.input.logicalRequest.idempotencyKey, proof).originalResponseBytes, originalBytes);
pass('historical create response remains version1 after actual head reaches4; never recomputed as current result');
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
artifacts.updated = updated; artifacts.sameKey = { sameFirst, sameReplay }; artifacts.final = { last, state };
const output = resolve(here, 'local-purchase-revise-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourcePins: pins, checks, artifacts,
  limits: ['actual LOCAL in-memory create/revise/CAS/receipt history only', 'native external parent qualification and browser workflow remain pending'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, output }));
