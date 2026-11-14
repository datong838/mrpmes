// Actual LOCAL test services; derived from preserved first-run author fixture.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createScopeRepairFixture } from './create_scope_repair_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalAuthoritySemanticSource, LOCAL_AUTHORITY_SEMANTIC_SCHEMAS, LOCAL_AUTHORITY_SEMANTIC_QUERIES, LOCAL_AUTHORITY_SEMANTIC_SETS } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthoritySemanticSource.js';
const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
export async function createCurrentSourcesFixture({ shortAssignment = false } = {}) {
  const x = await createScopeRepairFixture({ shortAssignment });
  const m = x.materials, token = m.begin(x.cap, { request: x.inputs.request, plan: x.inputs.plan });
  for (const target of [...x.inputs.plan.roles, ...x.inputs.plan.assignments]) for (const owner of x.f.owners) {
    const challenge = m.challenge(x.cap, token, target.clientKey, owner.principalId);
    await m.decide(x.cap, token, { targetKey: target.clientKey, principalId: owner.principalId, signature: x.f.signOwner(owner.principalId, challenge) });
  }
  m.commit(x.cap, token);
  const base = m.readCurrent(x.controller.host.collectorCapability), identity = x.x.identity;
  const configuration = { configurationVersion: 'LOCAL-CURRENT-AUTHORITY-SOURCE.1', profile: 'LOCAL-AUTHORITY-INCEPTION-PROCUREMENT.1',
    implementationSHA256: pins['coreLocalAuthoritySemanticSource.js'], modelSHA256: identity.modelSHA256, tenantId: x.f.tenantId, namespaceId: randomUUID(),
    targetReceiptId: base.snapshot.original.receiptId, targetSnapshotDigest: base.snapshotDigest, identityReadViewId: identity.readViewId,
    identityRowsDigest: identity.rowsDigest, registryDigest: hash(x.registry.inspectLocalRegistry()), validFrom: x.f.at, validUntil: x.f.until,
    schemaDigests: Object.fromEntries(LOCAL_AUTHORITY_SEMANTIC_SETS.map(s => [s, hash(LOCAL_AUTHORITY_SEMANTIC_SCHEMAS[s])])),
    queryDigests: Object.fromEntries(LOCAL_AUTHORITY_SEMANTIC_SETS.map(s => [s, hash(LOCAL_AUTHORITY_SEMANTIC_QUERIES[s])])),
    auxiliaryOrigins: Object.fromEntries(['denies', 'delegations', 'emergency_grants', 'object_acls'].map(s => [s, { mode: 'new_immutable_owned_origin_collection', initialRows: [] }])),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let onClock = null, onAllocate = null, onReader = null;
  const options = { signedConfiguration: x.f.signConfiguration(configuration), trustedRootPublicKeySpkiBase64: x.f.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalAuthoritySemanticSource.js'], identityWitness: x.x.witness, sourceCapability: x.controller.host.collectorCapability,
    gate: x.controller.gate, readCommittedTargets: cap => { const result = m.readCurrent(cap); onReader?.(); return result; }, readDocument: x.inputs.readDocument, roleRegistry: x.registry,
    now: () => { onClock?.(); return x.settings.clock(); }, allocateId: () => { onAllocate?.(); return randomUUID(); } };
  const service = await openLocalAuthoritySemanticSource(options);
  const parameters = { tenantId: x.f.tenantId, actorId: x.f.owners[0].principalId, entry: x.x.commands[0], purposeCode: 'purchase.draft.author', scope: x.inputs.scope };
  return { x, service, options, parameters, setReaderHook: f => { onReader = f; }, setClockHook: f => { onClock = f; }, setAllocateHook: f => { onAllocate = f; } };
}
