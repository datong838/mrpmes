// Versioned successor content projection; the fixed 6a771 preview and its
// original UI/source graphs remain unchanged. No Dataset/output is issued.
import {digest,freeze,decimal,amount} from '../payrollCalculation/payrollExact.mjs';
import {projectPayrollReportPreviewContent} from './payrollReportPreview.mjs';
import {reservePayrollReportCapture,checkPayrollReportCapture,assertPayrollReportCaptureCurrent} from './payrollReportSourceCase.mjs';
const copy=x=>structuredClone(x);
export async function projectPayrollReportComponentLineage(input){
 const c=freeze(copy(input)),base=await projectPayrollReportPreviewContent(c),r=copy(base),proofs=[];
 r.profileCode='PAYROLL-REPORT-COMPONENT-LINEAGE-LOCAL161.1';
 // Incomplete or hidden original evidence must not be repaired by matching a
 // display label. A known root annotation and complete actual row sets are
 // required before assigning the delta to any current component.
 if(c.selectedColumns.includes('adjustmentAmount')&&['payroll_adjustment','payroll_line','payroll_statement_line','payroll_employee_statement','payroll_component_revision'].every(k=>c.complete[k])){
  const raw=new Map(c.tables.payroll_line.map(x=>[x.id,x])),components=new Map(c.tables.payroll_component_revision.map(x=>[x.id,x])),adjustments=new Map(c.tables.payroll_adjustment.map(x=>[x.id,x]));
  for(const stId of c.selectedStatementIds){
   const summary=r.summaryContext.find(s=>s.statementId===stId),summaryRow=summary&&r.mainRows.find(row=>row.rowKey===summary.parentRowKey);
   // A component-only request has no root annotation proof in this projection;
   // preserve its explicit unknown until a complete summary is selected too.
   if(summaryRow?.cells.adjustmentAmount?.state!=='known')continue;
   const lines=c.tables.payroll_statement_line.filter(l=>l.statement_id===stId),applications=c.adjustmentApplications.filter(a=>a.statementId===stId&&a.inclusion!=='excluded'),targets=[];let resolvable=true;
   for(const application of applications){
    const adj=adjustments.get(application.adjustmentId),original=adj&&raw.get(adj.original_payroll_line_id),component=original&&components.get(original.component_revision_id);
    const candidates=original&&component?lines.filter(line=>line.component_revision_id===original.component_revision_id&&raw.get(line.payroll_line_id)?.component_revision_id===original.component_revision_id):[];
    if(candidates.length!==1){resolvable=false;break;}
    targets.push({application,adj,original,component,line:candidates[0]});
   }
   if(!resolvable){r.diagnostics.push({code:'COMPONENT_ADJUSTMENT_LINEAGE_UNRESOLVED',statementId:stId});continue;}
   for(const line of lines){
    const rowKey='p19.'+(await digest({grain:'component',ids:[stId,line.id]})).slice(0,56),row=r.mainRows.find(row=>row.rowKey===rowKey);if(!row||row.cells.adjustmentAmount?.state!=='unknown'||row.cells.adjustmentAmount.reasonCode!=='CONTRACT_UNRESOLVED')continue;
    const own=targets.filter(t=>t.line.id===line.id),delta=own.reduce((n,t)=>n+decimal(t.adj.amount_delta),0n),currency=summary.currentLiability.currencyCode;
    row.cells.adjustmentAmount={state:'known',value:amount(delta),currencyCode:currency,roundingPolicyRevisionId:c.roundingPolicyRevisionId,amountBasis:'original'};
    for(const t of own){
     proofs.push({parentRowKey:rowKey,statementId:stId,statementLineId:line.id,payrollLineId:line.payroll_line_id,componentRevisionId:t.component.id,originalPayrollLineId:t.original.id,adjustmentId:t.adj.id,inclusion:t.application.inclusion,meaning:'same actual component revision, explicit same-root application; annotation only'});
     if(!r.companions.payroll_adjustment.some(x=>x.parentRowKey===rowKey&&x.source.id===t.adj.id))r.companions.payroll_adjustment.push({parentRowKey:rowKey,parentGrainVariant:'component',source:copy(t.adj),application:copy(t.application)});
    }
   }
  }
 }
 r.componentLineageProofs=proofs;r.completeWithinSuppliedScope=Object.values(c.complete).every(Boolean)&&!r.diagnostics.length&&r.mainRows.every(row=>Object.values(row.cells).every(cell=>cell.state!=='unknown'));
 return freeze(r);
}
export async function readCapturedPayrollReportComponentLineage(getSource,key){
 const token=reservePayrollReportCapture(getSource,key),source=checkPayrollReportCapture(token),content=await projectPayrollReportComponentLineage(source.captureDocument.body.sourcePacket);
 const result=freeze({profileCode:'PAYROLL-REPORT-CAPTURED-LINEAGE-LOCAL161.1',captureReference:copy(source.captureDocument.reference),sourceCaseId:source.sourceCaseId,readerActorId:source.readerActorId,purpose:source.purpose,content,contentOnly:true,doesNotGrantExecution:true,nativeCollectorQualified:false,formalDatasetIssued:false,sealedSnapshotIssued:false,artifactIssued:false});
 // Finish cloning and freezing before the last current-owner check. A normal
 // source transition during assembly must invalidate this read, including ABA.
 assertPayrollReportCaptureCurrent(token);return result;
}
