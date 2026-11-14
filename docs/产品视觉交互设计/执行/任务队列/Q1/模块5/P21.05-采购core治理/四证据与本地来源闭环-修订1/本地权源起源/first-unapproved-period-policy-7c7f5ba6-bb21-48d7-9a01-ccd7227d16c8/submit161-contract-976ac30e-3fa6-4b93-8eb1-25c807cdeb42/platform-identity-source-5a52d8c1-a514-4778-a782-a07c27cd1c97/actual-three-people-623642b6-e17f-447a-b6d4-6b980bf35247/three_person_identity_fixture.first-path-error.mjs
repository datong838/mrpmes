// OFFLINE signing/verification tool. Private key material is written only to
// a mode-0600 temporary directory outside the project, never to this evidence.
import assert from 'node:assert/strict';
import { generateKeyPairSync, sign, createHash, randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync, mkdtempSync, statSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import catalog from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityIdentityCatalog.json' with { type: 'json' };
import { openLocalAuthorityIdentityControlPlane } from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityIdentity.js';
import { coreCanonical } from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex');
const codePath = resolve(here, 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityIdentity.js');
const implementationSHA256 = sha(readFileSync(codePath)), catalogSHA256 = sha(coreCanonical(catalog));
const keyDirectory = mkdtempSync('/tmp/mes5-local-identity-signing-'), keyModes = [];
function key(name) {
  const pair = generateKeyPairSync('ed25519');
  const path = resolve(keyDirectory, name + '.private.pk8');
  writeFileSync(path, pair.privateKey.export({ format: 'der', type: 'pkcs8' }), { mode: 0o600, flag: 'wx' });
  keyModes.push({ name, mode: (statSync(path).mode & 0o777).toString(8) });
  return { privateKey: pair.privateKey, publicKeySpkiBase64: pair.publicKey.export({ format: 'der', type: 'spki' }).toString('base64') };
}
const rootKey = key('local-root'), ownerKeys = [key('owner-a'), key('owner-b'), key('owner-c')];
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

// Offline fixture only. Signing closures retain keys outside application code.
export const offlineIdentityFixture = Object.freeze({
  at, until, tenantId, provisionerId, siteId, departmentId, positionId, legalId,
  owners: owners.map(({principalId, employeeId, identitySubject, publicKeySpkiBase64}) => ({principalId, employeeId, identitySubject, publicKeySpkiBase64})),
  identityEnvelope: envelope, publicRootKeySpkiBase64: rootKey.publicKeySpkiBase64,
  identityOptions: now => ({ signedConfiguration: envelope, trustedRootPublicKeySpkiBase64: rootKey.publicKeySpkiBase64, expectedImplementationSHA256: implementationSHA256, now }),
  signConfiguration: configuration => signed(configuration),
  signOwner: (principalId, body) => { const owner = owners.find(o => o.principalId === principalId); assert(owner); return sign(null, Buffer.from(coreCanonical(body)), ownerKeys[owner.index].privateKey).toString('base64'); },
  privateKeyHandling: { outsideProjectOnly: true, materialIncluded: false, fileModes: keyModes },
});
