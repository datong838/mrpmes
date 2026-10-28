import assert from 'node:assert/strict';
import fs from 'node:fs';import crypto from 'node:crypto';
import * as m from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/peopleQualifications/organizationCase.mjs';
const records=[];const check=(name,fn)=>{fn();records.push({name,passed:true});};
for (const family of ['department','team']) {
 let s=m.createOrganizationCase(family), b=m.organizationCreateInput(s);
 for(const k of ['approvalRef','dependencySnapshotId']) {
  const candidate=structuredClone(b);candidate[k]='19060000-0000-4000-8000-000000000999';
  await assert.rejects(m.prepareOrganization(s,'createDraft',candidate),/可选顶层引用未在本例接合/);records.push({name:family+' explicit optional '+k+' safely rejected',passed:true});
 }
 s=m.executeOrganization(s,await m.prepareOrganization(s,'createDraft',b));
 // execute is async; do not let the test accidentally inspect a Promise.
 s=await s;
 const draft=s.drafts[0];check(family+' unregistered native kind remains local',()=>{assert.equal(draft.localFamily,family);assert.equal(draft.registeredDraftKindIssued,false);assert.equal(Object.hasOwn(draft,'draft_kind'),false);});
 const opts={draft:{id:draft.id,expectedVersion:draft.version},validatorAccountId:s.accounts[1].id,approverAccountId:s.accounts[3].id,businessDate:'2026-10-28',effectiveAt:'2026-10-28T10:00:00.123456+08:00',reason:'独立原合同边界核验'};
 await assert.rejects(m.simulateOrganizationIndependentReview(s,opts),/自然人/);records.push({name:family+' alternate account same person rejected',passed:true});
 opts.approverAccountId=s.accounts[2].id;s=await m.simulateOrganizationIndependentReview(s,opts);
 const review=s.localReviews[0];check(family+' local approval not issuer',()=>{assert.equal(review.localOnly,true);assert.equal(review.nativeRoleIssued,false);assert.equal(review.approval.trustedIssuer,false);assert.equal(review.business.approvalRef,review.approval.id);});
 s=await m.executeOrganization(s,await m.prepareOrganization(s,'publishDraft',review.business));
 const r=s.attempts.at(-1).result,p=s.publications[0];check(family+' publication distinct and linked to actual source revision',()=>{assert.notEqual(r.publishedRevisionId,s.revisions[0].id);assert.equal(p.id,r.publishedRevisionId);assert.equal(p.sourceDraftRevisionId,s.revisions[0].id);assert.deepEqual(Object.keys(r).sort(),['objectId','objectVersion','publishedRevisionId','state'].sort());});
}
console.log(JSON.stringify({scope:'original-contract-to-local-implementation-boundaries-not-full-model-or-SSR',count:records.length,records},null,2));
