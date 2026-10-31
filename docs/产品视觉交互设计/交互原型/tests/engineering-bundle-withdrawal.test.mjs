import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {stageLocalEngineeringBundleWithdrawal as stage} from '../src/domains/engineeringBundle/localEngineeringBundleWithdrawal.js';
import {engineeringDigest as digest} from '../src/domains/engineeringBundle/localEngineeringCodec.js';
const original=JSON.parse(fs.readFileSync(new URL('../../执行/整包受控撤销接续-20261101/原批准与送审行摘录-仅构造核查.json',import.meta.url),'utf8'));
const uid=()=>crypto.randomUUID(),clone=x=>structuredClone(x);
// New policy/evidence/governing approval below are test constructions, not
// live issuer records. This test cannot call a writer or alter an actual draft.
function input(revoke=true,independent=true){
 const source=clone(revoke?original.approved:original.submitted),{control,approval}=source,binding=revoke?source.binding:null,bundle=clone(original.bundle),submission=clone(original.submission),actorId=uid(),policyId=uid(),commandId=uid(),at='2026-11-01T00:00:00.000Z';
 const heads={rows:revoke?source.reviewedDraftRows:source.submittedDraftRows},policy={id:policyId,targetCommandRevisionId:commandId,control:{state:'active'},body:{action:revoke?'revoke_before_publish':'withdraw_pending',authorizedActorId:actorId,requiresIndependentApproval:revoke&&independent,startsAt:'2026-10-31T23:00:00Z',expiresAt:'2026-11-01T01:00:00Z',scope:{tenantId:control.tenant_id,controlId:control.id,bundleRevisionId:bundle.bundleRow.id,targetCommandRevisionId:commandId}}};
 const payload={bundleControl:{id:control.id,expectedVersion:control.version},bundleRevisionId:bundle.bundleRow.id,submissionResolutionId:submission.resolution.id,draftVersions:Object.fromEntries(Object.entries(heads.rows).map(([r,h])=>[r,{id:h.id,expectedVersion:h.version}])),validationReportId:submission.validationReportId,approvalRequest:{id:approval.id,expectedVersion:approval.row_version},withdrawMode:revoke?'revoke_before_publish':'withdraw_pending',bundleContentContractCode:'engineering.bundle.content.formula.1'},business={businessDate:bundle.request.business.businessDate,reason:'核原批准、范围和本次处置授权后完整解冻四稿',payload};
 let evidence=[],governingApproval=null;
 if(revoke){payload.bundleApprovalBinding={id:binding.id,expectedVersion:binding.lifecycle_version};const evidenceId=uid();payload.revocationEvidenceRevisionIds=[evidenceId];evidence=[{revision:{id:evidenceId,tenant_id:control.tenant_id},body:{purpose:'revocation',opinion:'为重新核验来源办理本次发布前撤销',scope:{controlId:control.id,controlVersion:control.version,bundleRevisionId:bundle.bundleRow.id,submissionResolutionId:submission.resolution.id,approvalId:approval.id,bindingId:binding.id,bindingVersion:binding.lifecycle_version}}}];
 if(independent){const id=uid(),reviewerId=uid(),target={controlId:control.id,controlVersion:control.version,bundleRevisionId:bundle.bundleRow.id,submissionResolutionId:submission.resolution.id,approvalId:approval.id,bindingId:binding.id,bindingVersion:binding.lifecycle_version,commandRevisionId:commandId,policyRevisionId:policyId,mode:'revoke_before_publish',evidenceRevisionIds:[evidenceId]};payload.revocationApprovalRef=id;governingApproval={current:true,target,approval:{id,tenant_id:control.tenant_id,status:'approved',requester_id:actorId,payload_digest:digest(target)},step:{instance_id:id,assignee_id:reviewerId,decision:'approved'},binding:{state:'active',approvalId:id,commandRevisionId:commandId,targetDigest:digest(target),startsAt:'2026-10-31T23:30:00Z',expiresAt:'2026-11-01T00:30:00Z'}};}}
 return {bundle,submission,control,approval,binding,heads,policy,actorId,business,evidence,governingApproval,at,receiptId:uid(),formalConversion:null,materializationClaims:[]};
}
test('expired approved original remains approved while candidate revocation releases all four, never publishing',()=>{
 const x=input(),before=JSON.stringify(x),r=stage(x);assert.equal(JSON.stringify(x),before);assert.equal(r.stage,'candidate_unissued_until_private_atomic_commit');assert.deepEqual(r.approval,x.approval);assert.equal(r.approval.status,'approved');assert.equal(r.binding.state,'revoked');assert.equal(r.binding.lifecycle_version,'2');assert.equal(r.control.state,'withdrawn');assert.equal(r.control.version,'5');assert.equal(r.governingApprovalId,x.governingApproval.approval.id);assert.equal(r.transitions.length,4);for(const row of Object.values(r.draftRows)){assert.equal(row.state,'draft');assert.equal(row.version,'4');assert.equal(row.converted_receipt_id,null);}assert.equal(r.formalConversion,null);
});
test('pending withdrawal cancels pending instance, preserves original step and has no publication binding',()=>{
 const x=input(false),r=stage(x);assert.equal(r.approval.status,'cancelled');assert.equal(r.binding,null);assert.equal(r.resolution.action,'withdraw_pending');assert.equal(r.governingApprovalId,null);assert.equal(r.control.version,'4');assert.equal(r.transitions.length,4);assert.ok(r.encodedRows.every(x=>x.table!=='approval_step'));
});
test('explicit issued-policy no-independent-approval branch records NULL instead of fabricating an approval',()=>{
 const r=stage(input(true,false));assert.equal(r.resolution.governing_approval_id,null);assert.equal(r.evidenceRows.length,1);assert.equal(r.evidenceRows[0].purpose,'revocation');
});
for(const [name,mutate]of Object.entries({
 'self-authorizing original approval':x=>{x.business.payload.revocationApprovalRef=x.approval.id;x.governingApproval.approval.id=x.approval.id;},
 'same operator and independent reviewer':x=>{x.governingApproval.step.assignee_id=x.actorId;},
 'missing independent approval':x=>{x.governingApproval=null;},
 'changed governing scope':x=>{x.governingApproval.target.controlVersion='9007199254740993';},
 'expired governing permit':x=>{x.governingApproval.binding.expiresAt=x.at;},
 'lost governing current permission':x=>{x.governingApproval.current=false;},
 'caller UUID evidence without original':x=>{x.evidence=[];},
 'wrong evidence purpose':x=>{x.evidence[0].body.purpose='decision';},
 'evidence from previous version':x=>{x.evidence[0].body.scope.controlVersion='3';},
 'wrong exact submission':x=>{x.business.payload.submissionResolutionId=uid();},
 'wrong approval CAS':x=>{x.business.payload.approvalRequest.expectedVersion='1';},
 'changed member revision':x=>{x.heads.rows.quality.current_revision_id=uid();},
 'one draft already converted':x=>{x.heads.rows.bom.converted_receipt_id=uid();},
 'duplicate bundle role':x=>{x.bundle.memberRows[3].role=x.bundle.memberRows[0].role;},
 'already has permanent claim':x=>{x.materializationClaims=[{id:uid()}];},
 'already published':x=>{x.formalConversion={id:uid()};},
 'consumed old execution permit':x=>{x.binding.state='consumed';},
 'policy not issued/current':x=>{x.policy.control.state='suspended';},
 'policy wrong actor':x=>{x.policy.body.authorizedActorId=uid();},
 'policy exact end':x=>{x.policy.body.expiresAt=x.at;},
 'BIGINT overflow':x=>{x.control.version='9223372036854775807';x.business.payload.bundleControl.expectedVersion=x.control.version;x.evidence[0].body.scope.controlVersion=x.control.version;x.governingApproval.target.controlVersion=x.control.version;x.governingApproval.approval.payload_digest=digest(x.governingApproval.target);x.governingApproval.binding.targetDigest=digest(x.governingApproval.target);},
})){test('refuses '+name+' without mutating any input',()=>{const x=input();mutate(x);const before=JSON.stringify(x);const codes={
 'self-authorizing original approval':'independent_current_exact_revocation_approval_required','same operator and independent reviewer':'independent_current_exact_revocation_approval_required','missing independent approval':'independent_current_exact_revocation_approval_required','changed governing scope':'independent_current_exact_revocation_approval_required','expired governing permit':'independent_current_exact_revocation_approval_required','lost governing current permission':'independent_current_exact_revocation_approval_required',
 'caller UUID evidence without original':'exact_owned_revocation_evidence_required','wrong evidence purpose':'exact_owned_revocation_evidence_required','evidence from previous version':'exact_owned_revocation_evidence_required','wrong exact submission':'exact_original_submission_and_approval_required','wrong approval CAS':'exact_original_submission_and_approval_required','changed member revision':'four_current_frozen_draft_heads_required','one draft already converted':'four_current_frozen_draft_heads_required','duplicate bundle role':'exact_four_bundle_members_required','already has permanent claim':'unpublished_unmaterialized_bundle_required','already published':'unpublished_unmaterialized_bundle_required','consumed old execution permit':'exact_active_unconsumed_publication_binding_required','policy not issued/current':'current_scoped_issued_withdrawal_policy_required','policy wrong actor':'current_scoped_issued_withdrawal_policy_required','policy exact end':'current_withdrawal_policy_window_required','BIGINT overflow':'positive_bigint_version_without_overflow_required'};assert.throws(()=>stage(x),new RegExp(codes[name]));assert.equal(JSON.stringify(x),before);});}
test('precise BIGINT versions above JS safe range increment as strings',()=>{const x=input(false);x.control.version='9007199254740993';x.business.payload.bundleControl.expectedVersion=x.control.version;for(const role of Object.keys(x.heads.rows)){x.heads.rows[role].version='9007199254740993';x.business.payload.draftVersions[role].expectedVersion='9007199254740993';}const r=stage(x);assert.equal(r.control.version,'9007199254740994');for(const row of Object.values(r.draftRows))assert.equal(row.version,'9007199254740994');});
