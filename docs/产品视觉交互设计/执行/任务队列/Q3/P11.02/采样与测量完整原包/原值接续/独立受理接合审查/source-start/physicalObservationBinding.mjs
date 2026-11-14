import {decodeOriginalValueDraft} from './originalValueDraftCodec.mjs';
import {verifyMeasurementPhysicalContext} from './measurementPhysicalReader.v3.mjs';
import {freeze,clone,instant,same} from '../离线候选/physicalCodec.mjs';

const bindings=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const sorted=items=>[...items].sort();

// A physical join is one necessary source check. It does not receive input,
// grant actor permission, qualify an instrument or create a result observation.
export function bindPhysicalObservation(reader,context,json){
  verifyMeasurementPhysicalContext(reader,context);
  const observation=decodeOriginalValueDraft('measurement',json).body;
  const origin=observation.physicalOrigin;
  const fact=context.facts.find(f=>f.attemptPieceId===origin.attemptPieceId);
  must(fact&&fact.pieceOutcomeId===origin.pieceOutcomeId,'原值必须引用同一当前attemptPiece的精确outcome');
  must(fact.physicalSourceEligible,'原物理效果/身份/区间未知，不能创建measured来源');
  const coverage=fact.coverage.filter(c=>c.requirement.characteristicId===observation.characteristicId);
  must(coverage.length>0,'本成员没有该指标的实际coverage');
  must(same(sorted(coverage.map(c=>c.attemptCoverageId)),sorted(origin.attemptCoverageIds)),
    '原值coverage必须是此实样此指标的完整集合，不能漏来源或添加邻件');
  const revisions=new Set(coverage.map(c=>c.requirement.characteristicRevisionId));
  must(revisions.size===1,'共享观测不能跨不同指标修订');
  const measured=instant(observation.measuredAt);
  must(instant(fact.startedAt)<=measured&&measured<=instant(fact.finishedAt),
    '测值时间不在已确认的原物理开始/结束区间');
  for(const c of coverage){
    const r=c.requirement;
    must(r.collectionId===context.collectionId&&r.inspectionId===context.inspectionId&&
      c.sampleUse.collectionId===context.collectionId&&c.sampleUse.inspectionId===context.inspectionId,
      '原义务/用途不属于同一集合和检验');
    must(r.methodRevisionId===context.methodRevisionId&&r.valueKind===observation.valueKind,
      '原值种类或原固定方法不一致');
    must(instant(r.windowStart)<=measured&&measured<instant(r.windowEnd),
      '测值时间不在原采样半开窗口');
    if(observation.valueKind==='numeric')must(observation.uomId===r.measurementUomId,
      '数值单位不等原指标测量单位，未获准转换不能替换');
  }
  verifyMeasurementPhysicalContext(reader,context);
  const binding=freeze({version:'LOCAL.QLT02.physical-observation-binding.1',
    tenantId:context.tenantId,inspectionId:context.inspectionId,collectionId:context.collectionId,
    attemptId:context.attemptId,originalExecutionKey:context.originalExecutionKey,
    methodRevisionId:context.methodRevisionId,characteristicRevisionId:[...revisions][0],
    pieceId:fact.pieceId,attemptPieceId:fact.attemptPieceId,pieceOutcomeId:fact.pieceOutcomeId,
    pieceOutcomeRevisionNo:fact.pieceOutcomeRevisionNo,physicalEffect:fact.physicalEffect,
    physicalActualOperatorId:fact.actualOperatorId,physicalStartedAt:fact.startedAt,
    physicalFinishedAt:fact.finishedAt,coverage:clone(coverage),observation:clone(observation),
    physicalParentJoinVerified:true,methodAdmissionVerified:false,
    valueOriginReadVerified:false,valueReceived:false,resultSetSubmitted:false,globalIssued:false});
  bindings.set(binding,{reader,context});return binding;
}

export function verifyPhysicalObservationBinding(reader,binding){
  const proof=bindings.get(binding);
  must(proof&&proof.reader===reader,'原值物理接合必须是本reader的真实原帧，归档不能代入');
  verifyMeasurementPhysicalContext(reader,proof.context);return binding;
}
