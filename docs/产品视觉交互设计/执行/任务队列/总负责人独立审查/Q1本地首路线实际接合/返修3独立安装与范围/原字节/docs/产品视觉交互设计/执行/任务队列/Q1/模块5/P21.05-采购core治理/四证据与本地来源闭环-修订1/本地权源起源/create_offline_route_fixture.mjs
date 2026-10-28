import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { offlineIdentityFixture as f } from './create_offline_identity_fixture.mjs';
import { openLocalAuthorityIdentitySource, readLocalAuthorityIdentityWitness } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityIdentitySource.js';
import { openLocalAuthorityGenesisRoute, LOCAL_GENESIS_ROUTE_SCHEMAS, LOCAL_GENESIS_ROUTE_RUNNERS, localGenesisRouteIntent } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';

const here = dirname(fileURLToPath(import.meta.url)), sha = b => createHash('sha256').update(b).digest('hex'), hash = x => sha(coreCanonical(x));
const code = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityGenesisRoute.js');
const rootDecision = resolve(here, '../../../../../总负责人独立审查/Q1本地权源bootstrap定位/根LOCAL首路线起源采用与执行门.md');
let clock = f.at;
const source = await openLocalAuthorityIdentitySource(f.identityOptions(() => clock));
const cp = source.host.identityControlPlane;
assert.equal(cp.host.installIdentity(cp.host.installationCapability).status, 'installed');
const witness = source.host.mintWitness(cp.host.installationCapability).witness;
const identity = readLocalAuthorityIdentityWitness(witness, 'bounded_genesis_identity_source');
const commands = [
  { command: 'purchase.request.createDraft', unit: 'UNIT515-f431da9ad1840f6387e1d3bb', av: 'AV458-049e95d0a3755c9f0069' },
  { command: 'purchase.request.reviseDraft', unit: 'UNIT515-8b90c72aaf382a7fb7512235', av: 'AV458-c02a25b13c904d7efc97' },
];
const body = { namespace: 'LOCAL-AUTHORITY-GENESIS-ROUTE.1', tenantId: f.tenantId, version: 1, ruleKind: 'approval',
  scope: { tenantId: f.tenantId, siteIds: [f.siteId], legalEntityIds: [f.legalId], departmentIds: [f.departmentId], positionIds: [f.positionId],
    principalIds: f.owners.map(x => x.principalId), targetKinds: ['role', 'assignment'], purposes: ['genesis.role.publish', 'genesis.assignment.grant'],
    authorEntries: commands, authorCapabilities: ['draft', 'read'], validFrom: f.at, validUntil: f.until },
  requiredReviewKinds: ['validation', 'simulation', 'scope'], nodes: f.owners.map((o, i) => ({ stepNo: i + 1, approverRoleId: null,
    principalId: o.principalId, requiredApprovals: 1, condition: { kind: 'always' } })) };
const boundedPlan = { stage: 'route_stage_only_not_auth416_genesis', tenantId: f.tenantId,
  existingPrincipalIds: f.owners.map(x => x.principalId), plannedTargetKinds: ['role', 'assignment'], authorEntries: commands };
const c = { configurationVersion: body.namespace, profile: 'LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1', rootDecisionSHA256: sha(readFileSync(rootDecision)),
  modelSHA256: identity.modelSHA256, implementationSHA256: sha(readFileSync(code)), identityIntentDigest: identity.identityIntentDigest,
  identityReadViewId: identity.readViewId, routeBody: body, nonce: randomUUID(), intentDigest: hash({ boundedPlan, routeBody: body }), planDigest: hash(boundedPlan),
  moduleContractAdmissionDigest: hash({ decision: sha(readFileSync(rootDecision)), routeBody: body, schemas: LOCAL_GENESIS_ROUTE_SCHEMAS, runners: LOCAL_GENESIS_ROUTE_RUNNERS }),
  validFrom: f.at, validUntil: f.until, schemaDigests: Object.fromEntries(Object.values(LOCAL_GENESIS_ROUTE_SCHEMAS).map(s => [s.$id, hash(s)])),
  runnerAdoptions: LOCAL_GENESIS_ROUTE_RUNNERS, localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
c.intentDigest = localGenesisRouteIntent(c);
const clone = x => JSON.parse(JSON.stringify(x));
const options = config => ({ signedConfiguration: f.signConfiguration(config), trustedRootPublicKeySpkiBase64: f.publicRootKeySpkiBase64,
  expectedImplementationSHA256: c.implementationSHA256, identityWitness: witness, boundedPlan, now: () => clock });

export { f, source, cp, witness, identity, commands, body, boundedPlan, c, options, clone };
export const setRouteCaseClock = value => { clock = value; };
