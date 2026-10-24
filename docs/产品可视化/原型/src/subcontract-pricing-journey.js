export const subcontractPricingScenes=[['missing','已收，价格依据尚未齐'],['future','只改未来20的商业条件'],['raise','本回收成本基数1000改1100'],['lower','本回收成本基数降900，已占用1000'],['replace','另行批准替换本成本范围'],['unknown','更正确认响应未知']];
export function subcontractPricingJourney(scene){
 if(!subcontractPricingScenes.some(([id])=>id===scene))return null;
 const base={scene,prototypeOnly:true,physicalReceived:80,orderQuantity:100,futureQuantity:20,unit:'kg',currency:'CNY',originalCommercialObservation:'原接收商业观察（保留）',economicSource:'同一真实回收／固定service_price分量',actualCurrentRead:false,actualResultRead:false,realWrites:0,inventoryAdded:0,paymentsAdded:0};
 const examples={
 missing:{pricing:null,lastKnownPricing:null,used:null,scopeA:null,scopeB:null,oldScopeA:null,currentPricingKnown:false,futureChanged:false,notice:'缺价项保持待核；不能用订单头估价或填0创建完整成本计算。实收80不因缺价而变成0。',next:'补齐真实计量、原商业依据、规则与独立批准，再准备本回收计价。'},
 future:{pricing:1000,lastKnownPricing:1000,used:1000,scopeA:600,scopeB:400,oldScopeA:600,currentPricingKnown:true,futureChanged:true,notice:'本例新未来商业条件只作用有据未履约20；已收80及其本回收原成本基数1000保持。',next:'未来新的实际履约另按其受准条款；需要重价旧回收必须另走准确计价动作。'},
 raise:{pricing:1100,lastKnownPricing:1000,previousPricing:1000,used:1000,scopeA:600,scopeB:400,oldScopeA:600,currentPricingKnown:true,futureChanged:false,notice:'本回收当前绝对成本基数1100，较前版差额+100；旧成本600与400仍为原已发布贡献，不自动变成660与440。',next:'登记完整受影响范围；具名岗位分别重评成本、结算、发票和原付款关联。待办已登记不等处理完成。'},
 lower:{pricing:900,lastKnownPricing:1100,previousPricing:1100,used:1000,scopeA:600,scopeB:400,oldScopeA:600,currentPricingKnown:true,futureChanged:false,notice:'本回收成本基数可如实确认900；已占用1000保留，超额100。不能换经济来源键、删旧context或把已用额清0。',next:'阻断新增成本占用／发布，核完整可比范围并受准替代；更正价款本身不消除已发布超额。'},
 replace:{pricing:900,lastKnownPricing:900,used:900,scopeA:500,scopeB:400,oldScopeA:600,currentPricingKnown:true,futureChanged:false,notice:'独立示例另经批准，将范围A原600贡献替为500，保范围B400；合计900，保留原A600历史。不是600再加500。',next:'实际完整来源、原币、可比范围、当前head、期间及批准仍须逐项核准；成本发布没有支付或总账效力。'},
 unknown:{pricing:null,lastKnownPricing:1000,used:1000,scopeA:600,scopeB:400,oldScopeA:600,currentPricingKnown:false,futureChanged:false,notice:'更正确认响应未知。过去已知成本基数1000只是历史观察，不代表当前仍为1000，也不能猜新价900已生效。',next:'保原准确请求键与输入，仅查原回执及今天读取权；not_found不授权换键再计价。'}
 };
 const d={...base,...examples[scene]};return {...d,delta:d.previousPricing===undefined?null:d.pricing-d.previousPricing,remaining:d.pricing===null||d.used===null?null:d.pricing-d.used,blockNewCost:scene==='lower'||scene==='missing'||scene==='unknown',eventStatus:scene==='unknown'?'unknown':'独立教学截点（不执行）'};
}
