import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {decodePurposeOriginContent as decode} from './reconciliationPurposeOrigins.mjs';
import {assertPurposeOriginRow} from './reconciliationPurposeTables.mjs';
// Typed relation examples only. These rows are not protected source facts.
const model=JSON.parse(readFileSync(new URL('../../../../../dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json',import.meta.url)));
const id=n=>'20400000-0000-4000-8000-'+String(n).padStart(12,'0');
function row(name,values){return Object.fromEntries(model.tables.find(t=>t.name===name).columns.map(c=>[c.name,Object.hasOwn(values,c.name)?values[c.name]:c.nullable?null:c.type==='uuid'?id(900):c.type==='timestamptz'?'2026-10-29T12:00:00.000000+08:00':c.type==='date'?'2026-10-29':c.type==='integer'?1:c.type==='bigint'?'9007199254740993':c.type.startsWith('numeric')?'1.0000':'LOCAL']));}
function fixture(kind='trade_settlement'){
 const common={tenant_id:id(1),legal_entity_id:id(2)},p=row('payment',{...common,id:id(3),currency_code:'CNY',counterparty_kind:'employee',employee_id:id(4),payroll_run_id:null,partner_id:null});
 const t=row('commodity_trade',{...common,id:id(5),currency_code:'USD',owner_kind:'entity',owner_employee_id:null});
 const ts=row('trade_settlement',{tenant_id:id(1),id:id(6),trade_id:t.id,payment_id:p.id,profit_loss:'999.0000',margin_amount:'888.0000'});
 const b=row('commercial_bill',{...common,id:id(7),currency_code:'USD',face_amount:'777.0000'});
 const be=row('bill_event',{...common,id:id(8),bill_id:b.id,payment_id:p.id,currency_code:'USD',amount:'666.0000'});
 const e=row('payment_use_event',{...common,id:id(9),payment_id:p.id,currency_code:'CNY',origin_kind:kind,trade_settlement_id:kind==='trade_settlement'?ts.id:null,commodity_trade_id:kind==='trade_settlement'?t.id:null,bill_event_id:kind==='bill_event'?be.id:null,bill_id:kind==='bill_event'?b.id:null,amount_payment:'60.0000',previous_event_id:null,settlement_allocation_id:null,allocation_mode:'direct_use'});
 return {payments:[p],trades:[t],tradeSettlements:[ts],bills:[b],billEvents:[be],useEvents:[e]};
}
test('actual parents decode without inferring use amounts from profit, margin, bill face or event amount',()=>{
 for(const kind of ['trade_settlement','bill_event']){const f=fixture(kind),r=decode(f);assert.equal(r.originBindings.length,1);assert.equal(r.unclassifiedPaymentReferences.length,1);assert.equal(r.amountsDecoded,false);assert.equal(r.purposeOriginProducerQualified,false);assert.equal(r.currentWriterAuthorized,false);assert.equal(r.sourceCompletenessEstablished,false);assert(!Object.hasOwn(r.originBindings[0],'amount'));}
});
test('161 bill legal field is required and both actual bill and event legal parents are bound',()=>{
 for(const mutate of [f=>delete f.bills[0].legal_entity_id,f=>f.bills[0].legal_entity_id=id(99),f=>f.billEvents[0].legal_entity_id=id(99),f=>f.billEvents[0].currency_code='EUR']){const f=fixture('bill_event');decode(f);mutate(f);assert.throws(()=>decode(f));}
});
test('same amounts do not permit borrowing a different payment, trade, bill or tenant',()=>{
 for(const kind of ['trade_settlement','bill_event'])for(const mutate of [f=>f.useEvents[0].payment_id=id(98),f=>f.useEvents[0].tenant_id=id(98),f=>f.useEvents[0].legal_entity_id=id(98),f=>{f.useEvents[0][kind==='bill_event'?'bill_id':'commodity_trade_id']=id(98);},f=>{f[kind==='bill_event'?'billEvents':'tradeSettlements'][0].payment_id=id(98);}]){const f=fixture(kind);decode(f);mutate(f);assert.throws(()=>decode(f));}
});
test('missing or empty purpose events cannot erase existing trade and bill payment references',()=>{
 const f=fixture();let r=decode(f);assert.equal(r.paymentReferences.length,2);assert(r.paymentReferences.every(x=>x.quantityKnown===false&&x.requiresSourceQuantity));f.useEvents[0].allocation_mode='withdrawn';f.useEvents[0].amount_payment='0.0000';r=decode(f);assert.equal(r.paymentReferences.length,2);assert(r.paymentReferences.every(x=>x.quantityKnown===false));f.useEvents=[];r=decode(f);assert.equal(r.unclassifiedPaymentReferences.length,2);assert(r.unclassifiedPaymentReferences.every(x=>x.quantityKnown===false));delete f.billEvents;assert.throws(()=>decode(f),/集合缺失/);
});
test('personal commodity ownership is preserved and requires separate admission; mixed origin branches reject',()=>{
 const f=fixture();f.trades[0].owner_kind='employee';f.trades[0].owner_employee_id=id(4);let r=decode(f);assert.equal(r.originBindings[0].requiresIndependentOwnerAdmission,true);assert.equal(r.currentWriterAuthorized,false);f.useEvents[0].bill_id=f.bills[0].id;assert.throws(()=>decode(f),/另一交易/);f.useEvents[0].bill_id=null;f.trades[0].owner_employee_id=null;assert.throws(()=>decode(f),/所有者/);
});
test('four origin table codecs follow selected161 full columns and retain large version strings',()=>{
 const f=fixture();for(const [key,name] of [['trades','commodity_trade'],['tradeSettlements','trade_settlement'],['bills','commercial_bill'],['billEvents','bill_event']]){
  const v=f[key][0];assertPurposeOriginRow(name,v);assert.equal(v.row_version,'9007199254740993');const missing=structuredClone(v);delete missing[model.tables.find(t=>t.name===name).columns.at(-1).name];assert.throws(()=>assertPurposeOriginRow(name,missing));assert.throws(()=>assertPurposeOriginRow(name,{...v,row_version:9007199254740992}));
 }
});
