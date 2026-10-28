// Named LOCAL content calculations only. A rate row or a green calculation is
// never a source issuer, an approval, a complete read set or a write capability.
import {decimal,amount,halfUp,freeze} from '../payrollCalculation/payrollExact.mjs';
import {dateOnly} from '../peopleQualifications/peopleModel.js';

export const conversionRoundingCode='LOCAL.payroll-conversion.half-up.1';
export const originalPartitionCode='LOCAL.payroll-original-partition.cumulative-half-up-zero-reported.1';
export const originalPartitionPolicy=Object.freeze({code:originalPartitionCode,amountScale:4,rounding:'cumulative_half_up',zeroVirtualRefundShareAllowed:true,zeroVirtualRefundShareReleasesOriginalPayment:false,formalPolicyAdopted:false});
const copy=v=>structuredClone(v),currency=v=>typeof v==='string'&&/^[A-Z]{3}$/.test(v);
const positive=(v,scale=4)=>{const n=decimal(v,scale);if(n<=0n)throw Error('原币分量与率须已知正数');return n;};
const identity=(v,label)=>{if(typeof v!=='string'||!v)throw Error(label+'身份未齐');return v;};
function instant(value){
 if(typeof value!=='string')throw Error('须有时区的真实观察时刻');
 const m=/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if(!m||!dateOnly(m[1])||+m[2]>23||+m[3]>59||+m[4]>59||m[6]!=='Z'&&(+m[6].slice(1,3)>23||+m[6].slice(4)>59))throw Error('真实率时刻非法，不能归一非法日期');
 const ms=Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}${m[6]}`);
 if(!Number.isSafeInteger(ms))throw Error('真实率时刻超界');
 return BigInt(ms)*1000n+BigInt((m[5]??'').padEnd(6,'0'));
}

export function evaluatePayrollConversionContent(input){
 const x=freeze(copy(input));
 if(x.roundingPolicyCode!==conversionRoundingCode||!currency(x.payrollCurrencyCode)||!currency(x.paymentCurrencyCode))throw Error('须明确具名LOCAL舍入与原两币');
 const payroll=positive(x.payrollAmount),payment=positive(x.paymentAmount);
 if(x.payrollCurrencyCode===x.paymentCurrencyCode){
  if(x.rate!==null||payroll!==payment)throw Error('同币须等量且无虚构汇率');
  return freeze({contentOnly:true,kind:'same_currency',payrollAmount:amount(payroll),paymentAmount:amount(payment),rateRevisionId:null,doesNotGrantExecution:true,formalBookFxAsserted:false});
 }
 const r=x.rate;if(!r)throw Error('异币缺真实率正文，不以1代替');
 identity(r.id,'率');identity(r.tenant_id,'率租户');identity(x.tenantId,'本次租户');identity(r.policy_revision_id,'率政策');identity(r.approval_id,'率批准');
 if(r.tenant_id!==x.tenantId||!['market','bank','contract','manual_approved'].includes(r.source_kind)||typeof r.source_key!=='string'||!r.source_key||typeof r.source_digest!=='string'||!/^[0-9a-f]{64}$/.test(r.source_digest))throw Error('率租户/来源正文身份不符');
 const n=positive(r.rate,6),start=instant(r.effective_at),end=instant(r.valid_until),at=instant(x.observedAt);
 if(end<=start||at<start||at>=end)throw Error('不在具名LOCAL半开率窗口内');
 let expected,orientation;
 if(r.from_currency_code===x.paymentCurrencyCode&&r.to_currency_code===x.payrollCurrencyCode){expected=halfUp(payment*n,1000000n);orientation='payment_to_payroll';}
 else if(r.from_currency_code===x.payrollCurrencyCode&&r.to_currency_code===x.paymentCurrencyCode){expected=halfUp(payment*1000000n,n);orientation='payroll_to_payment';}
 else throw Error('率方向不是该原两币，不能借第三币猜转换');
 // Check both the physical amount bound and the positive rounded component.
 amount(expected);if(expected<=0n||expected!==payroll)throw Error('原两币分量未按所给具名率与舍入相等');
 return freeze({contentOnly:true,kind:'converted',payrollAmount:amount(payroll),paymentAmount:amount(payment),rateRevisionId:r.id,orientation,roundingPolicyCode:x.roundingPolicyCode,rateWindowMeaning:'LOCAL_half_open_effective_until',doesNotGrantExecution:true,sourceAuthorityEstablished:false,formalBookFxAsserted:false});
}

// This explicit LOCAL policy partitions the original payment amount over the
// ordered payroll components, including refunds' NON-RELEASED original share.
// A refund's actual incoming amount/currency requires its OWN conversion check.
// The caller must establish complete, sealed economic order; an array alone
// does not prove it. Never release a refund's rounded original share. That
// share can be zero at the fixed precision: report it, never invent a quantum.
export function projectOriginalCurrencyPartition(input){
 const x=freeze(copy(input)),o=x.original,rows=x.history;
 if(x.roundingPolicyCode!==originalPartitionCode||!o||!Array.isArray(rows))throw Error('须原分配、明确有序历史数组和具名原币分摊政策');
 identity(o.id,'原分配');identity(o.payment_id,'原付款');identity(o.payment_counterparty_line_id,'原稳定成功行');
 const parents=['tenant_id','statement_id','employee_id','legal_entity_id','liability_root_id','liability_period_id','payroll_currency_code'];
 for(const k of parents)identity(o[k],k);
 if(!currency(o.payroll_currency_code)||!currency(o.payment_currency_code)||o.allocation_kind!=='allocate'||o.original_allocation_id!==null)throw Error('须真实原allocate及两币');
 const payroll=positive(o.payroll_amount),payment=positive(o.payment_amount);
 if(o.valuation_mode==='same_currency'){
  if(o.payroll_currency_code!==o.payment_currency_code||payroll!==payment||o.fx_rate_revision_id!==null)throw Error('原同币关系非法');
 }else if(o.valuation_mode==='converted'){
  if(o.payroll_currency_code===o.payment_currency_code)throw Error('原converted必须异币');identity(o.fx_rate_revision_id,'原率');
 }else throw Error('未知原转换类型');
 let consumedPayroll=0n,partitionedPayment=0n,releasedPayment=0n,refundRetainedShare=0n;
 const ids=new Set([o.id]),parts=[],roundedZeroRefundOriginalShareIds=[];
 for(const r of rows){
  if(!r||!['reverse','refund'].includes(r.allocation_kind)||!r.id||ids.has(r.id)||r.original_allocation_id!==o.id||parents.some(k=>typeof r[k]!=='string'||r[k]!==o[k]))throw Error('历史顺序项重复或不属同原分配/责任父');
  ids.add(r.id);const q=positive(r.payroll_amount),actual=positive(r.payment_amount);
  if(consumedPayroll+q>payroll)throw Error('累计反向/退款超过原工资币分量');
  const after=consumedPayroll+q,cumulative=after===payroll?payment:halfUp(payment*after,payroll),share=cumulative-partitionedPayment;
  if(share<0n)throw Error('原付款币分区倒退');
  if(r.allocation_kind==='reverse'){
   if(r.payment_id!==o.payment_id||r.payment_currency_code!==o.payment_currency_code||r.payment_counterparty_line_id!==o.payment_counterparty_line_id||r.valuation_mode!==o.valuation_mode||r.fx_rate_revision_id!==o.fx_rate_revision_id)throw Error('反向须原款原稳定行原率，不用今天率');
   if(share<=0n||actual!==share)throw Error('反向原付款币分量不符具名原比例/尾差，不能释放退款份额');
   releasedPayment+=actual;
  }else{
   if(typeof r.payment_id!=='string'||!r.payment_id||r.payment_id===o.payment_id||!currency(r.payment_currency_code))throw Error('退款须另笔新incoming的原币，不能释放旧款');
   if(share===0n)roundedZeroRefundOriginalShareIds.push(r.id);
   refundRetainedShare+=share;
  }
  consumedPayroll=after;partitionedPayment=cumulative;
  parts.push({id:r.id,kind:r.allocation_kind,payrollAmount:amount(q),originalPaymentPartition:amount(share),actualPaymentAmount:amount(actual),actualPaymentCurrencyCode:r.payment_currency_code,releasedOriginalPayment:r.allocation_kind==='reverse'?amount(share):'0.0000'});
 }
 if(releasedPayment+refundRetainedShare+payment-partitionedPayment!==payment)throw Error('原付款币份额不守恒');
 return freeze({contentOnly:true,roundingPolicyCode:x.roundingPolicyCode,originalPartitionPolicy,roundedZeroRefundOriginalShareIds,originalAllocationId:o.id,payrollCurrencyCode:o.payroll_currency_code,originalPaymentCurrencyCode:o.payment_currency_code,remainingPayrollAmount:amount(payroll-consumedPayroll),releasedOriginalPayment:amount(releasedPayment),refundRetainedOriginalShare:amount(refundRetainedShare),notYetPartitionedOriginalPayment:amount(payment-partitionedPayment),originalPaymentStillConsumed:amount(payment-releasedPayment),parts,completeHistoryEstablished:false,sealedOrderEstablished:false,newIncomingConversionEstablished:false,doesNotGrantExecution:true,formalBookFxAsserted:false});
}
