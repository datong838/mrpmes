// Actual LOCAL source/consumer/issuer test fixture without verifier execution.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID, generateKeyPairSync } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualCurrentActorFixture } from './create_actual_current_actor_fixture.mjs';
import { coreCanonical } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import { inspectActualLocalAuthorityCurrentFrame } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js';
import { openLocalPurchaseAuthorizationIssuer, LOCAL_PURCHASE_AUTHORIZATION_PROFILE, LOCAL_PURCHASE_AUTHORIZATION_SCHEMA } from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseAuthorizationIssuer.js';
const here = dirname(fileURLToPath(import.meta.url)), src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalAuthorityCurrentFrame.js', 'coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityEmploymentSource.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
export async function createActualAuthorizationIssuerFixture() {
  const f = await createActualCurrentActorFixture(), d = inspectActualLocalAuthorityCurrentFrame(f.common), x = f.f.x;
  const c = { namespace: 'LOCAL-PURCHASE-AUTHORIZATION-ISSUER.1', issuerNamespaceId: randomUUID(), tenantId: d.tenantId,
    semanticNamespaceId: d.semanticNamespaceId, employmentNamespaceId: d.employmentNamespaceId,
    implementationSHA256: pins[names[0]], profileDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_PROFILE), schemaDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_SCHEMA),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let onAllocate = null;
  const options = { signedConfiguration: x.f.signConfiguration(c), trustedRootPublicKeySpkiBase64: x.f.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins[names[0]], commonFrameService: f.common, allocateId: () => { onAllocate?.(); return randomUUID(); } };
  const issuer = await openLocalPurchaseAuthorizationIssuer(options), owner = issuer.host.openOwner(f.context.actorId);
  const capture = f.common.reader.collect(f.common.host.collectorCapability, f.f.parameters, f.context);
  const logical = { authorRevision: 'Q1-PURCHASE-AUTHOR.local.1', action: 'create', identity: f.f.parameters.entry, idempotencyKey: 'LOCAL-AUTH-' + randomUUID(),
    originalBusiness: { businessDate: '2026-10-28', reason: 'LOCAL 合成采购草稿授权测试', payload: { site: { id: f.context.siteId, expectedVersion: '1' },
      requestedOn: '2026-10-28', draftPolicyRevisionId: randomUUID(), lines: [{ clientLineKey: 'line-1', item: { id: randomUUID(), expectedVersion: '1' },
        purpose: 'office', quantity: { value: '1', uomId: randomUUID() }, neededOn: '2026-10-29', currencyCode: 'CNY', requestedPriceUomId: null }] } } };
  return { f, issuer, owner, capture, logical, options, onAllocate: fn => { onAllocate = fn; } };
}
