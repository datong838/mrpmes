// Actual LOCAL test services; derived from preserved first-run author fixture.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createScopeRepairFixture } from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E5%BD%93%E5%89%8D%E5%9B%BE%E6%BA%90%E6%8E%A5%E7%BB%AD/%E6%8E%88%E6%9D%83issuer%E7%8B%AC%E7%AB%8B%E6%A0%B8/actual-split-scope-fixture.mjs';
import { coreCanonical } from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalAuthoritySemanticSource, LOCAL_AUTHORITY_SEMANTIC_SCHEMAS, LOCAL_AUTHORITY_SEMANTIC_QUERIES, LOCAL_AUTHORITY_SEMANTIC_SETS } from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthoritySemanticSource.js';
const here = dirname(fileURLToPath(import.meta.url));
const src = '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';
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
