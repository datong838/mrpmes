import {openLocalPlatformIdentitySource,LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE,readLocalPlatformIdentityWitness,assertActualLocalPlatformIdentityObservationAt} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPlatformIdentitySource.js";
import {coreCanonical} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js";
import {sha256} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/localDigest.js";
// Protected host supplies actual independent identity plan/attestations and root signer.
// No identity/role/employee IDs are invented here. This helper runs no business workflow.
export async function openPlatformIdentityExample({root,identitySignedConfiguration,identityOwnerStatements,roleAccountMap,namespaceId,consumerContextDigest,implementationSHA256,supportImplementationPins,now,validFrom,validUntil}){
 const identity=identitySignedConfiguration.configuration,hash=x=>sha256(coreCanonical(x));
 const configuration={namespace:LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE.namespace,namespaceId,purposeCode:LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE.purposeCode,consumerContextDigest,tenantId:identity.identityPlan.tenantId,implementationSHA256,supportImplementationPins,profileDigest:hash(LOCAL_PLATFORM_IDENTITY_SOURCE_PROFILE),identityConfigurationDigest:hash(identity),roleAccountMap,validFrom,validUntil,localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
 const source=await openLocalPlatformIdentitySource({signedConfiguration:root.signConfiguration(configuration),identitySignedConfiguration,identityOwnerStatements,trustedRootPublicKeySpkiBase64:root.publicRootKeySpkiBase64,expectedImplementationSHA256:implementationSHA256,expectedSupportImplementationPins:supportImplementationPins,now});
 const read=()=>readLocalPlatformIdentityWitness(source.witness,configuration.purposeCode,consumerContextDigest);
 // Read all domain providers first; then take final actual platform observation.
 // After it, call each domain's PURE fence, followed by this platform pure fence.
 const assertAt=(observation,at)=>assertActualLocalPlatformIdentityObservationAt(source.witness,observation,at);
 return {source,configuration,read,assertAt};
}
