// Presentation intent guard over the fixed private source writer. A changed
// query requires explicit preparation; it never rotates/replays a pending key.
import {canonical,freeze} from '../payrollCalculation/payrollExact.mjs';
import {payrollReportSourceView,executePayrollReportCapture} from './payrollReportSourceCase.mjs';
const fields=['asOf','knowledgeCut','timeBasis','purpose','employeeIds','statementIds','selectedColumns','grainVariants'],arrays=new Set(['employeeIds','statementIds','selectedColumns','grainVariants']);
function querySnapshot(input){
 if(!input||Object.getPrototypeOf(input)!==Object.prototype)throw Error('查询意图须普通JSON对象');const keys=Reflect.ownKeys(input),ds=Object.getOwnPropertyDescriptors(input);
 if(keys.length!==fields.length||keys.some(k=>typeof k!=='string'||!fields.includes(k)))throw Error('查询意图须准确完整字段');
 const out={};for(const k of fields){const d=ds[k];if(!d||!('value'in d)||!d.enumerable)throw Error('查询意图拒绝访问器或隐藏字段');const v=d.value;
  if(arrays.has(k)){if(!Array.isArray(v))throw Error('查询意图列表须JSON数组');const ks=Reflect.ownKeys(v),vs=Object.getOwnPropertyDescriptors(v);if(ks.length!==v.length+1||ks.some(x=>typeof x!=='string'||x!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(x)||Number(x)>=v.length)))throw Error('查询意图数组拒绝空洞或附加键');out[k]=[];for(let i=0;i<v.length;i++){const a=vs[String(i)];if(!a||!('value'in a)||!a.enumerable||typeof a.value!=='string')throw Error('查询意图数组拒绝访问器或非文本');out[k].push(a.value);}}
  else{if(typeof v!=='string')throw Error('查询意图字段须文本');out[k]=v;}
 }return freeze(out);
}
export function payrollReportPreparedQueryStatus(input,query){const desired=querySnapshot(query),view=payrollReportSourceView(input);if(view.kind!=='readable'||!view.sourceReadable||!view.prepared)return freeze({matches:false,reason:'当前无可执行的原来源准备；先核原键或重新准备',frozenColumns:[]});const frozen=view.prepared.business.query,matches=canonical(desired)===canonical(frozen);return freeze({matches,reason:matches?'当前选择与原准备一致':'列选择或查询条件已改变，请重新准备后再提交',frozenColumns:[...frozen.selectedColumns]});}
export async function executePayrollReportCaptureForQuery(input,query,options={}){const desired=querySnapshot(query),status=payrollReportPreparedQueryStatus(input,desired);if(!status.matches)throw Error(status.reason);return executePayrollReportCapture(input,options);}
