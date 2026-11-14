// OFFLINE signing/verification tool. Private key material is written only to
// a mode-0600 temporary directory outside the project, never to this evidence.
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, createHash, randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync, mkdtempSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import catalog from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentityCatalog.json' with { type: 'json' };
import { openLocalAuthorityIdentityControlPlane } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentity.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex');
const codePath = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentity.js');
const implementationSHA256 = sha(readFileSync(codePath)), catalogSHA256 = sha(coreCanonical(catalog));
const keyDirectory = mkdtempSync('/tmp/mes5-local-identity-signing-'), keyModes = [];
function key(name) {
  const pair = generateKeyPairSync('ed25519');
  const path = resolve(keyDirectory, name + '.private.pk8');
  writeFileSync(path, pair.privateKey.export({ format: 'der', type: 'pkcs8' }), { mode: 0o600, flag: 'wx' });
  keyModes.push({ name, mode: (statSync(path).mode & 0o777).toString(8) });
  return { privateKey: pair.privateKey, publicKeySpkiBase64: pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64') };
}
const rootKey = key('local-root'), ownerKeys = [key('owner-a'), key('owner-b')];
const tenantId = randomUUID(), provisionerId = randomUUID(), siteId = randomUUID(), departmentId = randomUUID(), positionId = randomUUID(), legalId = randomUUID();
const at = '2026-10-28T05:00:00.000001Z', until = '2026-10-28T05:10:00.000001Z';
const owners = ownerKeys.map((k, n) => ({ principalId: randomUUID(), employeeId: randomUUID(),
  identitySubject: 'local-person:' + randomUUID(), publicKeySpkiBase64: k.publicKeySpkiBase64, index: n }));
const rootAudit = { created_at: at, updated_at: at, row_version: '1' };
const raw = [];
const add = (table, row) => raw.push({ table, row });
add('platform_tenant', { id: tenantId, code: 'LOCAL-DEMO', state: 'active', created_at: at, lifecycle_version: '1' });
add('tenant', { id: tenantId, ...rootAudit, code: 'LOCAL-DEMO', name: 'LOCAL 合成演示租户', timezone: 'Asia/Shanghai', status: 'active' });
add('site', { id: siteId, tenant_id: tenantId, ...rootAudit, code: 'LOCAL-SITE', name: 'LOCAL 演示站点', timezone: 'Asia/Shanghai', status: 'active' });
add('department', { id: departmentId, tenant_id: tenantId, ...rootAudit, site_id: siteId, parent_id: null, code: 'LOCAL-DEPT', name: 'LOCAL 演示部门', status: 'active' });
add('position', { id: positionId, tenant_id: tenantId, ...rootAudit, code: 'LOCAL-OWNER', revision_no: 1,
  name: 'LOCAL 所有者身份演示', department_id: departmentId, base_salary: null, standard_minutes: null, status: 'active' });
for (const o of owners) {
  add('employee', { id: o.employeeId, tenant_id: tenantId, ...rootAudit, code: 'LOCAL-OWNER-' + o.index,
    name: 'LOCAL 合成人物' + o.index, department_id: departmentId, hired_on: null, left_on: null, status: 'active' });
  add('user_account', { id: o.principalId, tenant_id: tenantId, ...rootAudit, login_name: 'local.owner.' + o.index,
    display_name: 'LOCAL 所有者' + o.index, employee_id: o.employeeId, identity_subject: o.identitySubject, status: 'active' });
}
add('user_account', { id: provisionerId, tenant_id: tenantId, ...rootAudit, login_name: 'local.provisioner',
  display_name: 'LOCAL 起源安装服务', employee_id: null, identity_subject: 'local-service:' + randomUUID(), status: 'active' });
add('legal_entity', { id: legalId, tenant_id: tenantId, created_at: at, created_by: provisionerId, version: '1', status: 'active',
  code: 'LOCAL-LEGAL', name: 'LOCAL 合成法人', tax_id: null, functional_currency: 'CNY' });
const plan = { tenantId, provisionerId, rows: raw };
const configuration = { configurationVersion: 'LOCAL-AUTHORITY-IDENTITY-SETUP.1', profile: catalog.profile,
  stage: 'identity_setup_only', modelSha256: Object.values(catalog.sourcePins)[0], catalogCanonicalSha256: catalogSHA256,
  implementationSha256: implementationSHA256, validFrom: at, validUntil: until, nonce: randomUUID(),
  intentDigest: sha(coreCanonical(plan)), identityPlan: plan,
  owners: owners.map(({ principalId, identitySubject, publicKeySpkiBase64 }) => ({ principalId, identitySubject, publicKeySpkiBase64 })),
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
function signed(c) { return { configuration: c, signatureBase64: sign(null, Buffer.from(coreCanonical(c)), rootKey.privateKey).toString('base64') }; }
const envelope = signed(configuration);
writeFileSync(resolve(keyDirectory, 'signed-configuration.json'), JSON.stringify(envelope, null, 2) + '\n', { mode: 0o600, flag: 'wx' });
writeFileSync(resolve(keyDirectory, 'trusted-root-public.spki.base64'), rootKey.publicKeySpkiBase64, { mode: 0o600, flag: 'wx' });
const clone = x => JSON.parse(JSON.stringify(x));
let clock = at;
const open = (e = envelope, root = rootKey.publicKeySpkiBase64) => openLocalAuthorityIdentityControlPlane({ signedConfiguration: e,
  trustedRootPublicKeySpkiBase64: root, expectedImplementationSHA256: implementationSHA256, now: () => clock });
const checks = [], cp = await open();
async function check(name, fn) { await fn(); checks.push({ name, passed: true }); }
await check('eight actual complete identity tables atomically created with every original FK checked', () => {
  assert.equal(cp.host.installIdentity(cp.host.installationCapability).status, 'installed');
  const audit = cp.host.inspectAudit(); assert.equal(Object.keys(audit.rows).length, 8);
  assert.equal(Object.values(audit.rows).flat().length, 11);
  assert(audit.events.find(e => e.kind === 'identity_setup_atomically_installed').foreignKeysChecked > 0);
  assert.equal(audit.roleOrBusinessGrantCreated, false); assert.equal(audit.auth416GenesisExecuted, false);
});
await check('collector reads actual local rows and exact terminal counts, not a guessed empty set', () => {
  for (const table of catalog.tableOrder) { const page = cp.reader.readTable(cp.host.collectorCapability, table);
    assert.equal(page.status, 'available'); assert.equal(page.rows.length, page.totalCount); assert.equal(page.terminalCursor, null);
    page.rows.forEach((row, n) => assert.equal(coreCanonical(row), page.rowBytes[n])); }
  assert.equal(cp.reader.readTable(cp.host.collectorCapability, 'purchase_request').status, 'unavailable');
});
await check('clone and wrong-purpose capability do not install or read', () => {
  assert.equal(cp.host.installIdentity({}).status, 'unavailable');
  assert.equal(cp.host.installIdentity(cp.host.collectorCapability).status, 'unavailable');
  assert.equal(cp.reader.readTable(cp.host.installationCapability, 'tenant').status, 'unavailable');
  assert.equal(cp.reader.readTable({}, 'tenant').status, 'unavailable');
});
await check('same nonce and intent returns the original identity state without duplicate creation', () => {
  const a = cp.host.inspectAudit(); assert.equal(cp.host.installIdentity(cp.host.installationCapability).status, 'already_installed');
  assert.deepEqual(cp.host.inspectAudit(), a);
});
function statementsFor(c = configuration) {
  return owners.map((o, n) => {
    const statement = { schemaVersion: 'LOCAL-IDENTITY-OWNER-ATTESTATION.1', profile: c.profile, stage: c.stage,
      tenantId: c.identityPlan.tenantId, principalId: o.principalId, identitySubject: o.identitySubject,
      nonce: c.nonce, identityIntentDigest: c.intentDigest, validFrom: c.validFrom, validUntil: c.validUntil,
      localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
    return { statement, signatureBase64: sign(null, Buffer.from(coreCanonical(statement)), ownerKeys[n].privateKey).toString('base64') };
  });
}
const statements = statementsFor(); let verified;
await check('two distinct actual local owner signatures verify only their identity-stage purpose', async () => {
  verified = await cp.host.verifyIdentityOwnerStatements(cp.host.installationCapability, statements);
  assert.equal(verified.status, 'verified'); assert.equal(verified.enterpriseOwnershipVerified, false);
  assert.equal(verified.productionExecutionAuthorized, false);
  assert(verified.reason.includes('not_role_approval_or_bootstrap_owner_proof'));
});
await check('same owner statement repeated cannot count as independent people', async () => {
  assert.equal((await cp.host.verifyIdentityOwnerStatements(cp.host.installationCapability, [statements[0], statements[0]])).status, 'rejected');
});
await check('signature cannot authorize a changed nonce or tenant', async () => {
  for (const key of ['nonce', 'tenantId']) { const bad = clone(statements); bad[0].statement[key] = randomUUID();
    assert.equal((await cp.host.verifyIdentityOwnerStatements(cp.host.installationCapability, bad)).status, 'rejected'); }
});
await check('caller unsigned same-shape root and untrusted public root are rejected', async () => {
  const bad = clone(envelope); bad.configuration.nonce = randomUUID(); await assert.rejects(() => open(bad));
  await assert.rejects(() => open(envelope, ownerKeys[0].publicKeySpkiBase64));
});
await check('root signature does not permit a purchase table or arbitrary installation extension', async () => {
  const c = clone(configuration); c.identityPlan.rows.push({ table: 'purchase_request', row: {} }); c.intentDigest = sha(coreCanonical(c.identityPlan));
  await assert.rejects(() => open(signed(c)));
});
await check('actual missing creator or parent is rejected even when root signed the plan', async () => {
  for (const [table, field] of [['legal_entity', 'created_by'], ['employee', 'department_id']]) {
    const c = clone(configuration); c.identityPlan.rows.find(x => x.table === table).row[field] = randomUUID(); c.intentDigest = sha(coreCanonical(c.identityPlan));
    await assert.rejects(() => open(signed(c)));
  }
});
await check('same natural person through two accounts cannot satisfy independent ownership', async () => {
  const c = clone(configuration); c.owners[1].identitySubject = c.owners[0].identitySubject;
  c.identityPlan.rows.find(x => x.table === 'user_account' && x.row.id === c.owners[1].principalId).row.identity_subject = c.owners[0].identitySubject;
  c.intentDigest = sha(coreCanonical(c.identityPlan)); await assert.rejects(() => open(signed(c)));
});
await check('two owner labels cannot reuse a single signing key', async () => {
  const c = clone(configuration); c.owners[1].publicKeySpkiBase64 = c.owners[0].publicKeySpkiBase64; await assert.rejects(() => open(signed(c)));
});
await check('capability from another real control plane cannot read this installed source', async () => {
  const other = await open(); assert.equal(other.host.installIdentity(cp.host.installationCapability).status, 'unavailable');
  assert.equal(cp.reader.readTable(other.host.collectorCapability, 'tenant').status, 'unavailable');
});
await check('earliest exact expiry denies new collector access', () => {
  clock = until; assert.equal(cp.reader.readTable(cp.host.collectorCapability, 'tenant').status, 'unavailable'); clock = at;
});
// Use a fresh clock instance for revocation; do not move the earlier instance
// backwards merely to restore its authority after the expiry test.
let revocationClock = at;
const revocable = await openLocalAuthorityIdentityControlPlane({ signedConfiguration: envelope,
  trustedRootPublicKeySpkiBase64: rootKey.publicKeySpkiBase64, expectedImplementationSHA256: implementationSHA256, now: () => revocationClock });
assert.equal(revocable.host.installIdentity(revocable.host.installationCapability).status, 'installed');
await check('anchor revocation denies old collector and installation tokens', () => {
  revocable.host.revokeAnchor();
  assert.equal(revocable.reader.readTable(revocable.host.collectorCapability, 'tenant').status, 'unavailable');
  assert.equal(revocable.host.installIdentity(revocable.host.installationCapability).status, 'unavailable');
});
await check('no private key material is included in signed configuration or exported audit', () => {
  assert(keyModes.every(x => x.mode === '600'));
  const all = JSON.stringify({ envelope, audit: revocable.host.inspectAudit(), statements });
  for (const k of [rootKey, ...ownerKeys]) {
    const secret = k.privateKey.export({ type: 'pkcs8', format: 'der' }).toString('base64'); assert(!all.includes(secret));
  }
});
assert.equal(sha(readFileSync(codePath)), implementationSHA256);
const output = { profile: catalog.profile, stage: 'identity_setup_only',
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false,
  controlledCaseClockUTC6: at, actualRunId: randomUUID(), implementationSHA256, catalogCanonicalSHA256: catalogSHA256,
  checks, publicRootKeySpkiBase64: rootKey.publicKeySpkiBase64, signedConfiguration: envelope, ownerStatements: statements,
  verification: verified, installedIdentityAudit: cp.host.inspectAudit(), revokedIdentityAudit: revocable.host.inspectAudit(),
  privateKeyHandling: { outsideProjectOnly: true, privateKeyMaterialIncluded: false, fileModes: keyModes },
  auth416GenesisExecuted: false, businessPrivilegeCreated: false };
const path = resolve(here, `local-identity-setup-${output.actualRunId}.json`);
writeFileSync(path, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, actualIdentityRows: 11, actualIndependentSignaturesVerified: 2,
  auth416GenesisExecuted: false, businessPrivilegeCreated: false, outputPath: path }));
