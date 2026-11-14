import fs from 'node:fs';
import {digest,clone,canonical} from '../physicalCodec.mjs';
import {contracts,physicalValidate,validateSchema} from './physicalSchema.mjs';
import {physicalRequest,physicalResponse,physicalWireBoundary} from './physicalWire.mjs';
let seq=0;const uid=()=>`00000000-0000-4000-8000-${String(++seq).padStart(12,'0')}`;
const at='2026-10-28T00:00:00.000001Z';
function sample(s){
 if(s.$ref){const [id,ptr]=s.$ref.split('#');let r=contracts.registry[id];for(const k of (ptr||'').split('/').slice(1))r=r[k.replace(/~1/g,'/').replace(/~0/g,'~')];return sample(r);}
 if('const'in s)return clone(s.const);if(s.enum)return clone(s.enum[0]);if(s.oneOf||s.anyOf)return sample((s.oneOf||s.anyOf)[0]);
 if(s.type==='object'||s.properties){const o={};for(const k of s.required||[])o[k]=sample(s.properties[k]);return o;}
 if(s.type==='array')return Array.from({length:s.minItems??0},()=>sample(s.items));
 if(s.type==='null')return null;if(s.type==='boolean')return false;if(s.type==='integer'||s.type==='number')return s.minimum??1;
 if(s.format==='uuid')return uid();if(s.format==='date-time')return at;if(s.format==='date')return '2026-10-28';
 if(s.pattern==='^[0-9a-f]{64}$')return 'a'.repeat(64);if(s.pattern)return '1';return 'x'.repeat(s.minLength??1);
}
const report={scope:'offline structure only, generated fixtures have no qualified sources or origin birth',boundary:physicalWireBoundary,cases:[],fixtures:{},standardEngine:false};
function test(name,f){try{const detail=f();report.cases.push({name,pass:true,...(detail||{})});}catch(e){report.cases.push({name,pass:false,error:e.message,validation:e.validation});}}
function ok(v,m='assertion failed'){if(!v)throw Error(m);}
function rejects(f){let thrown=false;try{f();}catch{thrown=true;}ok(thrown,'expected rejection');}
function checked(k,p,v){const r=physicalValidate(k,p,v);ok(r.valid,JSON.stringify(r.errors));}
const pairs={};
for(const [kind,c]of Object.entries(contracts.commands)){
 test(kind+' full B/R',()=>{
  const payload=sample(c.payloadSchema);
  if(kind==='reserve'){payload.attemptKind='initial';payload.retestOfAttemptId=null;payload.retestApproval=null;}
  if(payload.pieceEffects)for(const e of payload.pieceEffects){e.physicalEffect='none';e.previousOutcome=null;e.actors={operatorIdentityState:'confirmed',actualReporterId:uid(),actualOperatorId:uid()};}
  const req=physicalRequest(kind,payload,{tenantId:uid(),actorId:uid(),businessDate:'2026-10-28',reason:'离线结构候选，无领域准入',key:'candidate-'+kind});
  const result=sample(c.resultSchema);
  if(result.outcomes){const {oneOf,...shape}=c.resultSchema.properties.outcomes.items;result.outcomes=[sample(shape)];result.outcomes[0].physicalEffect='none';result.outcomes[0].operatorIdentityState='confirmed';}
  const affectedObjects=[{objectType:kind==='record'?'quality_sampling_collection_control':'quality_measurement_attempt_control',objectId:uid(),revisionRef:{kind:'cas',committedVersion:'9223372036854775807'}},{objectType:'quality_sample_piece_control',objectId:uid(),revisionRef:{kind:'cas',committedVersion:'1'}}];
  const doc=()=>({id:uid(),contentSchemaRevisionId:uid(),contentDigest:'a'.repeat(64)}),receiptId=uid();
  const ctx={at,receiptId,requestSchemaRevisionId:uid(),requestDigest:digest(req),digestRequest:digest,affectedObjects,sourceUsed:doc(),nativeSourceUsed:doc(),native137RoleBindings:doc(),effectReceipt:{kind:'committed_domain_effect',actualReceiptId:receiptId,actualResultSnapshotId:uid()},effectDecision:'allowed_domain_effect',diagnostic:null,replayed:false};
  const res=physicalResponse(kind,req,result,ctx);checked(kind,'response',res);ok(!('schemaVersion'in res.result.nativeResult.nativeResponse));ok(res.receipt.receiptId===res.result.nativeResult.nativeResponse.receipt.receiptId);ok(Object.isFrozen(req)&&Object.isFrozen(res));
  pairs[kind]={payload,req,result,ctx,res};const {digestRequest,...serialCtx}=ctx;report.fixtures[kind]={request:req,result,response:res,structureOnlyContext:serialCtx};
 });
}
for(const [kind,p]of Object.entries(pairs)){
 test(kind+' missing response context all keys',()=>{for(const k of Object.keys(p.ctx)){const c={...p.ctx};delete c[k];rejects(()=>physicalResponse(kind,p.req,p.result,c));}});
 test(kind+' incorrect digest',()=>rejects(()=>physicalResponse(kind,p.req,p.result,{...p.ctx,requestDigest:'0'.repeat(64)})));
 test(kind+' wrong effect receipt',()=>rejects(()=>physicalResponse(kind,p.req,p.result,{...p.ctx,effectReceipt:{...p.ctx.effectReceipt,actualReceiptId:uid()}})));
 test(kind+' nativeResponse extra schemaVersion',()=>{const r=clone(p.res);r.result.nativeResult.nativeResponse.schemaVersion='invented';ok(!physicalValidate(kind,'response',r).valid);});
 test(kind+' missing native receipt affected control',()=>{const r=clone(p.res);r.result.nativeResult.nativeResponse.receipt.affectedObjects=r.result.nativeResult.nativeResponse.receipt.affectedObjects.slice(1);ok(!physicalValidate(kind,'response',r).valid);});
 test(kind+' int64 above max request',()=>{const q=clone(p.req),v=q.business.business.payload;const r=v.inspection||v.attemptControl;r.expectedVersion='9223372036854775808';ok(!physicalValidate(kind,'request',q).valid);});
 test(kind+' explicit null diagnostic only',()=>rejects(()=>physicalResponse(kind,p.req,p.result,{...p.ctx,diagnostic:p.ctx.sourceUsed})));
 test(kind+' input objects untouched',()=>{const before=canonical({q:p.req,r:p.result,c:{...p.ctx,digestRequest:null}});physicalResponse(kind,p.req,p.result,p.ctx);ok(before===canonical({q:p.req,r:p.result,c:{...p.ctx,digestRequest:null}}));});
}
if(pairs.record){const p=pairs.record;
 test('record unknown custody valid',()=>{const q=clone(p.payload);q.pieces[0].custody={kind:'unknown',reasonCode:'handover_unconfirmed'};checked('record','payload',q);});
 test('record unknown custody cannot invent keeper',()=>{const q=clone(p.payload);q.pieces[0].custody={kind:'unknown',reasonCode:'location_unconfirmed',keeperId:uid()};ok(!physicalValidate('record','payload',q).valid);});
 test('record source max128 / Unicode codepoints',()=>{const q=clone(p.payload);q.sourceKey='😀'.repeat(128);checked('record','payload',q);q.sourceKey+='😀';ok(!physicalValidate('record','payload',q).valid);});
 test('record illegal calendar and microseconds',()=>{for(const t of ['2026-02-29T00:00:00.000001Z','2026-10-28T24:00:00.000001Z','2026-10-28T00:00:00.001Z']){const q=clone(p.payload);q.collectedAt=t;ok(!physicalValidate('record','payload',q).valid,t);}});
 test('record origin input receipt separate',()=>{ok(p.res.receipt.receiptId!==p.res.result.nativeResult.nativeResponse.result.originInputReceiptId);});
}
if(pairs.reserve){const p=pairs.reserve;
 test('reserve initial null exact',()=>{const q=clone(p.payload);q.retestOfAttemptId=uid();ok(!physicalValidate('reserve','payload',q).valid);});
 test('reserve retest logical approval no native dependency',()=>{const q=clone(p.payload);q.attemptKind='retest';q.retestOfAttemptId=uid();q.retestApproval={approvalBinding:{id:uid(),expectedVersion:'1'},validationReportId:uid()};checked('reserve','payload',q);q.retestApproval.dependencySnapshot={id:uid(),expectedVersion:'1'};ok(!physicalValidate('reserve','payload',q).valid);});
}
if(pairs.start)test('start controlled manual exact',()=>{const q=clone(pairs.start.payload);q.startAuthority={kind:'controlled_manual',manualAssignmentInputRevisionId:uid()};checked('start','payload',q);q.startAuthority.nativeExecutionId=uid();ok(!physicalValidate('start','payload',q).valid);});
for(const kind of ['outcome','reconcile'])if(pairs[kind]){
 test(kind+' not_started NULL actor/time condition',()=>{const q=clone(pairs[kind].payload),e=q.pieceEffects[0];e.physicalEffect='not_started';e.startedAt=null;e.finishedAt=null;e.actors.actualOperatorId=null;e.actors.operatorIdentityState='not_started';checked(kind,'payload',q);e.startedAt=at;ok(!physicalValidate(kind,'payload',q).valid);});
 test(kind+' unknown identity NULL exact',()=>{const q=clone(pairs[kind].payload),e=q.pieceEffects[0];e.physicalEffect='unknown';e.actors.operatorIdentityState='unknown';e.actors.actualOperatorId=null;checked(kind,'payload',q);e.actors.actualOperatorId=uid();ok(!physicalValidate(kind,'payload',q).valid);});
 test(kind+' previousOutcome revision integer',()=>{const q=clone(pairs[kind].payload);q.pieceEffects[0].previousOutcome={id:uid(),revisionNo:'1'};ok(!physicalValidate(kind,'payload',q).valid);});
}
if(pairs.reconcile)test('reconcile cannot copy measurementInputRevisionIds',()=>{const q=clone(pairs.reconcile.payload);q.measurementInputRevisionIds=[];ok(!physicalValidate('reconcile','payload',q).valid);});
for(const [kind,p]of Object.entries(pairs)){
 test(kind+' missing request context all keys',()=>{const c={tenantId:uid(),actorId:uid(),businessDate:'2026-10-28',reason:'offline',key:'x'};for(const k of Object.keys(c)){const q={...c};delete q[k];rejects(()=>physicalRequest(kind,p.payload,q));}});
 test(kind+' receipt stable and no native requestSchema metadata',()=>{const r=p.res.result.nativeResult.nativeResponse.receipt;ok(!('requestSchemaVersion'in r)&&!('requestSchemaRevisionId'in r));ok(r.idempotencyKey===p.req.idempotencyKey&&r.completedAt===p.res.receipt.completedAt);});
 test(kind+' duplicate complete affectedObjects rejected',()=>{const r=clone(p.res);r.result.nativeResult.nativeResponse.receipt.affectedObjects.push(clone(r.result.nativeResult.nativeResponse.receipt.affectedObjects[1]));ok(!physicalValidate(kind,'response',r).valid);});
 test(kind+' wrong command constant rejected',()=>{const q=clone(p.req);q.commandCode+='x';ok(!physicalValidate(kind,'request',q).valid);});
 test(kind+' async digest callback refused',()=>rejects(()=>physicalResponse(kind,p.req,p.result,{...p.ctx,digestRequest:async()=>p.ctx.requestDigest})));
 test(kind+' callback mutating B refused',()=>{const q=clone(p.req);rejects(()=>physicalResponse(kind,q,p.result,{...p.ctx,digestRequest:v=>{v.idempotencyKey='changed';return digest(v);}}));});
}
for(const kind of ['outcome','reconcile'])if(pairs[kind]){
 test(kind+' unknown result forces incomplete consumption',()=>{const r=clone(pairs[kind].result);r.attempt.status='unknown';r.measurementConsumability='eligible_for_source_checks';ok(!physicalValidate(kind,'result',r).valid);r.measurementConsumability='incomplete_identity_or_effect';checked(kind,'result',r);});
 test(kind+' not_started result requires NULL actual operator',()=>{const r=clone(pairs[kind].result),o=r.outcomes[0];o.physicalEffect='not_started';o.operatorIdentityState='not_started';o.actualOperatorId=null;r.measurementConsumability='incomplete_identity_or_effect';checked(kind,'result',r);o.actualOperatorId=uid();ok(!physicalValidate(kind,'result',r).valid);});
}
test('contract registry immutable',()=>{rejects(()=>{contracts.commands.record.command='changed';});});
test('unknown keyword hidden in untaken condition failclosed',()=>{const s={if:{const:1},then:{type:'integer'},else:{unevaluatedProperties:false}};ok(!validateSchema(s,1).valid);});
test('unresolved ref failclosed',()=>ok(!validateSchema({$ref:'urn:missing'},{}).valid));
test('unsupported dialect failclosed',()=>ok(!validateSchema({$schema:'http://json-schema.org/draft-07/schema#',type:'string'},'x').valid));
test('uuid format does not invent v1-5 limitation',()=>ok(validateSchema({type:'string',format:'uuid'},'018f0000-0000-7000-8000-000000000000').valid));
test('unsupported format failclosed',()=>ok(!validateSchema({type:'string',format:'email'},'x').valid));
test('non JSON undefined rejected',()=>ok(!validateSchema({type:'object'},{x:undefined}).valid));
report.passed=report.cases.filter(x=>x.pass).length;report.failed=report.cases.filter(x=>!x.pass).length;
const file=new URL('./验证结果.json',import.meta.url);fs.writeFileSync(file,JSON.stringify(report,null,2)+'\n');
const attempts=new URL('./首红与重跑记录.jsonl',import.meta.url);fs.appendFileSync(attempts,JSON.stringify({runAt:new Date().toISOString(),passed:report.passed,failed:report.failed,failures:report.cases.filter(x=>!x.pass)})+'\n');
console.log(JSON.stringify({passed:report.passed,failed:report.failed,failures:report.cases.filter(x=>!x.pass)},null,2));process.exitCode=report.failed?1:0;
