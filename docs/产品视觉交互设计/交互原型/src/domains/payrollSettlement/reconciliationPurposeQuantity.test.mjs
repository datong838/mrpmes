import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync} from 'node:fs';
import {digest} from '../payrollCalculation/payrollExact.mjs';
import {purposeOriginModelSHA} from './reconciliationPurposeTables.mjs';
import {decodePurposeQuantityContent as decode,purposeQuantityProfile} from './reconciliationPurposeQuantity.mjs';
const model=JSON.parse(readFileSync(new URL('../../../../../dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json',import.meta.url)));
const id=n=>'20600000-0000-4000-8000-'+String(n).padStart(12,'0');
function row(name,v){return Object.fromEntries(model.tables.find(t=>t.name===name).columns.map(c=>[c.name,Object.hasOwn(v,c.name)?v[c.name]:c.nullable?null:c.type==='uuid'?id(900):c.type==='timestamptz'?'2026-10-29T12:00:00.000000+08:00':c.type==='date'?'2026-10-29':c.type==='integer'?1:c.type==='bigint'?'1':c.type.startsWith('numeric')?'1.0000':'LOCAL']));}
async function fixture(){
 const common={tenant_id:id(1),legal_entity_id:id(2)},p=row('payment',{...common,id:id(3),currency_code:'CNY',amount:'100.0000'}),t=row('commodity_trade',{...common,id:id(4),currency_code:'USD',owner_kind:'entity',owner_employee_id:null}),ts=row('trade_settlement',{id:id(5),tenant_id:id(1),trade_id:t.id,payment_id:p.id,profit_loss:'999.0000'});
 const body={profileCode:purposeQuantityProfile,modelSHA256:purposeOriginModelSHA,fixtureKey:'LOCAL-QUANTITY-CONTENT-TEST',tenantId:id(1),legalEntityId:id(2),paymentId:p.id,originKind:'trade_settlement',originId:ts.id,parentId:t.id,paymentCurrencyCode:'CNY',totalPaymentAmount:'60.0000',components:[{componentKey:'original-economic-part',amountPayment:'60.0000'}],formalIssuerIssued:false};
 const reference={documentRevisionId:id(6),schemaRevisionId:id(7),digest:await digest(body)};
 return {fixtureKey:body.fixtureKey,origins:{payments:[p],trades:[t],tradeSettlements:[ts],bills:[],billEvents:[],useEvents:[]},evidence:[{originKind:body.originKind,originId:body.originId,source:reference}],documents:[{reference,localSchemaRole:'purpose_quantity',formalIssuerIssued:false,body}]};
}
async function rehash(f){f.documents[0].reference.digest=await digest(f.documents[0].body);f.evidence[0].source=structuredClone(f.documents[0].reference);}
test('explicit CNY60 is separate from trade profit999 and does not grant authority or employee attribution',async()=>{
 const f=await fixture(),r=await decode(f);assert.equal(r.kind,'decoded_content');assert.equal(r.knownQuantityOrigins[0].totalPaymentAmount,'60.0000');assert.equal(r.knownQuantityOrigins[0].components[0].economicUseKey.length,86);for(const k of ['sourceCompletenessEstablished','purposeOriginProducerQualified','beneficiaryAttributionProducerQualified','currentWriterAuthorized'])assert.equal(r[k],false);assert(Object.isFrozen(r.knownQuantityOrigins));
});
test('missing evidence keeps actual payment reference unresolved rather than zero',async()=>{
 const f=await fixture();f.evidence=[];f.documents=[];const r=await decode(f);assert.equal(r.kind,'incomplete');assert.equal(r.knownQuantityOrigins.length,0);assert.equal(r.unresolvedPaymentReferences.length,1);assert.equal(r.unresolvedPaymentReferences[0].quantityKnown,false);
});
test('bill quantity binds actual bill/event parents and explicitly uses payment currency, not bill face currency',async()=>{
 const f=await fixture(),common={tenant_id:id(1),legal_entity_id:id(2)},b=row('commercial_bill',{...common,id:id(10),currency_code:'USD',face_amount:'999.0000'}),e=row('bill_event',{...common,id:id(11),bill_id:b.id,payment_id:id(3),currency_code:'USD'});f.origins.trades=[];f.origins.tradeSettlements=[];f.origins.bills=[b];f.origins.billEvents=[e];Object.assign(f.documents[0].body,{originKind:'bill_event',originId:e.id,parentId:b.id});Object.assign(f.evidence[0],{originKind:'bill_event',originId:e.id});await rehash(f);const r=await decode(f);assert.equal(r.knownQuantityOrigins[0].totalPaymentAmount,'60.0000');assert.equal(r.knownQuantityOrigins[0].paymentCurrencyCode,'CNY');f.documents[0].body.paymentCurrencyCode='USD';await rehash(f);await assert.rejects(decode(f),/付款币/);
});
test('canonical economic identity survives document alias/reorder, while exact source bytes remain different',async()=>{
 const f=await fixture();f.documents[0].body.components=[{componentKey:'A',amountPayment:'20.0000'},{componentKey:'B',amountPayment:'40.0000'}];await rehash(f);const a=await decode(f),g=structuredClone(f);g.documents[0].reference.documentRevisionId=id(99);g.documents[0].body.components.reverse();await rehash(g);const b=await decode(g),keys=r=>r.knownQuantityOrigins[0].components.map(c=>c.economicUseKey).sort();assert.deepEqual(keys(a),keys(b));assert.notEqual(a.knownQuantityOrigins[0].source.digest,b.knownQuantityOrigins[0].source.digest);assert.notEqual(a.knownQuantityOrigins[0].source.documentRevisionId,b.knownQuantityOrigins[0].source.documentRevisionId);
});
test('recomputed body hashes cannot authorize another actual parent/payment/legal/currency or fixture',async()=>{
 for(const [k,v] of [['tenantId',id(99)],['legalEntityId',id(99)],['paymentId',id(99)],['originId',id(99)],['parentId',id(99)],['paymentCurrencyCode','USD'],['fixtureKey','OTHER'],['formalIssuerIssued',true]]){const f=await fixture();f.documents[0].body[k]=v;await rehash(f);await assert.rejects(decode(f),/实际父|原款|法人|付款币/);}
});
test('partial partitions, duplicate components, missing amounts and sub-quantum amounts cannot create quantity',async()=>{
 for(const mutate of [b=>b.components[0].amountPayment='59.9999',b=>b.components.push({...b.components[0]}),b=>delete b.components[0].amountPayment,b=>b.components[0].amountPayment='60.00001',b=>b.totalPaymentAmount=null,b=>b.components[0].amountPayment='-60.0000']){const f=await fixture();mutate(f.documents[0].body);await rehash(f);await assert.rejects(decode(f));}
});
test('same actual origin cannot be counted twice via duplicate evidence or an extra document alias',async()=>{
 const f=await fixture();f.evidence.push(structuredClone(f.evidence[0]));await assert.rejects(decode(f),/唯一/);const g=await fixture(),alias=structuredClone(g.documents[0]);alias.reference.documentRevisionId=id(99);g.documents.push(alias);await assert.rejects(decode(g),/额外文档/);
});
test('digest and whole three-field reference are binding; pure content success is not a source signature',async()=>{
 const f=await fixture();f.documents[0].body.totalPaymentAmount='61.0000';await assert.rejects(decode(f),/摘要/);const g=await fixture();g.evidence[0].source={...g.evidence[0].source,schemaRevisionId:id(99)};await assert.rejects(decode(g),/完整原引用/);const h=await fixture();h.documents[0].body.totalPaymentAmount='70.0000';h.documents[0].body.components[0].amountPayment='70.0000';await rehash(h);const r=await decode(h);assert.equal(r.knownQuantityOrigins[0].totalPaymentAmount,'70.0000');assert.equal(r.purposeOriginProducerQualified,false);assert.equal(r.currentWriterAuthorized,false);
});
