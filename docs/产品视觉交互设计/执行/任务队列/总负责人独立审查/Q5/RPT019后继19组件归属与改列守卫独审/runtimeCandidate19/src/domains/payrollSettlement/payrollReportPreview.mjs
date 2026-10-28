// RPT-019 domain content projection only. No Dataset, sealed snapshot, job,
// artifact, native output, permission, or current-owner authority is issued.
import {canonical,digest,freeze,decimal,amount} from '../payrollCalculation/payrollExact.mjs';
import {payrollLiabilityPaid} from './reconciliationArithmetic.mjs';
import {assertPayrollReportRow,payrollReportTableNames,payrollReportModelSHA,payrollReportRawCodec} from './payrollReportTables.mjs';
import {mixedFactMicroseconds} from './reconciliationMixedTime.mjs';
const copy=x=>structuredClone(x),same=(a,b)=>canonical(a)===canonical(b),uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(x),known=value=>({state:'known',value}),na=()=>({state:'not_applicable',reasonCode:'DIFFERENT_GRAIN'}),unknown=(reasonCode='INCOMPLETE_EVIDENCE')=>({state:'unknown',reasonCode});
export const payrollReportColumns=Object.freeze(['employeeId','payrollRevisionKey','payItem','earnedAmount','adjustmentAmount','paidAmount','currency']);
const exact=(o,keys)=>o&&typeof o==='object'&&!Array.isArray(o)&&same(Object.keys(o).sort(),[...keys].sort());
export async function projectPayrollReportPreviewContent(input){
 const c=freeze(copy(input));if(!exact(c,['rowEncoding','tables','complete','scope','selectedStatementIds','selectedColumns','grainVariants','roundingPolicyRevisionId','asOf','knowledgeCut','adjustmentApplications']))throw Error('须完整具名工资输出投影输入');
 if(c.rowEncoding!==payrollReportRawCodec)throw Error('须显式LOCAL raw JSONB编码，不能隐式解包旧447传输');
 if(!exact(c.tables,payrollReportTableNames)||!exact(c.complete,payrollReportTableNames)||!exact(c.scope,['tenantId','employeeIds','legalEntityIds']))throw Error('须十张实际原表、逐表完整性和显式范围');
 for(const k of ['employeeIds','legalEntityIds'])if(!Array.isArray(c.scope[k])||c.scope[k].some(x=>!uuid(x))||new Set(c.scope[k]).size!==c.scope[k].length)throw Error('工资输出范围身份不符');
 if(!Array.isArray(c.grainVariants)||!c.grainVariants.length||new Set(c.grainVariants).size!==c.grainVariants.length||c.grainVariants.some(x=>!['component','system.statement_total'].includes(x)))throw Error('须显式分项/汇总粒度选择');
 if(!uuid(c.scope.tenantId)||!uuid(c.roundingPolicyRevisionId)||!Array.isArray(c.selectedColumns)||!c.selectedColumns.length||new Set(c.selectedColumns).size!==c.selectedColumns.length||c.selectedColumns.some(k=>!payrollReportColumns.includes(k))||!Array.isArray(c.selectedStatementIds)||c.selectedStatementIds.some(x=>!uuid(x))||new Set(c.selectedStatementIds).size!==c.selectedStatementIds.length||!Array.isArray(c.adjustmentApplications))throw Error('工资输出选择/币精度依据不符');
 const cut=mixedFactMicroseconds(c.knowledgeCut),asOf=mixedFactMicroseconds(c.asOf),by={};
 for(const name of payrollReportTableNames){if(!Array.isArray(c.tables[name])||typeof c.complete[name]!=='boolean')throw Error('缺表不默认为空集');by[name]=new Map();for(const r of c.tables[name]){assertPayrollReportRow(name,r);for(const key of ['row_version','version','revision_no'])if(key in r&&BigInt(r[key])<=0n)throw Error('工资输出当前行须正版本或正序号');if(by[name].has(r.id)||r.tenant_id!==c.scope.tenantId||r.employee_id&&!c.scope.employeeIds.includes(r.employee_id)||r.legal_entity_id&&!c.scope.legalEntityIds.includes(r.legal_entity_id))throw Error('工资输出原行重复或越显式范围');if(mixedFactMicroseconds(r.created_at)>cut||r.updated_at&&mixedFactMicroseconds(r.updated_at)>cut||r.effective_at&&mixedFactMicroseconds(r.effective_at)>asOf)throw Error('工资输出来源晚于固定cut');by[name].set(r.id,r);}}
 const diagnostics=[],rows=[],summaryContext=[],companions={payroll_adjustment:[],payroll_source:[]},roots=new Set(),applications=new Map(),unresolvedApplications=new Set(),includedAdjustmentRoots=new Map();
 const adjustmentRoots=new Map(c.tables.payroll_adjustment.map(a=>[a.id,new Set(c.tables.payroll_statement_line.filter(l=>l.payroll_line_id===a.original_payroll_line_id).map(l=>by.payroll_employee_statement.get(l.statement_id)?.liability_root_id).filter(Boolean))]));
 for(const a of c.adjustmentApplications){
  if(!exact(a,['statementId','adjustmentId','inclusion'])||!uuid(a.statementId)||!uuid(a.adjustmentId)||!['already_in_statement','separate_basis_delta','excluded'].includes(a.inclusion))throw Error('调整应用须显式原statement与已应用事实');
  const key=a.statementId+':'+a.adjustmentId,adj=by.payroll_adjustment.get(a.adjustmentId),target=by.payroll_employee_statement.get(a.statementId);
  if(applications.has(key)||!adj)throw Error('调整应用重复或缺实际调整');applications.set(key,a);
  if(!target){if(c.complete.payroll_employee_statement)throw Error('调整应用缺声明statement父');unresolvedApplications.add(key);diagnostics.push({code:'ADJUSTMENT_PARENT_UNAVAILABLE'});continue;}
  if(a.inclusion!=='excluded'){const oldRoot=includedAdjustmentRoots.get(adj.id);if(oldRoot&&oldRoot!==target.liability_root_id)throw Error('同一调整不得跨责任根重复应用');includedAdjustmentRoots.set(adj.id,target.liability_root_id);}
  const original=by.payroll_line.get(adj.original_payroll_line_id),bindings=c.tables.payroll_statement_line.filter(l=>l.payroll_line_id===adj.original_payroll_line_id),parents=bindings.map(line=>({line,parent:by.payroll_employee_statement.get(line.statement_id)})).filter(x=>x.parent);
  if(original&&original.employee_id!==target.employee_id||bindings.some(l=>l.employee_id!==target.employee_id))throw Error('调整原工资行与声明statement员工不符');
  for(const {line,parent}of parents){if(line.employee_id!==parent.employee_id||line.run_id!==parent.run_id||original&&(original.run_id!==line.run_id||original.employee_id!==line.employee_id||original.component_revision_id!==line.component_revision_id||decimal(original.amount)!==decimal(line.source_amount)))throw Error('调整原工资行与历史statement分项父不符');}
  const matched=parents.filter(({parent})=>['tenant_id','employee_id','legal_entity_id','liability_period_id','currency_code','liability_root_id'].every(k=>parent[k]===target[k]));
  if(parents.length&&!matched.length)throw Error('调整应用不属同员工同合法责任根');
  if(!original){if(c.complete.payroll_line)throw Error('完整源缺调整实际原工资行父');unresolvedApplications.add(key);diagnostics.push({code:'ADJUSTMENT_ORIGINAL_LINE_UNAVAILABLE',statementId:target.id,adjustmentId:adj.id,originalPayrollLineId:adj.original_payroll_line_id});}
  if(!matched.length){if(c.complete.payroll_statement_line&&c.complete.payroll_employee_statement)throw Error('调整应用缺原行到同责任root的历史父');unresolvedApplications.add(key);diagnostics.push({code:'ADJUSTMENT_PARENT_UNAVAILABLE'});}
 }
 const money=v=>({state:'known',value:amount(decimal(v)),currencyCode:null,roundingPolicyRevisionId:c.roundingPolicyRevisionId,amountBasis:'original'}),moneyIn=(v,currency)=>({...money(v),currencyCode:currency});
 async function append(grain,ids,cells){if(!c.grainVariants.includes(grain))return null;const rowKey='p19.'+(await digest({grain,ids})).slice(0,56);rows.push({rowKey,grainVariant:grain,cells:Object.fromEntries(c.selectedColumns.map(k=>[k,cells[k]]))});return rowKey;}
 function adjusted(st,lineIds,lineSetComplete=true,summary=false){
  if(!c.complete.payroll_adjustment||!lineSetComplete)return unknown();
  const declared=[...applications.values()].filter(a=>a.statementId===st.id),rootAdjustments=c.tables.payroll_adjustment.filter(a=>adjustmentRoots.get(a.id)?.has(st.liability_root_id));
  if(rootAdjustments.some(a=>!applications.has(st.id+':'+a.id)))return unknown('CONTRACT_UNRESOLVED');
  if(declared.some(a=>unresolvedApplications.has(st.id+':'+a.adjustmentId)))return unknown('HISTORICAL_SOURCE_UNAVAILABLE');
  // Earlier legitimate lines can contribute to the root summary. They are not
  // silently dropped just because replacement primary lines have different IDs.
  const currentIds=c.tables.payroll_statement_line.filter(l=>l.statement_id===st.id).map(l=>l.payroll_line_id);
  if(!summary&&declared.some(a=>a.inclusion!=='excluded'&&!currentIds.includes(by.payroll_adjustment.get(a.adjustmentId).original_payroll_line_id)))return unknown('CONTRACT_UNRESOLVED');
  let delta=0n;
  for(const a of c.tables.payroll_adjustment.filter(a=>lineIds.includes(a.original_payroll_line_id)||summary&&(adjustmentRoots.get(a.id)?.has(st.liability_root_id)||applications.has(st.id+':'+a.id)))){const applied=applications.get(st.id+':'+a.id);if(!applied)return unknown('CONTRACT_UNRESOLVED');if(applied.inclusion!=='excluded')delta+=decimal(a.amount_delta);}
  return moneyIn(amount(delta),st.currency_code);
 }
 for(const id of c.selectedStatementIds){const st=by.payroll_employee_statement.get(id);if(!st){if(c.complete.payroll_employee_statement)throw Error('完整源缺所选statement');diagnostics.push({code:'SELECTED_STATEMENT_UNAVAILABLE'});continue;}
  if(!/^[A-Z]{3}$/.test(st.currency_code)||decimal(st.net_payable_amount)!==decimal(st.additions_amount)-decimal(st.deductions_amount))throw Error('原statement净额/币种不符');
  const root=st.liability_root_id;if(roots.has(root))throw Error('同责任root不可重复选择多个statement汇总');roots.add(root);
  const control=c.tables.payroll_liability_control.find(x=>x.liability_root_id===root),basis=control&&by.payroll_liability_basis.get(control.current_basis_id);
  if(!control||!basis){if(c.complete.payroll_liability_control&&c.complete.payroll_liability_basis)throw Error('完整源缺当前控制及责任依据');diagnostics.push({code:'CURRENT_BASIS_UNAVAILABLE'});}
  if(control&&basis&&(!['tenant_id','liability_root_id','employee_id','legal_entity_id','liability_period_id','currency_code'].every(k=>control[k]===st[k]&&basis[k]===st[k])||basis.control_id!==control.id||basis.primary_statement_id!==st.id))throw Error('须同真实原根及当前basis的primary statement，不按最新修订猜');
  const run=by.payroll_run.get(st.run_id);if(!run&&c.complete.payroll_run)throw Error('完整源缺statement run');if(run&&(run.tenant_id!==st.tenant_id||run.currency_code!==st.currency_code||run.legal_entity_id!==st.legal_entity_id))throw Error('statement真实run复合父不符');
  const common={employeeId:known({entityType:'employee',id:st.employee_id}),payrollRevisionKey:run?known({entityType:'payroll_run',id:run.id}):unknown(),currency:known(st.currency_code)},lines=c.tables.payroll_statement_line.filter(l=>l.statement_id===st.id);
  let signed=0n,additions=0n,deductions=0n,notNet=0n,componentProof=c.complete.payroll_statement_line&&c.complete.payroll_component_revision&&c.complete.payroll_line;
  for(const line of lines){if(line.run_id!==st.run_id||line.employee_id!==st.employee_id)throw Error('statement_line真实父不符');const component=by.payroll_component_revision.get(line.component_revision_id),raw=by.payroll_line.get(line.payroll_line_id);
   if(!component&&c.complete.payroll_component_revision||!raw&&c.complete.payroll_line)throw Error('完整源缺实际组件或工资原行');
   if(raw&&(raw.run_id!==st.run_id||raw.employee_id!==st.employee_id||raw.component_revision_id!==line.component_revision_id||decimal(raw.amount)!==decimal(line.source_amount)))throw Error('工资原行与statement分项不符');
   if(component&&(component.net_effect!==line.net_effect||raw&&component.component_code!==raw.component_code||component.component_code==='system.statement_total'))throw Error('原组件净效力/保留词不符');
   const value=decimal(line.source_amount),net=decimal(line.signed_net_amount);if(!['add','subtract','not_net'].includes(line.net_effect)||net!==(line.net_effect==='add'?value:line.net_effect==='subtract'?-value:0n))throw Error('分项符号须沿固定净效力');
   if(component?.amount_convention==='nonnegative'&&value<0n)throw Error('非负组件不得借负数反转符号');signed+=net;if(line.net_effect==='add')additions+=value;else if(line.net_effect==='subtract')deductions+=value;else notNet+=value;
   const rowKey=await append('component',[st.id,line.id],{...common,payItem:component?known(component.component_code):unknown(),earnedAmount:component?moneyIn(line.source_amount,st.currency_code):unknown(),adjustmentAmount:adjusted(st,[line.payroll_line_id]),paidAmount:na()});
   if(rowKey)for(const src of c.tables.payroll_source.filter(s=>s.payroll_line_id===line.payroll_line_id))companions.payroll_source.push({parentRowKey:rowKey,parentGrainVariant:'component',source:copy(src)});
   if(rowKey)for(const adj of c.tables.payroll_adjustment.filter(a=>a.original_payroll_line_id===line.payroll_line_id))companions.payroll_adjustment.push({parentRowKey:rowKey,parentGrainVariant:'component',source:copy(adj),application:copy(applications.get(st.id+':'+adj.id)??null)});
  }
  if(componentProof&&(signed!==decimal(st.net_payable_amount)||additions!==decimal(st.additions_amount)||deductions!==decimal(st.deductions_amount)||notNet!==decimal(st.not_net_amount)))throw Error('完整组件集合与原statement四份净额不符');
  const scope={tenant_id:st.tenant_id,employee_id:st.employee_id,legal_entity_id:st.legal_entity_id,liability_root_id:root,liability_period_id:st.liability_period_id,currency_code:st.currency_code};
  let paidParentsKnown=!!control&&!!basis;
  for(const allocation of c.tables.payroll_payment_allocation.filter(a=>a.liability_root_id===root)){const old=by.payroll_employee_statement.get(allocation.statement_id),oldBasis=by.payroll_liability_basis.get(allocation.liability_basis_id);if(!old||!oldBasis){if(c.complete.payroll_employee_statement&&c.complete.payroll_liability_basis)throw Error('完整源缺历史付款statement/basis');paidParentsKnown=false;diagnostics.push({code:'HISTORICAL_PAYMENT_PARENT_UNAVAILABLE'});}else if(old.liability_root_id!==root||oldBasis.liability_root_id!==root||control&&oldBasis.control_id!==control.id||!['tenant_id','employee_id','legal_entity_id','liability_period_id'].every(k=>old[k]===st[k]&&oldBasis[k]===st[k])||old.currency_code!==st.currency_code||oldBasis.currency_code!==st.currency_code)throw Error('历史付款不属同合法责任根');}
  const paid=c.complete.payroll_payment_allocation&&paidParentsKnown?payrollLiabilityPaid(scope,c.tables.payroll_payment_allocation):null;
  const rowKey=await append('system.statement_total',[root,st.id],{...common,payItem:known('system.statement_total'),earnedAmount:na(),adjustmentAmount:adjusted(st,lines.map(l=>l.payroll_line_id),c.complete.payroll_statement_line,true),paidAmount:paid?moneyIn(paid.netPaid,st.currency_code):unknown()});
  if(rowKey)summaryContext.push({parentRowKey:rowKey,statementId:st.id,liabilityRootId:root,currentBasisId:basis?.id??null,statementNetPayable:moneyIn(st.net_payable_amount,st.currency_code),currentLiability:basis?moneyIn(basis.liability_amount,st.currency_code):unknown(),paidNet:paid?moneyIn(paid.netPaid,st.currency_code):unknown(),remaining:basis&&paid?moneyIn(amount(decimal(basis.liability_amount)-decimal(paid.netPaid)),st.currency_code):unknown(),componentProofComplete:componentProof,statementNativeTotalsMappingIssued:false});
 }
 return freeze({profileCode:'PAYROLL-REPORT-PREVIEW-LOCAL161.1',rowEncoding:c.rowEncoding,native447Transport:false,modelSHA:payrollReportModelSHA,contentOnly:true,doesNotGrantExecution:true,doesNotGrantSourceOrDownload:true,sourceCompletenessDeclared:Object.values(c.complete).every(Boolean),completeWithinSuppliedScope:Object.values(c.complete).every(Boolean)&&!diagnostics.length&&rows.every(r=>Object.values(r.cells).every(cell=>cell.state!=='unknown')),mainRows:rows,companions,summaryContext,diagnostics,formalDatasetIssued:false,sealedSnapshotIssued:false,jobIssued:false,artifactIssued:false,nativeStatementTotalsIssued:false});
}
