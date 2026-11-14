import * as U from '../本地测量工作单元3/physicalMeasurementUnit.mjs';
import * as O from '../本地测量工作单元3/actualOutcomeOriginalRegistry.mjs';
import * as Reserve from '../本地测量工作单元3/bornReserveOriginRegistry3.mjs';
import * as Start from '../本地测量工作单元3/actualStartOriginalRegistry.mjs';
import * as Session from '../本地归约工作单元/reconciliationSession.mjs';
import {actualReconciliationBoundary as Boundary} from '../本地测量工作单元3/actual-reconcile来源/actualReconciliationOriginalRegistry.v2.mjs';
import {physicalSources as People} from '../来源/physicalSources.mjs';
import {addPhysicalMicros as plus} from '../physicalClock.mjs';
import {clone,utc6} from '../physicalCodec.mjs';
import {encodeBirthJSON as enc,parseBirthJSON} from '../本地出生内容/physicalBirthCodec.mjs';

const must=(v,m)=>{if(!v)throw Error(m);},data=x=>parseBirthJSON(enc(x).canonicalText);
/** Private worker lifetime controller. Public JSON is observation only: neither
 * an owner nor an approval/producer brand is sent to, or accepted from, the UI.
 */
export function createReconciliationBrowserController({onProgress=()=>{}}={}){
 let prefix=null,root=null,session=null,target=null,issuerVersion='0',stage='empty',revision=0,flight=false,held=null,lastError='',sourceReadable=true,sourceIssuable=true,historyKey='';
 // Immutable observed data only. Permission is re-read through the genuine Root
 // and all linked source gates on every request, including cached documents.
 const originalData=new Map();let actualBindingObservation=null;
 const phase=(value,extra={})=>onProgress({type:'progress',stage:value,...extra});
 const fresh=()=>root?U.localPhysicalBirthView(root):null;
 function read(){
  const s=fresh(),base={revision,stage,busy:flight,held:!!held,error:lastError,localSynthetic:true,sourceReadable,sourceIssuable,canRestore:!!session,canIssue:!!s&&s.rawReadable&&s.currentReadable!==false&&s.end==='desktop'&&!s.pending&&sourceReadable&&sourceIssuable,operator:{employeeId:People.actors.operator.employeeId,label:'原执行中已核验的检测员工'},rootGeneration:s?.generation??null,end:s?.end??'desktop',mode:s?.mode??'normal',pending:s?.pending?{key:s.pending.key}:null,history:s?.history?.map(h=>({kind:h.kind,key:h.key,at:h.at}))??[]};
  if(!s)return {...base,pieces:[],attemptStatus:null,reportStage:null};
  if(!s.rawReadable||s.currentReadable===false||!sourceReadable)return {...base,restricted:true,summary:s.summary??null,pieces:[],attemptStatus:null,reportStage:null};
  const aggregate=s.aggregate;
  if(!aggregate?.attempt)return{...base,canIssue:false,restricted:false,collectionId:aggregate?.collection.id??null,attemptStatus:null,pieces:[],reportStage:null};
  if(session&&!s.pending&&stage==='recorded'&&actualBindingObservation?.key!==s.history.at(-1)?.key){const h=U.readLocalBornHead(s,prefix.birthKey);U.verifyLocalBornHead(s,h);const binding=h.currentRawRows.approval_command_binding?.at(-1);actualBindingObservation=binding?{key:s.history.at(-1).key,id:binding.id,state:binding.state,lifecycleVersion:binding.lifecycle_version}:null;}
  let approval=null;if(session){try{approval=Session.readReconciliationSession(session.owner).approval;}catch{return {...base,restricted:true,pieces:[],attemptStatus:null,reportStage:null};}}
  return {...base,restricted:false,collectionId:aggregate.collection.id,attemptId:aggregate.attempt.id,attemptStatus:aggregate.attempt.status,attemptVersion:aggregate.attempt.control.version,executionKey:aggregate.attempt.executionKey,targetId:target?.targetId??null,reportStage:approval?.stage??null,actualBinding:actualBindingObservation?clone(actualBindingObservation):null,originalBinding:approval?.rows.approval_command_binding?.at(-1)?{id:approval.rows.approval_command_binding.at(-1).id,state:approval.rows.approval_command_binding.at(-1).state}:null,pieces:aggregate.attemptPieces.map(m=>{const p=aggregate.pieces.find(p=>p.id===m.pieceId),o=aggregate.outcomes.find(o=>o.attemptPieceId===m.id);return{attemptPieceId:m.id,pieceId:m.pieceId,sampleCode:p.sampleCode,physicalStatus:p.physicalStatus,custodyStatus:p.custodyStatus,controlVersion:p.control.version,completedPhysicalAttempts:p.completedPhysicalAttempts,physicalEffect:o.physicalEffect,operatorIdentityState:o.operatorIdentityState,actualOperatorId:o.actualOperatorId,startedAt:o.startedAt,finishedAt:o.finishedAt,observedAt:o.observedAt,revisionNo:o.revisionNo,needsEvidence:o.physicalEffect==='unknown'||o.operatorIdentityState==='unknown',evidenceProposal:{label:'本地合成取证输入，登记前核对',finishedAt:o.physicalEffect==='unknown'?plus(aggregate.attempt.startedAt,2100n):o.finishedAt,evidenceObservedAt:plus(aggregate.attempt.startedAt,5000n)}};}),notice:s.notice??''};
 }
 async function prepareActualPrefix(responseMode){
  if(!prefix){const born=U.createLocalMeasurementRuntime();root=born.state;prefix={state:root,controller:born.controller,step:0,responseMode,reportKey:'browser/original-report',outcomeOriginals:null,reserveSource:null,startOriginals:null};}
  must(prefix.step<4,'当前原首报已确认，请继续同一任务');
  if(prefix.step===0){phase('正在登记本地演练实样');root=U.localPhysicalBirthReducer(fresh(),{type:'ack',value:true});root=await U.executeLocalPhysicalBirth(root,{id:globalThis.crypto.randomUUID(),at:root.at});must(!root.error,root.error);must(root.history.length===1,'原采样尚未确认');prefix.birthKey=root.history[0].key;prefix.step=1;prefix.state=root;}
  if(prefix.step===1){phase('正在按完整五件来源准备原尝试');if(!prefix.reserveSource)prefix.reserveSource=Reserve.createBornReserveOriginRuntime(fresh(),prefix.birthKey);const asset=prefix.reserveSource;
   Reserve.declareBornReserveSchema(asset.owner,{key:'d',expectedVersion:'0'});Reserve.transitionBornReserveSchema(asset.owner,{key:'c',action:'check',expectedVersion:'1'});Reserve.transitionBornReserveSchema(asset.owner,{key:'a',action:'activate',expectedVersion:'2'});Reserve.registerBornReserveOrigin(asset.owner,{key:'reserve/source',expectedSchemaVersion:'3'});
   const frame=Reserve.readBornReserveOriginFrameByKey(asset.owner,'reserve/source');root=await U.executeLocalMeasurementAction('reserve',fresh(),{type:'ack',value:true},asset.owner,frame);root=await U.executeLocalMeasurementAction('reserve',root,{id:globalThis.crypto.randomUUID(),at:frame.context.observedAt},asset.owner,frame);must(!root.error,root.error);prefix.reserveKey=root.history.at(-1).key;prefix.step=2;prefix.state=root;
  }
  if(prefix.step===2){phase('正在登记独立派工与已发生开始原件');if(!prefix.startOriginals)prefix.startOriginals={...Start.createActualStartOriginalRuntime(fresh(),prefix.birthKey,prefix.reserveKey)};const asset=prefix.startOriginals,a=fresh().aggregate,t=a.attempt.reservedAt,V=Start.actualStartOriginalBoundary.version;
   for(const[action,expectedVersion]of[['declare','0'],['check','1'],['activate','2']])Start.transitionActualStartOriginalSchemas(asset.owner,{key:'s/'+action,action,expectedVersion});
   if(!asset.manual){const manual={schemaVersion:V+'/manual',tenantId:a.tenantId,attemptId:a.attempt.id,executionKey:a.attempt.executionKey,attemptPieceIds:a.attemptPieces.map(m=>m.id),operatorEmployeeId:People.actors.operator.employeeId,actualDispatcherEmployeeId:People.actors.operator.employeeId,preparedAt:plus(t,10n),authorizedStartNotBefore:plus(t,20n),authorizedStartBefore:plus(t,1000n),dispatchFenceId:globalThis.crypto.randomUUID(),reason:'本地合成演练，独立原派工，事前登记。'};Start.setActualStartOriginalCurrent(asset.authority,{observedAt:plus(t,15n)});asset.manual=manual;}if(!asset.manualId){asset.manualId=Start.registerActualStartOriginal(asset.owner,{key:'manual/actual',role:'manual',expectedSchemaVersion:'3',body:asset.manual}).originalId;}
   const body={schemaVersion:V+'/started',tenantId:a.tenantId,attemptId:a.attempt.id,executionKey:a.attempt.executionKey,attemptPieceIds:asset.manual.attemptPieceIds,manualAssignmentId:asset.manualId,startedAt:plus(t,30n),observedAt:plus(t,40n),actualStartedByEmployeeId:People.actors.operator.employeeId,actualStateOperatorId:People.actors.operator.employeeId,actualObserverEmployeeId:People.actors.operator.employeeId,dispatchFenceId:asset.manual.dispatchFenceId,fenceState:'execution_observed',reason:'本地合成演练，独立登记原执行开始观察。'};
   Start.setActualStartOriginalCurrent(asset.authority,{observedAt:plus(t,50n)});Start.registerActualStartOriginal(asset.owner,{key:'started/actual',role:'started',expectedSchemaVersion:'3',body});const frame=Start.readActualStartConsumerFrame(asset.owner,'started/actual');root=await U.executeLocalMeasurementAction('start',fresh(),{type:'ack',value:true},asset.owner,frame);root=await U.executeLocalMeasurementAction('start',root,{id:globalThis.crypto.randomUUID(),at:frame.context.observedAt},asset.owner,frame);must(!root.error,root.error);prefix.startKey=root.history.at(-1).key;prefix.step=3;prefix.state=root;
  }
  if(prefix.step===3){phase('正在登记逐件原首报，保留未明事实');if(!prefix.outcomeOriginals)prefix.outcomeOriginals={...O.createActualOutcomeRuntime(fresh(),prefix.birthKey,prefix.startKey)};const asset=prefix.outcomeOriginals,a=fresh().aggregate,t=a.attempt.startedAt,V=O.actualOutcomeBoundary.version,base={tenantId:a.tenantId,attemptId:a.attempt.id,executionKey:a.attempt.executionKey};prefix.outcomeOwner=asset.owner;prefix.outcomeAuthority=asset.authority;
   for(const[action,expectedVersion]of[['declare','0'],['check','1'],['activate','2']])O.transitionActualOutcomeSchemas(asset.owner,{key:'schema/'+action,action,expectedVersion});
   const pieceObservationIds=[];if(!asset.piecesRegistered){O.setActualOutcomeCurrent(asset.authority,{actorKey:'reporter',observedAt:plus(t,3000n)});for(let i=0;i<a.attemptPieces.length;i++){const m=a.attemptPieces[i],unknown=i===1||i===2,body={schemaVersion:V+'/piece',...base,attemptPieceId:m.id,pieceId:m.pieceId,physicalEffect:['consumed','none','unknown','none','damaged'][i],startedAt:t,finishedAt:i===2?null:plus(t,2000n+BigInt(i)),observedAt:plus(t,3000n),actualReporterId:People.actors.reporter.employeeId,actualOperatorId:unknown?null:People.actors.operator.employeeId,operatorIdentityState:unknown?'unknown':'confirmed',reason:'本地合成演练原首报，保已知事实与两类未知。'};pieceObservationIds.push(O.registerActualOutcomeOriginal(asset.owner,{key:'piece/'+i,role:'piece',expectedSchemaVersion:'3',body}).originalId);}asset.pieceObservationIds=pieceObservationIds;asset.piecesRegistered=true;}
   O.setActualOutcomeCurrent(asset.authority,{actorKey:'reporter',observedAt:plus(t,4000n)});O.registerActualOutcomeOriginal(asset.owner,{key:prefix.reportKey,role:'report',expectedSchemaVersion:'3',body:{schemaVersion:V+'/report',...base,pieceObservationIds:asset.pieceObservationIds,measurementInputRevisionIds:[],rawValueAvailability:'not_received',measurementFailed:false,actualStateOperatorId:People.actors.reporter.employeeId,observedAt:plus(t,4000n),attemptPhysicalInterval:{basis:'explicit_whole_execution_observation',startedAt:t,finishedAt:plus(t,2500n)},reason:'本地合成演练完整五件原首报，原值未接收，物理与身份未知分别保留。'}});
   const frame=O.readActualOutcomeConsumerFrame(asset.owner,prefix.reportKey);root=await U.executeLocalMeasurementAction('outcome',fresh(),{type:'ack',value:true},asset.owner,frame);root=await U.executeLocalMeasurementAction('outcome',root,{id:globalThis.crypto.randomUUID(),at:frame.context.observedAt},asset.owner,frame);must(!root.error,root.error);must(root.aggregate.attempt.status==='unknown'&&root.history.length===4,'完整原首报尚未确认');prefix.outcomeKey=root.history.at(-1).key;prefix.step=4;prefix.state=root;
   if(prefix.responseMode==='lost')root=U.localPhysicalBirthReducer(root,{type:'set',key:'mode',value:'lost'});
  }
 }
 async function dispatch(raw){
  const command=data(raw);must(command&&typeof command==='object'&&!Array.isArray(command)&&typeof command.type==='string','完整演练操作必需');
  const controls=['snapshot','sourceRead','sourceIssue','resumeCommit'];
  must(!flight||controls.includes(command.type),'当前原操作仍在处理，请保留本次任务');
  if(command.type!=='snapshot'&&command.type!=='resumeCommit')must(command.expectedRevision===revision,'当前观察已变化，请先读取本任务当前状态');
  if(command.type==='snapshot')return read();
  if(command.type==='resumeCommit'){must(held,'尚未到提交前检查点');const release=held;held=null;release();return read();}
  if(command.type==='sourceRead'||command.type==='sourceIssue'){
   must(session&&typeof command.allowed==='boolean','当前来源职责与明确布尔条件必需');Session.setReconciliationSessionCurrent(session.authority,{source:{[command.type==='sourceRead'?'readAllowed':'issueAllowed']:command.allowed}});if(command.type==='sourceRead')sourceReadable=command.allowed;else sourceIssuable=command.allowed;revision++;return read();
  }
  flight=true;lastError='';
  try{
   if(command.type==='bootstrap'){
    await prepareActualPrefix(command.responseMode);stage='original';
   }else if(command.type==='evidence'){
    must(prefix&&!session&&stage==='original','先完成本任务原首报');const s=fresh(),a=s.aggregate,t=a.attempt.startedAt;
    const requested=command.members;must(Array.isArray(requested),'逐件已核确认内容必需');const needed=a.outcomes.filter(o=>o.physicalEffect==='unknown'||o.operatorIdentityState==='unknown');
    must(requested.length===needed.length&&new Set(requested.map(p=>p.attemptPieceId)).size===needed.length&&needed.every(o=>requested.some(p=>p.attemptPieceId===o.attemptPieceId&&p.confirmed===true&&p.operatorEmployeeId===People.actors.operator.employeeId)),'每个未明成员都须独立核对检测人员与原执行事实');
    session=Session.createActualReconciliationSession(s,prefix.birthKey,prefix.outcomeKey,{outcomeOwner:prefix.outcomeOwner,reportKey:prefix.reportKey});for(const[action,expectedVersion]of[['declare','0'],['check','1'],['activate','2']])Session.transitionReconciliationSchemas(session.owner,{key:'schema/'+action,action,expectedVersion});
    Session.setReconciliationSessionCurrent(session.authority,{source:{observedAt:plus(t,5000n)}});const pieceEvidenceIds=[];
    for(const old of needed){const member=a.attemptPieces.find(m=>m.id===old.attemptPieceId),provided=requested.find(p=>p.attemptPieceId===member.id),unknown=old.physicalEffect==='unknown';must(!unknown||['none','consumed','damaged'].includes(provided.effect)&&utc6(provided.finishedAt),'必须明确本件确证物理效果与实际完成时点');
     const body={schemaVersion:Boundary.version+'/piece',tenantId:a.tenantId,attemptId:a.attempt.id,originalExecutionKey:a.attempt.executionKey,originalPieceInputRevisionId:old.originInputRevisionId,evidenceObservedAt:plus(t,5000n),actualEvidenceReporterId:People.actors.reporter.employeeId,facts:{attemptPieceId:member.id,pieceId:member.pieceId,previousOutcome:{id:old.id,revisionNo:old.revisionNo},physicalEffect:unknown?provided.effect:old.physicalEffect,startedAt:old.startedAt,finishedAt:unknown?provided.finishedAt:old.finishedAt,observedAt:old.observedAt,actors:{actualReporterId:old.actualReporterId,actualOperatorId:provided.operatorEmployeeId,operatorIdentityState:'confirmed'}},basis:'independent_original_execution_observation',reason:'本地合成演练：逐件核同原执行观察与实际检测身份，已知物理事实保持原样。'};
     pieceEvidenceIds.push(Session.registerReconciliationEvidence(session.owner,{key:'piece/'+member.id,role:'piece',expectedSchemaVersion:'3',body}).originalId);phase('已登记一份独立逐件原件');
    }
    const original=O.readActualOutcomeOriginalByKey(prefix.outcomeOwner,prefix.reportKey).original;historyKey='report/browser-actual';Session.registerReconciliationEvidence(session.owner,{key:historyKey,role:'report',expectedSchemaVersion:'3',body:{schemaVersion:Boundary.version+'/report',tenantId:a.tenantId,attemptId:a.attempt.id,originalExecutionKey:a.attempt.executionKey,originalReportInputRevisionId:original.id,pieceEvidenceIds,actualStateOperatorId:People.actors.reporter.employeeId,observedAt:plus(t,5000n),measurementFailed:original.body.measurementFailed,reason:'完整五件观察集合，独立批准另行办理，不重新测量。'}});
    target=Session.projectReconciliationApprovalTarget(session.owner,historyKey,{expiresAt:plus(t,60000000n)});stage='evidence';
   }else if(['createDraft','validate','submit','approve','bind'].includes(command.type)){
    must(session&&target,'先齐全逐件原件与完整复核目标');const t=fresh().aggregate.attempt.startedAt;
    if(command.type==='createDraft'){Session.beginIndependentReconciliationApproval(session.owner);issuerVersion='0';}
    const action=command.type==='approve'?'decide':command.type,actorKey=['validate','approve'].includes(command.type)?'reviewer':'reporter',step={createDraft:5,validate:6,submit:7,approve:8,bind:9}[command.type];Session.setReconciliationSessionCurrent(session.authority,{approval:{actorKey,observedAt:plus(t,BigInt(step)*1000n)}});
    const result=Session.issueIndependentReconciliationApproval(session.owner,{key:'approval/'+command.type,action,expectedVersion:issuerVersion,...(action==='decide'?{decision:'approved'}:{})});issuerVersion=result.version;stage=result.stage;
    if(command.type==='bind')Session.setReconciliationSessionCurrent(session.authority,{source:{observedAt:plus(t,10000n)},approval:{observedAt:plus(t,10000n)}});
   }else if(command.type==='ack'||command.type==='execute'){
    must(session&&target,'当前原件、复核稿与批准必需');const current=Session.readReconciliationActionContextForRoot(session.owner,fresh());
    const event=command.type==='ack'?{type:'ack',value:command.value===true}:{id:globalThis.crypto.randomUUID(),at:current.at};
    const options=command.type==='execute'?{beforeCommit:context=>{phase('本次候选已准备，正在提交前核验',{operationKey:context.key});return command.holdBeforeCommit?new Promise(resolve=>{held=resolve;phase('已到提交前检查点，可核当前资格后继续',{snapshot:true,operationKey:context.key});}):new Promise(resolve=>setTimeout(resolve,0));}}:{};
    root=await U.executeLocalMeasurementAction('reconcile',fresh(),event,session.owner,{targetId:current.targetId},options);must(!root.error,root.error);if(command.type==='execute')stage=root.pending?'pending':'recorded';
   }else if(command.type==='query'){
    const s=fresh();must(s.pending&&command.key===s.pending.key,'只查询本次原键');root=U.localPhysicalBirthReducer(s,{type:'query'});if(!root.pending)stage='recorded';
   }else if(command.type==='notfound'){
    must(fresh().pending,'只改变原待核结果的读取条件');root=U.localPhysicalBirthReducer(fresh(),{type:'set',key:'mode',value:command.enabled?'notfound':'normal'});
   }else if(command.type==='end'){
    must(['desktop','web','touch','mobile','management','deviceSync'].includes(command.end),'端用途无效');root=U.localPhysicalBirthReducer(fresh(),{type:'set',key:'end',value:command.end});if(session)Session.setReconciliationSessionCurrent(session.authority,{source:{end:command.end}});
   }else if(command.type==='reopen'){
    must(session&&historyKey,'已有来源与旧周期必需');const at=fresh().aggregate.attempt.startedAt;target=Session.reopenReconciliationApprovalCycle(session.owner,historyKey,{expiresAt:plus(at,60000000n),reason:'当前资格变化后显式新复核周期，旧稿与批准历史保留。'});issuerVersion='0';stage='evidence';
   }else if(command.type==='original'){
    const s=fresh();must(sourceReadable&&s.rawReadable&&s.currentReadable!==false&&s.history.some(h=>h.key===command.key),'当前字段用途不能读该原件');
    let r=originalData.get(command.key);if(!r){const observed=U.readLocalPhysicalBirthOriginal(s,command.key);must(observed.status==='completed','当前字段用途不能读该原件');r=observed.record;originalData.set(command.key,r);}
    if(command.documentId){const document=r.packet.documents.find(d=>d.id===command.documentId);must(document,'原件不属于本任务原包');return {revision,document:clone(document)};}
    if(command.schemaId){const schema=r.packet.schemaRecords.find(d=>d.id===command.schemaId);must(schema,'Schema不属于本任务原包');return{revision,schema:clone(schema)};}
    if(command.schemas===true)return {revision,schemas:r.packet.schemaRecords.map(d=>({id:d.id,schemaUri:d.schemaUri,schemaDigest:d.schemaDigest,state:d.state}))};
    return {revision,original:{kind:r.kind,key:r.key,B:clone(r.B),R:clone(r.packet.R),transport:clone(r.packet.transport),privateExecution:clone(r.packet.privateExecution),event:clone(r.packet.event??r.packet.E),localCommit:clone(r.packet.localCommit),localStorage:clone(r.packet.localStorage),documents:r.packet.documents.map(d=>({id:d.id,role:d.role,contentSchemaRevisionId:d.contentSchemaRevisionId,bodyDigest:d.bodyDigest})),current:{attempt:clone(s.aggregate.attempt),pieces:clone(s.aggregate.pieces)}}};
   }else throw Error('未登记的演练操作');
   revision++;return read();
  }catch(error){lastError=error?.message??String(error);if(command.type==='bootstrap')stage='prefix_error';revision++;throw error;}finally{flight=false;}
 }
 return Object.freeze({dispatch,read});
}
