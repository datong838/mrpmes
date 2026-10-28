// Actual signed LOCAL sources and current actor, without verifier side effects.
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
export async function createActualCurrentActorFixture() {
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
