import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createCurrentSourcesFixture } from './create_actual_current_sources_fixture.mjs';
import { openLocalAuthorityEmploymentSource, LOCAL_EMPLOYMENT_SOURCE_SCHEMA } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityEmploymentSource.js';
import { createLocalAuthorityCurrentFrame } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityEmploymentSource.js', 'coreLocalAuthorityCurrentFrame.js', 'coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
async function setup() {
  const f = await createCurrentSourcesFixture(), x = f.x, identity = x.x.identity;
  const c = { namespace: 'LOCAL-CURRENT-EMPLOYMENT-SOURCE.1', namespaceId: randomUUID(), tenantId: x.f.tenantId,
    implementationSHA256: pins['coreLocalAuthorityEmploymentSource.js'], schemaDigest: hash(LOCAL_EMPLOYMENT_SOURCE_SCHEMA),
    identityReadViewId: identity.readViewId, identityRowsDigest: identity.rowsDigest, validFrom: x.f.at, validUntil: x.f.until,
    assignments: x.f.owners.map(o => ({ id: randomUUID(), tenantId: x.f.tenantId, actorId: o.principalId, employeeId: o.employeeId,
      departmentId: x.f.departmentId, positionId: x.f.positionId, legalEntityId: x.f.legalId, siteId: x.f.siteId,
      validFrom: x.f.at, validUntil: '2026-10-28T05:00:10.000001Z' })),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  const employment = await openLocalAuthorityEmploymentSource({ signedConfiguration: x.f.signConfiguration(c),
    trustedRootPublicKeySpkiBase64: x.f.publicRootKeySpkiBase64, expectedImplementationSHA256: pins['coreLocalAuthorityEmploymentSource.js'],
    identityWitness: x.x.witness, now: x.settings.clock });
  const common = createLocalAuthorityCurrentFrame({ semanticSource: f.service, employmentSource: employment });
  const context = { actorId: x.f.owners[0].principalId, departmentId: x.f.departmentId, positionId: x.f.positionId, legalEntityId: x.f.legalId, siteId: x.f.siteId };
  return { f, employment, common, context, c };
}
const checks = [], artifacts = {}; const pass = name => checks.push({ name, passed: true });
const normal = await setup(), cap = normal.common.host.collectorCapability;
let measuredReaderCalls = 0; normal.f.setReaderHook(() => { measuredReaderCalls++; });
const result = normal.common.reader.collect(cap, normal.f.parameters, normal.context);
normal.f.setReaderHook(null); assert(measuredReaderCalls > 0);
assert.equal(result.observation.sets.organization.length, 13); assert.equal(result.observation.localEmploymentContextVerified, true);
assert.equal(result.observation.authorityDecisionProduced, false); assert.equal(result.observation.earliestExpiry, '2026-10-28T05:00:10.000001Z');
pass('actual seven collections plus two signed current employment facts form one bounded actor frame');
artifacts.normal = result.observation;
assert.equal(normal.common.reader.readOriginal(cap, result.frame).kind, 'immutable_historical_observation');
assert.throws(() => normal.common.reader.readOriginal(cap, {})); pass('original common frame requires actual opaque token');
assert.throws(() => normal.common.reader.collect(cap, normal.f.parameters, { ...normal.context, positionId: randomUUID() }));
pass('directory context cannot replace exact explicit employment fact');
for (const mode of ['retire', 'close', 'expire', 'route']) {
  const x = await setup(); let called = false, calls = 0;
  x.f.setReaderHook(() => { if (++calls !== measuredReaderCalls) return; called = true;
    if (mode === 'retire') x.employment.host.revokeAssignment(x.employment.host.managementCapability, x.c.assignments[0].id);
    else if (mode === 'close') x.employment.host.close(x.employment.host.managementCapability);
    else if (mode === 'expire') x.f.x.setTime('2026-10-28T05:00:10.000001Z');
    else x.f.x.controller.host.revoke();
  });
  assert.throws(() => x.common.reader.collect(x.common.host.collectorCapability, x.f.parameters, x.context)); assert(called);
  assert.equal(calls, measuredReaderCalls);
  pass('last measured semantic reader callback ' + mode + ' rejects same composed actor frame');
}
for (const [name, pin] of Object.entries(pins)) assert.equal(sha(readFileSync(resolve(src, name))), pin);
const output = resolve(here, 'current-common-frame-' + randomUUID() + '.json');
writeFileSync(output, JSON.stringify({ sourcePins: pins, measuredReaderCalls, checks, artifacts,
  limits: ['owned LOCAL source universe only', 'no IAM allow or enterprise qualification', 'no four evidence issuer yet', 'no procurement B/R writer yet'] }, null, 2) + '\n', { flag: 'wx' });
console.log(JSON.stringify({ checks: checks.length, output }));
