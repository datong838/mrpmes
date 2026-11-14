import assert from 'node:assert/strict';
import {createActualGovernancePolicyFixture} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q1/%E6%A8%A1%E5%9D%975/P21.05-%E9%87%87%E8%B4%ADcore%E6%B2%BB%E7%90%86/%E5%9B%9B%E8%AF%81%E6%8D%AE%E4%B8%8E%E6%9C%AC%E5%9C%B0%E6%9D%A5%E6%BA%90%E9%97%AD%E7%8E%AF-%E4%BF%AE%E8%AE%A21/%E6%9C%AC%E5%9C%B0%E6%9D%83%E6%BA%90%E8%B5%B7%E6%BA%90/create_actual_governance_policy_fixture.mjs";
import {createGenericDraftCurrentResourceFrame,inspectActualGenericDraftCurrentResourceFrame,qualifyActualGenericDraftCurrentResourceFrame} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreGenericDraftCurrentResourceFrame.js";
import {inspectActualLocalAuthorityCurrentFrame} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalAuthorityCurrentFrame.js";
import {inspectActualLocalPurchaseGovernancePolicySource,qualifyActualLocalPurchaseGovernancePolicyFrame,assertActualLocalPurchaseGovernancePolicyFrameAt} from "file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E4%BA%A4%E4%BA%92%E5%8E%9F%E5%9E%8B/src/domains/configurationGovernance/coreLocalPurchaseGovernancePolicySource.js";
// Explicit existing actual host objects only: no default actor construction or new job facts.
export async function createSharedGovernancePolicyParents({shared,authorDraft,jointService,jointFrame,configure,allocateId}={}){
 assert(shared?.actorFixture&&shared.oldCommon===shared.actorFixture.common,'actual_shared_actor_required');
 const draft=authorDraft||await shared.createAuthorDraft();
 const joint=jointService||createGenericDraftCurrentResourceFrame({genericCommon:shared.commonFrame,authorCommon:shared.oldCommon,purchaseWriter:draft.writer});
 const jd=inspectActualGenericDraftCurrentResourceFrame(joint),old=inspectActualLocalAuthorityCurrentFrame(shared.oldCommon);
 for(const k of ['tenantId','identityReadViewId','identityRowsDigest','runtimeTrustRootSHA256','employmentNamespaceId'])assert.equal(jd[k],old[k],'same_actual_joint_'+k);
 const generic=jointFrame?null:shared.collectGeneric();
 const collected=jointFrame?{frame:jointFrame}:joint.reader.collect(joint.host.collectorCapability,{genericFrame:generic.frame,resourceFrame:draft.currentDraft.frame,authorFrame:draft.proof.commonFrame});
 // Existing factory already supports actorFixture; no copy or fallback invocation is needed.
 const policy=await createActualGovernancePolicyFixture({actorFixture:shared.actorFixture,configure,allocateId});
 assert.equal(policy.a,shared.actorFixture,'actor_not_recreated');assert.equal(policy.root,shared.scopeRepair.f,'root_closure_not_recreated');
 const descriptor=inspectActualLocalPurchaseGovernancePolicySource(policy.source);
 assert.equal(descriptor.runtimeTrustRootSHA256,jd.runtimeTrustRootSHA256);assert.equal(descriptor.tenantId,jd.tenantId);assert.equal(descriptor.semanticNamespaceId,jd.authorSemanticNamespaceId);assert.equal(descriptor.employmentNamespaceId,jd.employmentNamespaceId);
 const captured=policy.source.reader.capture(policy.source.host.collectorCapability,draft.proof.commonFrame);
 const byRole=Object.fromEntries(captured.observation.policies.map(p=>[p.role,p]));
 assert.deepEqual(Object.keys(byRole).sort(),['approval_workflow','validation_policy']);
 const qualifyPolicy=()=>qualifyActualLocalPurchaseGovernancePolicyFrame(policy.source,captured.frame);
 function qualifyWithJoint(){const last=qualifyActualGenericDraftCurrentResourceFrame(joint,collected.frame);const facts=assertActualLocalPurchaseGovernancePolicyFrameAt(policy.source,captured.frame,last.evaluatedAt,last.observation.authorReadCommonObservationDigest);return Object.freeze({joint:last,policyObservation:facts,policyFrame:captured.frame,evaluatedAt:last.evaluatedAt,validUntil:[last.validUntil,facts.validUntil].sort()[0],checkerExecutionAuthorized:false,reportAuthorized:false,approvalInstanceQualified:false});}
 const qualification=qualifyWithJoint();
 return Object.freeze({shared,actorFixture:shared.actorFixture,authorDraft:draft,jointService:joint,jointFrame:collected.frame,policyFixture:policy,source:policy.source,descriptor,policyFrame:captured.frame,policyObservation:captured.observation,policies:byRole,
 originals:Object.freeze(Object.fromEntries(Object.entries(byRole).map(([k,p])=>[k,p.original]))),qualification,qualifyPolicy,qualifyWithJoint,
 readPolicy(role){assert(byRole[role],'exact_policy_role_required');return policy.source.reader.readOriginal(policy.source.host.collectorCapability,captured.frame,byRole[role].original);},
 assertAfterActualJoint(last){assert.equal(last.observation.authorReadCommonObservationDigest,captured.observation.commonObservationDigest);return assertActualLocalPurchaseGovernancePolicyFrameAt(policy.source,captured.frame,last.evaluatedAt,last.observation.authorReadCommonObservationDigest);}});
}
