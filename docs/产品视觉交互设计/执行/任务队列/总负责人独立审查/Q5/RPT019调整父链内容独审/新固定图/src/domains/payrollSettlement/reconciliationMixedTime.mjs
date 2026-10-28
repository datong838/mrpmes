import {dateOnly} from '../peopleQualifications/peopleModel.js';
// Exact microsecond comparison; Date's millisecond rounding cannot admit a
// source fact that lies a fraction of a millisecond after the receipt cutoff.
export function mixedFactMicroseconds(value){
 const m=typeof value==='string'&&/^(\d{4}-\d{2}-\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.(\d{1,6}))?(Z|[+-]\d{2}:\d{2})$/.exec(value);
 if(!m||!dateOnly(m[1])||+m[2]>23||+m[3]>59||+m[4]>59||m[6]!=='Z'&&(+m[6].slice(1,3)>23||+m[6].slice(4,6)>59))throw Error('资金事实时刻须真实带时区微秒日期');
 const seconds=Date.parse(`${m[1]}T${m[2]}:${m[3]}:${m[4]}${m[6]}`);if(!Number.isFinite(seconds))throw Error('资金事实日期不可解析');
 return BigInt(seconds)*1000n+BigInt((m[5]??'').padEnd(6,'0'));
}
export function assertPaymentFactsOccurred(data,paymentId,receiptAt){
 const cutoff=mixedFactMicroseconds(receiptAt),p=data.payments.find(p=>p.id===paymentId);if(!p)throw Error('时间核对缺真实原款');
 const checks=[[p.created_at,'payment.created_at'],[p.updated_at,'payment.updated_at']];
 for(const v of data.valuations.filter(v=>v.payment_id===p.id))checks.push([v.created_at,'valuation.created_at'],[v.valued_at,'valuation.valued_at']);
 const lines=data.lines.filter(l=>l.payment_id===p.id),ids=new Set(lines.map(l=>l.id));
 for(const l of lines)checks.push([l.created_at,'line.created_at']);
 for(const r of data.revisions.filter(r=>ids.has(r.line_id)))checks.push([r.created_at,'revision.created_at']);
 for(const e of data.bankEvents.filter(e=>e.payment_id===p.id))checks.push([e.created_at,'bank.created_at'],[e.occurred_at,'bank.occurred_at']);
 for(const e of (data.cashMovements??[]).filter(e=>e.payment_id===p.id))checks.push([e.created_at,'cash.created_at'],[e.effective_at,'cash.effective_at']);
 for(const [time,label] of checks)if(mixedFactMicroseconds(time)>cutoff)throw Error('不能以晚于本次原回执的资金事实清偿 '+label);
 return {contentOnly:true,paymentId,receiptAt,checkedFields:checks.length};
}
