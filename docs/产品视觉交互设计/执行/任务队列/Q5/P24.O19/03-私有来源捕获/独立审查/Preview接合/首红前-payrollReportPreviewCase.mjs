// Actual read consumer of a same-realm LOCAL capture. This creates content
// previews only; formal Dataset/seal/job/artifact authority remains absent.
import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {reservePayrollReportCapture,checkPayrollReportCapture} from './payrollReportSourceCase.mjs';
import {projectPayrollReportPreviewContent} from './payrollReportPreview.mjs';
const copy=x=>structuredClone(x),vault=new Map(),version='rpt019-preview.1';
function frame(s){const v=vault.get(s?.caseId);if(!v||canonical(s)!==v.head)throw Error('工资预览当前私有头不符');return v;}
function current(v){const source=checkPayrollReportCapture(v.token);if(canonical(source.captureDocument.reference)!==canonical(v.captureReference))throw Error('工资预览原捕获身份已变');return source;}
export async function createPayrollReportPreviewCase(getSource,captureKey){
 const token=reservePayrollReportCapture(getSource,captureKey),source=checkPayrollReportCapture(token),captureReference=copy(source.captureDocument.reference),packet=source.captureDocument.body.sourcePacket;
 const content=await projectPayrollReportPreviewContent(packet);checkPayrollReportCapture(token);
 const previewId=crypto.randomUUID(),createdAt=new Date().toISOString(),body=freeze({kind:'LOCAL_payroll_report_content_preview',previewId,createdAt,captureReference,sourceCaseId:source.sourceCaseId,sourceViewId:source.sourceViewId,readerActorId:source.readerActorId,purpose:source.purpose,query:copy(source.business.query),content,formalDatasetIssued:false,sealedSnapshotIssued:false,jobIssued:false,artifactIssued:false,doesNotGrantExecution:true});
 const document=freeze({reference:{documentRevisionId:previewId,schemaRevisionId:'24900000-0000-4000-8000-000000001002',digest:await digest(body)},codec:'PAYROLL-REPORT-PREVIEW-LOCAL161.1.preview_document',localSchemaRole:'preview_document',formalIssuerIssued:false,body});
 checkPayrollReportCapture(token);
 const s=freeze({caseId:crypto.randomUUID(),modelVersion:version,generation:'1',stage:'preview_ready',captureKey,previewReference:copy(document.reference)}),v={token,captureReference,document,head:canonical(s)};vault.set(s.caseId,v);return s;
}
export function payrollReportPreviewCaseView(s){const v=frame(s);try{current(v);}catch{return freeze({kind:'restricted',stage:'source_recheck_required',notice:'当前来源或读取职责已变，恢复后从当前捕获重新打开预览；历史预览不授当前来源资格',formalDatasetIssued:false,artifactIssued:false});}return freeze({kind:'readable',stage:s.stage,previewReference:copy(v.document.reference),captureReference:copy(v.captureReference),query:copy(v.document.body.query),content:copy(v.document.body.content),formalDatasetIssued:false,sealedSnapshotIssued:false,jobIssued:false,artifactIssued:false});}
export function payrollReportPreviewOriginal(s){const v=frame(s);current(v);return copy(v.document);}
