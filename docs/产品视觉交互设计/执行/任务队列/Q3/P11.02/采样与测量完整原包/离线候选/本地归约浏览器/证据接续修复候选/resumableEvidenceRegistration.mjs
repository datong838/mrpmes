import {encodeBirthJSON as enc,parseBirthJSON} from '../../本地出生内容/physicalBirthCodec.mjs';
import {clone,freeze,uuid,utc6,instant} from '../../physicalCodec.mjs';
import {addPhysicalMicros as plus} from '../../physicalClock.mjs';
const must=(v,m)=>{if(!v)throw Error(m);},data=x=>parseBirthJSON(enc(x).canonicalText);
const closed=(x,ks)=>must(x&&typeof x==='object'&&!Array.isArray(x)&&Object.keys(x).sort().join('/')===[...ks].sort().join('/'),'closed evidence request fields required');
/** Internal trusted hooks only; does not confer source/domain authority. */
export function createResumableEvidenceRegistration(hooks){
 const names=['createSession','verifyCurrent','transitionSchema','setCurrent','registerOriginal','readOriginalReport','projectTarget','onSession'];
 must(hooks&&Object.keys(hooks).sort().join('/')===[...names].sort().join('/')&&names.every(k=>typeof hooks[k]==='function'),'explicit complete trusted internal evidence hooks required');
 let state=null;
 function build(raw){
  const x=data(raw);closed(x,['aggregate','members','operatorEmployeeId','reporterEmployeeId','sourceVersion']);
  const a=x.aggregate;must(a&&a.attempt?.status==='unknown'&&uuid(a.tenantId)&&uuid(a.attempt.id)&&typeof a.attempt.executionKey==='string'&&utc6(a.attempt.startedAt),'confirmed actual unknown attempt context required');
  must(uuid(x.operatorEmployeeId)&&uuid(x.reporterEmployeeId)&&typeof x.sourceVersion==='string'&&x.sourceVersion.length>0,'actual employee IDs and named source version required');
  must(Array.isArray(a.attemptPieces)&&Array.isArray(a.outcomes)&&a.attemptPieces.length===a.outcomes.length&&new Set(a.attemptPieces.map(m=>m.id)).size===a.attemptPieces.length&&new Set(a.outcomes.map(o=>o.attemptPieceId)).size===a.attemptPieces.length,'complete unique actual members/outcomes required');
  for(const m of a.attemptPieces)must(uuid(m.id)&&uuid(m.pieceId)&&a.outcomes.some(o=>o.attemptPieceId===m.id&&o.pieceId===m.pieceId),'actual outcome member parent mismatch');
  const needed=a.outcomes.filter(o=>o.physicalEffect==='unknown'||o.operatorIdentityState==='unknown');
  must(needed.length>0&&Array.isArray(x.members)&&x.members.length===needed.length&&new Set(x.members.map(m=>m.attemptPieceId)).size===needed.length,'exact whole unresolved member set required');
  for(const m of x.members){closed(m,['attemptPieceId','effect','operatorEmployeeId','confirmed']);const old=needed.find(o=>o.attemptPieceId===m.attemptPieceId);must(old&&m.confirmed===true&&m.operatorEmployeeId===x.operatorEmployeeId,'each actual member/person/confirmation required');must(old.physicalEffect==='unknown'?['none','consumed','damaged'].includes(m.effect):m.effect===old.physicalEffect,'explicit valid effect; known effect immutable');}
  const t=a.attempt.startedAt,at=plus(t,5000n),pieces=[];
  for(const old of needed){
   const provided=x.members.find(m=>m.attemptPieceId===old.attemptPieceId),unknown=old.physicalEffect==='unknown',finishedAt=unknown?plus(t,2100n):old.finishedAt;
   must(uuid(old.id)&&Number.isSafeInteger(old.revisionNo)&&old.revisionNo>0&&uuid(old.originInputRevisionId)&&uuid(old.actualReporterId)&&utc6(old.startedAt)&&utc6(old.observedAt)&&utc6(finishedAt)&&instant(old.startedAt)<=instant(finishedAt)&&instant(finishedAt)<=instant(old.observedAt)&&instant(old.observedAt)<=instant(at),'whole piece predecessor/original source/UTC6 physical ordering required');
   const body={schemaVersion:x.sourceVersion+'/piece',tenantId:a.tenantId,attemptId:a.attempt.id,originalExecutionKey:a.attempt.executionKey,originalPieceInputRevisionId:old.originInputRevisionId,evidenceObservedAt:at,actualEvidenceReporterId:x.reporterEmployeeId,facts:{attemptPieceId:old.attemptPieceId,pieceId:old.pieceId,previousOutcome:{id:old.id,revisionNo:old.revisionNo},physicalEffect:unknown?provided.effect:old.physicalEffect,startedAt:old.startedAt,finishedAt,observedAt:old.observedAt,actors:{actualReporterId:old.actualReporterId,actualOperatorId:provided.operatorEmployeeId,operatorIdentityState:'confirmed'}},basis:'independent_original_execution_observation',reason:'本地合成演练：逐件核同原执行观察与实际检测身份，已知物理事实保持原样。'};
   pieces.push({key:'piece/'+old.attemptPieceId,role:'piece',expectedSchemaVersion:'3',body});
  }
  return freeze({input:x,pieces,at,reportKey:'report/browser-actual',expiresAt:plus(t,60000000n)});
 }
 function run(raw){
  // All members and all constructed local body facts validate before creating owner.
  const candidate=build(raw),signature=enc(candidate).canonicalText;
  if(state)must(state.signature===signature,'already locked evidence facts changed; keep original session/key/body');
  else state={signature,prepared:candidate,session:null,schemaStep:0,currentSet:false,pieceIds:[],report:null,target:null};
  const s=state,p=s.prepared;
  if(!s.session){s.session=hooks.createSession();must(s.session?.owner&&s.session?.authority,'actual opaque session required');hooks.onSession(s.session);}
  hooks.verifyCurrent(s.session);
  const stages=[['declare','0'],['check','1'],['activate','2']];
  while(s.schemaStep<stages.length){const[action,expectedVersion]=stages[s.schemaStep];hooks.transitionSchema(s.session,{key:'schema/'+action,action,expectedVersion});s.schemaStep++;}
  if(!s.currentSet){hooks.setCurrent(s.session,{source:{observedAt:p.at}});s.currentSet=true;}
  while(s.pieceIds.length<p.pieces.length){const i=s.pieceIds.length,r=hooks.registerOriginal(s.session,clone(p.pieces[i]));must(uuid(r?.originalId),'registered actual piece original ID required');s.pieceIds.push(r.originalId);}
  if(!s.report){const original=hooks.readOriginalReport();must(uuid(original?.id)&&typeof original.body?.measurementFailed==='boolean','actual original first report required');s.report=freeze({key:p.reportKey,role:'report',expectedSchemaVersion:'3',body:{schemaVersion:p.input.sourceVersion+'/report',tenantId:p.input.aggregate.tenantId,attemptId:p.input.aggregate.attempt.id,originalExecutionKey:p.input.aggregate.attempt.executionKey,originalReportInputRevisionId:original.id,pieceEvidenceIds:[...s.pieceIds],actualStateOperatorId:p.input.reporterEmployeeId,observedAt:p.at,measurementFailed:original.body.measurementFailed,reason:'完整五件观察集合，独立批准另行办理，不重新测量。'}});}
  if(!s.reportId){const r=hooks.registerOriginal(s.session,clone(s.report));must(uuid(r?.originalId),'registered actual report ID required');s.reportId=r.originalId;}
  if(!s.target)s.target=hooks.projectTarget(s.session,p.reportKey,{expiresAt:p.expiresAt});
  must(s.target,'actual branded target required');return Object.freeze({session:s.session,target:s.target,reportKey:p.reportKey});
 }
 function inspect(){return freeze(state?{locked:true,sessionCreated:!!state.session,schemaSteps:state.schemaStep,currentSet:state.currentSet,pieceCount:state.pieceIds.length,reportPrepared:!!state.report,reportRegistered:!!state.reportId,targetProjected:!!state.target}:{locked:false,sessionCreated:false});}
 return Object.freeze({run,inspect});
}
