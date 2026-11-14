import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import * as D from './resultDeclarationSource.mjs';
import * as N from './结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs';
export async function runJointScenario({prefix,Root,outputDirectory}){
  const source=prefix.resultDeclarationSource;assert.ok(source?.ready);
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const inspectorContext=D.readResultDeclarationContext(source.readers.inspect_result_draft,'inspect_result_draft');
  const declarationContext=D.readResultDeclarationContext(source.readers.read_result_declarations,'read_result_declarations');
  const code=fs.readFileSync(new URL('./结果集接续读核/u22规范输入具名LOCAL提案/normalizedInputRegistry.mjs',import.meta.url));
  assert.equal(createHash('sha256').update(code).digest('hex'),'383e0fa8f709d009bb02af5d23557e25ccf822fe1dcc1a8338657ec4d414ca97');
  if(!prefix.normalizedInputPreparation){
    const born=N.createNormalizedInputRegistry({
      inspectorReader:source.readers.inspect_result_draft,inspectorContext,
      declarationReader:source.readers.read_result_declarations,declarationContext,
      policyStatement:'明确新立LOCAL规范输入Schema职责：复用已有具名LOCAL身份观察作为身份材料，由不同自然人观察分别担任此新Schema作者与复核人；仅允许规范Schema声明、检查、激活及无输入身份的准备稿读核。原D政策未授此职责；本新政策另审，不冒本人登录或企业IAM、inspection.submitResult、initial免批、规范input发布或质量放行。真正规范input须与未来完整结果caller事务一并出生。',
      validUntil:inspectorContext.policy.body.validUntil
    });
    prefix.normalizedInputPreparation={...born,actors:{},events:[],schemaReady:false};
  }
  const retained=prefix.normalizedInputPreparation;
  retained.policyReview=N.reviewNormalizedRegistryPolicy(retained.control,{key:'LOCAL-normalized-policy-review-01',reviewerIdentityOriginalId:inspectorContext.policy.body.reviewerIdentityId,reason:'独立LOCAL自然人观察复核此新规范Schema职责与精确十字段u22提案；不延伸旧D权限、不授结果发布或放行，保实际提交的同事务义务。'});
  for(const [name,purpose,id] of [['author','normalized_schema.author',inspectorContext.policy.body.authorIdentityId],['reviewer','normalized_schema.review',inspectorContext.policy.body.reviewerIdentityId]]){
    if(!retained.actors[name])retained.actors[name]=N.issueNormalizedSchemaActor(retained.control,{identityOriginalId:id,purpose,validUntil:inspectorContext.policy.body.validUntil});
  }
  assert.throws(()=>N.transitionNormalizedInputSchema(retained.registry,retained.actors.reviewer.actor,{key:'LOCAL-normalized-wrong-author-01',action:'declare',expectedVersion:'0'}));
  retained.events=[];
  for(const [action,expectedVersion,who] of [['declare','0','author'],['check','1','reviewer'],['activate','2','reviewer']]){
    retained.events.push(N.transitionNormalizedInputSchema(retained.registry,retained.actors[who].actor,{key:'LOCAL-normalized-schema-'+action+'-01',action,expectedVersion}));
  }
  const frame=N.readNormalizedInputSchema(retained.registry);N.verifyNormalizedInputSchema(retained.registry,frame);
  assert.equal(frame.schemaState,'active_LOCAL');assert.equal(frame.schemaVersion,'3');
  assert.equal(frame.history.length,3);assert.deepEqual(frame.history.map(x=>x.body.action),['declare','check','activate']);
  assert.throws(()=>N.verifyNormalizedInputSchema(retained.registry,structuredClone(frame)));
  const author=frame.schemaRecord.authorPersonId;
  const directory=D.readResultDeclarationDirectory(source.readers.read_result_declarations);
  const reviewer=directory.identities.find(x=>x.id===retained.policyReview.body.reviewerIdentityOriginalId);
  assert.ok(reviewer&&reviewer.body.personId!==author);
  assert.equal(frame.boundary.normalizedInputCreated,false);assert.equal(frame.boundary.resultSetSubmitted,false);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  retained.schemaReady=true;retained.schemaFrame=frame;
  const file='normalized-schema-actual-lifecycle.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'new named LOCAL ten-field normalized Schema actual lifecycle through genuine current D contexts; supporting receipts only',
    schema:frame,policyOriginal:retained.policyOriginal,policyReview:retained.policyReview,
    purposeGrants:Object.values(retained.actors).map(x=>x.grant),
    actualObservedAuthorPersonId:author,actualObservedReviewerPersonId:reviewer.body.personId,
    sourcePolicyOriginalId:inspectorContext.policy.id,physicalBefore:before,physicalAfter:after,
    normalizedInputCreated:false,submissionReceiptCreated:false,resultSetSubmitted:false,
    supportingReceiptsAreEnterpriseApproval:false,wholePackageComplete:false
  },null,2)+'\n');
  return {file,schemaReady:true,schemaVersion:frame.schemaVersion,historyCount:frame.history.length,
    schemaRevisionId:frame.schemaRecord.id,normalizedInputCreated:false,resultSetSubmitted:false};
}
