export function quoteQuantityBudget(sourceLimit,accepted,reversed,targetLimit,targetUsed){
 const values=[sourceLimit,accepted,reversed,targetLimit,targetUsed];
 if(values.some(v=>typeof v!=='number'||!Number.isFinite(v)||v<0)||reversed>accepted)return {valid:false,sourceRemaining:null,targetRemaining:null,withinBoth:false};
 const netUsed=accepted-reversed,sourceRemaining=sourceLimit-netUsed,targetRemaining=targetLimit-targetUsed;
 return {valid:sourceRemaining>=0&&targetRemaining>=0,netUsed,sourceRemaining,targetRemaining};
}
export function quoteObjectReview(objectKey,{quoteMode='unit',priceKnown=false,zero=false}={}){
 const fixed=quoteMode==='fixed',known=priceKnown===true;
 const record=(table,key,title,values)=>({table,key:objectKey+':'+key,title,values});
 return {kind:'quote-grains-v1',prototypeOnly:true,partialProjection:true,objectKey,
  priceInputState:known?'known':'pending',priceMode:fixed?'manual_total':'fixed_unit',
  revision:record('customer_quote_revision','REVISION','正式报价修订来源尚未读取',{}),
  line:known?record('customer_quote_line','LINE','正式行粒度的部分合成价例',{
   price_mode:fixed?'manual_total':'fixed_unit',price_basis:fixed?'fixed_total':'per_weight',
   unit_price:fixed?null:zero?'0.00000000':'25.00000000',total_amount:fixed?(zero?'0.0000':'2500.0000'):null
  }):null,
  scope:record('quote_revision_scope_state','SCOPE','本商业版的可接受范围状态待读取',{}),
  capacity:record('quote_acceptance_capacity','CAPACITY','原行容量实际累计待读取',{}),
  priceExample:known?{currency:'CNY',uom:fixed?null:'kg',amount:zero?'0':fixed?'2500':'25'}:null,
  quantityExample:{sourceLimit:100,accepted:60,reversed:20,targetLimit:50,targetUsed:40,proposed:20,...quoteQuantityBudget(100,60,20,50,40)},
  actualAcceptanceCollection:'not_read',actualReversalCollection:'not_read',actualPriceSnapshots:'not_read',actualScope:null,actualRemaining:null,
  newRevisions:[],newAcceptances:[],newReversals:[],paymentEffect:false,wagePriceChanged:false};
}
