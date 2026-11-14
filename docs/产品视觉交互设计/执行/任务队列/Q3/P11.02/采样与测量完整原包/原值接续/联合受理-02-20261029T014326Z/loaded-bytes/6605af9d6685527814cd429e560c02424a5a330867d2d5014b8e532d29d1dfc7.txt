import contract from './physicalRawContracts.json' with {type:'json'};
import {buildCancelMemberFacts,buildCancelMemberEventDetails,cancelMemberFactsSchema,cancelMemberEventDetailsSchema,cancelResolutionContentSchema} from '../取消语义修复/cancelContentRoles.mjs';
import {clone,freeze,canonical,digest,uuid,utc6,instant,same,nextVersion} from '../physicalCodec.mjs';
import {validateSchema,physicalValidate,contracts as exactContracts} from '../编码/physicalSchema.mjs';
import {physicalSourceIssues} from '../来源/physicalSources.mjs';
export const physicalRawBoundary=freeze({localCandidate:true,sourceGuardAndBodyAdoptionComplete:false,issuedRawSchema:false,nativeAdmission:false,sqlExecuted:false,actualOldIssuerVerified:false,actualOldSourceReaderVerified:false});
const aliases={recordStarted:'start',cancelBeforeStart:'cancel',recordOutcome:'outcome',reconcileUnknown:'reconcile'};
const sourceKinds={record:'record',reserve:'reserve',start:'recordStarted',cancel:'cancelBeforeStart',outcome:'recordOutcome',reconcile:'reconcileUnknown'};
const tables=contract.tables,own=(o,k)=>Object.prototype.hasOwnProperty.call(o||{},k),obj=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
const big=x=>typeof x==='string'&&/^(0|-?[1-9][0-9]*)$/.test(x)&&BigInt(x)>=-9223372036854775808n&&BigInt(x)<=9223372036854775807n;
const uuidRaw=x=>typeof x==='string'&&/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/.test(x);
const hex=x=>typeof x==='string'&&/^[0-9a-f]{64}$/.test(x);
export function validatePhysicalRawRow(table,row){
 const t=tables[table];if(!t)return ['unknown table'];if(!obj(row))return ['row must be object'];const errors=[];
 for(const k of Object.keys(row))if(!t.columns.some(c=>c.name===k))errors.push(k+': extra column');
 for(const c of t.columns){const v=row[c.name],p=c.name;if(!own(row,p)||v===undefined){errors.push(p+': missing');continue;}if(v===null){if(!c.nullable)errors.push(p+': null forbidden');continue;}
 let valid=true;if(c.type==='uuid')valid=uuidRaw(v);else if(c.type==='bigint')valid=big(v);else if(c.type==='integer')valid=Number.isSafeInteger(v)&&v>=-2147483648&&v<=2147483647;else if(c.type==='boolean')valid=typeof v==='boolean';else if(c.type==='timestamptz')valid=utc6(v);else if(c.type==='jsonb'){try{valid=typeof v==='string'&&obj(JSON.parse(v));}catch{valid=false;}}else if(c.type.startsWith('varchar('))valid=typeof v==='string'&&[...v].length<=Number(c.type.match(/\d+/)[0]);else valid=false;
 if(!valid)errors.push(p+': invalid '+c.type);if(c.generated==='STORED'&&v!==c.generation_expression?.replace(/^'|'$/g,''))errors.push(p+': wrong generated constant');
 }
 const check=(ok,msg)=>{if(!ok)errors.push(msg);};
 for(const k of ['row_version','lifecycle_version','version'])if(own(row,k))check(big(row[k])&&BigInt(row[k])>0n,k+': positive SQL bigint');
 if(table==='command_receipt_snapshot'){
  let B,R;try{B=JSON.parse(row.request_json);R=JSON.parse(row.response_json);}catch{check(false,'snapshot serialized B/R parse');}
  check(row.receipt_outcome==='posted'&&row.canonicalization_code==='mes.command-envelope.1','snapshot posted/canonicalization constants');
  check(hex(row.payload_digest)&&hex(row.response_digest),'snapshot payload/response hex digests');
  check(obj(B)&&B.idempotencyKey===row.idempotency_key,'snapshot original request key');
  const receipt=R?.receipt;check(obj(R)&&R.status==='completed'&&receipt?.receiptId===row.receipt_id&&receipt?.commandCode===row.command_code&&receipt?.idempotencyKey===row.idempotency_key,'snapshot original completed R receipt/command/key');
  check(receipt?.replayed===false,'snapshot original response replayed must false');
  check(utc6(receipt?.completedAt)&&receipt.completedAt===row.completed_at,'snapshot original completedAt equals row');
 }
 if(table==='quality_measurement_attempt_piece')check(big(row.observed_piece_version)&&BigInt(row.observed_piece_version)>0n&&Number.isInteger(row.sort_no)&&row.sort_no>0,'observed version/sort_no positive');
 if(table==='quality_measurement_attempt_resolution'||table==='quality_sample_piece_event'){
  const birth=row.before_version==='0';check(big(row.before_version)&&big(row.after_version)&&(birth?row.after_version==='1':BigInt(row.before_version)>0n&&BigInt(row.after_version)===BigInt(row.before_version)+1n),'event/resolution consecutive version');
  const prev=table==='quality_sample_piece_event'?row.previous_event_id:row.previous_resolution_id;check(birth?prev===null:uuidRaw(prev),'previous pointer iff non-birth');
 }
 if(table==='quality_measurement_attempt_piece_outcome'){
  check(['not_started','none','consumed','damaged','unknown'].includes(row.physical_effect),'physical effect enum');
  check(row.operator_identity_state==='confirmed'?uuidRaw(row.actual_operator_id):['unknown','not_started'].includes(row.operator_identity_state)&&row.actual_operator_id===null,'actual detection identity branch');
  check((row.physical_effect==='not_started')===(row.operator_identity_state==='not_started'),'not_started identity/effect equivalence');
  if(row.physical_effect==='not_started')check(row.started_at===null&&row.finished_at===null,'not_started real times NULL');
  check(row.revision_no===1?row.previous_outcome_id===null&&row.previous_revision_no===null:Number.isInteger(row.revision_no)&&row.revision_no>1&&uuidRaw(row.previous_outcome_id)&&row.previous_revision_no===row.revision_no-1,'outcome revision chain shape');
  if(utc6(row.started_at)&&utc6(row.finished_at))check(instant(row.started_at)<=instant(row.finished_at),'real interval inverted');
  if(utc6(row.finished_at)&&utc6(row.observed_at))check(instant(row.finished_at)<=instant(row.observed_at),'real finish after observation');
 }
 if(table==='quality_sample_piece_control'){
  check(['available','reserved','consumed','unusable','unknown'].includes(row.physical_status),'physical status enum');check(['in_storage','in_operation','transferred_out','disposed','unknown'].includes(row.custody_status),'custody enum');
  check(Number.isInteger(row.completed_physical_attempts)&&row.completed_physical_attempts>=0,'real completed attempts nonnegative');
  if(['available','consumed','unusable'].includes(row.physical_status))check(row.active_attempt_id===null,'terminal/available active attempt NULL');
  if(row.physical_status==='reserved')check(uuidRaw(row.active_attempt_id),'reserved active attempt required');
  if(row.custody_status==='in_storage')check(uuidRaw(row.keeper_id)&&uuidRaw(row.storage_location_id),'storage keeper/location required');
 }
 return errors;
}
function role(name,body){return validateSchema(contract.roles[name].schema,body).errors.map(x=>x.path+' '+x.message);}
function content(name,row){const schema=contract.roles[name].schema,key=Object.keys(schema.properties).find(k=>k!=='schemaVersion'),inner=schema.properties[key],body={schemaVersion:schema.properties.schemaVersion.const,[key]:{}};for(const k of inner.required)body[key][k]=k==='typed_outcome'?JSON.parse(row[k]):row[k];return body;}
function rowsFrom(value){if(!value)return [];if(Array.isArray(value))return value.flatMap(rowsFrom);if(obj(value)){if(typeof value.id==='string')return [value];return Object.values(value).flatMap(rowsFrom);}return [];}
// This generic materializer has its own named LOCAL outer event role. It does
// not overwrite the original268 role or the separately issued work-unit role.
const cancelEventVersion='LOCAL.QLT02.generic-cancel-piece-event-content.1';
function cancelEventContentSchema(){const properties={};for(const c of tables.quality_sample_piece_event.columns.filter(c=>!['created_at','created_by','receipt_id','content_digest'].includes(c.name))){let schema;if(c.name==='typed_details')schema=clone(cancelMemberEventDetailsSchema);else if(c.name==='piece_outcome_id')schema={type:'null'};else if(c.name==='action')schema={const:'outcome_recorded'};else{schema=c.type==='uuid'?{type:'string',format:'uuid'}:c.type==='bigint'?{type:'string',pattern:'^-?(?:0|[1-9][0-9]{0,18})$'}:c.type==='timestamptz'?{type:'string',format:'date-time',pattern:'^[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}[.][0-9]{6}Z$'}:{type:'string',...(c.type.startsWith('varchar(')?{maxLength:Number(c.type.match(/\d+/)[0])}:{})};if(c.nullable)schema={anyOf:[schema,{type:'null'}]};}properties[c.name]=schema;}return {$schema:'https://json-schema.org/draft/2020-12/schema',$id:'urn:local:qlt02:generic-cancel-piece-event-content.1',type:'object',additionalProperties:false,properties:{schemaVersion:{const:cancelEventVersion},event:{type:'object',additionalProperties:false,properties,required:Object.keys(properties)}},required:['schemaVersion','event']};}
const distinct=xs=>new Set(xs).size===xs.length;
const exact=(xs,ys)=>distinct(xs)&&distinct(ys)&&xs.length===ys.length&&xs.every(x=>ys.includes(x));
const without=(o,keys)=>Object.fromEntries(Object.entries(o).filter(([k])=>!keys.includes(k)));
const sameRecords=(xs,ys)=>Array.isArray(xs)&&Array.isArray(ys)&&same(xs.map(canonical).sort(),ys.map(canonical).sort());
function actualResultFromFrame(kind,a){
 const t=a.attempt,members=a.attemptPieces,pieces=a.pieces.filter(p=>p.groupId===t.groupId);
 const attempt={attemptId:t.id,controlId:t.control.id,version:t.control.version,status:t.status};
 const pieceState=p=>({pieceId:p.id,controlId:p.control.id,version:p.control.version,physicalStatus:p.physicalStatus,custodyStatus:p.custodyStatus});
 if(kind==='reserve')return {attempt,pieces:pieces.map(p=>({piece:pieceState(p),attemptPieceId:members.find(m=>m.pieceId===p.id)?.id})),coverages:a.coverages.map(c=>({sampleUseId:c.sampleUseId,attemptCoverageId:c.id,attemptPieceId:c.attemptPieceId}))};
 const r={attempt,resolutionId:t.control.currentResolution.id,pieceStates:pieces.map(pieceState)};
 if(kind==='start'||kind==='cancel')return r;
 const all=a.outcomes,unknown=all.some(o=>o.physicalEffect==='unknown'||o.operatorIdentityState==='unknown'||(o.physicalEffect!=='not_started'&&(o.startedAt===null||o.finishedAt===null)));
 return {...r,outcomes:all.map(o=>({attemptPieceId:o.attemptPieceId,pieceId:o.pieceId,pieceOutcomeId:o.id,revisionNo:o.revisionNo,physicalEffect:o.physicalEffect,operatorIdentityState:o.operatorIdentityState,actualOperatorId:o.actualOperatorId,actualReporterId:o.actualReporterId})),measurementConsumability:unknown||all.some(o=>o.physicalEffect==='not_started')?'incomplete_identity_or_effect':'eligible_for_source_checks'};
}
function responseFrameIssues(kind,R,B,pre,a,ctx){
 const errors=[],ck=(ok,code)=>{if(!ok)errors.push(code);};
 if(!physicalValidate(kind,'response',R).valid)return ['EXACT_R_INVALID'];
 const outer=R.receipt,native=R.result.nativeResult.nativeResponse,inner=native.receipt;
 ck(outer.receiptId===ctx.receiptId&&outer.commandCode===exactContracts.commands[kind].command&&outer.idempotencyKey===B.idempotencyKey&&outer.requestDigest===digest(B)&&outer.completedAt===ctx.at&&outer.replayed===false&&R.result.tenantId===a.tenantId&&R.result.actorId===ctx.actorId,'EXACT_R_NOT_BOUND');
 ck(['commandCode','receiptId','idempotencyKey','completedAt','replayed'].every(k=>same(inner[k],outer[k])),'NATIVE_RECEIPT_OUTER_MISMATCH');
 ck(R.result.effectReceipt.actualReceiptId===ctx.receiptId,'EFFECT_ACTUAL_RECEIPT_MISMATCH');
 const expected=actualResultFromFrame(kind,a),actual=native.result;
 ck(same(actual.attempt,expected.attempt),'NATIVE_RESULT_ATTEMPT_MISMATCH');
 if(kind==='reserve'){
  ck(sameRecords(actual.pieces,expected.pieces),'NATIVE_RESULT_PIECES_MISMATCH');
  ck(sameRecords(actual.coverages,expected.coverages),'NATIVE_RESULT_COVERAGES_MISMATCH');
 }else{
  ck(actual.resolutionId===expected.resolutionId,'NATIVE_RESULT_RESOLUTION_MISMATCH');
  ck(sameRecords(actual.pieceStates,expected.pieceStates),'NATIVE_RESULT_PIECE_STATES_MISMATCH');
  if(kind==='outcome'||kind==='reconcile'){
   ck(sameRecords(actual.outcomes,expected.outcomes),'NATIVE_RESULT_OUTCOMES_MISMATCH');
   ck(actual.measurementConsumability===expected.measurementConsumability,'NATIVE_RESULT_CONSUMABILITY_MISMATCH');
  }
 }
 const previousEvents=new Set(pre.history.pieceEvents.map(x=>x.id)),changed=a.history.pieceEvents.filter(e=>!previousEvents.has(e.id));
 const affected=[{objectType:'quality_measurement_attempt_control',objectId:a.attempt.control.id,revisionRef:{kind:'cas',committedVersion:a.attempt.control.version}},...changed.map(e=>({objectType:'quality_sample_piece_control',objectId:e.controlId,revisionRef:{kind:'cas',committedVersion:e.afterVersion}}))];
 ck(sameRecords(inner.affectedObjects,affected),'NATIVE_AFFECTED_OBJECTS_FRAME_MISMATCH');
 return errors;
}
/** No allocation, IO, mutation or admission. ctx.beforeRaw is a full raw readset;
 * ctx.subjects/receiptFacts/receipt/outbox/approvalWrites are caller-allocated rows.
 * Undefined is never converted to NULL. A returned rows subset is NOT committable.
 */
export function buildPhysicalRaw(inputKind,request,source,frame,ctx={}){
 const kind=aliases[inputKind]||inputKind,issues=[],unresolvedRows=[],rows={insert:{},update:{}},roleOriginals=[],writeChecks=[];
 const gap=(code,detail)=>{if(!issues.some(x=>x.code===code&&x.detail===detail))issues.push({code,detail});};
 const result=()=>freeze({state:issues.length?'incomplete':'local_candidate_complete',issues,rows,unresolvedRows,writeChecks,roleOriginals,commitCandidate:issues.length?null:{rows:clone(rows),writeChecks:clone(writeChecks),boundary:physicalRawBoundary},boundary:physicalRawBoundary});
 try {
 if(!sourceKinds[kind]){gap('ACTION_UNKNOWN',String(inputKind));return result();}
 if(kind==='record'){gap('QLT02-COLLECTION-CREATED-ORIGIN-01','ordinary new collection birth is not adopted; no rows or success receipt');return result();}
 const pre=frame?.before,a=frame?.after;
 if(!obj(pre)||!obj(a)||!obj(a.attempt)){gap('CONFIRMED_FRAME_MISSING','non-null before/after with actual allocated attempt required');return result();}
 if(!uuid(ctx.actorId)||!uuid(ctx.receiptId)||!utc6(ctx.at)||ctx.tenantId!==a.tenantId){gap('COMMIT_CONTEXT_MISSING','actorId/receiptId/UTC6 at/same tenantId required');return result();}
 const B=request?.business?.business?.payload;
 const schemaErrors=physicalValidate(kind,'request',request).errors;if(schemaErrors.length)gap('EXACT_B_INVALID',JSON.stringify(schemaErrors));
 if(!obj(B)){gap('PAYLOAD_MISSING','exact full logical B required');return result();}
 if(request.business.tenantId!==ctx.tenantId||request.business.actorId!==ctx.actorId)gap('B_CONTEXT_MISMATCH','full B tenant/actor mismatch');
 if(!ctx.currentContext)gap('CURRENT_SOURCE_CONTEXT_MISSING','explicit current actor/purpose/rights/observedAt required');
 else for(const e of physicalSourceIssues(sourceKinds[kind],B,pre,source,ctx.currentContext))gap('SOURCE_GUARD',e);
 if(source?.input?.id!==B.sourceInputRevisionId||source?.input?.raw?.id!==B.sourceInputRevisionId)gap('SOURCE_INPUT_PARENT','original source input raw identity must equal B');
 const r=a.attempt.control?.currentResolution,t=a.attempt;
 if(!r||r.receiptId!==ctx.receiptId||r.attemptId!==t.id||r.afterVersion!==t.control.version||r.afterStatus!==t.status||t.control.status!==t.status){gap('NEW_CURRENT_RESOLUTION_INVALID','new resolution/control/status/receipt are not one committed head');return result();}
 if(!same(a.inspection,pre.inspection)||a.collection.id!==pre.collection.id||!same(a.collection,pre.collection))gap('FIXED_PARENT_CHANGED','successor must preserve inspection and collection');
 const audit={tenant_id:a.tenantId,created_at:ctx.at,created_by:ctx.actorId};
 const rawRead=rowsFrom(ctx.beforeRaw||pre.existingOriginals?.rawOriginals?.body);
 const findRaw=(table,id)=>{const cols=tables[table].columns;const xs=rawRead.filter(x=>x.id===id&&cols.every(c=>own(x,c.name)));if(xs.length!==1){gap('BEFORE_RAW_REQUIRED',table+'/'+id+': full unique old raw row required (audit and subject not reconstructed)');return null;}const es=validatePhysicalRawRow(table,xs[0]);if(es.length){gap('BEFORE_RAW_INVALID',table+'/'+id+': '+es.join(';'));return null;}const raw=xs[0];
  const piece=table==='quality_sample_piece_control'?pre.pieces.find(p=>p.control.id===id):null;
  const sameParent=raw.tenant_id===pre.tenantId&&(table!=='quality_sample_piece_control'||piece&&raw.piece_id===piece.id&&raw.collection_id===piece.collectionId&&raw.inspection_id===piece.inspectionId)&&(table!=='quality_measurement_attempt_control'||pre.attempt&&raw.attempt_id===pre.attempt.id);
  if(!sameParent){gap('BEFORE_RAW_PARENT_MISMATCH',table+'/'+id+': tenant/piece/collection/inspection/attempt must equal the actual pre root');return null;}return raw;};
 const put=(op,table,row)=>{const es=validatePhysicalRawRow(table,row);if(es.length){unresolvedRows.push({op,table,id:row?.id,missingOrInvalid:es,candidate:clone(without(row,Object.keys(row).filter(k=>row[k]===undefined)))});gap('RAW_ROW_INCOMPLETE',table+'/'+row?.id+': '+es.join(';'));return false;}(rows[op][table]??=[]).push(clone(row));return true;};
 const addContent=(name,row)=>{try{const body=content(name,row),es=role(name,body);if(es.length){gap('CONTENT_ROLE_INVALID',name+': '+es.join(';'));return undefined;}const bytes=canonical(body),hash=digest(body);roleOriginals.push({role:name,sourcePath:contract.roles[name].path,sourceSchemaSha256:contract.roles[name].sha256,body,bytes,contentDigest:hash,codec:'local canonical-json-v1 candidate; no official issuance'});return hash;}catch(e){gap('CONTENT_ROLE_MISSING_FIELDS',name+': '+e.message);return undefined;}};
 const addLocalRole=(schema,body)=>{const check=validateSchema(schema,body);if(!check.valid){gap('LOCAL_CANCEL_ROLE_INVALID',schema.$id+': '+JSON.stringify(check.errors));return undefined;}const hash=digest(body);roleOriginals.push({role:schema.properties.schemaVersion.const,schemaUri:schema.$id,schema:clone(schema),schemaDigest:digest(schema),body:clone(body),bytes:canonical(body),contentDigest:hash,codec:'local canonical-json-v1 candidate; no official issuance',localOnly:true,original268Compatible:false,issued:false});return hash;};
 const approval=B.reconciliationApproval||B.retestApproval||null;
 const approvalId=approval?.approvalBinding?.id;
 if(approval&&!uuid(approvalId))gap('APPROVAL_BINDING_MAPPING','exact approval group needs actual approval_command_binding identity');
 const bindingId=approval?approvalId:null;
 const oldOutcomeIds=new Set((pre.history?.outcomes||[]).map(x=>x.id));
 const fresh=(a.history?.outcomes||[]).filter(x=>!oldOutcomeIds.has(x.id));
 if(!distinct(fresh.map(x=>x.id)))gap('OUTCOME_DUPLICATE','new outcome IDs duplicate');
 const members=a.attemptPieces||[];
 const all=a.outcomes||[];
 const outcomeHistory=a.history?.outcomes||[];
 if(!distinct(all.map(o=>o.id))||all.some(o=>{const original=outcomeHistory.filter(h=>h.id===o.id);return original.length!==1||!same(original[0],o);})){gap('CURRENT_OUTCOME_ORIGINAL_MISMATCH','current outcomes must be the exact same ID/body as the immutable history originals before producing typed/raw views');return result();}
 const typedOutcome=o=>({attemptPieceId:o.attemptPieceId,pieceId:o.pieceId,pieceOutcomeId:o.id,revisionNo:o.revisionNo,physicalEffect:o.physicalEffect,startedAt:o.startedAt,finishedAt:o.finishedAt,observedAt:o.observedAt,actualReporterId:o.actualReporterId,actualOperatorId:o.actualOperatorId,operatorIdentityState:o.operatorIdentityState,sourceInputRevisionId:o.originInputRevisionId});
 let typed;
 if(kind==='reserve')typed={schemaVersion:'quality.attempt-resolution.outcome.1',phase:'reservation',plannedAttemptPieceIds:members.map(x=>x.id)};
 else if(kind==='start')typed={schemaVersion:'quality.attempt-resolution.outcome.1',phase:'started',startedAt:B.startedAt,startedAttemptPieceIds:clone(B.startedAttemptPieceIds),startEvidenceRevisionId:B.sourceInputRevisionId};
 else if(kind==='cancel'){
  if(fresh.length||all.length||!sameRecords(pre.history?.outcomes||[],outcomeHistory)){gap('CANCEL_OUTCOME_WRITE_FORBIDDEN','cancel creates no outcome row; full prior outcome history, including other attempts, must be preserved');return result();}
  const n=source?.resolved?.notStartedOriginal,f=source?.resolved?.dispatchFenceOriginal,b=n?.body,direct=own(b,'dispatchFenceProofInputRevisionId'),nested=obj(b?.dispatchFence)&&own(b.dispatchFence,'id'),fenceId=direct?b.dispatchFenceProofInputRevisionId:nested?b.dispatchFence.id:undefined;
  if(!b||!f||typeof n.bodyBytes!=='string'||n.bodyBytes!==canonical(b)||n.bodyDigest!==digest(b)||typeof f.bodyBytes!=='string'||f.bodyBytes!==canonical(f.body)||f.bodyDigest!==digest(f.body)||!uuid(fenceId)||fenceId!==B.dispatchFenceProofInputRevisionId||f.id!==fenceId||f.body?.state!=='closed_no_future_dispatch'||(direct&&nested&&b.dispatchFence.id!==fenceId)||n.id!==B.notStartedInputRevisionId||source?.resolved?.notStarted!==true||source?.resolved?.dispatchFenceClosed!==true){gap('CANCEL_TWO_PROOF_MAPPING_INVALID','explicit actual direct proof or legacy nested dispatchFence.id required; missing/conflicting proof or true qualification cannot be defaulted');return result();}
  // An explicit adapter projection only: do not mutate or re-sign the incoming
  // original body/bytes; preserve both preimage and mapped body as evidence.
  const mapped=direct?source:{...source,body:clone(B),resolved:{...source.resolved,notStartedOriginal:{...n,body:{...b,dispatchFenceProofInputRevisionId:fenceId}}}};
  if(!direct)roleOriginals.push({role:'LOCAL.QLT02.generic-cancel-proof-mapping.1',mapping:{from:'/resolved/notStartedOriginal/body/dispatchFence/id',to:'helper-only /resolved/notStartedOriginal/body/dispatchFenceProofInputRevisionId'},originalBody:clone(b),originalBytes:n.bodyBytes,helperBody:clone(mapped.resolved.notStartedOriginal.body),originalNotResigned:true,issued:false});
  typed=buildCancelMemberFacts(a,mapped);
 }

 else typed={schemaVersion:'quality.attempt-resolution.outcome.1',phase:'outcome',pieceOutcomes:all.map(typedOutcome),completeness:exact(all.map(x=>x.attemptPieceId),members.map(x=>x.id))?'complete_members':'incomplete_members'};
 if(!exact((typed.pieceOutcomes||members).map(x=>x.attemptPieceId||x.id),members.map(x=>x.id)))gap('COMPLETE_OUTCOME_MEMBERS','exact full current member bijection required');
 if(kind==='start'){
  const actual=source?.input?.body,authority=source?.resolved?.startAuthorityOriginal;
  if(actual?.kind!=='independent_actual_start'||actual.executionKey!==t.executionKey||actual.attemptId!==t.id||!exact(actual.attemptPieceIds||[],B.startedAttemptPieceIds)||actual.startedAt!==B.startedAt||actual.actualEmployeeId!==B.actualStateOperatorId||!same(actual.authority,B.startAuthority)||!same(actual.startAuthorityOriginal,authority)||authority?.body?.preparedAt!==t.reservedAt)gap('ACTUAL_START_INPUT_MAPPING_UNPROVED','LOCAL startEvidenceRevisionId mapping requires actual-start original bound to execution/member/time/employee and distinct pre-execution authority');
  roleOriginals.push({role:'LOCAL.QLT02.actual-start-evidence-mapping.1',startEvidenceRevisionId:B.sourceInputRevisionId,sourceOriginalId:source?.input?.id,authorityReference:clone(B.startAuthority),basis:'268 section3 actual start evidence; 269 section3 authority and actual start evidence; equality is this local producer mapping, not a public Schema field equality',issued:false});
 }
 if(kind==='cancel')addLocalRole(cancelMemberFactsSchema,typed);else{const te=role('attempt_resolution.outcome',typed);if(te.length)gap('TYPED_OUTCOME_INVALID',te.join(';'));roleOriginals.push({role:'attempt_resolution.outcome',sourcePath:contract.roles['attempt_resolution.outcome'].path,body:clone(typed),bytes:canonical(typed),schemaSha256:contract.roles['attempt_resolution.outcome'].sha256});}
 for(const o of fresh){const m=members.find(x=>x.id===o.attemptPieceId),prev=(pre.history?.outcomes||[]).find(x=>x.id===o.previousOutcomeId);
  if(!m||m.pieceId!==o.pieceId||o.attemptId!==t.id||o.collectionId!==a.collection.id||o.inspectionId!==a.inspection.id||o.receiptId!==ctx.receiptId||o.resolutionId!==r.id)gap('OUTCOME_PARENT_CHAIN',o.id);
  if(o.revisionNo===1?o.previousOutcomeId!==null||o.previousRevisionNo!==null:!prev||prev.revisionNo!==o.previousRevisionNo||o.revisionNo!==prev.revisionNo+1||prev.attemptPieceId!==o.attemptPieceId)gap('OUTCOME_PREVIOUS_CHAIN',o.id);
  const raw={id:o.id,...audit,attempt_piece_id:o.attemptPieceId,attempt_id:o.attemptId,piece_id:o.pieceId,collection_id:o.collectionId,inspection_id:o.inspectionId,resolution_id:o.resolutionId,revision_no:o.revisionNo,previous_outcome_id:o.previousOutcomeId,physical_effect:o.physicalEffect,started_at:o.startedAt,finished_at:o.finishedAt,observed_at:o.observedAt,actual_operator_id:o.actualOperatorId,source_input_revision_id:o.originInputRevisionId,receipt_id:o.receiptId,approval_binding_id:kind==='reconcile'?bindingId:null,previous_revision_no:o.previousRevisionNo,actual_reporter_id:o.actualReporterId,operator_identity_state:o.operatorIdentityState};
  raw.content_digest=addContent('quality_measurement_attempt_piece_outcome.content',raw);put('insert','quality_measurement_attempt_piece_outcome',raw);
 }
 const oldr=pre.attempt?.id===t.id?pre.attempt.control.currentResolution:null;
 if(kind==='reserve'){if(r.beforeVersion!=='0'||r.afterVersion!=='1'||r.beforeStatus!==null||r.previousId!==null)gap('RESOLUTION_BIRTH','birth must 0->1/null previous/status');}
 else if(!oldr||r.previousId!==oldr.id||r.beforeVersion!==oldr.afterVersion||r.beforeStatus!==oldr.afterStatus||nextVersion(r.beforeVersion)!==r.afterVersion)gap('RESOLUTION_PREVIOUS_CHAIN','must bind exact old current resolution');
 // A projection with no aggregate time is not permission to invent a main range.
 let start=r.details?.startedAt,finish=r.details?.finishedAt;
 if((kind==='outcome'||kind==='reconcile')&&(start===undefined||finish===undefined)){
  const starts=all.map(x=>x.startedAt),ends=all.map(x=>x.finishedAt);
  // This candidate reports only a unanimously same original interval; no unpinned min/max aggregation.
  if(starts.length&&starts.every(x=>x===starts[0])&&ends.every(x=>x===ends[0])){start=starts[0];finish=ends[0];}
  else gap('MAIN_RESOLUTION_TIME_RULE_REQUIRED','differing per-piece intervals require pinned original aggregate interval, no inferred min/max');
 }
 const rr={id:r.id,...audit,attempt_id:t.id,control_id:t.control.id,before_version:r.beforeVersion,after_version:r.afterVersion,before_status:r.beforeStatus,after_status:r.afterStatus,physical_effect:r.details?.physicalEffect,started_at:start,finished_at:finish,actual_operator_id:r.actualStateOperatorId,source_input_revision_id:r.sourceInputRevisionId,receipt_id:r.receiptId,approval_binding_id:bindingId,typed_outcome:canonical(typed),previous_resolution_id:r.previousId};
 if(kind==='cancel'){const schema=cancelResolutionContentSchema,key='resolution',body={schemaVersion:schema.properties.schemaVersion.const,[key]:Object.fromEntries(schema.properties[key].required.map(k=>[k,k==='typed_outcome'?typed:rr[k]]))};rr.content_digest=addLocalRole(schema,body);}else rr.content_digest=addContent('quality_measurement_attempt_resolution.content',rr);put('insert','quality_measurement_attempt_resolution',rr);
 if(kind==='reserve'){
  put('insert','quality_measurement_attempt',{id:t.id,...audit,inspection_id:t.inspectionId,collection_id:t.collectionId,group_id:t.groupId,method_revision_id:t.methodRevisionId,source_input_revision_id:t.sourceInputRevisionId,reservation_receipt_id:t.reservationReceiptId,actual_operator_id:t.responsibleOperatorId,retest_of_attempt_id:t.retestOfAttemptId,approval_binding_id:bindingId,attempt_kind:t.kind,request_digest:digest(request)});
  members.forEach((m,i)=>{const p=pre.pieces.find(x=>x.id===m.pieceId);if(!p||m.attemptId!==t.id||m.groupId!==t.groupId||m.groupId!==p.groupId||m.collectionId!==t.collectionId||m.collectionId!==p.collectionId||m.inspectionId!==t.inspectionId||m.inspectionId!==p.inspectionId){gap('MEMBER_PARENT_CHAIN',m.id+': complete 161 attempt/piece/group/collection/inspection/control parent tuple mismatch');unresolvedRows.push({op:'insert',table:'quality_measurement_attempt_piece',id:m.id,semanticRejected:true,candidate:clone(m)});return;}put('insert','quality_measurement_attempt_piece',{id:m.id,...audit,attempt_id:t.id,piece_id:m.pieceId,group_id:m.groupId,collection_id:m.collectionId,inspection_id:m.inspectionId,piece_control_id:p?.control.id,observed_piece_version:m.observedPieceVersion,sort_no:i+1});if(m.observedPieceVersion!==p?.control.version)gap('RESERVATION_OBSERVED_VERSION',m.id);});
  for(const c of a.coverages){const u=pre.uses.find(x=>x.id===c.sampleUseId),q=pre.requirements.find(x=>x.id===c.requirementId),m=members.find(x=>x.id===c.attemptPieceId);if(!u||!q||!m||c.attemptId!==t.id||u.requirementId!==q.id||c.requirementId!==q.id||c.criterionSourceId!==q.criterionSourceId||c.criterionSourceId!==u.criterionSourceId||c.pieceId!==u.pieceId||m.pieceId!==u.pieceId||m.attemptId!==t.id||m.groupId!==t.groupId||m.collectionId!==t.collectionId||m.inspectionId!==t.inspectionId||u.groupId!==t.groupId||q.groupId!==t.groupId||u.collectionId!==t.collectionId||q.collectionId!==t.collectionId||u.inspectionId!==t.inspectionId||q.inspectionId!==t.inspectionId){gap('COVERAGE_PARENT',c.id+': complete use/requirement/member source tuple mismatch');unresolvedRows.push({op:'insert',table:'quality_measurement_attempt_coverage',id:c.id,semanticRejected:true,candidate:clone(c)});continue;}put('insert','quality_measurement_attempt_coverage',{id:c.id,...audit,attempt_id:t.id,attempt_piece_id:c.attemptPieceId,sample_use_id:c.sampleUseId,requirement_id:c.requirementId,method_binding_id:q?.methodBindingId,criterion_source_id:c.criterionSourceId,piece_id:c.pieceId,group_id:u?.groupId,collection_id:u?.collectionId,inspection_id:u?.inspectionId,requirement_sample_no:u?.requirementSampleNo});}
 }
 const subjects=ctx.subjects||[];const subjectFor=(table,id)=>{const ss=subjects.filter(x=>x.object_id===id&&x.subject_kind===table&&x.tenant_id===a.tenantId);if(ss.length!==1){gap('FORMAL_SUBJECT_REQUIRED',table+'/'+id+': exact actual directory row');return undefined;}return ss[0];};
 const bridge=(control,table)=>{if(!control)return;const ss=[...rawRead,...subjects].filter(x=>x.id===control.formal_subject_id&&x.subject_kind===table&&x.object_id===control.id&&x.tenant_id===a.tenantId);if(ss.length!==1||validatePhysicalRawRow('business_subject',ss[0]).length)gap('FORMAL_SUBJECT_READ_PROOF_REQUIRED',table+'/'+control.id+': exact full directory read row required');};
 const oldControl=kind==='reserve'?null:findRaw('quality_measurement_attempt_control',t.control.id);
 bridge(oldControl,'quality_measurement_attempt_control');
 if(oldControl&&(oldControl.version!==pre.attempt.control.version||oldControl.current_resolution_id!==oldr?.id||oldControl.status!==pre.attempt.status))gap('BEFORE_RAW_HEAD_MISMATCH','attempt control raw is not current pre head');
 const subj=kind==='reserve'?subjectFor('quality_measurement_attempt_control',t.control.id):null;
 if(subj)put('insert','business_subject',subj);
 const tc={id:t.control.id,tenant_id:a.tenantId,created_at:kind==='reserve'?ctx.at:oldControl?.created_at,created_by:kind==='reserve'?ctx.actorId:oldControl?.created_by,attempt_id:t.id,version:t.control.version,status:t.status,current_resolution_id:r.id,formal_subject_id:kind==='reserve'?subj?.id:oldControl?.formal_subject_id,formal_subject_kind:'quality_measurement_attempt_control'};
 put(kind==='reserve'?'insert':'update','quality_measurement_attempt_control',tc);
 writeChecks.push({table:'quality_measurement_attempt_control',id:tc.id,operation:kind==='reserve'?'birth':'cas',expectedVersion:kind==='reserve'?null:pre.attempt.control.version,committedVersion:tc.version,expectedCurrentResolutionId:kind==='reserve'?null:oldr.id});
 const oldEvents=new Set((pre.history?.pieceEvents||[]).map(x=>x.id));const events=(a.history?.pieceEvents||[]).filter(x=>!oldEvents.has(x.id));
 if(kind==='cancel'){
  const pcs=a.pieces.filter(p=>members.some(m=>m.pieceId===p.id));
  if(!exact(events.map(e=>e.attemptPieceId),members.map(m=>m.id))||!exact(events.map(e=>e.pieceId),members.map(m=>m.pieceId))||events.some(e=>{const m=members.find(m=>m.id===e.attemptPieceId),old=pre.pieces.find(p=>p.id===e.pieceId),p=a.pieces.find(p=>p.id===e.pieceId);return !m||m.pieceId!==e.pieceId||!old||!p||e.controlId!==p.control.id||e.collectionId!==a.collection.id||e.inspectionId!==a.inspection.id||e.attemptId!==t.id||e.action!=='outcome_recorded'||e.pieceOutcomeId!==null||e.beforePhysicalStatus!=='reserved'||e.afterPhysicalStatus!=='available'||e.beforeCustodyStatus!==old.custodyStatus||e.afterCustodyStatus!==old.custodyStatus||e.beforeVersion!==old.control.version||e.afterVersion!==nextVersion(old.control.version)||p.control.currentEvent.id!==e.id||e.sourceInputRevisionId!==B.sourceInputRevisionId||!uuid(e.actualStateOperatorId)||e.actualStateOperatorId!==B.actualStateOperatorId;})||pcs.some(p=>{const old=pre.pieces.find(x=>x.id===p.id);return !old||old.activeAttemptId!==t.id||old.physicalStatus!=='reserved'||p.physicalStatus!=='available'||p.activeAttemptId!==null||p.control.version!==nextVersion(old.control.version)||p.completedPhysicalAttempts!==old.completedPhysicalAttempts||!same(without(p,['control','activeAttemptId','physicalStatus']),without(old,['control','activeAttemptId','physicalStatus']));})||t.status!=='cancelled'||r.details?.physicalEffect!=='not_started'||r.details?.startedAt!==null||r.details?.finishedAt!==null||!uuid(r.actualStateOperatorId)||r.actualStateOperatorId!==B.actualStateOperatorId){gap('CANCEL_MEMBER_EVENT_OR_CONTROL_INVALID','cancel requires all original members, outcome_recorded + NULL outcome, actual employee, zero added count and unchanged custody facts');return result();}
 }
 for(const e of events){const p=a.pieces.find(x=>x.id===e.pieceId),old=pre.pieces.find(x=>x.id===e.pieceId),previous=pre.history.pieceEvents.find(x=>x.id===e.previousId);
  if(!p||!old||!previous||previous.id!==old.control.currentEvent.id||e.beforeVersion!==old.control.version||e.afterVersion!==p.control.version||e.beforePhysicalStatus!==old.physicalStatus||e.beforeCustodyStatus!==old.custodyStatus||e.afterCustodyStatus!==old.custodyStatus||e.receiptId!==ctx.receiptId||e.attemptId!==t.id||p.control.currentEvent.id!==e.id)gap('PIECE_EVENT_CURRENT_CHAIN',e.id);
  let details={schemaVersion:'quality.sample-piece.event-details.1',action:e.action,attemptPieceId:e.attemptPieceId};
  if(e.action==='reserved'||e.action==='started')details={...details,attemptId:t.id,...(e.action==='started'?{startEvidenceRevisionId:B.sourceInputRevisionId}:{})};
  else details={...details,pieceOutcomeId:e.pieceOutcomeId,...(e.action==='reconciled'?{originalExecutionKey:B.originalExecutionKey}:{})};
  if(kind==='cancel'){details=buildCancelMemberEventDetails(typed,e.attemptPieceId);addLocalRole(cancelMemberEventDetailsSchema,details);}else{const de=role('piece_event.details',details);if(de.length)gap('PIECE_DETAILS_INVALID',e.id+': '+de.join(';'));roleOriginals.push({role:'piece_event.details',sourcePath:contract.roles['piece_event.details'].path,body:details,bytes:canonical(details),schemaSha256:contract.roles['piece_event.details'].sha256});}
  const raw={id:e.id,...audit,piece_id:e.pieceId,control_id:e.controlId,collection_id:e.collectionId,inspection_id:e.inspectionId,action:e.action,before_version:e.beforeVersion,after_version:e.afterVersion,before_physical_status:e.beforePhysicalStatus,after_physical_status:e.afterPhysicalStatus,before_custody_status:e.beforeCustodyStatus,after_custody_status:e.afterCustodyStatus,attempt_id:e.attemptId,source_input_revision_id:e.sourceInputRevisionId,actual_operator_id:e.actualStateOperatorId,occurred_at:e.occurredAt,approval_binding_id:bindingId,receipt_id:e.receiptId,typed_details:canonical(details),attempt_piece_id:e.attemptPieceId,piece_outcome_id:e.pieceOutcomeId,previous_event_id:e.previousId};
  // There is no dedicated event content role among the original 268 content2.
  const eventBody={schemaVersion:'LOCAL.QLT02.piece-event-content.1',event:{...without(raw,['created_at','created_by','receipt_id']),typed_details:details}};raw.content_digest=digest(eventBody);
  if(kind==='cancel'){const body={schemaVersion:cancelEventVersion,event:eventBody.event};raw.content_digest=addLocalRole(cancelEventContentSchema(),body);}else{roleOriginals.push({role:'LOCAL.QLT02.piece-event-content.1',body:eventBody,bytes:canonical(eventBody),contentDigest:raw.content_digest,issued:false});gap('PIECE_EVENT_DIGEST_ROLE_LOCAL_ONLY','268 defines content roles for resolution/outcome only; event hash preimage above is explicitly LOCAL and awaits exact adopted codec');}
  put('insert','quality_sample_piece_event',raw);
  const oldraw=findRaw('quality_sample_piece_control',p.control.id);
  bridge(oldraw,'quality_sample_piece_control');
  if(oldraw&&(oldraw.lifecycle_version!==old.control.version||oldraw.current_event_id!==previous?.id||oldraw.physical_status!==old.physicalStatus||oldraw.custody_status!==old.custodyStatus||oldraw.completed_physical_attempts!==old.completedPhysicalAttempts))gap('BEFORE_RAW_HEAD_MISMATCH','piece control raw is not current pre head: '+p.id);
  const pc={id:p.control.id,tenant_id:a.tenantId,created_at:oldraw?.created_at,created_by:oldraw?.created_by,piece_id:p.id,collection_id:p.collectionId,inspection_id:p.inspectionId,lifecycle_version:p.control.version,physical_status:p.physicalStatus,custody_status:p.custodyStatus,handling_policy_revision_id:oldraw?.handling_policy_revision_id,active_attempt_id:p.activeAttemptId,keeper_id:p.keeperId,storage_location_id:p.storageLocationId,retention_until:p.retentionUntil,completed_physical_attempts:p.completedPhysicalAttempts,current_event_id:e.id,formal_subject_id:oldraw?.formal_subject_id,formal_subject_kind:'quality_sample_piece_control'};
  put('update','quality_sample_piece_control',pc);writeChecks.push({table:'quality_sample_piece_control',id:pc.id,operation:'cas',expectedVersion:old.control.version,committedVersion:pc.lifecycle_version,expectedCurrentEventId:previous?.id});
 }
 // Generated formal_subject_kind is a read projection, never a writable parameter.
 for(const op of ['insert','update'])for(const [table,list] of Object.entries(rows[op]))if(tables[table].columns.some(c=>c.generated==='STORED'))for(const row of list)writeChecks.push({table,id:row.id,generatedReadOnly:['formal_subject_kind'],writableColumns:Object.keys(row).filter(k=>k!=='formal_subject_kind')});
 // Original created details stay untouched and are independently reported.
 for(const p of pre.pieces||[]){const ce=pre.history.pieceEvents.find(x=>x.id===p.control.currentEvent.id);if(ce?.action==='created'&&role('piece_event.details',ce.details||{}).length)gap('EXISTING_CREATED_DETAILS_NOT_ORIGINAL_ROLE',p.id+': typed synthetic historical projection is not old issued raw reader proof');}
 // Integration rows must be the real caller allocations. This module never issues
 // approval bindings, subject identities, receipt fact identities or outbox IDs.
 const responseErrors=ctx.response?responseFrameIssues(kind,ctx.response,request,pre,a,ctx):['EXACT_R_MISSING'];
 for(const code of responseErrors)gap(code,'actual complete outer/native receipt, result and affected objects must bind the same immutable frame');
 // 427 names a conceptual result snapshot. No adopted producer mapping equates
 // it with the physical receipt snapshot, document or 848 identity. Report the
 // missing binding explicitly; never manufacture that equality to close a test.
 gap('RESULT_SNAPSHOT_PROVIDER_MAPPING_REQUIRED','effectReceipt.actualResultSnapshotId needs an exact named local profile/producer/reader binding; not inferred from command_receipt_snapshot.id, document or 848 identity');
 if(ctx.receiptSnapshot&&ctx.receiptSnapshot.tenant_id!==a.tenantId)gap('SNAPSHOT_TENANT_NOT_BOUND','actual receipt snapshot must share B/R/receipt/frame tenant');
 for(const [key,table] of [['receipt','command_receipt'],['receiptSnapshot','command_receipt_snapshot'],['outbox','outbox_event']]){if(!obj(ctx[key]))gap(key==='receipt'?'RECEIPT_ROW_REQUIRED':key==='receiptSnapshot'?'RECEIPT_SNAPSHOT_REQUIRED':'OUTBOX_ROW_REQUIRED','full '+table+' caller row required');else if(key==='receiptSnapshot'&&(responseErrors.length||ctx[key].tenant_id!==a.tenantId||ctx[key].request_schema_id!==ctx.response.receipt?.requestSchemaRevisionId)){gap('SNAPSHOT_EXACT_ROLE_OR_SCHEMA_INVALID','snapshot row rejected: exact R/schema/result frame and tenant binding must hold before materializing');unresolvedRows.push({op:'insert',table,id:ctx[key].id,semanticRejected:true,candidate:clone(ctx[key])});}else put('insert',table,ctx[key]);}
 if(ctx.receipt&&(ctx.receipt.id!==ctx.receiptId||ctx.receipt.tenant_id!==a.tenantId||ctx.receipt.actor_id!==ctx.actorId||ctx.receipt.command_code!==exactContracts.commands[kind].command||ctx.receipt.idempotency_key!==request.idempotencyKey||ctx.receipt.payload_digest!==digest(request)||ctx.receipt.completed_at!==ctx.at||ctx.receipt.outcome!=='posted'))gap('RECEIPT_NOT_BOUND','receipt must bind actual B/actor/receipt/at/posted (outer status remains completed)');
 if(ctx.receiptSnapshot){const sn=ctx.receiptSnapshot;let qb,qr;try{qb=JSON.parse(sn.request_json);qr=JSON.parse(sn.response_json);}catch{}if(sn.request_schema_id!==ctx.response?.receipt?.requestSchemaRevisionId)gap('SNAPSHOT_REQUEST_SCHEMA_NOT_BOUND','snapshot request_schema_id must equal actual outer R receipt.requestSchemaRevisionId');if(sn.receipt_id!==ctx.receiptId||sn.receipt_outcome!=='posted'||sn.canonicalization_code!=='mes.command-envelope.1'||!same(qb,request)||!ctx.response||!same(qr,ctx.response)||sn.payload_digest!==digest(request)||sn.response_digest!==digest(ctx.response)||sn.actor_id!==ctx.actorId||sn.completed_at!==ctx.at)gap('RECEIPT_SNAPSHOT_NOT_BOUND','posted actual full B/R/snapshot/schema/digests must bind; envelope digest algorithm adoption remains separate');}
 gap('NATIVE_EXECUTION_BINDING_NOT_ASSEMBLED','full selected139 source/guard/execution binding/role originals and immediate-FK write ordering are outside this local domain projection; no issuer/native adoption asserted');
 if(!Array.isArray(ctx.receiptFacts)||!ctx.receiptFacts.length)gap('RECEIPT_FACTS_REQUIRED','all actual affected formal subjects and true revision schema/target-created originals');
 else for(const f of ctx.receiptFacts){put('insert','command_receipt_fact',f);if(f.receipt_id!==ctx.receiptId||f.tenant_id!==a.tenantId)gap('FACT_RECEIPT_PARENT',f.id);if(f.revision_kind==='cas'&&(!big(f.committed_version)||BigInt(f.committed_version)<=0n||f.committed_content_digest!==null||!uuidRaw(f.revision_schema_id)||!utc6(f.target_created_at)))gap('FACT_CAS_NOT_COMPLETE',f.id);}
 if(ctx.receiptFacts?.length){const updated=[...(rows.insert.quality_measurement_attempt_control||[]),...(rows.update.quality_measurement_attempt_control||[]),...(rows.update.quality_sample_piece_control||[])];for(const control of updated){const facts=ctx.receiptFacts.filter(f=>f.subject_id===control.formal_subject_id&&f.revision_kind==='cas'&&f.committed_version===(control.version||control.lifecycle_version));if(facts.length!==1)gap('AFFECTED_CONTROL_FACT_MISSING',control.id);}}
 if(ctx.outbox){let payload;try{payload=JSON.parse(ctx.outbox.payload);}catch{}if(!obj(payload)||!ctx.response||!ctx.eventPayload||!same(payload,ctx.eventPayload)||ctx.outbox.tenant_id!==a.tenantId||ctx.outbox.status!=='pending'||ctx.outbox.published_at!==null||ctx.outbox.aggregate_id!==t.control.id||ctx.outbox.aggregate_version!==t.control.version)gap('OUTBOX_NOT_BOUND','actual exact eventPayload/response and attempt control head required');
  gap('EVENT_ROLE_CLOSURE_NOT_VALIDATED','exact selected 516/517 event Schema closure and result/receipt/sequence proof still required by commit layer');
 }
 if(approval){if(!Array.isArray(ctx.approvalWrites)||ctx.approvalWrites.length!==1)gap('APPROVAL_ACTUAL_MUTATION_REQUIRED','local review local_verified is not raw approval binding passed; actual consumed binding CAS/use must be supplied');else for(const b of ctx.approvalWrites){put('update','approval_command_binding',b);if(b.id!==bindingId||b.tenant_id!==a.tenantId||b.state!=='consumed'||b.validation_outcome!=='passed')gap('APPROVAL_CONSUMPTION_INVALID',b.id);}}
 // Locks include read-only inspection/collection/method controls. They are not
 // falsely presented as affected CAS writes or mutated immutable roots.
 writeChecks.push({operation:'lock-and-reread',order:'control class order fixed; UUID byte order within class',inspection:B.inspection||{id:pre.inspection.id,expectedVersion:pre.inspection.version},collectionControl:clone(pre.collection.control),methodControls:clone(source?.resolved?.methodControls||null),pieceControls:pre.pieces.filter(p=>members.some(m=>m.pieceId===p.id)).map(p=>({id:p.control.id,expectedVersion:p.control.version}))});
 return result();
 }catch(e){gap('MATERIALIZATION_REFUSED',e.message);return result();}
}
