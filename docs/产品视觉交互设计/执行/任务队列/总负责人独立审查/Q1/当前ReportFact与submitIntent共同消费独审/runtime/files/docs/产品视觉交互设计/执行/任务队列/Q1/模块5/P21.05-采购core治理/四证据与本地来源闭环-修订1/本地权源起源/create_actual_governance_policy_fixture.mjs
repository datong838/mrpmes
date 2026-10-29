import {readFileSync} from 'node:fs';import {createHash,randomUUID} from 'node:crypto';import {dirname,resolve} from 'node:path';import {fileURLToPath} from 'node:url';
import {createActualCurrentActorFixture} from './create_actual_current_actor_fixture.mjs';
import {coreCanonical} from '../../../../../../../交互原型/src/domains/configurationGovernance/corePurchaseCodec.js';
import {openLocalPurchaseGovernancePolicySource,LOCAL_PURCHASE_GOVERNANCE_POLICY_PROFILE} from '../../../../../../../交互原型/src/domains/configurationGovernance/coreLocalPurchaseGovernancePolicySource.js';
const here=dirname(fileURLToPath(import.meta.url)),src=resolve(here,'../../../../../../../交互原型/src/domains/configurationGovernance');
export async function createActualGovernancePolicyFixture({configure,allocateId,actorFixture}={}){
 const a=actorFixture||await createActualCurrentActorFixture(),root=a.f.x.f;
 const common=a.common.reader.collect(a.common.host.collectorCapability,a.f.parameters,a.context);
 const implementationSHA256=createHash('sha256').update(readFileSync(resolve(src,'coreLocalPurchaseGovernancePolicySource.js'))).digest('hex'),profile=LOCAL_PURCHASE_GOVERNANCE_POLICY_PROFILE;
 const c={namespace:profile.namespace,namespaceId:randomUUID(),tenantId:root.tenantId,semanticNamespaceId:a.f.options.signedConfiguration.configuration.namespaceId,
  employmentNamespaceId:a.c.namespaceId,implementationSHA256,profileDigest:createHash('sha256').update(coreCanonical(profile)).digest('hex'),
  policyDigests:Object.fromEntries(profile.policies.map(p=>[p.role,p.bodyDigest])),schemaDigests:Object.fromEntries(profile.policies.map(p=>[p.role,p.schemaDigest])),
  validFrom:root.at,validUntil:root.until,adoptionLevel:profile.adoptionLevel,localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
 if(configure)configure(c,a);const options={signedConfiguration:root.signConfiguration(c),trustedRootPublicKeySpkiBase64:root.publicRootKeySpkiBase64,expectedImplementationSHA256:implementationSHA256,
  commonFrameService:a.common,initializationFrame:common.frame,...(allocateId?{allocateId}: {})};
 const source=await openLocalPurchaseGovernancePolicySource(options);return{a,root,c,common,source,options};
}
