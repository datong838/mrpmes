import *as A from '../本地出生后继来源/bornReserveOriginRegistry.mjs';
import{applyPhysicalTransition}from'../physicalTransitions.mjs';import{buildPhysicalRaw}from'../物化/physicalRaw.mjs';
import{physicalRequest}from'../编码/physicalWire.mjs';import{assertPhysical}from'../编码/physicalSchema.mjs';
import{clone,freeze,id,uuid,utc6}from'../physicalCodec.mjs';import{encodeBirthJSON,parseBirthJSON}from'../本地出生内容/physicalBirthCodec.mjs';
const must=(v,m)=>{if(!v)throw Error(m);};
/** Pure allocated projection from a real current source frame. Deliberately
 * preserves every unresolved old raw-builder guard and returns no commit permit.
 * Receipt, five roles, exact LOCAL content/provider and atomic domain unit remain
 * separate work; these proposed IDs do not become actual facts by allocation.
 */
export function materializeBornReserve(sourceOwner,actualFrame,options){
 const c=parseBirthJSON(encodeBirthJSON(options).canonicalText);must(Object.keys(c).every(k=>['nonce','key','receiptId','at'].includes(k))&&typeof c.nonce==='string'&&c.nonce.length>0&&typeof c.key==='string'&&c.key.length>0&&uuid(c.receiptId)&&utc6(c.at),'完整候选上下文须明确本地nonce/原键/分配回执/UTC6，不接受caller资格或片段。');
 A.verifyBornReserveOriginFrame(sourceOwner,actualFrame);const f=actualFrame;must(f.context.executeAllowed===true&&c.at===f.context.observedAt&&f.source.kind==='reserve'&&f.source.body.attemptKind==='initial','仅同一当前可消费初次准备来源。');
 const ctx={...c,actorId:f.context.actorId,tenantId:f.aggregate.tenantId,source:f.source},B=physicalRequest('reserve',f.source.body,{tenantId:ctx.tenantId,actorId:ctx.actorId,businessDate:c.at.slice(0,10),reason:'依据已登记实样、当前原头和本组原派工准备测量尝试；此记录不启动仪器。',key:c.key});
 const transition=applyPhysicalTransition('reserve',f.source.body,f.aggregate,ctx);assertPhysical('reserve','result',transition.result);
 const controlId=transition.aggregate.attempt.control.id,subject={id:id(c.nonce,'proposed-attempt-control-subject',c.key+'/'+controlId),tenant_id:ctx.tenantId,created_at:c.at,row_version:'1',subject_kind:'quality_measurement_attempt_control',object_id:controlId};
 const raw=buildPhysicalRaw('reserve',B,f.source,{before:f.aggregate,after:transition.aggregate},{...ctx,currentContext:f.context,beforeRaw:f.actualBornOriginals.rows,subjects:[subject]});
 A.verifyBornReserveOriginFrame(sourceOwner,actualFrame);
 return freeze({stage:'allocated_initial_reserve_projection_not_committed',localAdapter:'LOCAL.QLT02.actual-born-reserve-projection.1',sourceFrameId:f.frameId,actualSourceRegistrationId:f.registration.id,actualBornCommandKey:f.bornHead.sourceCommandKey,B,transition,proposedSubject:subject,raw,sourceReplacementEvidence:clone(f.currentGuard),commitPermit:null,boundary:{actualOpaqueSourceVerified:true,sourceRegistrationExists:true,domainRowsCommitted:false,nativeExecutionProduced:false,sqlExecuted:false,globalAdopted:false}});
}
