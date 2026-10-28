// Purpose-parent content decoder. A protected producer must separately prove
// the complete source universe, actual amounts, ownership and live observation.
import {freeze} from '../payrollCalculation/payrollExact.mjs';
import {assertReconciliationLocalRow} from './reconciliationLocalTables.mjs';
import {assertPurposeOriginRow} from './reconciliationPurposeTables.mjs';

const definitions={trades:'commodity_trade',tradeSettlements:'trade_settlement',bills:'commercial_bill',billEvents:'bill_event'};
const eq=(a,b,keys)=>keys.every(k=>a[k]===b[k]);
export function decodePurposeOriginContent(input){
 const s=freeze(structuredClone(input)),maps={};
 for(const [key,table] of Object.entries({...definitions,payments:'payment',useEvents:'payment_use_event'})){
  if(!Array.isArray(s[key]))throw Error('完整专用父集合缺失 '+key);
  const map=new Map();for(const row of s[key]){
   (definitions[key]?assertPurposeOriginRow:assertReconciliationLocalRow)(table,row);
   if(map.has(row.id))throw Error('专用父身份重复 '+table);map.set(row.id,row);
  }maps[key]=map;
 }
 for(const t of s.trades){
  if(!['entity','employee'].includes(t.owner_kind)||(t.owner_kind==='entity'?t.owner_employee_id!==null:!t.owner_employee_id))throw Error('商品真实所有者分支不符');
 }
 for(const r of s.tradeSettlements){
  const t=maps.trades.get(r.trade_id),p=r.payment_id===null?null:maps.payments.get(r.payment_id);
  if(!t||t.tenant_id!==r.tenant_id||r.payment_id!==null&&(!p||!eq(t,p,['tenant_id','legal_entity_id'])))throw Error('交易结算须真实成交及同法人原款');
 }
 for(const e of s.billEvents){
  const b=maps.bills.get(e.bill_id),p=e.payment_id===null?null:maps.payments.get(e.payment_id);
  if(!b||!eq(e,b,['tenant_id','legal_entity_id','currency_code'])||e.payment_id!==null&&(!p||!eq(e,p,['tenant_id','legal_entity_id'])))throw Error('票据事件须161实际票据/法人/票据币及原款');
 }
 const bindings=[],classified=new Set();
 for(const e of s.useEvents){
  const p=maps.payments.get(e.payment_id);
  if(!p||!eq(e,p,['tenant_id','legal_entity_id'])||e.currency_code!==p.currency_code)throw Error('用途须同真实原款法人及付款币');
  if(e.origin_kind==='trade_settlement'){
   const r=maps.tradeSettlements.get(e.trade_settlement_id),t=maps.trades.get(e.commodity_trade_id);
   if(e.bill_event_id!==null||e.bill_id!==null||!r||!t||!eq(e,r,['tenant_id','payment_id'])||r.trade_id!==t.id||!eq(e,t,['tenant_id','legal_entity_id']))throw Error('用途不能借另一交易结算/成交/原款');
   classified.add('trade_settlement:'+r.id);
   bindings.push({eventId:e.id,paymentId:p.id,originKind:e.origin_kind,originId:r.id,parentId:t.id,ownerKind:t.owner_kind,ownerEmployeeId:t.owner_employee_id,requiresIndependentOwnerAdmission:t.owner_kind==='employee'});
  }else if(e.origin_kind==='bill_event'){
   const r=maps.billEvents.get(e.bill_event_id),b=maps.bills.get(e.bill_id);
   if(e.trade_settlement_id!==null||e.commodity_trade_id!==null||!r||!b||!eq(e,r,['tenant_id','payment_id','legal_entity_id'])||r.bill_id!==b.id||!eq(e,b,['tenant_id','legal_entity_id']))throw Error('用途不能借另一票据事件/票据/法人/原款');
   classified.add('bill_event:'+r.id);
   bindings.push({eventId:e.id,paymentId:p.id,originKind:e.origin_kind,originId:r.id,parentId:b.id,ownerKind:null,ownerEmployeeId:null,requiresIndependentOwnerAdmission:false});
  }else throw Error('用途须具名trade_settlement或bill_event专用父');
 }
 // Existing payment references remain visible even when the new use tables
 // contain no events. No profit/loss, margin or face value becomes a use amount.
 const paymentReferences=[];
 for(const [key,kind] of [['tradeSettlements','trade_settlement'],['billEvents','bill_event']])for(const r of s[key])if(r.payment_id!==null)paymentReferences.push({originKind:kind,originId:r.id,paymentId:r.payment_id,parentLinked:classified.has(kind+':'+r.id),quantityKnown:false,requiresSourceQuantity:true});
 const unclassifiedPaymentReferences=paymentReferences.filter(r=>!r.parentLinked);
 return freeze({contentOnly:true,sourceCompletenessEstablished:false,purposeOriginProducerQualified:false,beneficiaryAttributionProducerQualified:false,currentWriterAuthorized:false,originBindings:bindings,paymentReferences,unclassifiedPaymentReferences,amountsDecoded:false});
}
