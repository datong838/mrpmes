// Isolated shared-actor variant; original fixture remains read-only.
// Actual signed LOCAL sources/authorization plus private write namespace.
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash, randomUUID } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createActualPurchaseReferenceFixture } from './create_actual_purchase_reference_fixture.mjs';
import { coreCanonical } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js";
import { inspectActualLocalAuthorityCurrentFrame } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js";
import { openLocalPurchaseAuthorizationIssuer, inspectActualLocalPurchaseAuthorizationIssuer, LOCAL_PURCHASE_AUTHORIZATION_PROFILE, LOCAL_PURCHASE_AUTHORIZATION_SCHEMA } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseAuthorizationIssuer.js";
import { inspectActualLocalPurchaseReferenceSource } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseReferenceSource.js";
import { openLocalPurchaseWritePlan, qualifyActualLocalPurchaseWritePlan, LOCAL_PURCHASE_WRITE_PROFILE } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseWritePlan.js";
import { encodePurchasePhysical, auditPurchaseWriteState, assertPurchaseWriteRow } from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseWriteCodec.js";
const here = dirname(fileURLToPath(import.meta.url)), src = "/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance";
const sha = x => createHash('sha256').update(x).digest('hex'), hash = x => sha(coreCanonical(x));
const names = ['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalPurchaseWriteCatalog.json', 'coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalPurchaseReferenceSource.js'];
const pins = Object.fromEntries(names.map(n => [n, sha(readFileSync(resolve(src, n)))]));
export async function createActualPurchaseWriteFixture({actorFixture}={}) {
  const f = await createActualPurchaseReferenceFixture({actorFixture}), actor = f.x.context.actorId, common = f.x.common,
    d = inspectActualLocalAuthorityCurrentFrame(common), r = inspectActualLocalPurchaseReferenceSource(f.source), root = f.x.f.x.f;
  const ac = { namespace: 'LOCAL-PURCHASE-AUTHORIZATION-ISSUER.1', issuerNamespaceId: randomUUID(), tenantId: d.tenantId,
    semanticNamespaceId: d.semanticNamespaceId, employmentNamespaceId: d.employmentNamespaceId,
    implementationSHA256: pins['coreLocalPurchaseAuthorizationIssuer.js'], profileDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_PROFILE), schemaDigest: hash(LOCAL_PURCHASE_AUTHORIZATION_SCHEMA),
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  const issuer = await openLocalPurchaseAuthorizationIssuer({ signedConfiguration: root.signConfiguration(ac), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalPurchaseAuthorizationIssuer.js'], commonFrameService: common });
  const authOwner = issuer.host.openOwner(actor), auth = issuer.client.issue(authOwner, f.capture.frame, f.logical), a = inspectActualLocalPurchaseAuthorizationIssuer(issuer);
  const reference = f.source.reader.resolve(f.source.host.collectorCapability, f.capture.frame, f.logical);
  const wc = { namespace: 'LOCAL-PURCHASE-WRITE-PLAN.1', namespaceId: randomUUID(), tenantId: d.tenantId,
    implementationSHA256: pins['coreLocalPurchaseWritePlan.js'], profileDigest: hash(LOCAL_PURCHASE_WRITE_PROFILE), modelSHA256: LOCAL_PURCHASE_WRITE_PROFILE.modelSHA256,
    semanticNamespaceId: d.semanticNamespaceId, employmentNamespaceId: d.employmentNamespaceId, referenceNamespaceId: r.namespaceId, issuerNamespaceId: a.issuerNamespaceId,
    localSimulationOnly: true, enterpriseOwnershipVerified: false, productionExecutionAuthorized: false };
  let onAllocate = null;
  const options = { signedConfiguration: root.signConfiguration(wc), trustedRootPublicKeySpkiBase64: root.publicRootKeySpkiBase64,
    expectedImplementationSHA256: pins['coreLocalPurchaseWritePlan.js'], commonFrameService: common, referenceSource: f.source, authorizationIssuer: issuer,
    allocateId: () => { onAllocate?.(); return randomUUID(); } };
  const writer = await openLocalPurchaseWritePlan(options), owner = writer.host.openOwner(actor);
  const input = { commonFrame: f.capture.frame, referenceFrame: reference.frame, authorizationOwner: authOwner, authorizationOriginal: auth.original, logicalRequest: f.logical };
  return { f, issuer, writer, owner, input, options, onAllocate: fn => { onAllocate = fn; } };
}
