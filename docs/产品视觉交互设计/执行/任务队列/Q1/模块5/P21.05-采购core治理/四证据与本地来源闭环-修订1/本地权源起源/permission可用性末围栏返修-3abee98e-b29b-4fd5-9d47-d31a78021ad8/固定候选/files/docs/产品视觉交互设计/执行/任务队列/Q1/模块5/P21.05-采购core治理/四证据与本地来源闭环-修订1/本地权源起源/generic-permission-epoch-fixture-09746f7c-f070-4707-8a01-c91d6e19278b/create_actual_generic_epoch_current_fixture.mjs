import {readFileSync,existsSync} from 'node:fs';
import {createHash,randomUUID} from 'node:crypto';
import {pathToFileURL,fileURLToPath} from 'node:url';
import assert from 'node:assert/strict';
import {createActualGenericTargetFixture} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/generic-permission-epoch-fixture-09746f7c-f070-4707-8a01-c91d6e19278b/create_actual_generic_epoch_target_fixture.mjs";
import {openLocalAuthorityEmploymentSource,LOCAL_EMPLOYMENT_SOURCE_SCHEMA} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityEmploymentSource.js";
import {GENERIC_DRAFT_AUTHORITY_PROFILE as profile,GENERIC_DRAFT_AUTHORITY_PROFILE_DIGEST as profileDigest} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreGenericDraftAuthorityProfile.js";
import {coreCanonical,coreCopy} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/corePurchaseCodec.js";
const base="/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/",targetFixturePath="/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源/generic-permission-epoch-fixture-09746f7c-f070-4707-8a01-c91d6e19278b/create_actual_generic_epoch_target_fixture.mjs",sha=b=>createHash('sha256').update(b).digest('hex'),hash=x=>sha(coreCanonical(x));
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const semanticFile=base+'coreGenericDraftAuthoritySemanticSource.js',commonFile=base+'coreGenericDraftAuthorityCurrentFrame.js';
// Trusted Node-only fixture. No private capabilities/signing functions are emitted by inspectPublicSetup().
export async function createActualGenericCurrentFixture({employmentValidUntil=null,autoConnect=true}={}){
 assert.equal(sha(readFileSync(targetFixturePath)),'5af82254fc11b10665ceeb13ed1b82e186ec776534d14e0c4b2b9b4e3560602a','frozen_epoch_target_wrapper_pin');
 const targetImplementationAtImport=sha(readFileSync(base+'coreGenericDraftAuthorityTargetMaterials.js')); 
 const targetModule=await import(pathToFileURL(base+'coreGenericDraftAuthorityTargetMaterials.js'));
 const targetFixture=await createActualGenericTargetFixture(),installation=await targetFixture.installTargets(targetModule.createGenericDraftAuthorityTargetMaterials);
 assert.equal(sha(readFileSync(base+'coreGenericDraftAuthorityTargetMaterials.js')),targetImplementationAtImport,'epoch_target_drift_during_install');
 const {materials:targetMaterials,committed}=installation,{f}=targetFixture,identity=targetFixture.x.identity;
 let at=f.at,semanticClockHook=null,semanticAllocationHook=null,employmentClockHook=null;
 const employmentPin=sha(readFileSync(base+'coreLocalAuthorityEmploymentSource.js'));assert.equal(employmentPin,'1712902aae6272ab3c328d644e5d5d02a87ba6efce4b810f3b23bad0d163ae2a','existing_employment_source_pin');
 const jobUntil=employmentValidUntil??f.until;
 // These are independent signed LOCAL facts. Directory rows only provide actual parents; they are not inferred assignments or IAM grants.
 const employmentConfiguration={namespace:'LOCAL-CURRENT-EMPLOYMENT-SOURCE.1',namespaceId:randomUUID(),tenantId:f.tenantId,
  implementationSHA256:employmentPin,schemaDigest:hash(LOCAL_EMPLOYMENT_SOURCE_SCHEMA),identityReadViewId:identity.readViewId,identityRowsDigest:identity.rowsDigest,
  validFrom:f.at,validUntil:f.until,assignments:f.owners.map(owner=>({id:randomUUID(),tenantId:f.tenantId,actorId:owner.principalId,employeeId:owner.employeeId,
   departmentId:f.departmentId,positionId:f.positionId,legalEntityId:f.legalId,siteId:f.siteId,validFrom:f.at,validUntil:jobUntil})),
  localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
 const employmentOptions={signedConfiguration:f.signConfiguration(employmentConfiguration),trustedRootPublicKeySpkiBase64:f.publicRootKeySpkiBase64,
  expectedImplementationSHA256:employmentPin,identityWitness:targetFixture.x.witness,now:()=>{employmentClockHook?.();return at;}};
 const employmentSource=await openLocalAuthorityEmploymentSource(employmentOptions);
 const actorContext=freeze({actorId:f.owners[0].principalId,departmentId:f.departmentId,positionId:f.positionId,legalEntityId:f.legalId,siteId:f.siteId});
 const parameters=freeze({tenantId:f.tenantId,actorId:actorContext.actorId,entry:coreCopy(profile.commands[0]),purposeCode:profile.purposeCode,scope:coreCopy(targetFixture.inputs.scope)});
 const supportNames={target:'coreGenericDraftAuthorityTargetMaterials.js',profile:'coreGenericDraftAuthorityProfile.js',registry:'coreGenericDraftRoleRegistry.js',ordinaryRequestProjector:'coreGenericDraftOrdinaryRequest.js',materialSchemaProvider:'coreLocalAuthorityMaterials.js',genesisRoute:'coreGenericDraftAuthorityGenesisRoute.js',permissionSource:'coreGenericDraftAuthorityPermissionSource.js'};
 const supportImplementationPins=freeze(Object.fromEntries(Object.entries(supportNames).map(([k,n])=>[k,sha(readFileSync(base+n))])));
 const state={semanticSource:null,commonFrame:null,semanticConfiguration:null,semanticOptions:null,semanticModule:null,semanticOpeningAttempted:false,semanticImplementationPin:null,commonImplementationPin:null};
 function prepareSemanticOptions(actualModule){
  assert(existsSync(semanticFile),'actual_semantic_source_file_not_created');
  if(state.semanticOptions)return state.semanticOptions;
  const sets=actualModule.GENERIC_DRAFT_AUTHORITY_SEMANTIC_SETS,schemas=actualModule.GENERIC_DRAFT_AUTHORITY_SEMANTIC_SCHEMAS,queries=actualModule.GENERIC_DRAFT_AUTHORITY_SEMANTIC_QUERIES,providers=actualModule.GENERIC_DRAFT_SEMANTIC_PROVIDER_SCHEMAS;
  assert.deepEqual([...sets],['memberships','policies','denies','delegations','emergency_grants','object_acls','organization']);assert.equal(Object.keys(providers).length,6);
  const implementationSHA256=sha(readFileSync(semanticFile));
  const configuration={configurationVersion:'LOCAL-GENERIC-DRAFT-CURRENT-AUTHORITY-SOURCE.1',profile:profile.profile,implementationSHA256,
   supportImplementationPins,providerDigests:Object.fromEntries(Object.entries(providers).map(([uri,schema])=>[uri,hash(schema)])),profileDigest,
   modelSHA256:identity.modelSHA256,tenantId:f.tenantId,namespaceId:randomUUID(),targetReceiptId:committed.original.receiptId,targetSnapshotDigest:hash(committed),
   identityReadViewId:identity.readViewId,identityRowsDigest:identity.rowsDigest,registryDigest:hash(targetFixture.registry.inspectLocalRegistry()),validFrom:f.at,validUntil:f.until,
   schemaDigests:Object.fromEntries(sets.map(s=>[s,hash(schemas[s])])),queryDigests:Object.fromEntries(sets.map(s=>[s,hash(queries[s])])),
   auxiliaryOrigins:Object.fromEntries(['denies','delegations','emergency_grants','object_acls'].map(s=>[s,{mode:'new_immutable_owned_origin_collection',initialRows:[]}])),
   localSimulationOnly:true,enterpriseOwnershipVerified:false,productionExecutionAuthorized:false};
  const options={signedConfiguration:f.signConfiguration(configuration),trustedRootPublicKeySpkiBase64:f.publicRootKeySpkiBase64,
   expectedImplementationSHA256:implementationSHA256,expectedSupportImplementationPins:supportImplementationPins,identityWitness:targetFixture.x.witness,
   targetMaterials,sourceCapability:targetFixture.controller.host.collectorCapability,gate:targetFixture.controller.gate,
   readDocument:targetFixture.inputs.readDocument,roleRegistry:targetFixture.registry,now:()=>{semanticClockHook?.();return at;},
   allocateId:()=>{semanticAllocationHook?.();return randomUUID();}};
  state.semanticModule=actualModule;state.semanticImplementationPin=implementationSHA256;state.semanticConfiguration=freeze(coreCopy(configuration));state.semanticOptions=options;return options;
 }
 async function connect(){
  if(!existsSync(semanticFile))return {status:'pending_source_file',semantic:false,common:false};
  if(!state.semanticSource){assert.equal(state.semanticOpeningAttempted,false,'semantic_adoption_already_attempted_no_reopen');state.semanticOpeningAttempted=true;const actualModule=await import(pathToFileURL(semanticFile));const options=prepareSemanticOptions(actualModule);state.semanticSource=await actualModule.openGenericDraftAuthoritySemanticSource(options);assert.equal(sha(readFileSync(semanticFile)),state.semanticImplementationPin,'semantic_source_drift_during_open');}
  if(!existsSync(commonFile))return {status:'semantic_open_common_pending',semantic:true,common:false};
  if(!state.commonFrame){const pin=sha(readFileSync(commonFile)),actualCommon=await import(pathToFileURL(commonFile));state.commonFrame=actualCommon.createGenericDraftAuthorityCurrentFrame({semanticSource:state.semanticSource,employmentSource});assert.equal(sha(readFileSync(commonFile)),pin,'common_source_drift_during_open');state.commonImplementationPin=pin;}
  return {status:'connected',semantic:true,common:true};
 }
 const api=Object.freeze({targetFixture,targetMaterials,committed,installation,permissionSource:targetFixture.permissionSource,registry:targetFixture.registry,actor:freeze({principalId:f.owners[0].principalId,employeeId:f.owners[0].employeeId,employmentAssignmentId:employmentConfiguration.assignments[0].id}),actorContext,parameters,employmentConfiguration:freeze(coreCopy(employmentConfiguration)),employmentSource,supportImplementationPins,
  prepareSemanticOptions,connect,
  get semanticSource(){return state.semanticSource;},get semanticConfiguration(){return state.semanticConfiguration;},get semanticOptions(){return state.semanticOptions;},get commonFrame(){return state.commonFrame;},
  collectCurrent(){assert(state.commonFrame,'actual_generic_common_module_not_connected');return state.commonFrame.reader.collect(state.commonFrame.host.collectorCapability,parameters,actorContext);},
  setTime(value){at=value;targetFixture.setTime(value);},setSemanticClockHook(fn){semanticClockHook=fn;},setSemanticAllocationHook(fn){semanticAllocationHook=fn;},setEmploymentClockHook(fn){employmentClockHook=fn;},
  inspectPublicSetup(){return freeze({scope:'epoch-qualified actual generic target + independent signed employment + generic current-source setup only, no IAM allow/report',actor:coreCopy(api.actor),actorContext,parameters,
   targetReceiptId:committed.original.receiptId,targetSnapshotDigest:hash(committed),targetRecordCount:committed.records.length,permissionOriginalCount:committed.permissionOriginals.length,
   employmentConfiguration:coreCopy(employmentConfiguration),employmentSignedConfiguration:coreCopy(employmentOptions.signedConfiguration),supportImplementationPins,
   semanticConfiguration:state.semanticConfiguration?coreCopy(state.semanticConfiguration):null,
   semanticSignedConfiguration:state.semanticOptions?coreCopy(state.semanticOptions.signedConfiguration):null,
   semanticImplementationSHA256:state.semanticImplementationPin,commonImplementationSHA256:state.commonImplementationPin,
   permissionSourceSetup:targetFixture.inspectEpochSetup(),semanticConnected:!!state.semanticSource,commonConnected:!!state.commonFrame,sourceUniverse:'complete_owned_LOCAL_origin_namespace_only',authorityDecisionProduced:false,reportAuthorized:false});}});
 if(autoConnect)await connect();
 for(const [key,n] of Object.entries(supportNames))assert.equal(sha(readFileSync(base+n)),supportImplementationPins[key],'support_source_drift');
 return api;
}
