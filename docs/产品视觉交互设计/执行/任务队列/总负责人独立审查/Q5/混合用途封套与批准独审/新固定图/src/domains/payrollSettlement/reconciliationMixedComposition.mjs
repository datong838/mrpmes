// Fourth, separately verified initial source. Existing three-source bytes and
// existing private owners are never updated or bootstrapped by this composition.
import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {composeLocalPayrollInitialContent} from './reconciliationInitialComposition.mjs';
import {verifyLocalMixedSupplementContent} from './reconciliationMixedSource.mjs';
import {collectReconciliationBudgetContent} from './reconciliationBudget.mjs';
const copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b);
const append=['payments','valuations','bankEvents','lines','revisions','initialReceipts','initialReceiptEvidence','initialApprovals','initialApprovalBindings','subjects','payrollAllocations','financialDocuments','allocationValuations','purposeAttributions','settlementAllocations','settlementReversals','useScopes','useEvents','otherConsumers'];
const extra=['trades','tradeSettlements','bills','billEvents','debtValuations'];
function unique(rows,keys,label){const seen=new Set();for(const r of rows){const k=canonical(keys.map(k=>r[k]));if(seen.has(k))throw Error('四源身份或自然键碰撞 '+label);seen.add(k);}}
export async function composeLocalMixedPayrollInitialContent(input){
 const x=freeze(copy(input)),expected=['origin','base','baseDocuments','cash','cashDocuments','fx','fxDocuments','mixed','mixedDocuments'];
 if(!same(Object.keys(x).sort(),expected.sort()))throw Error('四源须显式原发布父、准确三源及独立混合源/原件');
 const three=await composeLocalPayrollInitialContent(Object.fromEntries(expected.filter(k=>!['mixed','mixedDocuments'].includes(k)).map(k=>[k,x[k]])));
 await verifyLocalMixedSupplementContent(x.mixed,x.origin,x.base,x.baseDocuments,x.mixedDocuments);
 const data=copy(three.data);
 for(const k of append){if(!Array.isArray(data[k])||!Array.isArray(x.mixed[k]))throw Error('四源集合缺失，不能充空 '+k);data[k].push(...copy(x.mixed[k]));}
 for(const k of extra){if(Object.hasOwn(data,k)||!Array.isArray(x.mixed[k]))throw Error('混合新专用父集合冲突/缺失 '+k);data[k]=copy(x.mixed[k]);}
 for(const k of [...append,...extra]){
  const rows=data[k];if(rows.length&&rows.every(r=>typeof r.id==='string'))unique(rows,['id'],k);
 }
 for(const [k,keys] of [
  ['payments',['tenant_id','source_namespace','source_event_key']],['payments',['tenant_id','direction','payment_no']],
  ['valuations',['tenant_id','payment_id','revision_no']],['bankEvents',['tenant_id','event_namespace','event_key']],
  ['lines',['tenant_id','source_namespace','source_event_key','source_line_key']],['revisions',['tenant_id','line_id','revision_no']],
  ['useScopes',['tenant_id','payment_id','economic_use_key']],['useEvents',['tenant_id','scope_id','source_event_key']],
  ['initialReceiptEvidence',['receiptId']],['initialApprovalBindings',['approvalId']],
 ])unique(data[k],keys,k);
 const documents=[...copy(three.documents),...copy(x.mixedDocuments)];
 unique(documents.map(d=>({id:d.reference.documentRevisionId})),['id'],'document_revision');
 const ids=new Set(documents.map(d=>d.reference.documentRevisionId));
 for(const r of [...data.initialReceipts,...data.initialApprovals])if(ids.has(r.id))throw Error('混合文档不能冒实体回执或批准');
 // This fixed mixed fixture declares a separate CNY account dimension. It
 // cannot collide with the old bank/FX dimensions or alter a prior payment.
 const bank=x.mixed.bankAccountProjection,priorAccounts=[x.base.bankAccountProjection.id,...x.fx.bankAccountProjections.map(a=>a.id)];
 if(priorAccounts.includes(bank.id))throw Error('混合新银行维度与既有来源身份碰撞');
 for(const p of x.mixed.payments)if(p.bank_account_id!==bank.id||p.tenant_id!==bank.tenant_id||p.legal_entity_id!==bank.legal_entity_id||p.currency_code!==bank.currency_code)throw Error('混合原款须同实际具名账户租户法人币');
 const initialBudgets=data.payments.map(p=>collectReconciliationBudgetContent(data,p.id));
 const mixedBudget=initialBudgets.find(b=>b.payment.paymentId===x.mixed.selections.paymentId);
 if(!mixedBudget||mixedBudget.payment.remainingAmount!=='40.0000'||mixedBudget.recipients.length!==1||mixedBudget.recipients[0].remainingAmount!=='40.0000')throw Error('混合100/普通60/两镜像30须真实共同归约余40');
 data.mixedInitialSourceScope=copy(x.mixed.scope);data.mixedInitialPolicy=copy(x.mixed.policy);data.mixedSourceProfile=x.mixed.profileCode;
 const composition={profileCode:'PAYROLL-MIXED-INITIAL-COMPOSITION-LOCAL161.1',parentPublishedReader:copy(x.origin.reader),threeSourceCompositionDigest:three.compositionDigest,baseScope:copy(x.base.scope),cashScope:copy(x.cash.scope),fxScope:copy(x.fx.scope),mixedScope:copy(x.mixed.scope),collectionIds:Object.fromEntries([...append,...extra].filter(k=>data[k].every(r=>typeof r.id==='string')).map(k=>[k,data[k].map(r=>r.id)])),documentIds:[...ids],declaredInitialCompositionVerified:true,sourceAuthorityEstablished:false,liveSourceCompletenessEstablished:false,currentWriterAuthorized:false,fullPhysicalFKClosureEstablished:false};
 return freeze({composition,compositionDigest:await digest(composition),data,documents,initialBudgets,contentOnly:true,doesNotGrantExecution:true});
}
