const root='docs/system/新MES系统设计/';
export const returnStorySources={
 protocol:{path:root+'353-U24D3客户实收供应实退与补源四命令完整协议.md',sha256:'d956385ed784325d0c23ab434370ff2a53b66198a8ba9f9cd3b350df04e8cae1'},
 stages:{path:root+'351-U24D3八个数量现场动作完整协议与退货入口纠正.md',sha256:'89bbe3b9273cee69021741890ec7742f622c8ecc7eb35c5c04e1b4d69e4989ef'},
 current:{path:root+'全波次设计附件/U25整轮审查/warehouse478/仓储交付业务链与收货退货分支恢复详细设计.md',sha256:'1c4acaf5f751177450a61998d15f2e7a7e258ef25603874780c03ceaa7b2b9b8'},
 input:{path:root+'全波次设计附件/U25整轮审查/warehouse479/contracts/39-business-and-actual-result.bundle.schema.json',sha256:'36ddab6948ccd7e606ceee2460a2b3452cd39f7e5c7bbe49a308013a24baa362',pointer:'/$defs/business.AV458-c25bfb8b68cd0428abe5/properties/payload'}
};
export const returnStoryCases=[['authorized','仅批准退货许可'],['received_pending','实际已收，分类与权利待核'],['partial_sources','数量来源只核齐30/40'],['quantity_complete','数量来源齐，质量权利仍待核'],['rights_held','原权利已核，隔离仍限制'],['decision','处置决定已批，尚未执行'],['applied','实际处置30，不再实收一次'],['unknown','现场见40，实收登记结果未知']];
export const returnStoryPurposes=[['rework','返工'],['restricted_use','受限使用'],['scrap','废品去向']];
export function returnStoryReview(caseId='partial_sources',purpose='rework'){
 const scenario=returnStoryCases.some(([id])=>id===caseId)?caseId:'partial_sources';
 const target=returnStoryPurposes.some(([id])=>id===purpose)?purpose:'rework';
 const authorizedOnly=scenario==='authorized',unknown=scenario==='unknown';
 const actual=unknown?null:authorizedOnly?0:40;
 const sources=unknown?{accepted:null,unreceived:null,pending:null}:authorizedOnly?{accepted:0,unreceived:0,pending:0}:scenario==='received_pending'?{accepted:0,unreceived:0,pending:40}:scenario==='partial_sources'?{accepted:20,unreceived:10,pending:10}:{accepted:30,unreceived:10,pending:0};
 const resolved=['rights_held','decision','applied'].includes(scenario),approved=['decision','applied'].includes(scenario),applied=scenario==='applied'?30:0;
 return {scenario,purpose:target,purposeLabel:returnStoryPurposes.find(([id])=>id===target)[1],formalEffect:false,
  baseline:{order:1000,originalFirstShipment:600,allShipments:1000},authorization:50,observed:authorizedOnly?0:40,actual,authorizationUse:actual,authorizationRemaining:actual===null?null:50-actual,originalReturnStockCredit:actual,sources,
  quantityState:unknown?'unknown':authorizedOnly?'not_received':sources.pending?'pending':'complete',qualityState:unknown?'unknown':authorizedOnly?'not_received':resolved?'resolved':'pending',qualityKnownQuantity:resolved?40:null,
  approved:approved?30:0,disposed:applied,undisposed:actual===null?null:actual-applied,secondActualReturn:0,
  qualityDescription:unknown?'现场40件观察保留；本次登记及质量归属结果待原键核对。':authorizedOnly?'批准只授50件范围，尚未发生本例实收。':resolved?(scenario==='applied'?'原质量归属已核；原隔离归属保历史，当前去向和用途另核。':'本例假定40件原权利、物理选择及派生链已核齐，仍在隔离限制内。'):'实退量可已知40；原权利归属未齐，保待核，不虚构原权利来源或完成证明。',
  dispositionDescription:unknown?'登记未知，后续处置尚未推进；不能据现场观察直接补正式库存。':scenario==='applied'?'原实退40中30已按真实决定处理，余10待处置；不再收30，不再消费原退货许可。':scenario==='decision'?'本例假定30件处置决定已批准；实际执行尚未发生，40仍待处置。':'处置决定和实际去向分别负责，本截点未执行处置。',
  currentOrdinaryRelease:'not_inferred',contractReopened:false,financialEffectAutomaticallyCreated:false,
  limitation:target==='restricted_use'?'受限使用只限本例已批准客户A和用途；不等普通合格。':'返工/废品去向不回加原质量权利；废品库位不等物理销毁。'
 };
}
