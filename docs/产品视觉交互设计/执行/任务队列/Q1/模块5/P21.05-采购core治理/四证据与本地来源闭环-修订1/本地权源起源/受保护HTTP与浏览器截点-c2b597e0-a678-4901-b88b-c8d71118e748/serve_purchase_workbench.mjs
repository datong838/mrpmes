import { createActualPurchaseWriteFixture } from './create_actual_purchase_write_fixture.mjs';
import { startPurchaseWorkbenchHost } from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseWorkbenchHost.mjs';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url));
const src = resolve(here, '../../../../../../../交互原型/src/domains/configurationGovernance');
export async function bootstrapWorkbench() {
  const f = await createActualPurchaseWriteFixture(), actorCase = f.f.x, root = actorCase.f.x.f;
  const sourceNames = ['coreLocalPurchaseWritePlan.js', 'coreLocalPurchaseFourEvidence.js', 'coreLocalPurchaseWriteCodec.js', 'coreLocalPurchaseWriteCatalog.json',
    'coreLocalEvidenceStore.js', 'coreLocalPurchaseAuthorizationIssuer.js', 'coreLocalPurchaseReferenceSource.js', 'coreLocalAuthorityCurrentFrame.js',
    'coreLocalAuthoritySemanticSource.js', 'coreLocalAuthorityEmploymentSource.js', 'coreLocalAuthorityGenesisRoute.js', 'coreLocalAuthorityTargetMaterials.js',
    'corePurchaseRoleRegistry.js', 'corePurchaseWorkbenchHost.mjs'];
  const identity = actorCase.f.x.x.identity.rows;
  const account = identity.find(r => r.table === 'user_account' && r.row.id === actorCase.context.actorId).row;
  const site = identity.find(r => r.table === 'site' && r.row.id === actorCase.context.siteId).row;
  return { writer: f.writer, issuer: f.issuer, references: f.f.source, common: actorCase.common, context: actorCase.context,
    sourceParameters: actorCase.f.parameters, registration: actorCase.f.x.registry.inspectLocalRegistry(),
    signConfiguration: root.signConfiguration, publicRoot: root.publicRootKeySpkiBase64,
    template: f.f.logical.originalBusiness, priceUomId: f.f.ids.price, actorLabel: account.display_name, siteLabel: site.name,
    fourImplementationSHA256: createHash('sha256').update(readFileSync(resolve(src, 'coreLocalPurchaseFourEvidence.js'))).digest('hex'),
    sourceFiles: Object.fromEntries(sourceNames.map(name => [name, resolve(src, name)])) };
}
export const htmlPath = resolve(src, 'purchaseWorkbench.html');
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const host = await startPurchaseWorkbenchHost({ bootstrap: bootstrapWorkbench, htmlPath, port: Number(process.env.M5_WORKBENCH_PORT || '8796') });
  console.log(JSON.stringify({ status: 'ready', url: host.url, instanceId: host.instanceId, scope: 'isolated synthetic LOCAL preview; no sharedApp/HMR/SQL' }));
  process.once('SIGTERM', () => { host.close().then(() => process.exit(0)); });
  process.once('SIGINT', () => { host.close().then(() => process.exit(0)); });
}
