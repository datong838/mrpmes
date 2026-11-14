// Actual read consumer of a same-realm LOCAL capture. This creates content
// previews only; formal Dataset/seal/job/artifact authority remains absent.
import {canonical,digest,freeze} from '../payrollCalculation/payrollExact.mjs';
import {reservePayrollReportCapture,checkPayrollReportCapture} from './payrollReportSourceCase.mjs';
import {projectPayrollReportComponentLineage as projectPayrollReportPreviewContent} from './payrollReportComponentLineage.mjs';
const copy=x=>structuredClone(x),vault=new Map(),version='rpt019-lineage-preview.1';
function jsonTree(x,parents=new Set()){
 if(x===null||typeof x==='string'||typeof x==='boolean'||typeof x==='number'&&Number.isFinite(x))return;
 if(!x||typeof x!=='object'||parents.has(x))throw Error('工资预览头须无循环JSON');
 const array=Array.isArray(x),keys=Reflect.ownKeys(x),descriptors=Object.getOwnPropertyDescriptors(x);
 if(keys.some(k=>typeof k!=='string')||!array&&Object.getPrototypeOf(x)!==Object.prototype)throw Error('工资预览头须普通JSON');
 if(array&&(keys.length!==x.length+1||keys.some(k=>k!=='length'&&(!/^(?:0|[1-9][0-9]*)$/.test(k)||Number(k)>=x.length))))throw Error('工资预览JSON数组拒绝额外键和空洞');
 parents.add(x);for(const k of keys){if(array&&k==='length')continue;const d=descriptors[k];if(!('value'in d)||!d.enumerable)throw Error('工资预览JSON拒绝访问器和隐藏属性');jsonTree(d.value,parents);}parents.delete(x);
}
function frame(input){jsonTree(input);const s=freeze(copy(input)),v=vault.get(s?.caseId);if(!v||canonical(s)!==v.head)throw Error('工资预览当前私有头不符');return{s,v};}
function current(v){const source=checkPayrollReportCapture(v.token);if(canonical(source.captureDocument.reference)!==canonical(v.captureReference))throw Error('工资预览原捕获身份已变');return source;}
export async function createPayrollReportPreviewCase(getSource,captureKey){
 const token=reservePayrollReportCapture(getSource,captureKey),source=checkPayrollReportCapture(token),captureReference=copy(source.captureDocument.reference),packet=source.captureDocument.body.sourcePacket;
 const content=await projectPayrollReportPreviewContent(packet);checkPayrollReportCapture(token);
 const previewId=crypto.randomUUID(),createdAt=new Date().toISOString(),body=freeze({kind:'LOCAL_payroll_report_content_preview',previewId,createdAt,captureReference,sourceCaseId:source.sourceCaseId,sourceViewId:source.sourceViewId,readerActorId:source.readerActorId,purpose:source.purpose,query:copy(source.business.query),content,formalDatasetIssued:false,sealedSnapshotIssued:false,jobIssued:false,artifactIssued:false,doesNotGrantExecution:true});
 const document=freeze({reference:{documentRevisionId:previewId,schemaRevisionId:'24900000-0000-4000-8000-000000001003',digest:await digest(body)},codec:'PAYROLL-REPORT-LINEAGE-PREVIEW-LOCAL161.1.preview_document',localSchemaRole:'preview_document',formalIssuerIssued:false,body});
 checkPayrollReportCapture(token);
 const s=freeze({caseId:crypto.randomUUID(),modelVersion:version,generation:'1',stage:'preview_ready',captureKey,previewReference:copy(document.reference)}),v={token,captureReference,document,head:canonical(s)};vault.set(s.caseId,v);return s;
}
export function payrollReportPreviewCaseView(input){const{s,v}=frame(input);try{current(v);}catch{return freeze({kind:'restricted',stage:'source_recheck_required',notice:'当前来源或读取职责已变，恢复后从当前捕获重新打开预览；历史预览不授当前来源资格',formalDatasetIssued:false,artifactIssued:false});}const result=freeze({kind:'readable',stage:s.stage,previewReference:copy(v.document.reference),captureReference:copy(v.captureReference),query:copy(v.document.body.query),content:copy(v.document.body.content),formalDatasetIssued:false,sealedSnapshotIssued:false,jobIssued:false,artifactIssued:false});current(v);return result;}
export function payrollReportPreviewOriginal(input){const{v}=frame(input);current(v);const document=copy(v.document);current(v);return document;}
