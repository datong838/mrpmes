import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createScopeRepairFixture } from './create_scope_repair_fixture.mjs';
import { createLocalAuthorityTargetMaterials } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityTargetMaterials.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = b => createHash('sha256').update(b).digest('hex');
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const pins = Object.fromEntries(['coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js'].map(n => [n, sha(readFileSync(resolve(src, n)))]));
async function readScenario(revokeAt = null, which = 'route') {
  const x = await createScopeRepairFixture(); let reading = false, calls = 0, fired = false;
  const m = createLocalAuthorityTargetMaterials({ ...x.settings, clock: () => {
    if (reading && ++calls === revokeAt) { fired = true;
      if (which === 'route') x.controller.host.revoke(); else x.x.source.host.identityControlPlane.host.revokeAnchor(); }
    return x.settings.clock();
  } });
  const token = m.begin(x.cap, { request: x.inputs.request, plan: x.inputs.plan });
  for (const target of [...x.inputs.plan.roles, ...x.inputs.plan.assignments]) for (const owner of x.f.owners) {
    const challenge = m.challenge(x.cap, token, target.clientKey, owner.principalId);
    await m.decide(x.cap, token, { targetKey: target.clientKey, principalId: owner.principalId, signature: x.f.signOwner(owner.principalId, challenge) });
  }
  const publication = m.commit(x.cap, token); let response = null, error = null, nextError = null;
  reading = true;
  try { response = m.readCurrent(x.controller.host.collectorCapability); } catch (failure) { error = failure.message; }
  reading = false;
  if (fired) try { m.readCurrent(x.controller.host.collectorCapability); } catch (failure) { nextError = failure.message; }
  return { which, calls, fired, response, error, nextError, publicationRecordCount: publication.records.length, publicationDigest: sha(JSON.stringify(publication)) };
}
const measured = await readScenario(); assert.equal(measured.error, null); assert.equal(measured.response.snapshot.records.length, 61);
assert(measured.calls > 0); const checks = [{ name: 'normal current source returns actual 61 records after final read fence', passed: true }], cases = [];
for (const which of ['route', 'identity']) {
  const denied = await readScenario(measured.calls, which);
  assert.equal(denied.fired, true); assert.equal(denied.calls, measured.calls); assert.equal(denied.response, null);
  assert(denied.error); assert(denied.nextError); assert.equal(denied.publicationRecordCount, 61);
  cases.push(denied); checks.push({ name: 'last measured target clock revokes actual ' + which + ' and same current read is rejected', passed: true });
}
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const result = { scope: 'current read final target callback, actual same-call revocation; committed state remains historical fact', sourcePins: pins,
  measuredTargetClockCount: measured.calls, checks, actualNormalCurrentRead: measured.response, deniedCurrentReads: cases,
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, currentCompleteIAMQualified: false };
const path = resolve(here, 'principal-current-read-fence-' + randomUUID() + '.json');
writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, measuredLastClock: measured.calls, outputPath: path }));
