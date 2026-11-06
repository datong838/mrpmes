// Full selected462 RPT019 parameter candidate, kept separate from the older
// LOCAL capture query. References here are syntax, never a source/scope grant.
import {freeze} from '../payrollCalculation/payrollExact.mjs';
import {mixedFactMicroseconds} from './reconciliationMixedTime.mjs';
export const payrollReportParameterKeys=Object.freeze(['schemaVersion','reportCode','asOf','knowledgeCut','timeBasis','scope','grainVariants','selectedColumns','filterPolicy','aggregationPolicy','vocabularyManifest','unitCurrencyRoundingBasis','selectedCompanions']);
const columns=Object.freeze(['employeeId','payrollRevisionKey','payItem','earnedAmount','adjustmentAmount','paidAmount','currency']);
const companions=freeze({payroll_adjustment:['id','original_payroll_line_id','adjustment_run_id','amount_delta','approval_id','status'],payroll_source:['id','payroll_line_id','labor_entry_id','attendance_entry_id','allocated_amount'],statement_totals:['__full_typed_section']});
function snapshot(x,parents=new Set()){
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return x;
 if(!x||typeof x!=='object'||parents.has(x))throw Error('报表参数须无循环JSON');const a=Array.isArray(x),ks=Reflect.ownKeys(x),ds=Object.getOwnPropertyDescriptors(x);
 if(!a&&Object.getPrototypeOf(x)!==Object.prototype||ks.some(k=>typeof k!=='string')||a&&(ks.length!==x.length+1||ks.some(k=>k!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(k)||Number(k)>=x.length))))throw Error('报表参数须准确普通JSON');
 parents.add(x);const o=a?[]:{};for(const k of ks){if(a&&k==='length')continue;const d=ds[k];if(!('value'in d)||!d.enumerable)throw Error('报表参数拒绝访问器和隐藏键');Object.defineProperty(o,k,{value:snapshot(d.value,parents),enumerable:true,writable:true,configurable:true});}parents.delete(x);return o;
}
function keys(o,required){if(!o||Array.isArray(o)||Object.getPrototypeOf(o)!==Object.prototype||Object.keys(o).length!==required.length||required.some(k=>!Object.hasOwn(o,k)))throw Error('完整报表参数字段不符');}
const full=(re,s)=>typeof s==='string'&&re.exec(s)?.[0]===s;
function reference(r){keys(r,['id','contentSchemaRevisionId','contentDigest']);for(const k of ['id','contentSchemaRevisionId'])if(!full(/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i,r[k]))throw Error('报表参数引用须完整UUID');if(!full(/^[0-9a-f]{64}$/,r.contentDigest))throw Error('报表参数引用须完整sha256');}
function selection(a,allowed,min){if(!Array.isArray(a)||a.length<min||a.length>allowed.length||new Set(a).size!==a.length||a.some(k=>typeof k!=='string'||!allowed.includes(k)))throw Error('报表参数选择须准确非重复注册字段');}
export function decodePayrollReportParameterCandidate(input){
 const p=snapshot(input);keys(p,payrollReportParameterKeys);if(p.schemaVersion!=='u24-report-parameters.design.462.1'||p.reportCode!=='RPT-019')throw Error('须RPT019准确参数版本');
 mixedFactMicroseconds(p.asOf);mixedFactMicroseconds(p.knowledgeCut);if(!['occurred','posted'].includes(p.timeBasis))throw Error('须准确timeBasis，不把posted改成occurred');
 for(const k of ['scope','filterPolicy','aggregationPolicy','vocabularyManifest','unitCurrencyRoundingBasis'])reference(p[k]);selection(p.grainVariants,['component','system.statement_total'],1);selection(p.selectedColumns,columns,1);
 if(!Array.isArray(p.selectedCompanions)||p.selectedCompanions.length>3)throw Error('须准确伴随节选择');const seen=new Set();for(const s of p.selectedCompanions){keys(s,['sectionKey','selectedColumns']);if(typeof s.sectionKey!=='string'||!Object.hasOwn(companions,s.sectionKey)||seen.has(s.sectionKey))throw Error('伴随节须具名且同节只能选一次');seen.add(s.sectionKey);selection(s.selectedColumns,companions[s.sectionKey],1);}
 return freeze({profileCode:'PAYROLL-REPORT-PARAMETER-CANDIDATE-LOCAL161.1',parameters:p,dateTimeGrammar:'LOCAL161.strict_microseconds',scopeReferencesResolved:false,filterAndAggregationPoliciesVerified:false,vocabularyAndRoundingVerified:false,actualParameterQueryIssued:false,nativeCollectorQualified:false,formalDatasetIssued:false,doesNotGrantExecution:true,localCaptureAdapterAvailable:false,adapterGap:'旧LOCAL8字段查询没有scope/filterPolicy/aggregationPolicy/vocabulary/rounding/selectedCompanions准入，不直接改名转换；posted也不能降成occurred。'});
}
