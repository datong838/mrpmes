import fs from 'node:fs';
import assert from 'node:assert/strict';
import * as ActualRoot from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as D from './resultDeclarationSource.mjs';
import * as A from './结果集接续读核/初次结果发布权源/initialPublicationAuthority.mjs';
import {deepFreeze,encodeBirthJSON} from '../离线候选/本地出生内容/physicalBirthCodec.mjs';

// A trusted bootstrap for the existing tuple. This creates publication policy
// and Schema metadata only. No result-domain ID or command-result instance is issued.
export async function runJointScenario({prefix,Root,outputDirectory}){
  assert.equal(Root,ActualRoot);
  assert.ok(!prefix.initialResultPublication,'retain the original publication authority');
  const qualified=prefix.initialQualifiedResultSources;
  assert.ok(qualified?.frame,'first complete the actual selected-source qualification');
  qualified.reader.verify(qualified.frame);
  const before=Root.inspectLocalPhysicalBirthUnit(prefix.controller);
  const pkg=prefix.submitMaterialPackage,decl=prefix.resultDeclarationSource;
  const material=qualified.frame.material,prepared=qualified.frame.prepared;
  const declarationContext=D.readResultDeclarationContext(decl.readers.read_result_declarations);
  const inspectorContext=D.readResultDeclarationContext(decl.readers.inspect_result_draft,'inspect_result_draft');
  const created=A.createInitialPublicationAuthority({
    materialSource:pkg.source,materialCurrentToken:pkg.purposes.current.token,
    materialHistoryToken:pkg.purposes.history.token,materialFrame:material,
    declarationReader:decl.readers.read_result_declarations,declarationContext,
    inspectorReader:decl.readers.inspect_result_draft,inspectorContext,
    normalizedRegistry:prefix.normalizedInputPreparation.registry,
    policyStatement:'新具名LOCAL初次结果发布政策，仅适用于此保留来源元组及新namespace。独立观察作者与审核者分别承担本次新发布职责；S材料、D声明检查和N准备用途不提升为发布许可。实际操作者账号与实际检验员员工身份分别保真。此政策不表示企业登录、正式inspection.submitResult授权或质量放行。',
    initialPublicationStatement:'本地初次结果仅收三份已明确选用的原测值与两份明确责任的linked缺测，保五观察七用途。原测值按原标准上界1.10仍不通过，所需B五份仅三实测仍不足，不把来源声明完整冒测量资格完整。有限UTC合成日历仅2026-10-28；不收NA、更正、替换或复测。仅本新LOCAL初次发布明确允许transport.approvalBindingRef为NULL，经独立新政策审核，不冒原系统免批。未来唯一writer仍须核真当前R2/M/Fixed/D/N/S、新purpose及inspection CAS，并将全部实例和结果一次同world安装。',
    validUntil:material.policy.body.validUntil
  });
  // Retain before any lifecycle transition. A later failure is investigated
  // against this authority; the namespace must never be reconstructed.
  const stage={...created,status:'created',purposes:{},schemaEvents:[],materialFrame:material,preparedFrame:prepared};
  prefix.initialResultPublication=stage;
  const who=created.policyOriginal.body;
  stage.policyReview=A.reviewInitialPublicationPolicy(created.control,{
    key:'LOCAL-Q3-INITIAL-PUBLICATION-POLICY-REVIEW-01',reviewerIdentityOriginalId:who.reviewer.identityOriginalId,
    reason:'独立观察审核本新LOCAL发布职责、初次范围、有限合成经营日历及NULL批准绑定边界；不升级旧来源用途，不表示登录在场或正式企业批准。'
  });
  stage.status='policy-reviewed';
  for(const [name,purpose,identity] of [
    ['author','initial_publication.schema_author',who.author],
    ['review','initial_publication.schema_review',who.reviewer],
    ['publish','initial_result.publish_local',who.publisher],
    ['history','initial_result.read_published_history',who.reader]
  ])stage.purposes[name]=A.issueInitialPublicationPurpose(created.control,{
    identityOriginalId:identity.identityOriginalId,purpose,validUntil:who.validUntil
  });
  stage.status='purposes-issued';
  for(const [action,token,expectedVersion] of [
    ['declare',stage.purposes.author.token,'0'],['check',stage.purposes.review.token,'1'],
    ['activate',stage.purposes.review.token,'2']
  ]){
    stage.schemaEvents.push(A[`${action}InitialPublicationSchemaBundle`](created.authority,token,{
      key:`LOCAL-Q3-INITIAL-PUBLICATION-SCHEMA-${action.toUpperCase()}-01`,expectedVersion
    }));
    stage.status=`schema-${action}`;
  }
  const bundle=A.readInitialPublicationSchemaBundle(created.authority,stage.purposes.history.token);
  A.verifyInitialPublicationSchemaBundle(created.authority,stage.purposes.history.token,bundle);
  assert.equal(bundle.state,'active_LOCAL');assert.equal(bundle.bundleVersion,'3');
  assert.throws(()=>A.verifyInitialPublicationSchemaBundle(created.authority,stage.purposes.history.token,structuredClone(bundle)));
  const n=prepared.nativeRequest,b=prepared.body;
  const logicalRequest=deepFreeze({schemaVersion:'mes.logical-replay.design.428.1',
    actionVariantKey:'AV458-89068fbf8cdd1fbf5671',commandCode:'inspection.submitResult',
    business:{schemaVersion:'operations437-business.1',tenantId:material.tenantId,
      actorId:who.publisher.accountId,entryCode:b.requestCommandCode,profileCode:b.requestProfileCode,
      wireVersion:b.requestWireVersion,business:{businessDate:n.businessDate,reason:n.reason,payload:n.payload},
      captureDependentProofsAllowed:false},
    idempotencyKey:n.idempotencyKey});
  const admission=A.readInitialPublicationAdmission(created.authority,stage.purposes.publish.token,
    {materialFrame:material,preparedFrame:prepared,logicalRequest});
  A.verifyInitialPublicationAdmission(created.authority,stage.purposes.publish.token,admission);
  assert.throws(()=>A.verifyInitialPublicationAdmission(created.authority,stage.purposes.publish.token,structuredClone(admission)));
  const history=A.readInitialPublicationHistoryPolicy(created.authority,stage.purposes.history.token);
  A.verifyInitialPublicationHistoryPolicy(created.authority,stage.purposes.history.token,history);
  const after=Root.inspectLocalPhysicalBirthUnit(prefix.controller);assert.deepEqual(after,before);
  Object.assign(stage,{status:'ready',bundle,logicalRequest,admission,history,ready:true});
  const file='initial-publication-actual-bootstrap.json';
  fs.writeFileSync(new URL(file,outputDirectory),JSON.stringify({
    scope:'new independently observed LOCAL initial-publication policy, purposes and fixed Schema lifecycle; no result transaction',
    policy:created.policyOriginal,policyReview:stage.policyReview,
    purposeGrants:Object.fromEntries(Object.entries(stage.purposes).map(([k,v])=>[k,v.grant])),
    schemaEvents:stage.schemaEvents,bundle,logicalRequest,logicalEncoding:encodeBirthJSON(logicalRequest),
    admission,history,physicalBefore:before,physicalAfter:after,
    normalizedInputCreated:false,resultSetSubmitted:false,instanceDocumentsRegistered:false,wholePackageComplete:false
  },null,2)+'\n');
  return {file,status:stage.status,schemaState:bundle.state,bundleVersion:bundle.bundleVersion,
    schemaRecords:Object.keys(bundle.records).length,newPurposes:4,normalizedInputCreated:false,resultSetSubmitted:false};
}
