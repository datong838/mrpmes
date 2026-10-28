import {existsSync,readFileSync} from 'node:fs';
import {randomUUID,createHash} from 'node:crypto';
import {pathToFileURL} from 'node:url';
import assert from 'node:assert/strict';
import {createActualGenericTargetFixture as createFrozenInputFixture} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/generic-target%E8%BE%93%E5%85%A5fixture-32fe0efa-437f-43e7-abc2-684b9c2ff75e/create_actual_generic_target_fixture.mjs";
const base="/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/",oldTargetPath="/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源/generic-target输入fixture-32fe0efa-437f-43e7-abc2-684b9c2ff75e/create_actual_generic_target_fixture.mjs",sha=b=>createHash('sha256').update(b).digest('hex');
const permissionFile=base+'coreGenericDraftAuthorityPermissionSource.js',targetFile=base+'coreGenericDraftAuthorityTargetMaterials.js';
// New availability source; old input bytes/IDs and old a2c9 producer remain immutable.
// Old admission does not claim that a future provider ID/epoch was signed. New target root commit binds the actual providerBinding.
export async function createActualGenericEpochTargetFixture(){
 assert.equal(sha(readFileSync(oldTargetPath)),'a2c9c1306185f918c0e438c5082b0badaed36969360e3fa47b0bff756e40ee8a','frozen_a2c9_input_fixture_pin');
 assert(existsSync(permissionFile),'actual_permission_source_file_not_created_no_import_attempted');
 const permissionImplementationPin=sha(readFileSync(permissionFile)),targetImplementationPin=sha(readFileSync(targetFile));
 const permissionModule=await import(pathToFileURL(permissionFile)),targetModule=await import(pathToFileURL(targetFile));
 assert.equal(typeof targetModule.assertActualGenericDraftAuthorityTargetFrameAt,'function','epoch_target_module_not_ready');
 const f=await createFrozenInputFixture();
 const providerSetup={tenantId:f.inputs.tenantId,sourceId:randomUUID(),validFrom:f.f.at,validUntil:f.f.until,originals:f.inputs.localPermissions,
  authorizeRead:f.authorize};
 const permissionSource=permissionModule.createGenericDraftAuthorityPermissionSource(providerSetup);
 let targetClockHook=null,targetAllocationHook=null;
 const settings={...f.settings,permissionSource,readPermission:permissionSource.reader.readPermission,
  clock:()=>{targetClockHook?.();return f.settings.clock();},allocateId:()=>{targetAllocationHook?.();return f.settings.allocateId();}};
 function instantiateTarget(actualCtor=targetModule.createGenericDraftAuthorityTargetMaterials){assert.equal(actualCtor,targetModule.createGenericDraftAuthorityTargetMaterials,'actual_imported_epoch_target_constructor_required');return actualCtor(settings);}
 async function installTargets(actualCtor=targetModule.createGenericDraftAuthorityTargetMaterials){const materials=instantiateTarget(actualCtor),token=materials.begin(f.cap,{request:f.inputs.request,plan:f.inputs.plan}),signed=[];
  for(const target of [...f.inputs.plan.roles,...f.inputs.plan.assignments])for(const owner of f.f.owners){const challenge=materials.challenge(f.cap,token,target.clientKey,owner.principalId),signature=f.f.signOwner(owner.principalId,challenge);await materials.decide(f.cap,token,{targetKey:target.clientKey,principalId:owner.principalId,signature});signed.push({challenge,signature});}
  const committed=materials.commit(f.cap,token);return {materials,started:token,signed,committed};
 }
 function descriptor(){try{return permissionModule.inspectActualGenericDraftPermissionSource(permissionSource)}catch(error){return {status:'unavailable',reason:error.message}}}
 assert.equal(sha(readFileSync(permissionFile)),permissionImplementationPin,'permission_source_drift');assert.equal(sha(readFileSync(targetFile)),targetImplementationPin,'epoch_target_source_drift');
 return Object.freeze({...f,settings,permissionSource,permissionModule,targetModule,providerSetup:Object.freeze({tenantId:providerSetup.tenantId,sourceId:providerSetup.sourceId,validFrom:providerSetup.validFrom,validUntil:providerSetup.validUntil,originalIds:providerSetup.originals.map(r=>r.id)}),
  permissionImplementationPin,targetImplementationPin,instantiateTarget,installTargets,
  setTargetClockHook(fn){targetClockHook=fn;},setTargetAllocationHook(fn){targetAllocationHook=fn;},
  inspectEpochSetup(){return {scope:'new actual immutable permission originals/availability Map+epoch source, no new permission grant',permissionSource:descriptor(),sourceImplementationPins:{permissionSource:permissionImplementationPin,target:targetImplementationPin},oldAdmissionExplicitlyBoundProviderId:false,newActualTargetCommitMustBindProvider:true,originalInputNamespace:f.inputs.inspectCreatedObjects().namespace};}});
}
export {createActualGenericEpochTargetFixture as createActualGenericTargetFixture};
