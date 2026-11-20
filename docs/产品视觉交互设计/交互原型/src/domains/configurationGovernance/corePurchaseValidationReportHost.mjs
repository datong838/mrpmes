import http from 'node:http';
import {readFileSync} from 'node:fs';
import {randomBytes,randomUUID,createHash} from 'node:crypto';
import {inspectActualLocalPurchaseValidationReports} from './coreLocalPurchaseValidationReports.js';
const sha=value=>createHash('sha256').update(value).digest('hex');
const allowedRoles=new Set(['parameters','capture','comparison','result','dependency','intent','logical','transport','execution','response','nativeResponse','event']);
function humanError(error){const message=String(error.message||error);if(/read_permission|read_scope|active_report_owner/.test(message))return [403,'当前读取职责不可用，已保存原件暂不可读。'];if(/payload_conflict/.test(message))return [409,'这次原键已对应另一份固定输入，不能用改后的内容覆盖原结果。'];if(/policy_/.test(message))return [409,'本次政策来源不可用，不能生成新报告；历史回执请按原键核对。'];if(/source|registry|current|epoch|window|actor/.test(message))return [409,'当前身份、对象或来源已变化，请保留原键重新核实，不重复办理。'];return [409,'本次操作未完成，请保留输入和原键后核对。'];}
// Dedicated local prototype only. The supplied initialized fixture holds the
// genuine private sources; requests never supply rows, permissions or results.
export function startPurchaseValidationReportHost({port,ready,htmlPath=new URL('./purchaseValidationReports.html',import.meta.url)}){
 const html=readFileSync(htmlPath),sessions=new Map();let context=null,bootError=null;const startedAt=new Date().toISOString();
 const initialized=Promise.resolve(ready).then(value=>{inspectActualLocalPurchaseValidationReports(value.reports);context=value;return value;}).catch(error=>{bootError=error;throw error;});initialized.catch(()=>{});
 const cookiePrefix='m5-validation-'+port+'-';
 function cookieName(){return cookiePrefix+inspectActualLocalPurchaseValidationReports(context.reports).namespaceId;}
 function newSession(){const {fixture:f,reports}=context,actorId=f.shared.context.actorId,key='VAL-'+randomUUID(),request={...structuredClone(f.request),idempotencyKey:key};
  const permissionOwner=f.permissionIssuer.host.openOwner(actorId),permission=f.permissionIssuer.client.issue(permissionOwner,f.jointFrame,{commandCode:'draft.validateCurrent',request});
  const owner=reports.host.openOwner(actorId),readProof={jointFrame:f.jointFrame,permissionOwner,permissionOriginal:permission.original};
  const session={id:randomBytes(24).toString('hex'),owner,permissionOwner,request,readProof,phase:'fresh',readDuty:true,writeDuty:true,algorithmExecutions:0};sessions.set(session.id,session);return session;}
 function sessionFor(req,res){const name=cookieName(),token=String(req.headers.cookie||'').split(';').map(x=>x.trim()).find(x=>x.startsWith(name+'='))?.slice(name.length+1);let session=token&&sessions.get(token);if(!session){session=newSession();res.setHeader('Set-Cookie',name+'='+session.id+'; HttpOnly; SameSite=Strict; Path=/');}return session;}
 function lookup(session){return context.reports.reader.lookup(session.owner,session.request.idempotencyKey,session.readProof);}
 function state(session){const result={key:session.request.idempotencyKey,reason:session.request.reason,attemptPhase:session.phase,canRead:session.readDuty,canWrite:session.writeDuty,readDutyEnabled:session.readDuty,policyRetired:!!context.policyRetired,bootInstance:inspectActualLocalPurchaseValidationReports(context.reports).namespaceId};
  if(session.phase==='confirmed')try{const original=lookup(session);if(original.status==='available'){result.result=original.nativeResponse.result;result.checks=context.reports.reader.readDocument(session.owner,session.request.idempotencyKey,original.documents.result,session.readProof).body.checks;}else result.attemptPhase=original.status;}catch{result.canRead=false;result.canWrite=false;}
  return result;}
 function send(res,status,value){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(JSON.stringify(value));}
 async function body(req){let text='';for await(const chunk of req){text+=chunk.toString('utf8');if(Buffer.byteLength(text)>32768)throw Error('body_limit');}const value=JSON.parse(text||'{}');if(!value||Array.isArray(value)||typeof value!=='object')throw Error('object_required');return value;}
 const server=http.createServer(async(req,res)=>{try{
  const url=new URL(req.url,'http://127.0.0.1:'+port);
  if(req.method==='GET'&&url.pathname==='/'){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'});res.end(html);return;}
  if(!url.pathname.startsWith('/api/')){send(res,404,{message:'此本地入口不存在。'});return;}
  if(!context){send(res,503,{message:bootError?'当前来源准备失败，原会话未被重建。':'当前来源正在准备，请稍后重试。'});return;}
  if(req.headers.origin&&req.headers.origin!=='http://127.0.0.1:'+port){send(res,403,{message:'此操作仅供当前本地会话。'});return;}
  const session=sessionFor(req,res),f=context.fixture,reports=context.reports;
  if(req.method==='GET'&&url.pathname==='/api/state'){send(res,200,state(session));return;}
  if(req.method!=='POST'||!String(req.headers['content-type']||'').startsWith('application/json')){send(res,405,{message:'此操作需要当前页面的明确请求。'});return;}
  const input=await body(req);
  if(url.pathname==='/api/run'){
   if(session.phase!=='fresh'){send(res,409,{message:'这次结果已发送或待核实，请先查询原键，不重复发起。'});return;}
   if(Object.keys(input).sort().join('|')!=='loseDelivery|reason'||typeof input.reason!=='string'||typeof input.loseDelivery!=='boolean')throw Error('exact_report_input_required');
   const request={...session.request,reason:input.reason},permission=f.permissionIssuer.client.issue(session.permissionOwner,f.jointFrame,{commandCode:'draft.validateCurrent',request});
   session.request=request;session.readProof={jointFrame:f.jointFrame,permissionOwner:session.permissionOwner,permissionOriginal:permission.original};
   const sourceInput={jointFrame:f.jointFrame,request,permissionOwner:session.permissionOwner,permissionOriginal:permission.original};
   const materialization=f.materializationSource?f.materializationSource.reader.capture(f.materializationSource.host.collectorCapability,sourceInput):null;
   const period=f.periodSource?f.periodSource.reader.capture(f.periodSource.host.collectorCapability,{...sourceInput,writerFrame:f.periodInput.writerFrame,registryFrame:f.registryFrame.frame,materializationFrame:materialization.frame}):null;
   const captured=f.checker.reader.capture(f.cap,{...f.input,...(materialization?{materializationFrame:materialization.frame}:{}),...(period?{periodFrame:period.frame}:{}),request,permissionOwner:session.permissionOwner,permissionOriginal:permission.original});
   const before=f.checker.host.inspect().algorithmExecutions;if(input.loseDelivery)reports.host.loseNextDelivery(reports.host.managementCapability);
   session.phase='unknown';let result;try{result=reports.writer.execute(session.owner,request,captured.frame,session.readProof);}finally{session.algorithmExecutions+=f.checker.host.inspect().algorithmExecutions-before;}
   if(result.status==='committed')session.phase='confirmed';send(res,200,{status:result.status,createsSecondBusinessEffect:result.createsSecondBusinessEffect});return;
  }
  if(url.pathname==='/api/lookup'){const original=lookup(session);if(original.status==='available')session.phase='confirmed';else if(original.status==='not_found')session.phase='not_found';send(res,200,{status:original.status,createsSecondBusinessEffect:false});return;}
  if(url.pathname==='/api/document'){
   if(!allowedRoles.has(input.role))throw Error('owned_document_role_required');const original=lookup(session);if(original.status!=='available')throw Error('actual_owned_original_required');const doc=reports.reader.readDocument(session.owner,session.request.idempotencyKey,original.documents[input.role],session.readProof);send(res,200,{role:doc.role,original:doc.original,bodyBytes:doc.bodyBytes});return;
  }
  if(url.pathname==='/api/read-duty'){if(Object.keys(input).join()!=='allowed'||typeof input.allowed!=='boolean')throw Error('exact_read_duty_required');reports.host.setOwnerPermissions(reports.host.managementCapability,session.owner,{canRead:input.allowed,canWrite:input.allowed});session.readDuty=input.allowed;session.writeDuty=input.allowed;send(res,200,{updated:true});return;}
  if(url.pathname==='/api/retire-policy'){if(!context.policyRetired){f.parents.source.host.retirePolicy(f.parents.source.host.managementCapability,'validation_policy');context.policyRetired=true;}send(res,200,{retired:true});return;}
  if(url.pathname==='/api/audit'){
   const original=lookup(session);if(original.status!=='available')throw Error('actual_owned_original_required');const s=reports.host.inspect(),reportId=original.nativeResponse.result.validationReportId,snapshotId=original.nativeResponse.result.dependencySnapshotId,receiptId=original.nativeResponse.receipt.receiptId,sets=s.rows.draft_validation_dependency_set.filter(x=>x.report_id===reportId),event=reports.reader.readDocument(session.owner,session.request.idempotencyKey,original.documents.event,session.readProof);
   send(res,200,{reportId,receiptId,eventId:event.body.eventId,reportRows:s.rows.draft_validation_report.filter(x=>x.id===reportId).length,aggregateDependencySets:sets.length,aggregateCompleteness:sets[0].completeness,totalMemberCount:sets[0].member_count,knownMemberRows:s.rows.draft_validation_dependency_member.filter(x=>x.report_id===reportId).length,snapshotState:s.rows.draft_dependency_snapshot.find(x=>x.id===snapshotId).status,typedOriginalCount:Object.keys(original.documents).length,algorithmExecutionsForThisAttempt:session.algorithmExecutions,originalResponseSHA256:sha(original.originalResponseBytes),originalNativeR0SHA256:sha(original.originalNativeResponseBytes),nativeParentQualification:false});return;
  }
  send(res,404,{message:'此本地操作不存在。'});
 }catch(error){const [status,message]=humanError(error);send(res,status,{message});}});
 server.listen({host:'127.0.0.1',port,exclusive:true});
 return {server,initialized,metadata:()=>({url:'http://127.0.0.1:'+port+'/',startedAt,htmlSHA256:sha(html),ready:!!context,reportNamespace:context?inspectActualLocalPurchaseValidationReports(context.reports).namespaceId:null})};
}
