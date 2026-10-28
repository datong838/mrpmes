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
async function scenario(phase, revokeAt = null) {
  const x = await createScopeRepairFixture();
  let currentPhase = phase === 'begin' ? 'begin' : 'idle', postVerify = false, calls = 0, fired = false, installs = 0;
  const clock = () => {
    if (currentPhase === phase && (phase !== 'decide' || postVerify)) {
      calls++; if (calls === revokeAt) { fired = true; x.controller.host.revoke(); }
    }
    return x.settings.clock();
  };
  const gate = { ...x.settings.gate,
    async verifyOwnerDecision(...args) { const result = await x.settings.gate.verifyOwnerDecision(...args); postVerify = true; return result; },
    commitGenesis(handle, claim, install, result) { return x.settings.gate.commitGenesis(handle, claim, () => { installs++; install(); }, result); },
  };
  const m = createLocalAuthorityTargetMaterials({ ...x.settings, gate, clock });
  let token = null, response = null, error = null;
  const signDecision = (target, owner) => {
    const challenge = m.challenge(x.cap, token, target.clientKey, owner.principalId);
    return { targetKey: target.clientKey, principalId: owner.principalId, signature: x.f.signOwner(owner.principalId, challenge) };
  };
  try {
    token = m.begin(x.cap, { request: x.inputs.request, plan: x.inputs.plan });
    if (phase === 'begin') response = { tokenReturned: !!token };
    else if (phase === 'decide') {
      const decision = signDecision(x.inputs.plan.roles[0], x.f.owners[0]); currentPhase = 'decide'; postVerify = false;
      response = await m.decide(x.cap, token, decision);
    } else {
      for (const target of [...x.inputs.plan.roles, ...x.inputs.plan.assignments]) for (const owner of x.f.owners) await m.decide(x.cap, token, signDecision(target, owner));
      calls = 0; currentPhase = 'commit'; response = m.commit(x.cap, token);
    }
  } catch (failure) { error = failure.message; }
  return { phase, calls, fired, revokeAt, installs, response, error, inspect: m.inspect() };
}
const checks = [], cases = [];
for (const phase of ['begin', 'decide', 'commit']) {
  const measured = await scenario(phase); assert.equal(measured.error, null); assert(measured.calls > 0);
  const denied = await scenario(phase, measured.calls);
  assert.equal(denied.fired, true); assert.equal(denied.calls, measured.calls);
  assert.equal(denied.response, null); assert(denied.error); assert.equal(denied.inspect.installed, false); assert.equal(denied.installs, 0);
  if (phase === 'begin') assert.equal(denied.inspect.staged, 0);
  if (phase === 'decide') assert.equal(measured.response.ownerDecisionCount, 1);
  if (phase === 'commit') { assert.equal(measured.installs, 1); assert.equal(measured.response.records.length, 61); }
  cases.push({ phase, measured, denied });
  checks.push({ name: 'actual route revoke at last measured target clock rejects ' + phase + ' without active pointer install', passed: true });
}
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const result = { scope: 'actual late target clock revocation after calibration, independent of callback count constants', sourcePins: pins, checks, cases,
  scriptSHA256: sha(readFileSync(fileURLToPath(import.meta.url))), fixtureSHA256: sha(readFileSync(resolve(here, 'create_scope_repair_fixture.mjs'))),
  localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false, currentCompleteIAMQualified: false };
const path = resolve(here, 'final-adoption-fence-' + randomUUID() + '.json');
writeFileSync(path, JSON.stringify(result, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, calibrationAndFailureCases: cases.length * 2, outputPath: path }));
