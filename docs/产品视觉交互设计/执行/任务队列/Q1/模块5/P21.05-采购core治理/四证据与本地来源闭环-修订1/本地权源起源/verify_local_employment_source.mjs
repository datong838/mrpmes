import assert from 'node:assert/strict';
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { freshIdentity } from '../../../../../总负责人独立审查/Q1本地首路线实际接合/原子安装与恢复/freshIdentity.mjs';
import { openLocalAuthorityIdentitySource, readLocalAuthorityIdentityWitness } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentitySource.js';
import { openLocalAuthorityEmploymentSource, LOCAL_EMPLOYMENT_SOURCE_SCHEMA } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityEmploymentSource.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
const here = dirname(fileURLToPath(import.meta.url)), sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const code = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityEmploymentSource.js'), pin = sha(readFileSync(code));
async function fixture(mutate = () => {}) {
  const f = freshIdentity(); let time = f.at, onClock = null;
  const identity = await openLocalAuthorityIdentitySource(f.identityOptions(() => time));
  const cp = identity.host.identityControlPlane; cp.host.installIdentity(cp.host.installationCapability);
  const witness = identity.host.mintWitness(cp.host.installationCapability).witness, view = readLocalAuthorityIdentityWitness(witness, 'bounded_genesis_identity_source');
  const c = { namespace: 'LOCAL-CURRENT-EMPLOYMENT-SOURCE.1', namespaceId: randomUUID(), tenantId: f.tenantId,
    implementationSHA256: pin, schemaDigest: hash(LOCAL_EMPLOYMENT_SOURCE_SCHEMA), identityReadViewId: view.readViewId, identityRowsDigest: view.rowsDigest,
    validFrom: f.at, validUntil: f.until, assignments: f.owners.map(o => ({ id: randomUUID(), tenantId: f.tenantId, actorId: o.principalId,
      employeeId: o.employeeId, departmentId: f.departmentId, positionId: f.positionId, legalEntityId: f.legalId, siteId: f.siteId,
      validFrom: f.at, validUntil: '2026-10-28T05:00:10.000001Z' })),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  mutate(c, f);
  const options = { signedConfiguration: f.signConfiguration(c), trustedRootPublicKeySpkiBase64: f.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pin, identityWitness: witness, now: () => { onClock?.(); return time; } };
  return { f, c, options, cp, setTime: t => { time = t; }, onClock: fn => { onClock = fn; } };
}
const checks = [], artifacts = {};
const pass = name => checks.push({ name, passed: true });
const x = await fixture(), s = await openLocalAuthorityEmploymentSource(x.options), cap = s.host.collectorCapability;
const read = s.reader.readCurrent(cap); assert.equal(read.totalCount, 2); assert.equal(hash(read.rows), read.rowSetDigest);
assert.equal(read.localEmploymentFactsVerified, true); assert.equal(read.authorityDecisionProduced, false); pass('two signed employment facts resolve real account/employee/department/position/site/legal parents');
artifacts.initial = read; artifacts.inspection = s.host.inspect();
assert.throws(() => s.reader.readCurrent({})); pass('copied collector identity rejected');
s.host.revokeAssignment(s.host.managementCapability, read.rows[0].id);
const next = s.reader.readCurrent(cap); assert.equal(next.totalCount, 1); assert.equal(next.sourceEpoch, '2'); pass('actual retirement changes current rows and epoch');
await assert.rejects(openLocalAuthorityEmploymentSource(x.options), /already_initialized/u); pass('same signed origin cannot replay after withdrawal');
x.setTime('2026-10-28T05:00:10.000001Z'); assert.equal(s.reader.readCurrent(cap).totalCount, 0); pass('half-open employment end excludes current fact at exact boundary');
const future = await fixture(c => { c.assignments[1].validFrom = '2026-10-28T05:00:05.000001Z'; });
const fs = await openLocalAuthorityEmploymentSource(future.options), fr = fs.reader.readCurrent(fs.host.collectorCapability);
assert.equal(fr.totalCount, 1); assert.equal(fr.earliestExpiry, '2026-10-28T05:00:05.000001Z'); pass('future activation bounds source frame before current expiry');
for (const [name, mutate] of [
  ['missing actual position', c => { c.assignments[0].positionId = randomUUID(); }],
  ['account employee mismatch', c => { c.assignments[0].employeeId = c.assignments[1].employeeId; }],
  ['cross tenant fact', c => { c.assignments[0].tenantId = randomUUID(); }],
  ['casefold duplicate UUID', c => { c.assignments[1].id = c.assignments[0].id.toUpperCase(); }],
  ['UUID final newline', c => { c.assignments[0].positionId += '\n'; }],
]) { const bad = await fixture(mutate); await assert.rejects(openLocalAuthorityEmploymentSource(bad.options)); pass(name + ' rejected'); }
const closed = await fixture(), cs = await openLocalAuthorityEmploymentSource(closed.options);
closed.onClock(() => cs.host.close(cs.host.managementCapability)); assert.throws(() => cs.reader.readCurrent(cs.host.collectorCapability)); pass('same-call clock close rejects current observation');
const revoked = await fixture(), rs = await openLocalAuthorityEmploymentSource(revoked.options);
revoked.onClock(() => revoked.cp.host.revokeAnchor()); assert.throws(() => rs.reader.readCurrent(rs.host.collectorCapability)); pass('same-call clock identity revocation rejects current observation');
assert.equal(sha(readFileSync(code)), pin);
const output = resolve(here, 'local-employment-source-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourceSHA256: pin, schema: LOCAL_EMPLOYMENT_SOURCE_SCHEMA, checks, artifacts,
  limits: ['signed synthetic LOCAL facts only', 'not native employment_assignment 837/841', 'not enterprise verification', 'not combined seven-source authorization or business writer'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, output }));
