export function settlementObjectReview(objectKey,{hasPrice=false,released=false}={}){
 const record=(table,title,values={})=>({table,key:objectKey+':'+table,title,values});
 return {kind:'settlement-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,
  document:record('financial_document','原债务主体、币种与金额尚未读取'),
  line:record('financial_document_line','原计价模式与金融行尚未读取'),
  source:record('billing_source','真实九来源分量尚未读取'),
  snapshot:record('billing_price_snapshot','固定原价税与八位单价尚未读取'),
  allocation:record('billing_acceptance_allocation','原接受分配尚未读取'),
  release:record('billing_acceptance_release','实际有界释放与完成回执尚未读取'),
  pricingReadyExample:hasPrice,releaseObservedExample:released,
  physicalExample:{delivered:100,accepted:60,uom:'kg'},
  fixedAmountExample:{billing_mode:'amount_only',quantity:null,uom_id:null,unit_price:null},
  releaseExample:{originalQuantity:20,releasedQuantity:5,remainingQuantity:15},
  actualEligibleQuantity:null,actualPrice:null,actualCapacity:null,actualRelease:null,
  newDebts:[],newBindings:[],newReleases:[],newRefunds:[]};
}
