export const orderChangeCutpoints=[
 ['requested','申请已冻结'],['approved','批准待应用'],['changed','批准后来源变化'],['partial','映射只读到部分'],['applied','应用与映射已读'],['unknown','应用结果未知']
];
const mappingExamples={
 newCommitmentSeries:[{clientBatchKey:'DEMO-NEW-B',orderLineId:'DEMO-LINE-B',seriesId:'DEMO-SERIES-B',seriesVersion:'7',commitmentRevisionId:'DEMO-COMMITMENT-B1',quantity:{value:'20.000000',uomId:'DEMO-UOM-KG'},dueOn:'2026-12-31'}],
 revisedCommitments:[{clientChangeKey:'DEMO-CHANGE-A',orderLineId:'DEMO-LINE-A',seriesId:'DEMO-SERIES-A',seriesVersion:'4',previousCommitmentId:'DEMO-COMMITMENT-A3',commitmentRevisionId:'DEMO-COMMITMENT-A4'}],
 retiredSeries:[{clientChangeKey:'DEMO-RETIRE-C',orderLineId:'DEMO-LINE-C',seriesId:'DEMO-SERIES-C',seriesVersion:'3',applicationLineId:'DEMO-APPLICATION-LINE-C',retiredAt:'2026-10-23T09:00:00+08:00',retirementPolicyRevisionId:'DEMO-RETIRE-POLICY'}]
};
export function orderChangeHandoffReview(cutpoint='requested'){
 if(!orderChangeCutpoints.some(([key])=>key===cutpoint))cutpoint='requested';
 const applied=cutpoint==='applied',partial=cutpoint==='partial',unknown=cutpoint==='unknown',changed=cutpoint==='changed';
 const mappingState=applied?'read':partial?'partial':unknown?'unknown':'not_produced';
 return {prototypeOnly:true,cutpoint,
  request:{receiptKind:'requested',state:'申请已冻结',approvalWorkItem:'已建立审批工作项；不表示批准已完成'},
  approval:cutpoint==='requested'?'批准结果尚未读取':changed?'原批准内容保留，当前来源已变化':'本截点明确假设已独立批准；不是在此点击批准',
  application:{state:unknown?'原应用结果未知':changed?'尚未应用，须重新准备影响':applied||partial?'本例原应用回执已读':'尚未应用',receiptKind:applied||partial?'posted':null,receiptUnknown:unknown},
  baseline:{quantity:'100',fulfilled:'60',closed:'20',remaining:'20'},proposal:{absoluteQuantity:'90',theoreticalRemaining:'10'},
  actualAppliedQuantity:applied?'90':null,actualAppliedRemaining:applied?'10':null,
  mappingState,mappings:Object.fromEntries(Object.entries(mappingExamples).map(([key,value])=>[key,applied||partial&&key==='newCommitmentSeries'?JSON.parse(JSON.stringify(value)):null])),
  mappingsComplete:applied,canAssumeAllMapped:applied,
  note:unknown?'保原应用键查询原回执；当前承诺量、应用身份及三类映射未知，不补0，也不换键重做。':changed?'重新核对原申请、批准和当前完整影响；不能暗换冻结内容沿旧批准继续。':partial?'只看到新增映射首行；修订和退休尚未读到，不能当空数组或据首屏宣布全量完成。此为阅读截点，不给原响应发明hasMore字段。':applied?'分别核三类映射及原批准内容。修订仍是原系列的新承诺内容；退休保留原系列和历史。':'申请、独立批准与应用各自留依据；到达本阅读截点不自动执行下一步。'};
}
