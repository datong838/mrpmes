// Actual signed LOCAL write plan and four-material producer.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseWriteFixture } from './create_actual_purchase_write_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { openLocalPurchaseFourEvidence, assertActualLocalPurchaseFourEvidenceAt, LOCAL_PURCHASE_FOUR_PROFILE, LOCAL_PURCHASE_FOUR_SCHEMAS } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseFourEvidence.js';
import { qualifyActualLocalPurchaseWritePlan } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseWritePlan.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseFourEvidence.js', 'coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalEvidenceStore.js', 'coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalPurchaseReferenceSource.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
export async function createActualPurchaseFourFixture() {
  const f = await createActualPurchaseWriteFixture(), prepared = f.writer.reader.prepare(f.owner, f.input), root = f.f.x.f.x.f;
  const c = { namespace: 'LOCAL-PURCHASE-FOUR-EVIDENCE.1', namespaceId: randomUUID(), tenantId: prepared.observation.tenantId,
    writerNamespaceId: prepared.observation.namespaceId, implementationSHA256: pins[names[0]], profileDigest: hash(LOCAL_PURCHASE_FOUR_PROFILE),
    schemaDigests: Object.fromEntries(Object.entries(LOCAL_PURCHASE_FOUR_SCHEMAS).map(([code, s]) => [code, hash(s)])),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let failAfter = null, onAllocate = null, allocations = 0;
  const options = { signedConfiguration: root.signConfiguration(c), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins[names[0]], writePlanService: f.writer, writePlanToken: prepared.token,
    allocateId: () => { allocations++; onAllocate?.(); if (failAfter !== null && --failAfter < 0) throw Error('ACTUAL_TEST_ALLOCATION_FAILURE'); return randomUUID(); } };
  const producer = await openLocalPurchaseFourEvidence(options);
  return { f, prepared, producer, options, allocations: () => allocations, failAfter: n => { failAfter = n; }, onAllocate: f => { onAllocate = f; } };
}
