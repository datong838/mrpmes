import * as Root from '../离线候选/本地测量工作单元3/physicalMeasurementUnit.mjs';
import {clone,freeze,same} from '../离线候选/physicalCodec.mjs';

const readers=new WeakMap(),frames=new WeakMap(),historicalProofs=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);};
const index=(rows,label)=>{
  must(Array.isArray(rows),label+'全集必需');
  const map=new Map();
  for(const row of rows){must(row&&typeof row.id==='string'&&!map.has(row.id),label+'身份重复或缺失');map.set(row.id,row);}
  return map;
};

// This exports physical source context, never received values, qualifications,
// instrument calibration, result choices, approval or result-set admission.
export function createMeasurementPhysicalReader(state,birthKey){
  const boundState=Object.freeze({owner:state?.owner});
  const head=Root.readLocalBornHead(boundState,birthKey);
  Root.verifyLocalBornHead(boundState,head);
  const reader=Object.freeze(Object.create(null));
  readers.set(reader,{state:boundState,birthKey});return reader;
}

export function readMeasurementPhysicalContext(reader){
  const privateReader=readers.get(reader);must(privateReader,'必须使用真实Root绑定的原值物理来源reader');
  const {state,birthKey}=privateReader;
  const head=Root.readLocalBornHead(state,birthKey);
  Root.verifyLocalBornHead(state,head);
  const a=head.aggregate,t=a.attempt;
  must(t&&t.collectionId===a.collection.id&&t.inspectionId===a.inspection.id,'原尝试不属于当前集合/检验');
  const pieces=index(a.pieces,'实样'),uses=index(a.uses,'用途'),requirements=index(a.requirements,'采样义务');
  const group=index(a.groups,'分组').get(t.groupId);must(group,'原尝试分组缺失');
  const members=a.attemptPieces.filter(m=>m.attemptId===t.id);
  const coverage=a.coverages.filter(c=>c.attemptId===t.id);
  const outcomes=a.outcomes.filter(o=>o.attemptId===t.id);
  const memberMap=index(members,'原尝试成员'),coverageMap=index(coverage,'原尝试coverage');
  must(members.length===group.pieceIds.length&&new Set(members.map(m=>m.pieceId)).size===members.length,'原尝试成员全集不等分组实样');
  const targetUses=a.uses.filter(u=>u.groupId===group.id);
  must(coverage.length===targetUses.length&&new Set(coverage.map(c=>c.sampleUseId)).size===targetUses.length,'coverage未精确覆盖全部sampleUse');
  for(const c of coverageMap.values()){
    const m=memberMap.get(c.attemptPieceId),u=uses.get(c.sampleUseId),r=requirements.get(c.requirementId);
    must(m&&u&&r&&m.pieceId===c.pieceId&&u.pieceId===c.pieceId&&u.groupId===group.id&&
      u.requirementId===r.id&&u.criterionSourceId===c.criterionSourceId&&r.criterionSourceId===c.criterionSourceId&&
      r.methodRevisionId===t.methodRevisionId&&r.groupId===group.id,'coverage/use/义务/方法真实父链不一致');
  }
  const facts=members.map(m=>{
    const piece=pieces.get(m.pieceId);
    must(piece&&group.pieceIds.includes(piece.id)&&m.collectionId===a.collection.id&&m.inspectionId===a.inspection.id&&m.groupId===group.id,'实样成员父链不一致');
    const candidates=outcomes.filter(o=>o.attemptPieceId===m.id);
    must(candidates.length===1,'每个原尝试成员须有唯一当前outcome；历史不覆盖当前');
    const outcome=candidates[0];
    must(outcome.pieceId===piece.id&&outcome.collectionId===a.collection.id&&outcome.inspectionId===a.inspection.id,'outcome原件错父');
    const memberCoverage=coverage.filter(c=>c.attemptPieceId===m.id);
    must(memberCoverage.length>0,'原尝试成员没有coverage');
    const reasons=[];
    if(!['none','consumed','damaged'].includes(outcome.physicalEffect))reasons.push('physical_effect_not_confirmed');
    if(outcome.operatorIdentityState!=='confirmed'||!outcome.actualOperatorId)reasons.push('actual_operator_not_confirmed');
    if(!outcome.startedAt||!outcome.finishedAt)reasons.push('physical_interval_not_confirmed');
    return {attemptPieceId:m.id,pieceId:piece.id,sampleCode:piece.sampleCode??null,
      pieceOutcomeId:outcome.id,pieceOutcomeRevisionNo:outcome.revisionNo,
      physicalEffect:outcome.physicalEffect,operatorIdentityState:outcome.operatorIdentityState,
      actualOperatorId:outcome.actualOperatorId,actualReporterId:outcome.actualReporterId,
      startedAt:outcome.startedAt,finishedAt:outcome.finishedAt,observedAt:outcome.observedAt,
      originInputRevisionId:outcome.originInputRevisionId,receiptId:outcome.receiptId,
      completedPhysicalAttempts:piece.completedPhysicalAttempts,
      physicalSourceEligible:reasons.length===0,physicalSourceIssues:reasons,
      coverage:memberCoverage.map(c=>({attemptCoverageId:c.id,sampleUseId:c.sampleUseId,
        requirementId:c.requirementId,criterionSourceId:c.criterionSourceId,
        requirement:clone(requirements.get(c.requirementId)),sampleUse:clone(uses.get(c.sampleUseId))}))};
  });
  must(outcomes.length===members.length,'当前outcome含额外或缺少成员');
  const result=freeze({version:'LOCAL.QLT02.original-value-physical-context.1',
    tenantId:a.tenantId,siteId:a.inspection.siteId,collectionId:a.collection.id,inspectionId:a.inspection.id,
    birthCommandKey:birthKey,worldRevision:head.worldRevision,
    attemptId:t.id,attemptControlId:t.control.id,attemptVersion:t.control.version,
    originalExecutionKey:t.executionKey,methodRevisionId:t.methodRevisionId,
    attemptStatus:t.status,inspectionVersion:head.currentInspection.version,facts,
    allPhysicalSourcesEligible:facts.every(f=>f.physicalSourceEligible),
    valueReceptionProven:false,methodAndCalibrationAdmissionProven:false,
    actualMeasurerQualificationProven:false,resultSetSubmitted:false,globalIssued:false,sql:false});
  Root.verifyLocalBornHead(state,head);
  frames.set(result,{reader,head});return result;
}

export function verifyMeasurementPhysicalContext(reader,context){
  const r=readers.get(reader),proof=frames.get(context);
  must(r&&proof?.reader===reader,'物理来源帧克隆/跨reader/归档不能取得真实读权');
  Root.verifyLocalBornHead(r.state,proof.head);
  must(same(context.facts.map(f=>f.pieceId),proof.head.aggregate.attemptPieces.filter(m=>m.attemptId===context.attemptId).map(m=>m.pieceId)),
    '物理来源成员全集不一致');
  return context;
}

// Historical original access uses the actual original reader, never a current
// born-head export: a pending successor must not redefine old original bytes.
export function captureMeasurementPhysicalHistoricalProof(reader,context){
  verifyMeasurementPhysicalContext(reader,context);
  const r=readers.get(reader),receipts=new Set(context.facts.map(f=>f.receiptId));
  const history=Root.localPhysicalBirthView(r.state).history;
  must(Array.isArray(history),'真实Root原命令历史不可读');
  const selected=[],found=new Set();
  for(const h of history){
    const original=Root.readLocalPhysicalBirthOriginal(r.state,h.key);
    must(original.status==='completed','原物理来源命令字段资格不足');
    const record=original.record,receiptId=record.packet.R.receipt.receiptId;
    if(h.key===r.birthKey||record.aggregate?.attempt?.id===context.attemptId){
      selected.push({key:h.key,receiptId,commandCode:record.B.commandCode});
      if(receipts.has(receiptId))found.add(receiptId);
    }
  }
  must(found.size===receipts.size,'当前逐件outcome的真实原回执历史不完整');
  verifyMeasurementPhysicalContext(reader,context);
  const proof=freeze({version:'LOCAL.QLT02.physical-history-access.1',tenantId:context.tenantId,
    siteId:context.siteId,attemptId:context.attemptId,sourceCommands:clone(selected)});
  historicalProofs.set(proof,{reader,selected});return proof;
}

export function verifyMeasurementPhysicalHistoricalAccess(reader,proof=null){
  const r=readers.get(reader);must(r,'真实物理来源reader必需');
  const p=proof===null?null:historicalProofs.get(proof);
  must(proof===null||p?.reader===reader,'真实物理历史原帧必需，归档/跨reader不能代入');
  for(const source of p?.selected??[{key:r.birthKey,commandCode:'quality.samplingCollection.record'}]){
    const original=Root.readLocalPhysicalBirthOriginal(r.state,source.key);
    must(original.status==='completed'&&original.record?.B.commandCode===source.commandCode,
      '当前原物理来源字段读取资格不足');
    if(source.receiptId)must(original.record.packet.R.receipt.receiptId===source.receiptId,'原来源命令回执身份发生变化');
  }
  return Object.freeze({historicalPhysicalReadVerified:true,currentHeadExported:false});
}
