import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {projectPayrollReportPreviewContent as project} from '/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/payrollReportPreview.mjs';
const read=n=>JSON.parse(fs.readFileSync(new URL(n,import.meta.url))),write=(n,x)=>fs.writeFileSync(new URL(n,import.meta.url),JSON.stringify(x,null,2));
const domain='/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement/';
const pins=()=>Object.fromEntries(['payrollReportPreview.mjs','payrollReportTables.mjs'].map(n=>[n,crypto.createHash('sha256').update(fs.readFileSync(domain+n)).digest('hex')]));
const startPins=pins(),checks=[];
// These are explicit controlled content probes, not issued rows, approvals, collector evidence or current owners.
// All identifiers are archival identities reused solely inside inputs; none are minted.
const positive=read('same-parent-adjustment-positive-input.json'),targetId=positive.adjustmentApplications[0].statementId;
const target=c=>c.tables.payroll_employee_statement.find(s=>s.id===targetId);
const summary=(r,id=targetId)=>r.summaryContext.find(s=>s.statementId===id);
const cell=(r,id=targetId)=>r.mainRows.find(x=>x.rowKey===summary(r,id)?.parentRowKey)?.cells.adjustmentAmount;
async function probe(name,c,check){write('修后复验-'+name+'-input.json',c);let result,error;try{result=await project(c);}catch(e){error=e.message;}const actual={accepted:!!result,...(result?{result}:{error})};write('修后复验-'+name+'-first-result.json',actual);try{check(result,error);checks.push({name,pass:true,accepted:!!result,error:error??null,adjustment:result?cell(result):null,diagnostics:result?.diagnostics??null});}catch(e){checks.push({name,pass:false,accepted:!!result,error:error??null,assertion:e.message});}}
await probe('原跨员工首红原样重放',read('other-employee-adjustment-explicitly-applied-to-selected-statement-input.json'),(r,e)=>{assert(!r);assert.match(e,/调整.*员工/);});
await probe('同父五元不重新计应付',structuredClone(positive),(r)=>{assert.equal(cell(r).value,'5.0000');assert.equal(summary(r).statementNetPayable.value,'2083.3333');assert.equal(summary(r).paidNet.value,'101.0000');assert.equal(summary(r).remaining.value,'1982.3333');});
await probe('原缺历史basis重放',read('missing-old-basis-declared-incomplete-input.json'),r=>{assert(r.summaryContext.some(s=>s.paidNet.state==='unknown'&&s.remaining.state==='unknown'));assert(r.diagnostics.some(d=>d.code==='HISTORICAL_PAYMENT_PARENT_UNAVAILABLE'));});
await probe('原零版本重放',read('zero-current-control-version-input.json'),(r,e)=>{assert(!r);assert.match(e,/正版本/);});
{
 const c=read('other-employee-adjustment-explicitly-applied-to-selected-statement-input.json'),st=target(c),adj=c.tables.payroll_adjustment[0],bindings=c.tables.payroll_statement_line.filter(l=>l.payroll_line_id===adj.original_payroll_line_id);
 for(const l of bindings){l.employee_id=st.employee_id;c.tables.payroll_employee_statement.find(s=>s.id===l.statement_id).employee_id=st.employee_id;}
 c.selectedStatementIds=[st.id];
 await probe('同员工不同责任root不得套用',c,(r,e)=>{assert(!r);assert.match(e,/同员工同合法责任根/);});
}
{
 const c=structuredClone(positive),st=target(c),other=c.tables.payroll_employee_statement.find(s=>s.liability_root_id!==st.liability_root_id);c.adjustmentApplications.push({...c.adjustmentApplications[0],statementId:other.id});
 await probe('同delta显式跨root两次拒绝',c,(r,e)=>{assert(!r);assert.match(e,/跨责任根重复应用/);});
}
function earlier(){const c=structuredClone(positive),st=target(c),old=c.tables.payroll_employee_statement.find(s=>s.liability_root_id===st.liability_root_id&&s.id!==st.id),line=c.tables.payroll_statement_line.find(l=>l.statement_id===st.id),basis=c.tables.payroll_liability_basis.find(b=>b.primary_statement_id===old.id);assert(old&&basis);const historical={...structuredClone(line),id:old.id,statement_id:old.id,run_id:old.run_id,payroll_line_id:basis.id};c.tables.payroll_statement_line.push(historical);c.tables.payroll_adjustment[0].original_payroll_line_id=historical.payroll_line_id;return c;}
await probe('合法旧行root保留但当前分项未知',earlier(),r=>{assert.equal(cell(r).value,'5.0000');assert.equal(summary(r).paidNet.value,'101.0000');assert(r.mainRows.filter(x=>x.grainVariant==='component'&&x.cells.employeeId.value.id===target(positive).employee_id).every(x=>x.cells.adjustmentAmount.state==='unknown'));});
{
 const c=earlier();c.adjustmentApplications=[];await probe('旧行漏声明不变零',c,r=>{assert.equal(cell(r).state,'unknown');});
}
{
 const c=structuredClone(positive),st=target(c),old=c.tables.payroll_employee_statement.find(s=>s.liability_root_id===st.liability_root_id&&s.id!==st.id),line=c.tables.payroll_statement_line.find(l=>l.statement_id===st.id);c.tables.payroll_statement_line.push({...structuredClone(line),id:old.id,statement_id:old.id,run_id:old.run_id});
 await probe('同原行两历史binding摘要仅一次',c,r=>{assert.equal(cell(r).value,'5.0000');});
}
{
 const c=structuredClone(positive),st=target(c),foreign=c.tables.payroll_employee_statement.find(s=>s.liability_root_id!==st.liability_root_id),foreignId=foreign.id,otherEmployee=foreign.employee_id;
 for(const rows of Object.values(c.tables))for(const row of rows)if(row.employee_id===otherEmployee)row.employee_id=st.employee_id;
 const line=c.tables.payroll_statement_line.find(l=>l.statement_id===st.id),free=c.tables.payroll_liability_basis.find(b=>b.primary_statement_id===foreignId).id;
 c.tables.payroll_statement_line.push({...structuredClone(line),id:free,statement_id:foreignId,run_id:foreign.run_id});
 await probe('双同员工root共享原键未声明另一root不二计',c,r=>{assert.equal(cell(r).value,'5.0000');assert.equal(cell(r,foreignId).state,'unknown');assert.notEqual(cell(r,foreignId).value,'5.0000');});
}
{
 const c=earlier(),adj=c.tables.payroll_adjustment[0];c.tables.payroll_statement_line=c.tables.payroll_statement_line.filter(l=>l.payroll_line_id!==adj.original_payroll_line_id);c.complete.payroll_statement_line=false;
 await probe('历史父不可核保unknown诊断',c,r=>{assert.equal(cell(r).state,'unknown');assert(r.diagnostics.some(d=>d.code==='ADJUSTMENT_PARENT_UNAVAILABLE'));});
}
const endPins=pins();assert.deepEqual(endPins,startPins);const actual={scope:'Bounded independent recheck of fixed Preview; controlled raw content only, no source/approval/collector/current owner claim; no author suite or scalar suite rerun.',startPins,endPins,checks,passed:checks.filter(x=>x.pass).length,total:checks.length};write('调整父链修后有界独立复验.actual.json',actual);console.log(JSON.stringify(actual,null,2));if(checks.some(x=>!x.pass))process.exitCode=1;
