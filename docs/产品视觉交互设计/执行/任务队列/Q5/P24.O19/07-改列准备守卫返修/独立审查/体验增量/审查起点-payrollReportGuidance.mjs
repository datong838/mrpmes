// Read presentation only. Roles describe the next LOCAL task; this module does
// not assign an account, disclose an unread source, or grant output authority.
import {freeze} from '../payrollCalculation/payrollExact.mjs';
const sources={payroll_adjustment:'工资调整',payroll_component_revision:'工资组件修订',payroll_employee_statement:'工资责任单',payroll_liability_basis:'工资责任依据',payroll_liability_control:'工资责任当前基准',payroll_line:'原工资行',payroll_payment_allocation:'原付款分配',payroll_run:'工资批次版本',payroll_source:'工资计算来源',payroll_statement_line:'责任单分项'};
export function payrollReportRunLabels(packet){return freeze(Object.fromEntries((packet?.tables.payroll_run??[]).map(run=>[run.id,run.run_no+' · 修订'+String(run.revision_no)])));}
export function payrollReportNextSteps(packet,content){
 if(!packet||!content)return freeze([]);const steps=[];
 for(const [table,complete]of Object.entries(packet.complete))if(!complete){const payment=table==='payroll_payment_allocation';steps.push({code:'MISSING_'+table,source:sources[table]??table,role:payment?'薪资与资金核对岗':'薪资专员',action:payment?'核齐本责任根全部合法历史付款与反向原件；保持当前未知，不补0。补齐后重读来源并重新准备。':'补齐这份固定工资版本的'+(sources[table]??table)+'及原父关系；再重读来源并重新准备。'});}
 for(const diagnostic of content.diagnostics){if(['ADJUSTMENT_ORIGINAL_LINE_UNAVAILABLE','ADJUSTMENT_PARENT_UNAVAILABLE'].includes(diagnostic.code))steps.push({code:diagnostic.code,source:'调整原工资行及历史责任分项',role:'薪资专员',action:'沿调整原行核实同员工、同法人和同责任根的历史父链；缺父时保留未知，补齐后重新准备。'});else if(diagnostic.code==='COMPONENT_ADJUSTMENT_LINEAGE_UNRESOLVED')steps.push({code:diagnostic.code,source:'历史调整与当前组件的归属',role:'薪资专员',action:'核实原组件修订与当前分项的确切关系；不能凭项目同名推认归属，确认后重读来源。'});}
 if(!steps.length&&content.mainRows.some(row=>Object.values(row.cells).some(cell=>cell.state==='unknown')))steps.push({code:'UNRESOLVED_REPORT_CONTENT',source:'工资分项与责任汇总依据',role:'薪资专员',action:'核对未知单元格的原来源和组件归属；同时保留同一捕获的责任汇总作核对依据，补齐后重新准备。'});
 return freeze(steps.filter((step,i,all)=>all.findIndex(x=>x.code===step.code)===i));
}
