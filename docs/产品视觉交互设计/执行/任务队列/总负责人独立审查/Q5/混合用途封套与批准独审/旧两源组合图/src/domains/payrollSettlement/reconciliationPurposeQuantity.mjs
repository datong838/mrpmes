// Explicit LOCAL quantity evidence, distinct from source authority and budgets.
// The protected producer owns these originals; callers cannot grant themselves
// completeness by presenting a well-formed document to this content decoder.
import {canonical,digest,decimal,amount,freeze} from '../payrollCalculation/payrollExact.mjs';
import {decodePurposeOriginContent} from './reconciliationPurposeOrigins.mjs';
import {purposeOriginModelSHA} from './reconciliationPurposeTables.mjs';
export const purposeQuantityProfile='LOCAL-PAYROLL-PURPOSE-QUANTITY161.1';
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&canonical(Object.keys(o).sort())===canonical([...keys].sort());
const refKeys=['documentRevisionId','schemaRevisionId','digest'];
const bodyKeys=['profileCode','modelSHA256','fixtureKey','tenantId','legalEntityId','paymentId','originKind','originId','parentId','paymentCurrencyCode','totalPaymentAmount','components','formalIssuerIssued'];
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v);
export async function decodePurposeQuantityContent(input){
 const s=freeze(structuredClone(input)),parents=decodePurposeOriginContent(s.origins);
 if(!Array.isArray(s.evidence)||!Array.isArray(s.documents)||typeof s.fixtureKey!=='string'||!s.fixtureKey)throw Error('用途数量须具名原件/来源宇宙，不默认空');
 const docs=new Map();for(const d of s.documents){
  if(!exact(d,['reference','localSchemaRole','formalIssuerIssued','body'])||!exact(d.reference,refKeys)||!uuid(d.reference.documentRevisionId)||!uuid(d.reference.schemaRevisionId)||!/^[0-9a-f]{64}$/.test(d.reference.digest)||docs.has(d.reference.documentRevisionId))throw Error('用途数量文档封套或身份重复');
  if(d.localSchemaRole!=='purpose_quantity'||d.formalIssuerIssued!==false||await digest(d.body)!==d.reference.digest)throw Error('用途数量原文角色/摘要不符');docs.set(d.reference.documentRevisionId,d);
 }
 const byOrigin=new Map(),usedDocs=new Set();
 for(const e of s.evidence){
  if(!exact(e,['originKind','originId','source'])||!exact(e.source,refKeys))throw Error('用途数量证据绑定形态不符');
  const key=e.originKind+':'+e.originId,d=docs.get(e.source.documentRevisionId),r=parents.paymentReferences.find(r=>r.originKind===e.originKind&&r.originId===e.originId);
  if(!r||byOrigin.has(key)||!d||canonical(d.reference)!==canonical(e.source)||usedDocs.has(d.reference.documentRevisionId))throw Error('用途数量须唯一真实原款专用父和完整原引用');
  const p=s.origins.payments.find(p=>p.id===r.paymentId),origin=(e.originKind==='trade_settlement'?s.origins.tradeSettlements:s.origins.billEvents).find(x=>x.id===e.originId),parentId=e.originKind==='trade_settlement'?origin.trade_id:origin.bill_id,b=d.body;
  if(!exact(b,bodyKeys)||b.profileCode!==purposeQuantityProfile||b.modelSHA256!==purposeOriginModelSHA||b.fixtureKey!==s.fixtureKey||b.formalIssuerIssued!==false||b.tenantId!==p.tenant_id||b.legalEntityId!==p.legal_entity_id||b.paymentId!==p.id||b.originKind!==e.originKind||b.originId!==e.originId||b.parentId!==parentId||b.paymentCurrencyCode!==p.currency_code)throw Error('用途数量原文必须同实际父/原款/法人/付款币');
  if(!Array.isArray(b.components)||!b.components.length||decimal(b.totalPaymentAmount)<=0n)throw Error('实际用途总量与互斥分量须已知正数');
  const keys=new Set(),components=[];let total=0n;
  for(const c of b.components){
   if(!exact(c,['componentKey','amountPayment'])||typeof c.componentKey!=='string'||!c.componentKey.trim()||[...c.componentKey].length>128||keys.has(c.componentKey)||decimal(c.amountPayment)<=0n)throw Error('用途源分量须互斥稳定键与已知正量');
   keys.add(c.componentKey);total+=decimal(c.amountPayment);
   const economicUseKey='LOCAL.use-component.1:'+await digest({tenantId:p.tenant_id,paymentId:p.id,originKind:e.originKind,originId:e.originId,componentKey:c.componentKey});
   components.push({componentKey:c.componentKey,economicUseKey,amountPayment:amount(decimal(c.amountPayment))});
  }
  if(total!==decimal(b.totalPaymentAmount))throw Error('用途互斥分量必须守恒，不补未知余量');
  byOrigin.set(key,{originKind:e.originKind,originId:e.originId,parentId,paymentId:p.id,paymentCurrencyCode:p.currency_code,totalPaymentAmount:amount(total),components,source:d.reference});usedDocs.add(d.reference.documentRevisionId);
 }
 if(usedDocs.size!==docs.size)throw Error('用途数量原件有未归入本次真实来源的额外文档');
 const unresolved=parents.paymentReferences.filter(r=>!byOrigin.has(r.originKind+':'+r.originId));
 return freeze({profileCode:purposeQuantityProfile,contentOnly:true,kind:unresolved.length?'incomplete':'decoded_content',sourceCompletenessEstablished:false,purposeOriginProducerQualified:false,beneficiaryAttributionProducerQualified:false,currentWriterAuthorized:false,knownQuantityOrigins:[...byOrigin.values()],unresolvedPaymentReferences:unresolved,amountsFromExplicitOriginalsOnly:true});
}
