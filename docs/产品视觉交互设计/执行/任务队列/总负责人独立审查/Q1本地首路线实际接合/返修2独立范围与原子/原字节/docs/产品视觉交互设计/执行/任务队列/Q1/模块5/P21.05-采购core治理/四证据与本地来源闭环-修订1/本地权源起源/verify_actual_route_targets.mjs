import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID, createPublicKey, verify } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { f, source, witness, identity, commands, body, boundedPlan, c, options } from './create_offline_route_fixture.mjs';
import { openLocalAuthorityGenesisRoute, localGenesisRouteIntent } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js';
import { readLocalAuthorityIdentityWitness } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentitySource.js';
import { createPurchaseRoleRegistry } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseRoleRegistry.js';
import { createLocalAuthorityTargetMaterials, rejectLocalAuthorityTargetAsNative, LOCAL_AUTHORITY_TARGET_RECORD_SCHEMAS,
  LOCAL_AUTHORITY_TARGET_SCOPE_BINDINGS_SCHEMA, LOCAL_TARGET_DECISION_SCHEMA } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityTargetMaterials.js';
import { createLocalTargetInputCase } from './安装材料与父图/显式LOCAL目标材料/create-local-target-input-case.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const paths = ['coreLocalAuthorityIdentity.js', 'coreLocalAuthorityIdentitySource.js', 'coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js', 'corePurchaseRoleRegistry.js'];
const pins = Object.fromEntries(paths.map(name => [name, sha(readFileSync(resolve(src, name)))]));
const clone = x => JSON.parse(JSON.stringify(x)), flags = { localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
const initial = await openLocalAuthorityGenesisRoute(options(c));
const origin = initial.host.observeOrigin(initial.host.sessionCapability);
assert.equal(origin.routeQuery.totalCount, 0); assert.equal(origin.targetQuery.totalCount, 0);
let controller = initial;
const authorize = handle => handle === controller.host.collectorCapability ? controller.gate.requireSourceSession(handle) : controller.gate.requireSession(handle);
const r = createPurchaseRoleRegistry();
function document(kind, payload, bindIntent = true) {
  const properties = { schemaVersion: { const: 'LOCAL-GENESIS-ORIGIN-DOCUMENT.1' }, kind: { const: kind }, profile: { const: c.profile },
    tenantId: { type: 'string', format: 'uuid' }, nonce: { type: 'string' }, payloadBytes: { type: 'string' }, payloadSHA256: { type: 'string', pattern: '^[0-9a-f]{64}$' },
    localSimulationOnly: { const: true }, enterpriseOwnershipVerified: { const: false }, productionExecutionAuthorized: { const: false } };
  if (bindIntent) properties.intentDigest = { type: 'string', pattern: '^[0-9a-f]{64}$' };
  const body = { schemaVersion: 'LOCAL-GENESIS-ORIGIN-DOCUMENT.1', kind, profile: c.profile, tenantId: f.tenantId, nonce: c.nonce,
    payloadBytes: coreCanonical(payload), payloadSHA256: hash(payload), ...flags };
  if (bindIntent) body.intentDigest = c.intentDigest;
  return { schema: { $id: 'urn:mrpmes:local:genesis-origin:' + kind + ':1', $schema: 'https://json-schema.org/draft/2020-12/schema',
    type: 'object', additionalProperties: false, properties, required: Object.keys(properties) }, body };
}
// The admission precedes intent/signatures; full plan bytes are bound separately
// by the root configuration and subsequent route-owner challenges.
const admission = document('moduleContractAdmission', { rootDecisionSHA256: c.rootDecisionSHA256, implementationPins: pins,
  routeBody: body, permittedAuthorEntries: commands, forbidden: ['purchase.submit', 'funds.write', 'native161.publish'],
  supportPolicyInstallationOnly: true }, false);
c.moduleContractAdmissionDigest = hash(admission.body); c.intentDigest = localGenesisRouteIntent(c);
const originStatement = { schemaVersion: 'LOCAL-GENESIS-OWNER-INTENT.1', profile: c.profile, tenantId: f.tenantId, nonce: c.nonce,
  intentDigest: c.intentDigest, moduleContractAdmissionDigest: c.moduleContractAdmissionDigest, routeBodyDigest: hash(body),
  identityRowsDigest: identity.rowsDigest, validFrom: f.at, validUntil: f.until, ...flags };
const signatureDocuments = f.owners.map(owner => {
  const statement = { ...originStatement, principalId: owner.principalId }, signatureBase64 = f.signOwner(owner.principalId, statement);
  const key = createPublicKey({ key: Buffer.from(owner.publicKeySpkiBase64, 'base64'), type: 'spki', format: 'der' });
  assert(verify(null, Buffer.from(coreCanonical(statement)), key, Buffer.from(signatureBase64, 'base64')));
  return document('independentOwnerSignature', { statement, signatureBase64, publicKeySpkiBase64: owner.publicKeySpkiBase64 });
});
// Actual finite entry-policy evaluation, kept distinct from complete current IAM.
const policyInputs = [commands[0].command, commands[1].command, 'purchase.request.submit', 'funds.pay'];
const policyCases = policyInputs.map((command, index) => {
  const actual = commands.some(x => x.command === command) ? 'allow_bounded_draft_entry_only' : 'deny';
  const expected = index < 2 ? 'allow_bounded_draft_entry_only' : 'deny'; assert.equal(actual, expected);
  return { input: { command, tenantId: f.tenantId, siteId: f.siteId }, expected, actual };
});
const evidenceDocuments = {
  tenantProof: document('tenantProof', { identityReadViewId: identity.readViewId, identityIntentDigest: identity.identityIntentDigest,
    actualTenantRoots: identity.rows.filter(x => ['tenant', 'platform_tenant'].includes(x.table)), modelSHA256: identity.modelSHA256 }),
  publisherTrustDescriptor: document('publisherTrustDescriptor', { publicRootKeySpkiBase64: f.publicRootKeySpkiBase64,
    implementationPins: pins, validFrom: f.at, validUntil: f.until, authority: 'protected_local_control_plane_only' }),
  absenceOrCurrentAuthority: document('absenceOrCurrentAuthority', { actualPrivateRepositoryObservation: origin,
    claimMustRecheckAbsence: true, scope: 'this_LOCAL_root_tenant_repository_only' }),
  moduleContractAdmission: admission,
  organizationOwnershipEvidence: document('organizationOwnershipEvidence', { actualSourceRows: identity.rows,
    owners: identity.owners, enterpriseOwnershipVerified: false, evidencePurpose: 'synthetic_independent_people_only' }),
  contentPolicy: document('contentPolicy', { permittedEntries: commands, allowedFields: ['purchase.request.quantity', 'purchase.request.reference_price', 'purchase.request.supplier'],
    allowedScope: body.scope, ordinarySubmitAuthorized: false }),
  simulationEvidence: document('simulationEvidence', { algorithm: 'exact_two_R2_draft_entries:1', inputs: policyInputs, cases: policyCases,
    completeCurrentIAMQualified: false }),
  resolverProfile: document('resolverProfile', { sourceReadViewId: identity.readViewId, algorithmSourceSHA256: pins['coreLocalAuthorityTargetMaterials.js'],
    supportedSelectorKinds: ['site'], actualSiteRows: identity.rows.filter(x => x.table === 'site'),
    authority: 'local_target_material_parent_check_only' }),
  negativeCaseEvidence: document('negativeCaseEvidence', { cases: policyCases.filter(x => x.actual === 'deny'),
    completeCurrentIAMQualified: false }),
  independentSignatures: signatureDocuments,
};
const inputs = createLocalTargetInputCase({ identityRows: identity.rows, roleRegistry: r, nonce: c.nonce, intentDigest: c.intentDigest,
  observedAt: f.at, validUntil: f.until, evidenceDocuments,
  authorizeCreate: () => initial.gate.requireSession(initial.host.sessionCapability), authorizeRead: authorize, allocateId: randomUUID });
for (const key of Object.keys(boundedPlan)) delete boundedPlan[key]; Object.assign(boundedPlan, clone(inputs.plan));
c.planDigest = inputs.planDigest;
controller = await openLocalAuthorityGenesisRoute(options(c));
const cap = controller.host.sessionCapability, prepared = controller.host.prepare(cap);
for (const owner of f.owners) {
  const statement = { ...clone(prepared.challenge), principalId: owner.principalId, decision: 'approved' };
  await controller.host.decide(cap, prepared.token, owner.principalId, f.signOwner(owner.principalId, statement));
}
const routePublication = controller.host.publish(cap, prepared.token).publication;
function identityReader(handle) {
  authorize(handle); const current = readLocalAuthorityIdentityWitness(witness, 'bounded_genesis_identity_source');
  assert.equal(current.status, 'available');
  return { rows: current.rows, readView: { id: current.readViewId, rowsDigest: current.rowsDigest },
    liveness: { identityIntentDigest: current.identityIntentDigest, validFrom: current.validFrom, validUntil: current.validUntil } };
}
const settings = { gate: controller.gate, clock: () => f.at, allocateId: randomUUID, readIdentityRows: identityReader,
  roleRegistry: r, readPublishedRoute: controller.reader.readPublishedRoute, readDocument: inputs.readDocument };
const materials = createLocalAuthorityTargetMaterials(settings);
const checks = []; const check = (name, fn) => { fn(); checks.push({ name, passed: true }); };
const token = materials.begin(cap, { request: inputs.request, plan: inputs.plan });
check('real published route and root claim enter actual target drafting', () => {
  assert.throws(() => materials.commit(cap, token)); assert.equal(materials.inspect().installed, false);
});
check('same root tenant cannot start a second materializer instance', () => {
  const second = createLocalAuthorityTargetMaterials(settings);
  assert.throws(() => second.begin(cap, { request: inputs.request, plan: inputs.plan }), /already_attempted/);
});
const decisions = [];
for (const target of [...inputs.plan.roles, ...inputs.plan.assignments]) for (const owner of f.owners) {
  const challenge = materials.challenge(cap, token, target.clientKey, owner.principalId);
  const signature = f.signOwner(owner.principalId, challenge);
  await materials.decide(cap, token, { targetKey: target.clientKey, principalId: owner.principalId, signature });
  decisions.push({ challenge, signature });
}
const out = materials.commit(cap, token);
check('actual target approvals precede pending initialization and active publication', () => {
  assert.equal(out.nativeBindingSatisfied, false); assert.equal(out.nativeProjection.rows.length, 0);
  assert.equal(out.records.filter(x => x.carrierKind === 'binding').length, 3);
  assert.equal(out.records.filter(x => x.carrierKind === 'step' && x.body.decision === 'approved').length, 6);
  assert.equal(out.records.filter(x => x.carrierKind === 'policy_support').length, 1);
});
check('native-only target consumer rejects local publication', () => assert.throws(() => rejectLocalAuthorityTargetAsNative(out), /NOT_NATIVE161/));
const lookup = { tenantId: f.tenantId, nonce: c.nonce, intentDigest: c.intentDigest };
check('original root result retains actual same publication without another installation', () => {
  assert.deepEqual(controller.gate.readGenesisOriginal(controller.host.collectorCapability, lookup).original, out);
  assert.throws(() => materials.begin(cap, { request: inputs.request, plan: inputs.plan }));
});
let current;
check('separate actual collector reads committed private local graph', () => {
  current = materials.readCurrent(controller.host.collectorCapability); assert(current);
  assert.throws(() => materials.readCurrent(cap));
});
check('original R2 NUL logical schemas remain exact bytes in real local role rule parents', () => {
  const rules = out.records.filter(x => x.carrierKind === 'role_rule'); assert.equal(rules.length, 2);
  assert(rules.every(x => JSON.parse(x.body.requestRole.schemaDocumentBytes).properties.idempotencyKey.not.pattern.includes('\0')));
});
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin, 'source changed during actual run');
const result = { stage: 'actual_local_route_and_target_integration', ...flags, sourcePins: pins, checks,
  producerScriptSHA256: sha(readFileSync(fileURLToPath(import.meta.url))),
  inputFactorySHA256: sha(readFileSync(resolve(here, '安装材料与父图/显式LOCAL目标材料/create-local-target-input-case.mjs'))),
  targetRecordSchemaDigests: Object.fromEntries(Object.entries(LOCAL_AUTHORITY_TARGET_RECORD_SCHEMAS).map(([kind, schema]) => [kind, hash(schema)])),
  scopeBindingsSchema: LOCAL_AUTHORITY_TARGET_SCOPE_BINDINGS_SCHEMA, targetDecisionSchema: LOCAL_TARGET_DECISION_SCHEMA,
  actualOriginObservation: origin, actualInputObjects: inputs.inspectCreatedObjects(), actualInputRequest: inputs.request,
  actualInputPlan: inputs.plan, rootRouteConfiguration: f.signConfiguration(c), routePublication, targetDecisions: decisions,
  targetPublication: out, currentLocalGraph: current, actualRouteIntegrated: true, actualParentGateIntegrated: true,
  completeCurrentIAMQualified: false, ordinaryPurchaseSubmitAuthorized: false, enterpriseBusinessExecution: false,
  privateKeyHandling: f.privateKeyHandling };
const path = resolve(here, 'actual-route-targets-' + randomUUID() + '.json');
writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, actualTargetRecords: out.records.length, actualTargetOwnerDecisions: decisions.length, outputPath: path }));
