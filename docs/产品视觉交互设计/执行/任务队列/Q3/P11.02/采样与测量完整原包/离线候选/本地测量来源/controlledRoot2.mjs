import {executeReserveInRoot} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E6%B5%8B%E9%87%8F%E5%B7%A5%E4%BD%9C%E5%8D%95%E5%85%83/reserveAction.mjs';
import {preparePhysicalBirthExecution,executePreparedPhysicalBirth} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F/physicalBirthExecution.mjs';
import fs from 'node:fs';import {createHash,randomUUID} from 'node:crypto';
import C from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F/physicalBirthContracts.json' with {type:'json'};
import Content from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E5%86%85%E5%AE%B9/physicalBirthContentContracts.json' with {type:'json'};
import * as O from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E6%9D%A5%E6%BA%90/physicalRecordOriginRegistry.mjs';
import {clone,freeze,digest,id,same,utc6,uuid,version} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/physicalCodec.mjs';
import {addPhysicalMicros} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/physicalClock.mjs';
import {physicalRequest} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E7%BC%96%E7%A0%81/physicalWire.mjs';
import {assertPhysical} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E7%BC%96%E7%A0%81/physicalSchema.mjs';
import {encodeBirthJSON,parseBirthJSON} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F%E5%86%85%E5%AE%B9/physicalBirthCodec.mjs';
import {materializePhysicalBirth} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F/physicalBirth.mjs';
import {buildPhysicalBirthPacket,localBirthTransport} from 'file:///Users/ddt/work/projects/aiagent/mrpmes/docs/%E4%BA%A7%E5%93%81%E8%A7%86%E8%A7%89%E4%BA%A4%E4%BA%92%E8%AE%BE%E8%AE%A1/%E6%89%A7%E8%A1%8C/%E4%BB%BB%E5%8A%A1%E9%98%9F%E5%88%97/Q3/P11.02/%E9%87%87%E6%A0%B7%E4%B8%8E%E6%B5%8B%E9%87%8F%E5%AE%8C%E6%95%B4%E5%8E%9F%E5%8C%85/%E7%A6%BB%E7%BA%BF%E5%80%99%E9%80%89/%E6%9C%AC%E5%9C%B0%E5%87%BA%E7%94%9F/physicalBirthPacket.mjs';
const owners=new WeakMap(),controllers=new WeakMap(),immediate=async()=>{},sourceKey='registered-record-origin/local-birth.1';
const bornHeads=new WeakMap();
const must=(ok,message)=>{if(!ok)throw Error(message);},safeCopy=x=>parseBirthJSON(encodeBirthJSON(x).canonicalText);
const failureMessage=x=>{try{if(typeof x==='string'&&x)return x;if(x instanceof Error&&typeof x.message==='string'&&x.message)return x.message;}catch{}return '本地工作单元失败；输入保留，未确认成功。';};
const rawEnds=['desktop','web','touch','mobile'];
const fields=v=>({generation:v.generation,mode:v.mode,end:v.end,reason:v.reason,payload:v.payload,at:v.at,readAllowed:v.readAllowed,executeAllowed:v.executeAllowed});
const frameDigest=v=>digest({input:fields(v),sourceFrame:v.sourceFrame,permissionEpoch:v.permissionEpoch,confirmationEpoch:v.confirmationEpoch,inspection:v.inspection,worldRevision:v.world.revision});
const authenticate=v=>{if(!v.readAllowed||v.mode==='revoked')return false;try{O.inspectRecordOriginRegistry(v.origin.owner);return true;}catch{return false;}};
const rawRead=v=>authenticate(v)&&rawEnds.includes(v.end);
const done=(v,message)=>{v.error=message;return project(v);};
function refresh(v,{replacePayload=false}={}){
 v.sourceFrame=O.readRecordOriginFrameByKey(v.origin.owner,sourceKey);
 if(replacePayload||v.payload===null)v.payload=clone(v.sourceFrame.source.body);
}
function change(v){v.generation++;v.confirmationEpoch++;v.confirmedDigest=null;v.error='';v.notice='';}
function project(v){
 if(!authenticate(v))return {owner:v.owner,generation:v.generation,readable:false,pending:v.pending?{key:v.pending.key}:null,error:'当前读权或原件读取资格不足；原键仍保私有定位。',localProfile:localBirthTransport.version};
 const raw=rawRead(v),s={owner:v.owner,...clone(fields(v)),readable:true,rawReadable:raw,confirmation:!!v.confirmedDigest&&v.confirmedDigest===frameDigest(v),pending:v.pending?clone(v.pending):null,error:v.error,notice:v.notice,localProfile:localBirthTransport.version,runtimeVersion:v.runtimeVersion,boundary:clone(localBirthTransport)};
 if(raw){s.source=clone(v.sourceFrame);s.aggregate=clone(v.confirmedAggregate);s.history=clone(v.history);}
 else{delete s.payload;s.summary={collectionStatus:v.confirmedAggregate?.collection.control.status||'none',pending:!!v.pending,originalCount:v.history.length};}
 return s;
}
function issues(v){
 if(!rawRead(v))return ['当前端或字段用途不提供完整办理原件。'];
 if(v.pending)return ['本次原结果待核，只查私有当前原键。'];
 if(v.inFlight)return ['本次本地工作单元正在处理。'];
 if(!v.executeAllowed||v.mode==='noWrite')return ['当前只有读取权，不能新增领域事实。'];
 if(['offline','notfound','stale','expired'].includes(v.mode))return [{offline:'离线保留输入，不新增事实。',notfound:'原键未查到不等失败，不授权另键提交。',stale:'来源或当前头变化，保编辑并重读完整原件。',expired:'当前本地消费政策已过期，不能沿旧确认办理。'}[v.mode]];
 if(v.world.originIndex.size)return ['该原采样来源已经出生；保原包，不用新键重复记样。'];
 try{assertPhysical('record','payload',v.payload);O.verifyRecordOriginFrame(v.origin.owner,v.sourceFrame);if(v.inspection.id!==v.payload.inspection.id||v.inspection.version!==v.payload.inspection.expectedVersion)return ['当前实际检验CAS已变，保原输入回准备。'];return [];}catch(e){return [e.message];}
}
function verifyPins(){
 const sha=b=>createHash('sha256').update(b).digest('hex');
 for(const p of [...C.adoption,...Object.values(C.mirrors).map(x=>({path:x.path,sha256:x.sha256})),Content.model,...Object.values(Content.roles).map(x=>({path:x.path,sha256:x.sha256}))])must(sha(fs.readFileSync(p.path))===p.sha256,'LOCAL运行所选原件字节已变：'+p.path);
}
export function createLocalPhysicalBirth(){
 verifyPins();const origin=O.createRecordOriginRuntime();O.declareRecordOriginSchema(origin.owner,{key:'birth/schema/declare',expectedVersion:'0'});O.transitionRecordOriginSchema(origin.owner,{key:'birth/schema/check',expectedVersion:'1',action:'check'});O.transitionRecordOriginSchema(origin.owner,{key:'birth/schema/activate',expectedVersion:'2',action:'activate'});O.registerRecordOrigin(origin.owner,{key:sourceKey,expectedSchemaVersion:'3'});
 const first=O.readRecordOriginFrameByKey(origin.owner,sourceKey),at=addPhysicalMicros(first.current.at,1n);O.setRecordOriginCurrent(origin.authority,{at});
 const owner=Object.freeze(Object.create(null)),controller=Object.freeze(Object.create(null)),v={owner,runtimeVersion:'LOCAL.QLT02.measurement-work-unit.2',origin,nonce:randomUUID(),at,mode:'normal',end:'desktop',readAllowed:true,executeAllowed:true,reason:'按已登记原record和五交接观察登记本地实样；不启动设备，不放行库存。',payload:null,sourceFrame:null,generation:0,permissionEpoch:0,confirmationEpoch:0,confirmedDigest:null,inspection:clone(first.inspection.body.inspection),world:{revision:0,tables:new Map(),documents:new Map(),schemas:new Map(),archives:new Map(),receipts:new Map(),snapshots:new Map(),commands:new Map(),commandReadGates:new Map(),intentDrafts:new Map(),commandDefinitions:new Map(),originIndex:new Map(),events:[],eventSequence:'0',aggregate:null},confirmedAggregate:null,history:[],pending:null,sequence:0,inFlight:null,events:new Map(),observations:new WeakMap(),error:'',notice:''};
 refresh(v,{replacePayload:true});owners.set(owner,v);controllers.set(controller,v);return {state:project(v),controller};
}
export function localPhysicalBirthView(s){const v=owners.get(s?.owner);return v?project(v):{owner:null,readable:false,pending:null,error:'原私有出生会话不可达；归档和新owner不能重签恢复。'};}
export function localPhysicalBirthIssues(s){const v=owners.get(s?.owner);return v?issues(v):['原私有owner不可达。'];}
function confirm(v,record){if(!v.history.some(h=>h.key===record.key))v.history.push({kind:record.kind||'record',key:record.key,receiptId:record.packet.R.receipt.receiptId,at:record.at,localProfile:localBirthTransport.version});v.confirmedAggregate=clone(v.world.aggregate);v.pending=null;change(v);v.notice='同一原包已确认；完整L/T/E/R按原字节保留。';}
export function localPhysicalBirthReducer(s,e){
 const v=owners.get(s?.owner);if(!v)return localPhysicalBirthView(s);let signature;
 try{signature=digest({generation:s.generation,pending:s.pending??null,event:safeCopy(e)});}catch{return done(v,'观察事件必须是完整JSON数据。');}
 const prior=v.observations.get(e);if(prior?.signature===signature&&prior.generation===v.generation)return project(v);
 const finish=()=>{v.observations.set(e,{signature,generation:v.generation});return project(v);};
 if(!e||typeof e!=='object'||Array.isArray(e))return done(v,'观察事件格式不正确。');
 if(e.type==='restoreRead'){O.setRecordOriginCurrent(v.origin.authority,{readAllowed:true});v.readAllowed=true;v.mode='normal';v.permissionEpoch++;change(v);try{refresh(v);}catch(x){v.error=failureMessage(x);}return finish();}
 if(!authenticate(v))return done(v,'当前读取权不足。');
 if(e.type==='query'){
  if(!v.pending)return finish();if(!same(s.pending,v.pending))return done(v,'公开描述符不等私有当前原键，保真实原键。');
  if(['offline','notfound'].includes(v.mode)){v.notice='原键仍未知；不因未查到换键再提交。';return finish();}
  if(!rawRead(v))return done(v,'当前端只读摘要，不能读取完整原结果。');const record=v.world.commands.get(v.pending.key);must(record,'本地原键实际记录不可达，不能补造成功。');try{v.world.commandReadGates.get(record.key)?.();}catch(x){return done(v,failureMessage(x));}confirm(v,record);return finish();
 }
 if(s.generation!==v.generation)return done(v,'旧观察不能覆盖本地实际当前帧。');
 if(e.type==='set'){
  if(!['mode','end','reason','executeAllowed'].includes(e.key))return done(v,'未知观察字段。');
  if(e.key==='mode'&&!['normal','lost','notfound','offline','revoked','noWrite','stale','expired'].includes(e.value))return done(v,'未知本地条件。');
  if(e.key==='end'&&![...rawEnds,'management','deviceSync'].includes(e.value))return done(v,'未知端能力。');
  if(e.key==='reason'&&(typeof e.value!=='string'||[...e.value].length<1||[...e.value].length>2000))return done(v,'原因保完整原字符串。');
  if(e.key==='executeAllowed'&&typeof e.value!=='boolean')return done(v,'当前执行资格观察须真布尔值。');
  if(v.pending&&['reason'].includes(e.key))return done(v,'先查原键，不改原尝试输入。');
  v[e.key]=e.value;if(e.key==='mode'&&e.value==='revoked'){O.setRecordOriginCurrent(v.origin.authority,{readAllowed:false});v.readAllowed=false;}
  if(e.key!=='reason')v.permissionEpoch++;change(v);return finish();
 }
 if(e.type==='editPayload'){
  if(v.pending||!rawRead(v))return done(v,'当前原键待核或字段用途受限。');try{const p=safeCopy(e.payload);assertPhysical('record','payload',p);v.payload=p;change(v);}catch(x){v.error=failureMessage(x);}return finish();
 }
 if(e.type==='refresh'){
  if(v.pending)return done(v,'原键待核，不能换源覆盖。');change(v);try{refresh(v);}catch(x){v.error=failureMessage(x);}return finish();
 }
 if(e.type==='ack'){
  if(typeof e.value!=='boolean')return done(v,'确认须真布尔值。');if(!e.value){v.confirmationEpoch++;v.confirmedDigest=null;return finish();}const problems=issues(v);if(problems.length)return done(v,problems.join(' '));if(!v.confirmedDigest){v.confirmationEpoch++;v.confirmedDigest=frameDigest(v);}return finish();
 }
 return done(v,'未知的本地观察事件。');
}
export async function executeLocalPhysicalBirth(s,e,{beforeCommit=immediate,faultBeforeTable=null}={}){
 const v=owners.get(s?.owner);if(!v)return localPhysicalBirthView(s);if(!rawRead(v))return project(v);
 let event;try{event=freeze(safeCopy(e));}catch(x){return done(v,'提交事件必须是完整无访问器JSON数据：'+failureMessage(x));}
 if(!event||typeof event!=='object'||Array.isArray(event)||Object.keys(event).some(k=>!['id','at'].includes(k))||!uuid(event.id)||!utc6(event.at)||typeof beforeCommit!=='function'||faultBeforeTable!==null&&!Object.hasOwn(C.tables,faultBeforeTable))return done(v,'本次提交事件/原子故障观察格式不成立。');
 let signature;try{signature=digest({input:fields(s),event,faultBeforeTable});}catch{return done(v,'提交帧不可完整编码。');}
 const old=v.events.get(event.id);if(old){if(old.signature!==signature||old.beforeCommit!==beforeCommit)return done(v,'同一提交事件的帧或选项变化，不能借旧结果执行。');return old.promise.then(()=>project(v));}
 if(v.inFlight)return done(v,'已有本地原尝试正在处理。');if(!same(fields(s),fields(v))||event.at!==v.at)return done(v,'旧输入/事件时点不等私有当前帧。');
 const problems=issues(v);if(problems.length)return done(v,problems.join(' '));if(v.confirmedDigest!==frameDigest(v))return done(v,'完整当前输入和来源尚未确认。');
 const n=++v.sequence,key='SYN-LOCAL-QLT02-BIRTH-'+v.nonce+'-'+n,B=physicalRequest('record',v.payload,{tenantId:v.sourceFrame.current.scope.tenantId,actorId:v.sourceFrame.current.accountId,businessDate:v.at.slice(0,10),reason:v.reason,key});
 const captured={event,sourceFrame:v.sourceFrame,B,generation:v.generation,permissionEpoch:v.permissionEpoch,confirmationEpoch:v.confirmationEpoch,frameDigest:frameDigest(v),mode:v.mode,world:v.world};
 const ctx={localModelVersion:C.localModelVersion,nonce:v.nonce,key,receiptId:id(v.nonce,'command-receipt',key),contentSchemaRevisionId:id(v.nonce,'collection-content-schema',digest(Content.roles.collection.schema)),requestSchemaRevisionId:id(v.nonce,'request-schema',key),resultArchiveId:id(v.nonce,'local-result-archive',key),eventId:id(v.nonce,'domain-event',key),transactionId:id(v.nonce,'local-work-unit',key),at:v.at,tenantId:v.sourceFrame.current.scope.tenantId,actorId:v.sourceFrame.current.accountId,end:v.end,executeAllowed:v.executeAllowed,sequence:String(BigInt(v.world.eventSequence)+1n)};
 const clear=()=>{if(v.inFlight?.eventId===event.id)v.inFlight=null;};v.inFlight={eventId:event.id,key};
 const promise=(async()=>{try{
  O.verifyRecordOriginFrame(v.origin.owner,captured.sourceFrame);
  const executionContext=preparePhysicalBirthExecution(B,captured.sourceFrame,ctx),candidate=executePreparedPhysicalBirth(executionContext,B,captured.sourceFrame,ctx),packet=buildPhysicalBirthPacket(B,candidate,captured.sourceFrame,ctx,executionContext);
  await beforeCommit(clone({key,B,event,generation:captured.generation,sourceFrameId:captured.sourceFrame.frameId,localProfile:localBirthTransport.version}));
  if(!rawRead(v)||!v.executeAllowed||v.permissionEpoch!==captured.permissionEpoch||v.confirmationEpoch!==captured.confirmationEpoch||v.generation!==captured.generation||v.world!==captured.world||v.confirmedDigest!==captured.frameDigest||frameDigest(v)!==captured.frameDigest)throw Error('等待期间实际帧或当前资格变化，原确认不能提交；输入保留。');
  O.verifyRecordOriginFrame(v.origin.owner,captured.sourceFrame);must(v.inspection.version===B.business.business.payload.inspection.expectedVersion,'最终锁定的检验CAS不等原输入。');
  const originUnique=ctx.tenantId+'/'+candidate.aggregate.collection.sourceSystem+'/'+candidate.aggregate.collection.sourceKey;must(!v.world.originIndex.has(originUnique),'同一原采样来源已出生，不另键重做。');
  const next={revision:v.world.revision+1,tables:new Map([...v.world.tables].map(([t,m])=>[t,new Map(m)])),documents:new Map(v.world.documents),schemas:new Map(v.world.schemas),archives:new Map(v.world.archives),receipts:new Map(v.world.receipts),snapshots:new Map(v.world.snapshots),commands:new Map(v.world.commands),commandReadGates:new Map(v.world.commandReadGates),intentDrafts:new Map(v.world.intentDrafts),commandDefinitions:new Map(v.world.commandDefinitions),originIndex:new Map(v.world.originIndex),events:[...v.world.events],eventSequence:ctx.sequence,aggregate:clone(candidate.aggregate)};
  for(const [table,rows]of Object.entries(candidate.rows)){if(table===faultBeforeTable)throw Error('本地原子故障注入：'+table+'；全部候选不提交。');const data=next.tables.get(table)||new Map();for(const row of rows){must(!data.has(row.id),'实际本地行主键冲突。');data.set(row.id,freeze(clone(row)));}next.tables.set(table,data);}
  const activated=packet.schemaRecords.map(r=>freeze({...clone(r),state:'active_local',lifecycle:[...r.lifecycle,'activated-with-actual-domain-unit'],activatedAt:ctx.at,transactionId:ctx.transactionId}));
  activated.push(freeze({id:ctx.contentSchemaRevisionId,schemaUri:Content.roles.collection.schema.$id,schema:clone(Content.roles.collection.schema),sourcePin:{path:Content.roles.collection.path,sha256:Content.roles.collection.sha256},state:'active_local',validation:clone(candidate.content.collection.roleValidation),lifecycle:['declared-exact-role','checked-actual-full-content','activated-with-actual-domain-unit'],globalIssued:false,transactionId:ctx.transactionId}));
  for(const schema of activated)next.schemas.set(schema.id,schema);
  next.intentDrafts.set(packet.intentDraft.id,freeze(clone(packet.intentDraft)));next.commandDefinitions.set(packet.commandDefinition.id,freeze({...clone(packet.commandDefinition),state:'active_local',activatedAt:ctx.at,transactionId:ctx.transactionId}));
  for(const d of packet.documents)next.documents.set(d.id,freeze({...clone(d),committedInWorkUnit:ctx.transactionId}));
  next.archives.set(packet.archive.id,freeze(clone(packet.archive)));next.receipts.set(packet.localReceipt.id,freeze(clone(packet.localReceipt)));next.snapshots.set(packet.localSnapshot.id,freeze(clone(packet.localSnapshot)));next.events.push(freeze({state:'pending_local_outbox',event:clone(packet.E),bytes:packet.Ebytes.canonicalText,digest:packet.Ebytes.digest}));next.originIndex.set(originUnique,candidate.aggregate.collection.id);
  const committedPacket={...packet,phase:'committed_local_unit',schemaRecords:activated,commandDefinition:clone(next.commandDefinitions.get(packet.commandDefinition.id)),documents:packet.documents.map(d=>clone(next.documents.get(d.id))),localQualification:{actualLocalDomainUnitCommitted:true,actualCurrentOpaqueOriginFrameVerified:true,actualResultArchiveProvider:localBirthTransport.resultProvider},localCommit:{transactionId:ctx.transactionId,at:ctx.at,worldRevision:next.revision,domainRows:Object.values(candidate.rows).reduce((n,r)=>n+r.length,0),sql:false}};
  const record=freeze({key,at:ctx.at,B:clone(B),packet:clone(committedPacket),aggregate:clone(candidate.aggregate),rows:clone(candidate.rows),inputFrameId:captured.sourceFrame.frameId,requestDigest:packet.Bbytes.digest});next.commands.set(key,record);
  // Last current-reader/CAS check; no await or caller callback follows it.
  O.verifyRecordOriginFrame(v.origin.owner,captured.sourceFrame);must(v.world===captured.world&&v.inspection.version===B.business.business.payload.inspection.expectedVersion,'最终原子前置已变。');
  v.world=next;clear();v.confirmedDigest=null;
  if(captured.mode==='lost'){v.pending={key,requestDigest:record.requestDigest};v.generation++;v.confirmationEpoch++;v.notice='本地原包结果待核；仍显示已确认旧头，不能另键登记。';return project(v);}
  confirm(v,record);return project(v);
 }catch(x){clear();return done(v,failureMessage(x));}})();
 v.events.set(event.id,{signature,beforeCommit,promise});return promise;
}
export function readLocalPhysicalBirthOriginal(s,key){const v=owners.get(s?.owner);if(!v)return {status:'owner_unavailable'};if(!authenticate(v))return {status:'forbidden'};if(!rawRead(v))return {status:'restricted'};if(!v.history.some(h=>h.key===key))return {status:v.pending?.key===key?'unknown':'not_found'};try{v.world.commandReadGates.get(key)?.();}catch{return {status:'forbidden_source_fields'};}return {status:'completed',record:clone(v.world.commands.get(key))};}
export function inspectLocalPhysicalBirthUnit(controller){const v=controllers.get(controller);must(v,'unknown/cloned unit controller');return {worldRevision:v.world.revision,rowCounts:Object.fromEntries([...v.world.tables].map(([t,m])=>[t,m.size])),commandCount:v.world.commands.size,intentDraftCount:v.world.intentDrafts.size,commandDefinitionCount:v.world.commandDefinitions.size,documentCount:v.world.documents.size,schemaCount:v.world.schemas.size,archiveCount:v.world.archives.size,receiptCount:v.world.receipts.size,snapshotCount:v.world.snapshots.size,outboxCount:v.world.events.length,eventSequence:v.world.eventSequence,localProfile:localBirthTransport.version};}
export function observeLocalPhysicalBirthInspection(controller,expectedVersion){const v=controllers.get(controller);must(v&&version(expectedVersion),'actual local controller/current inspection version required');v.inspection.version=expectedVersion;v.generation++;v.confirmationEpoch++;v.confirmedDigest=null;return project(v);}
/** New consumers must use the actual confirmed private birth, never replace it
 * with makeExistingAggregate's historical fixture. This is an opaque read frame,
 * not a permission to write or a transport to another/new owner.
 */
export function readLocalBornHead(s,key){
 const v=owners.get(s?.owner);must(v&&rawRead(v),'当前出生owner/字段用途不能提供完整原头。');must(!v.pending&&v.history.some(h=>h.key===key),'仅已确认原键可出站，unknown和别键不能出站。');
 O.verifyRecordOriginFrame(v.origin.owner,v.sourceFrame);const r=v.world.commands.get(key);must(r?.B.commandCode==='quality.samplingCollection.record'&&r.aggregate.collection.id===v.world.aggregate.collection.id&&r.aggregate.tenantId===v.world.aggregate.tenantId,'仅同一实际collection的初生record原键可读当前根；后继当前头与初生历史分开。');
 const head=freeze({version:'LOCAL.QLT02.confirmed-born-head.1',sourceCommandKey:key,worldRevision:v.world.revision,currentInspection:clone(v.inspection),aggregate:clone(v.world.aggregate),currentRawRows:Object.fromEntries([...v.world.tables].map(([t,rows])=>[t,[...rows.values()].map(clone)])),currentSchemaRecords:[...v.world.schemas.values()].map(clone),birthOriginal:{B:clone(r.B),R:clone(r.packet.R),rows:clone(r.rows),contentSchemaRevisionId:r.rows.quality_sampling_collection[0].schema_revision_id,sourceFrameId:r.inputFrameId,transactionId:r.packet.localCommit.transactionId},boundary:{actualConfirmedLocalBirth:true,typedHistoricalFixtureUsed:false,globalIssued:false,writePermissionIssued:false}});
 bornHeads.set(head,{v,world:v.world,generation:v.generation,permissionEpoch:v.permissionEpoch,frame:v.sourceFrame});return head;
}
export function verifyLocalBornHead(s,head){
 const v=owners.get(s?.owner),proof=bornHeads.get(head);must(v&&proof?.v===v&&rawRead(v)&&!v.pending&&proof.world===v.world&&proof.generation===v.generation&&proof.permissionEpoch===v.permissionEpoch&&proof.frame===v.sourceFrame,'出生原头克隆/跨owner/旧帧或当前读权不成立。');
 O.verifyRecordOriginFrame(v.origin.owner,proof.frame);must(same(head.currentInspection,v.inspection)&&same(head.aggregate,v.world.aggregate)&&v.history.some(h=>h.key===head.sourceCommandKey),'出站原头不等私有已确认集合。');return head;
}

// This new runtime actually creates a fresh born prefix using the original
// submission implementation, then delegates successor effects into the SAME
// private world. No archived R or independent aggregate is imported as a parent.
export const measurementRuntimeBoundary=Object.freeze({version:'LOCAL.QLT02.measurement-work-unit.2',freshActualBirthRequired:true,oneAuthoritativeWorld:true,globalIssued:false,sql:false});
export const createLocalMeasurementRuntime=createLocalPhysicalBirth;
export function isOwnedMeasurementRoot(s,privateRoot){return !!privateRoot&&owners.get(s?.owner)===privateRoot;}
export function executeLocalMeasurementReserve(s,event,sourceOwner,sourceFrame,options={}){
 const v=owners.get(s?.owner);if(!v)return Promise.resolve(localPhysicalBirthView(s));
 const hooks=Object.freeze({view:()=>project(v),deny:message=>done(v,message),confirm:record=>{confirm(v,record);return project(v);},rawReadable:()=>rawRead(v),failureMessage});
 return executeReserveInRoot(v,s,event,sourceOwner,sourceFrame,options,hooks);
}

// CONTROLLED TEST ONLY. No real reserve action or production writer is claimed.
export function __advanceRootWorldForSourceTest(controller,{pending=false}={}){const v=controllers.get(controller);must(v&&v.world.aggregate,'actual controlled Root2 birth required');const aggregate=clone(v.world.aggregate);aggregate.lastTransitionAt=addPhysicalMicros(aggregate.lastTransitionAt,1n);aggregate.controlledFutureMarker='CONTROLLED_FUTURE_NOT_FOR_HISTORY';v.world={...v.world,revision:v.world.revision+1,aggregate};v.generation++;v.confirmationEpoch++;v.confirmedDigest=null;if(pending)v.pending={key:'CONTROLLED_UNKNOWN_SUCCESSOR',requestDigest:'e'.repeat(64)};return project(v);}
export function __clearRootPendingForSourceTest(controller){const v=controllers.get(controller);must(v,'actual test controller');v.pending=null;v.generation++;return project(v);}
