import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { openLocalAuthorityIdentitySource, readLocalAuthorityIdentityWitness } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentitySource.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url));
const input = resolve(process.argv[2]);
const fixture = JSON.parse(readFileSync(input));
const sha = b => createHash('sha256').update(b).digest('hex');
const source = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const identityPin = sha(readFileSync(resolve(source, 'coreLocalAuthorityIdentity.js')));
assert.equal(fixture.implementationSHA256, identityPin, 'fixture must bind current unchanged identity implementation');
const purpose = 'bounded_genesis_identity_source', checks = [];
let at = fixture.controlledCaseClockUTC6, hook = () => {};
const options = { signedConfiguration: fixture.signedConfiguration,
  trustedRootPublicKeySpkiBase64: fixture.publicRootKeySpkiBase64,
  expectedImplementationSHA256: identityPin, now: () => { hook(); return at; } };
const open = () => openLocalAuthorityIdentitySource(options);
const s = await open(), cp = s.host.identityControlPlane;
function check(name, run) { run(); checks.push({ name, passed: true }); }
check('uninstalled identity cannot mint a source witness', () => assert.equal(s.host.mintWitness(cp.host.installationCapability).status, 'unavailable'));
assert.equal(cp.host.installIdentity(cp.host.installationCapability).status, 'installed');
check('collector or clone capability cannot mint installer witness', () => {
  assert.equal(s.host.mintWitness(cp.host.collectorCapability).status, 'unavailable');
  assert.equal(s.host.mintWitness({}).status, 'unavailable');
});
const minted = s.host.mintWitness(cp.host.installationCapability), witness = minted.witness;
assert.equal(minted.status, 'available');
let actual;
check('actual eight-table eleven-row source re-read and pinned plan match', () => {
  actual = readLocalAuthorityIdentityWitness(witness, purpose);
  assert.equal(actual.status, 'available'); assert.equal(actual.rows.length, 11); assert.equal(actual.pages.length, 8);
  assert.equal(actual.rowsDigest, sha(coreCanonical(actual.rows)));
  assert.deepEqual([...actual.rows].sort((a,b) => coreCanonical(a).localeCompare(coreCanonical(b))),
    [...fixture.signedConfiguration.configuration.identityPlan.rows].sort((a,b) => coreCanonical(a).localeCompare(coreCanonical(b))));
  assert.equal(actual.roleApprovalProduced, false); assert.equal(actual.auth416GenesisExecuted, false);
});
check('cloned handle, exported rows and wrong purpose cannot substitute capability', () => {
  for (const fake of [{}, JSON.parse(JSON.stringify(witness)), actual, actual.rows]) assert.equal(readLocalAuthorityIdentityWitness(fake, purpose).status, 'unavailable');
  assert.equal(readLocalAuthorityIdentityWitness(witness, 'purchase.submit').status, 'unavailable');
});
const other = await open();
check('another source installation capability cannot mint this source witness', () => assert.equal(s.host.mintWitness(other.host.identityControlPlane.host.installationCapability).status, 'unavailable'));
check('explicit witness revocation rejects previously valid handle', () => {
  s.host.revokeWitness(witness); assert.equal(readLocalAuthorityIdentityWitness(witness, purpose).status, 'unavailable');
});
const w2 = s.host.mintWitness(cp.host.installationCapability).witness;
check('source close invalidates all outstanding witnesses without reviving rows', () => {
  s.host.close(); assert.equal(readLocalAuthorityIdentityWitness(w2, purpose).status, 'unavailable');
  assert.equal(s.host.mintWitness(cp.host.installationCapability).status, 'unavailable');
});
const exp = await open(); exp.host.identityControlPlane.host.installIdentity(exp.host.identityControlPlane.host.installationCapability);
const ew = exp.host.mintWitness(exp.host.identityControlPlane.host.installationCapability).witness;
check('half-open expiry denies live source resolution', () => {
  at = fixture.signedConfiguration.configuration.validUntil;
  assert.equal(readLocalAuthorityIdentityWitness(ew, purpose).status, 'unavailable');
});
at = fixture.controlledCaseClockUTC6;
const rev = await open(); rev.host.identityControlPlane.host.installIdentity(rev.host.identityControlPlane.host.installationCapability);
const rw = rev.host.mintWitness(rev.host.identityControlPlane.host.installationCapability).witness;
check('anchor withdrawal after mint prevents source resolution', () => {
  rev.host.identityControlPlane.host.revokeAnchor(); assert.equal(readLocalAuthorityIdentityWitness(rw, purpose).status, 'unavailable');
});
const mid = await open(); mid.host.identityControlPlane.host.installIdentity(mid.host.identityControlPlane.host.installationCapability);
const mw = mid.host.mintWitness(mid.host.identityControlPlane.host.installationCapability).witness;
check('witness revoked inside collector observation cannot leak a complete result', () => {
  let calls = 0; hook = () => { if (++calls === 5) mid.host.revokeWitness(mw); };
  assert.equal(readLocalAuthorityIdentityWitness(mw, purpose).status, 'unavailable'); hook = () => {};
});
const mutableOptions = { ...options, signedConfiguration: JSON.parse(JSON.stringify(options.signedConfiguration)) };
const opening = openLocalAuthorityIdentitySource(mutableOptions);
mutableOptions.signedConfiguration.configuration.nonce = 'unsigned-replacement';
mutableOptions.signedConfiguration.configuration.identityPlan.provisionerId = randomUUID();
mutableOptions.signedConfiguration.configuration.owners[0].publicKeySpkiBase64 = 'unsigned-key';
const immutable = await opening, ip = immutable.host.identityControlPlane;
ip.host.installIdentity(ip.host.installationCapability);
check('async caller configuration mutation cannot change verified witness provenance', () => {
  const iw = immutable.host.mintWitness(ip.host.installationCapability).witness;
  const read = readLocalAuthorityIdentityWitness(iw, purpose), signed = fixture.signedConfiguration.configuration;
  assert.equal(read.status, 'available'); assert.equal(read.identityNonce, signed.nonce);
  assert.equal(read.provisionerId, signed.identityPlan.provisionerId); assert.deepEqual(read.owners, signed.owners);
});
const closing = await open(), closingCP = closing.host.identityControlPlane;
closingCP.host.installIdentity(closingCP.host.installationCapability);
check('source closure inside mint probe cannot report minted capability', () => {
  hook = () => closing.host.close();
  assert.equal(closing.host.mintWitness(closingCP.host.installationCapability).status, 'unavailable'); hook = () => {};
});
const output = { stage: 'identity_source_witness_only', localSimulationOnly: true, enterpriseOwnershipVerified: false,
  productionExecutionAuthorized: false, inputEvidenceSHA256: sha(readFileSync(input)), identityImplementationSHA256: identityPin,
  sourceImplementationSHA256: sha(readFileSync(resolve(source, 'coreLocalAuthorityIdentitySource.js'))), checks,
  actualSourceObservation: actual, auth416GenesisExecuted: false, roleApprovalProduced: false };
const outputPath = resolve(here, 'identity-source-witness-' + randomUUID() + '.json');
writeFileSync(outputPath, JSON.stringify(output, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, outputPath }));
