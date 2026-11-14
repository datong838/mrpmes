import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash, randomUUID } from 'node:crypto';
import { createPurchaseRoleRegistry, inspectPurchaseRoleSchema } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex');
const r = createPurchaseRoleRegistry(), declarations = r.declarations(), checks = [], cases = [];
const clone = x => JSON.parse(JSON.stringify(x));
function ck(name, fn) { fn(); checks.push({ name, passed: true }); }
ck('actual 14 Schema UUIDs and two exact original command identities registered', () => {
  const state = r.inspectLocalRegistry(); assert.equal(state.schemas.length, 14); assert.equal(state.commands.length, 2);
  const ids = [...state.schemas.map(x => x.schemaRevisionId), ...state.commands.map(x => x.commandRevisionId), state.localRegistryId];
  assert.equal(new Set(ids).size, 17); assert.equal(r.inspectDeclarations(declarations).status, 'exact_declarations');
});
ck('duplicate create declaration cannot replace revise', () => {
  const x = clone(declarations); x.commandDeclarations[1] = clone(x.commandDeclarations[0]);
  assert.equal(r.inspectDeclarations(x).status, 'rejected');
});
ck('duplicate/missing role and wrong digest are rejected', () => {
  const x = clone(declarations); x.schemaDeclarations[1] = clone(x.schemaDeclarations[0]);
  assert.equal(r.inspectDeclarations(x).status, 'rejected');
  const y = clone(declarations); y.schemaDeclarations.pop(); assert.equal(r.inspectDeclarations(y).status, 'rejected');
  const z = clone(declarations); z.schemaDeclarations[0].schemaDigest = sha('different'); assert.equal(r.inspectDeclarations(z).status, 'rejected');
});
ck('wrong Unit/AV/command or role dependency cannot enter publisher set', () => {
  for (const key of ['unit', 'av', 'commandCode']) { const x = clone(declarations); x.commandDeclarations[0][key] += '-foreign'; assert.equal(r.inspectDeclarations(x).status, 'rejected'); }
  const x = clone(declarations); x.commandDeclarations[0].roles.logical = clone(x.commandDeclarations[1].roles.logical);
  assert.equal(r.inspectDeclarations(x).status, 'rejected');
});
ck('role order is not a semantic identity and does not weaken exact set', () => {
  const x = clone(declarations); x.schemaDeclarations.reverse(); x.commandDeclarations.reverse();
  assert.equal(r.inspectDeclarations(x).status, 'exact_declarations');
});
ck('duplicate allocated UUID bootstrap fails without publishing a registry', () => assert.throws(() => createPurchaseRoleRegistry({ allocateId: () => '00000000-0000-4000-8000-000000000001' })));
const fixturePath = resolve(here, '../../完整作者命令角色候选-修订2/物理接缝正反例/physical-positive-witness.json');
const fixtureBytes = readFileSync(fixturePath);
assert.equal(sha(fixtureBytes), '8c9401500cd4654901512481bffa804d57c29890acc1765fbc10fd15577f4dfc');
const fixture = JSON.parse(fixtureBytes);
function shapeCase(name, schemaCode, value, expected) {
  const result = inspectPurchaseRoleSchema(schemaCode, value);
  assert.equal(result.status === 'shape_valid', expected, `${name}: ${JSON.stringify(result)}`);
  cases.push({ name, schemaCode, input: value, expectedShapeValid: expected, runtimeResult: result });
}
for (const action of ['create', 'revise']) {
  const command = r.command(action), source = fixture.actions[action];
  for (const role of ['logical', 'transport', 'execution', 'response']) {
    const code = command.roles[role].schemaCode, good = source[role];
    shapeCase(action + '/' + role + ' complete original finite witness', code, good, true);
    for (const key of Object.keys(good)) {
      const bad = clone(good); delete bad[key]; shapeCase(action + '/' + role + ' missing ' + key, code, bad, false);
    }
    const bad = clone(good); bad.futureProofInput = 'forbidden';
    shapeCase(action + '/' + role + ' closed fields', code, bad, false);
  }
  const sourceR = source.response, resultCode = `urn:mrpmes:local-candidate:purchase-author-command:2:${action}.business-result`;
  shapeCase(action + '/business-result complete mapping witness', resultCode, sourceR.result, true);
  const badR = clone(sourceR); badR.receipt.completedAt = '2026-02-30T00:00:00.123456Z';
  shapeCase(action + '/response impossible calendar date', command.roles.response.schemaCode, badR, false);
  const oldR = clone(sourceR); oldR.status = 'posted'; shapeCase(action + '/old posted root rejected', command.roles.response.schemaCode, oldR, false);
  const business = clone(source.logical); business.identity.av = 'foreign';
  shapeCase(action + '/foreign exact AV rejected', command.roles.logical.schemaCode, business, false);
  const event = { schemaVersion: 'purchase-author.event.local.2', authorRevision: 'Q1-PURCHASE-AUTHOR.local.1',
    action, eventId: randomUUID(), tenantId: source.execution.tenantId, receiptId: source.response.receipt.receiptId,
    businessResultDocument: clone(source.execution.evidence.current_source.original),
    sourceUsedDocument: clone(source.execution.evidence.authorization.original), createsSecondBusinessEffect: false };
  shapeCase(action + '/event finite DocRef-shape only', command.roles.event.schemaCode, event, true);
  const duplicateEffect = clone(event); duplicateEffect.createsSecondBusinessEffect = true;
  shapeCase(action + '/event cannot create another business effect', command.roles.event.schemaCode, duplicateEffect, false);
}
const doc = clone(fixture.actions.create.execution.evidence.current_source.original);
const evidenceCode = 'urn:mrpmes:local-candidate:purchase-author-command:2:private-evidence';
shapeCase('complete private four-role shape', evidenceCode, fixture.actions.create.execution.evidence, true);
const publisher = { manifestVersion: 'PurchaseAuthorPublisherManifest.local.2', publisherCode: 'store-mechanics-only',
  productRelease: 'local-test-only', issuedAt: '2026-10-28T08:00:00.123456Z',
  issuerTrustOriginal: { role: 'issuer_trust', schemaCode: 'PurchaseAuthorIssuerTrustRoot.local.1', original: doc },
  authorRevision: 'Q1-PURCHASE-AUTHOR.local.1', codecProfile: 'q1.purchase.author.canonical.local.1', ...declarations };
const publisherCode = 'urn:mrpmes:local-candidate:purchase-author-command:2:publisher-manifest';
shapeCase('complete publisher shape, not issued trust', publisherCode, publisher, true);
const duplicatePublisher = clone(publisher); duplicatePublisher.commandDeclarations[1] = clone(duplicatePublisher.commandDeclarations[0]);
shapeCase('publisher duplicate actions pass shape but exact consumer rejects', publisherCode, duplicatePublisher, true);
assert.equal(r.inspectDeclarations({ schemaDeclarations: duplicatePublisher.schemaDeclarations, commandDeclarations: duplicatePublisher.commandDeclarations }).status, 'rejected');
assert.equal(new Set(cases.map(x => x.schemaCode)).size, 14, 'all 14 root roles actually exercised');
shapeCase('unknown Schema URI fails closed', 'urn:mrpmes:unregistered', {}, false);
const runId = randomUUID(), out = { scope: 'actual local role registration and finite runtime shape tests; original witnesses are not issued results',
  fourEvidenceBodiesOrWriterQualified: false, localRegistry: r.inspectLocalRegistry(), checks, cases,
  witnessFileSHA256: sha(fixtureBytes), runId,
  runtimeCodeSHA256: sha(readFileSync(resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js'))) };
const outputPath = resolve(here, `role-registry-run-${runId}.json`);
writeFileSync(outputPath, JSON.stringify(out, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ metadataChecks: checks.length, finiteShapeCases: cases.length, passed: true, outputPath }));
