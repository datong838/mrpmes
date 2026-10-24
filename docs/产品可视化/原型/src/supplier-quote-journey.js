export const supplierQuoteScenes=[['initial','初版待审'],['append','追加新来价'],['reject','拒绝新来价'],['approve','批准新来价'],['revoke','撤回当前许可'],['stale','旧决定已失效'],['replay','同来源重复送达'],['conflict','同来源异原值'],['unknown','审核响应未知']];
export function supplierQuoteJourney(id='append'){
 const scene=supplierQuoteScenes.some(([key])=>key===id)?id:'append';
 const d={scene,prototypeOnly:true,independentSnapshot:true,latestRevision:'DEMO-R2',latestNo:'2',latestCollectionRead:true,head:'DEMO-D1',version:'7',state:'active',activeRevision:'DEMO-R1',activeApproval:'DEMO-D1',permissionRead:true,originalEventKey:'DEMO-SUPPLIER-EVENT-R2',originalCommandKey:'DEMO-QUOTE-REVIEW-A',newRevisionCount:0,newDecisionCount:0,actualAdoptionEligible:null,newAdoptions:[],newOrders:[],payments:[],inventory:[],notes:[],action:'supplier.appendQuotationRevision'};
 if(scene==='initial')Object.assign(d,{latestRevision:'DEMO-R1',latestNo:'1',originalEventKey:'DEMO-SUPPLIER-EVENT-R1',head:null,version:'1',state:'unreviewed',activeRevision:null,activeApproval:null,notes:['初版已登记不等商业批准，许可头和当前有效两指针均为空。','没有当前许可不能直接采用；真实物料、规格、数量档及当前供方资格仍待核。'],action:'supplier.registerQuotation'});
 if(scene==='append')Object.assign(d,{newRevisionCount:1,notes:['本例只追加R2正文与价档，许可头仍D1、版本仍7、获准价仍R1。','追加并发还核真实latest序号和原事件唯一，不能只看许可head CAS。']});
 if(scene==='reject')Object.assign(d,{head:'DEMO-D2',version:'8',newDecisionCount:1,notes:['新决定D2拒绝R2；许可头推进，但当前有效价R1与其原批准D1保持。','“最新决定”和“当前批准决定”是不同引用，不把拒绝决定冒有效批准。'],action:'supplier.reviewQuotation'});
 if(scene==='approve')Object.assign(d,{head:'DEMO-D2',version:'8',activeRevision:'DEMO-R2',activeApproval:'DEMO-D2',newDecisionCount:1,notes:['本例独立批准R2后，当前价与当前批准决定一起切到R2/D2。','这不是采购采用；价格范围、来源、当前政策和独立业务批准仍分别核。'],action:'supplier.reviewQuotation'});
 if(scene==='revoke')Object.assign(d,{head:'DEMO-D3',version:'9',state:'revoked',activeRevision:null,activeApproval:null,newDecisionCount:1,notes:['本例仅撤当前R2许可，当前有效两指针清空，历史修订和原决定保留。','不自动复活R1，也不自动改已成立订单、已收商业价或实际库存。'],action:'supplier.revokeQuotation'});
 if(scene==='stale')Object.assign(d,{head:'DEMO-D2',version:'8',activeRevision:'DEMO-R2',activeApproval:'DEMO-D2',notes:['原R1/旧决定不能撤掉别人后来批准的R2；真实当前指针和版本须重新核对。','本截点没有新决定，不重批旧被替代或撤回版；需真实新来价或新商业确认。'],action:'supplier.revokeQuotation'});
 if(scene==='replay')d.notes=['相同供应商原事件和原值重送，保持原R2，不加第三份报价或新序号。','换传输批次或随机事件key不能把同一次来价重生；当前资格仍另核。'];
 if(scene==='conflict')d.notes=['同来源事件键携带不同原值，保原R2并拒差异；不能覆盖原修订或换key绕过。','本例没有新修订或新决定，也不以冲突替换当前已批准价。'];
 if(scene==='unknown')Object.assign(d,{latestCollectionRead:false,head:null,version:null,state:null,activeRevision:null,activeApproval:null,permissionRead:false,newRevisionCount:null,newDecisionCount:null,notes:['只知审核请求已发出，不能判断未审、已准或拒绝；当前许可和版本均未读取。','过去见过R1/D1/版本7不是今天当前许可。只按同一原请求键核对，不新审一次或补成零决定。'],action:null});
 return d;
}
