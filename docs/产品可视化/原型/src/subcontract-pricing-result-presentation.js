import sources from './subcontract-pricing-result-sources.json';
const schema='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/purchase475/contracts/twenty-one-business-and-result.bundle.schema.json',sha='014a15c32739f64a2ec567bd194184098b303adc8e08c382eb84ccaa4afc09dc';
const groups={
 'subcontract.changeFutureCommercial':[
 ['未来当前价与新商业版',['receiptId','commercialRevisionId','currentCommercialRevisionId'],'只切整单当前全部未履约部分的商业指针；最新商业历史序号不等未来current，已收专用商业版不切未来价。'],
 ['作用范围不含原已收',['effectScopeKind','previousPhysicalReceiptsRepriced'],'原定义future_unfulfilled，100已收80的独立例只作用有据未来20；没有未履约量不能借此改旧80，不暗示支持任意部分并行价。'],
 ['库存、款项和成本发布另办',['inventoryEffectCreated','paymentEffectCreated','costPublished','actualJournalPosted'],'价格变更不再入库、不付款、不发布成本、不实际记总账。受影响历史义务按原批准和期间分别处理。'],
 ],
 'subcontract.confirmReceiptPricing':[
 ['哪笔真实回收、哪次计价',['receiptId','physicalReceiptId','pricingRevisionId','commercialRevisionId','previousPricingRevisionId'],'原物理回收先存在，计价修订只属于这一笔；首次前版有据为空，更正引用实际当前前版。结果回执身份不代物理回收身份。'],
 ['完整绝对价款与相邻差额',['newAbsolutePricing','deltaCostBasisAmount','impactRecheckQueued'],'当前1000→1100→900的独立同币例，差额分别+100、−200，当前价900，不累计3000。重评待办已登记不等财务已调整；完整受影响对象还须核。'],
 ['原物理观察与下游发布分责',['originalPhysicalReceiptCreatedAgain','originalCommercialObservationChanged','inventoryEffectCreated','paymentEffectCreated','costPublished','actualJournalPosted'],'不再次建立物理回收，不改原接收商业观察/物量/质量；不直接付款、总账或成本发布。当前价下降而已占用超额时保连续经济来源并阻新占用，不能换键清零。'],
 ],
};
function same(a,b){return ['path','sha256','pointer'].every(k=>a?.[k]===b?.[k]);}
export function subcontractPricingResultLabel(field){for(const row of sources){const f=row.fields.find(f=>f.name===field?.name&&same(f.source,field.source));if(f)return f.label;}return '';}
export function subcontractPricingResultPlan(guide){
 const row=sources.find(r=>r.code===guide?.code&&r.unit===guide.unit&&r.av===guide.av);if(!row||guide.selection!=='explicit_native_result_uri'||row.rootSource.path!==schema||row.rootSource.sha256!==sha||!same(row.rootSource,guide.rootSource)||guide.businessSection||guide.fields?.length!==row.fields.length||new Set(guide.fields.map(f=>f.name)).size!==row.fields.length)return null;
 for(const f of guide.fields){const expected=row.fields.find(r=>r.name===f.name);if(!expected||!same(f.source,expected.source)||f.type!==expected.type||f.required!==expected.required||Object.hasOwn(expected.constraints,'const')&&f.constraints?.const!==expected.constraints.const)return null;}
 return {title:row.code==='subcontract.changeFutureCommercial'?'未来未履约变价结果：未来当前价与历史已收分开':'真实回收计价结果：当前绝对价、历史观察和影响重评分开',groups:groups[row.code].map(([title,names,text])=>({title,text,fields:names.map(n=>guide.fields.find(f=>f.name===n))})),collections:row.nested.length?[{kind:'object',name:'newAbsolutePricing',title:'完整绝对价款应核哪些内容',children:row.nested}]:[],writeList:false,actualResultRead:false,unknown:'结果未知时只核原对象、原输入和原请求键，原key回放按实际保存Schema读取，不借今天current重构历史；not_found不授权重做。'};
}
