export function supplierQuotationObjectReview(objectKey,{requestType='normal',quote='append',comparable=false,limit='unknown'}={}){
 const record=(table,key,title,values={})=>({table,key:objectKey+':'+key,title,values});
 const nextRevision=['append','reject','approve'].includes(quote)?'2':quote==='initial'?'1':null;
 const scopeValues=limit==='bounded'?{min_quantity:'0.000000',max_quantity:'100.000000'}:limit==='explicit'?{min_quantity:'0.000000',max_quantity:null,valid_until:null}:{};
 return {kind:'supplier-quotation-grains-v1',objectKey,prototypeOnly:true,partialProjection:true,requestType,quote,
  request:record('purchase_request','REQUEST','正式申请头尚未读取'),
  series:record('supplier_quote','QUOTE','真实报价系列及当前许可指针尚未读取'),
  revision:record('supplier_quote_revision','REVISION','独立来价修订粒度例',nextRevision?{revision_no:nextRevision}:{}),
  scope:record('supplier_quote_scope','SCOPE','数量窗和期限的部分独立例',scopeValues),
  hasExplicitBounds:limit==='explicit',bounded:limit==='bounded',comparisonExample:comparable===true,
  activeRevisionExample:quote==='approve'?'R2':quote==='append'||quote==='reject'?'R1':null,
  comparison:{pricePerKg:'25.0000',pricePerTonne:'24000.0000',convertedPerKg:'24.0000'},
  actualScopeCollection:'not_read',actualCurrentApproval:null,actualComparable:null,actualAdoptionEligible:null,
  newRequests:[],newQuotes:[],newDecisions:[],newAdoptions:[],newOrders:[],externalMessagesSent:false};
}
