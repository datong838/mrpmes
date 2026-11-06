// Versioned LOCAL conversion document producer. Content verification only:
// neither the declared payment binding nor synthetic approval is authority.
import {dateOnly} from '../peopleQualifications/peopleModel.js';
import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {assertCashSourceRow,cashSourceModelSHA} from './reconciliationCashTables.mjs';
import {evaluatePayrollConversionContent,conversionRoundingCode} from './reconciliationConversion.mjs';
export const conversionDocumentProfile='PAYROLL-CONVERSION-DOCUMENTS-LOCAL161.1';
const roles=['policy','rate_source','rate_approval','rate_snapshot','conversion','scope'];
const uuid=v=>typeof v==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
const schema=role=>'19900000-0000-4000-8000-'+String(1000+roles.indexOf(role)).padStart(12,'0');
const copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
const fields=(o,keys,label)=>{if(!o||typeof o!=='object'||Array.isArray(o)||!same(Object.keys(o).sort(),keys.slice().sort()))throw Error(label+'字段不齐或多余');};
const intentKeys=['tenantId','legalEntityId','actorId','paymentId','lineId','statementId','observedAt','payrollCurrencyCode','paymentCurrencyCode','payrollAmount','paymentAmount'];
function intent(input){fields(input,intentKeys,'转换绑定');const stamp=/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,6})?(Z|[+-]\d{2}:\d{2})$/.exec(input.observedAt);if(!stamp||!dateOnly(stamp[1])||+stamp[2]>23||+stamp[3]>59||+stamp[4]>59||!Number.isFinite(Date.parse(input.observedAt)))throw Error('转换观察时刻非法');for(const k of ['tenantId','legalEntityId','actorId','paymentId','lineId','statementId'])if(!uuid(input[k]))throw Error('转换绑定UUID不符 '+k);return freeze(copy(input));}
const policyBody=i=>({profileCode:conversionDocumentProfile,tenantId:i.tenantId,legalEntityId:i.legalEntityId,roundingPolicyCode:conversionRoundingCode,rateWindow:'LOCAL_half_open_effective_until',paymentBindingMeaning:'declared_ids_not_verified_payment_or_liability_source',formalPolicyIssued:false,formalBookFxAsserted:false});
const sourceBody=(i,r)=>({profileCode:conversionDocumentProfile,tenantId:i.tenantId,legalEntityId:i.legalEntityId,rateId:r.id,fromCurrencyCode:r.from_currency_code,toCurrencyCode:r.to_currency_code,rate:r.rate,effectiveAt:r.effective_at,validUntil:r.valid_until,sourceKind:r.source_kind,sourceKey:r.source_key,meaning:'declared_synthetic_quote_not_external_issuer',formalIssuerIssued:false});
const approvalBody=(i,r,p,s)=>({profileCode:conversionDocumentProfile,tenantId:i.tenantId,legalEntityId:i.legalEntityId,rateId:r.id,actorId:i.actorId,rateSource:s,policy:p,meaning:'synthetic_initial_rate_content_confirmation_not_command_approval',formalApprovalIssued:false});
const flags={contentOnly:true,paymentAndLiabilityBindingVerified:false,sourceAuthorityEstablished:false,formalIssuerIssued:false,formalApprovalIssued:false,doesNotGrantExecution:true,formalBookFxAsserted:false};

export async function createLocalPayrollConversionDocuments(input,rateSpec=null){
 const i=intent(input),documents=[];
 async function add(role,body,id=crypto.randomUUID()){
  const reference={documentRevisionId:id,schemaRevisionId:schema(role),digest:await digest(body)};
  documents.push({reference,codec:conversionDocumentProfile+'.'+role,localSchemaRole:role,formalIssuerIssued:false,body:copy(body)});return reference;
 }
 const policy=await add('policy',policyBody(i));let row=null,rateRef=null;
 if(i.payrollCurrencyCode!==i.paymentCurrencyCode){
  fields(rateSpec,['fromCurrencyCode','toCurrencyCode','rate','effectiveAt','validUntil','sourceKind','sourceKey'],'率输入');
  row={id:crypto.randomUUID(),tenant_id:i.tenantId,created_at:i.observedAt,created_by:i.actorId,from_currency_code:rateSpec.fromCurrencyCode,to_currency_code:rateSpec.toCurrencyCode,rate:rateSpec.rate,effective_at:rateSpec.effectiveAt,valid_until:rateSpec.validUntil,source_kind:rateSpec.sourceKind,source_key:rateSpec.sourceKey,source_digest:'',policy_revision_id:policy.documentRevisionId,approval_id:crypto.randomUUID()};
  const source=await add('rate_source',sourceBody(i,row));row.source_digest=source.digest;
  const approval=await add('rate_approval',approvalBody(i,row,policy,source),row.approval_id);
  assertCashSourceRow('fx_rate_revision',row);
  rateRef=await add('rate_snapshot',{profileCode:conversionDocumentProfile,table:'fx_rate_revision',row,policy,source,approval});
 }else if(rateSpec!==null)throw Error('同币不得附虚构率');
 const calculation=evaluatePayrollConversionContent({...i,rate:row,roundingPolicyCode:conversionRoundingCode});
 const conversionRef=await add('conversion',{profileCode:conversionDocumentProfile,intent:i,policy,rateSnapshot:rateRef,calculation,...flags});
 const conversion={kind:calculation.kind,payrollCurrencyCode:i.payrollCurrencyCode,paymentCurrencyCode:i.paymentCurrencyCode,payrollAmount:calculation.payrollAmount,paymentAmount:calculation.paymentAmount,...(row?{fxRateRevisionId:row.id}:{}),conversion:conversionRef};
 const scopeId=crypto.randomUUID(),scope=await add('scope',{profileCode:conversionDocumentProfile,modelSha256:cashSourceModelSHA,intent:i,conversion,documentIds:[...documents.map(d=>d.reference.documentRevisionId),scopeId],...flags},scopeId);
 return freeze({profileCode:conversionDocumentProfile,intent:i,conversion,scope,documents,...flags});
}

export async function verifyLocalPayrollConversionDocuments(input){
 const x=freeze(copy(input));fields(x,['profileCode','intent','conversion','scope','documents',...Object.keys(flags)],'转换资料');
 const i=intent(x.intent);if(x.profileCode!==conversionDocumentProfile||Object.keys(flags).some(k=>x[k]!==flags[k])||!Array.isArray(x.documents))throw Error('转换非授权边界或文档集合不符');
 const docs=new Map(),roleDocs=new Map();for(const d of x.documents){
  fields(d,['reference','codec','localSchemaRole','formalIssuerIssued','body'],'转换文档');fields(d.reference,['documentRevisionId','schemaRevisionId','digest'],'转换DocRef');
  if(!uuid(d.reference.documentRevisionId)||!roles.includes(d.localSchemaRole)||roleDocs.has(d.localSchemaRole)||docs.has(d.reference.documentRevisionId)||d.reference.schemaRevisionId!==schema(d.localSchemaRole)||d.codec!==conversionDocumentProfile+'.'+d.localSchemaRole||d.formalIssuerIssued!==false||d.reference.digest!==await digest(d.body))throw Error('转换文档角色/引用/原文摘要不符');
  docs.set(d.reference.documentRevisionId,d);roleDocs.set(d.localSchemaRole,d);
 }
 const resolve=(ref,role)=>{const d=docs.get(ref?.documentRevisionId);if(!d||d.localSchemaRole!==role||!same(ref,d.reference))throw Error('转换完整DocRef/角色未命中 '+role);return d;};
 const scope=resolve(x.scope,'scope').body;if(!same(scope,{profileCode:conversionDocumentProfile,modelSha256:cashSourceModelSHA,intent:i,conversion:x.conversion,documentIds:scope.documentIds,...flags})||!Array.isArray(scope.documentIds)||!same([...scope.documentIds].sort(),[...docs.keys()].sort()))throw Error('转换全集scope不闭合');
 const c=resolve(x.conversion.conversion,'conversion').body;
 const policy=resolve(c.policy,'policy');if(!same(policy.body,policyBody(i)))throw Error('转换政策正文/租户法人不符');
 let row=null;
 if(i.payrollCurrencyCode!==i.paymentCurrencyCode){
  const rateDoc=resolve(c.rateSnapshot,'rate_snapshot'),r=rateDoc.body;fields(r,['profileCode','table','row','policy','source','approval'],'率快照');
  if(r.profileCode!==conversionDocumentProfile||r.table!=='fx_rate_revision'||!same(r.policy,policy.reference))throw Error('率实际政策父不符');
  row=r.row;assertCashSourceRow('fx_rate_revision',row);
  const source=resolve(r.source,'rate_source'),approval=resolve(r.approval,'rate_approval');
  if(row.tenant_id!==i.tenantId||row.created_by!==i.actorId||row.created_at!==i.observedAt||row.policy_revision_id!==policy.reference.documentRevisionId||row.approval_id!==approval.reference.documentRevisionId||row.source_digest!==source.reference.digest||!same(source.body,sourceBody(i,row))||!same(approval.body,approvalBody(i,row,policy.reference,source.reference)))throw Error('率实际来源/批准/政策/身份父不符');
  if(docs.size!==6)throw Error('异币转换全集须六角色');
 }else if(c.rateSnapshot!==null||docs.size!==3)throw Error('同币转换不得借率角色');
 const calculation=evaluatePayrollConversionContent({...i,rate:row,roundingPolicyCode:conversionRoundingCode});
 if(!same(c,{profileCode:conversionDocumentProfile,intent:i,policy:policy.reference,rateSnapshot:c.rateSnapshot,calculation,...flags}))throw Error('转换正文/计算/非执行边界不符');
 const expected={kind:calculation.kind,payrollCurrencyCode:i.payrollCurrencyCode,paymentCurrencyCode:i.paymentCurrencyCode,payrollAmount:calculation.payrollAmount,paymentAmount:calculation.paymentAmount,...(row?{fxRateRevisionId:row.id}:{}),conversion:resolve(x.conversion.conversion,'conversion').reference};
 if(!same(x.conversion,expected))throw Error('原生转换形状与实际原文不符');
 return freeze({profileCode:conversionDocumentProfile,conversion:copy(expected),rate:row&&copy(row),documentCount:docs.size,...flags});
}
