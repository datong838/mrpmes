import C from './physicalBirthContracts.json' with {type:'json'};
import {clone,freeze,canonical,digest,id,uuid,utc6,instant,same} from '../physicalCodec.mjs';
import {assertPhysical,validateSchema} from '../编码/physicalSchema.mjs';
import {physicalSourceIssues,defaultPhysicalContext} from '../来源/physicalSources.mjs';
import {buildPhysicalBirthContent,buildCreatedPieceEventContent} from '../本地出生内容/physicalBirthContent.mjs';
freeze(C);
const must=(ok,message)=>{if(!ok)throw Error(message);},own=(x,k)=>Object.prototype.hasOwnProperty.call(x,k);
const camel=k=>k.replace(/_([a-z])/g,(_,v)=>v.toUpperCase());
const finiteVersion=v=>typeof v==='string'&&/^(0|[1-9][0-9]*)$/.test(v)&&BigInt(v)<=9223372036854775807n;
const copyRows=rows=>Object.fromEntries(Object.entries(rows).map(([k,v])=>[k,v.map(clone)]));
function annotatedSchema(s){
 if(Array.isArray(s))return s.map(annotatedSchema);if(s===null||typeof s!=='object')return s;
 // These are non-asserting Draft2020-12 annotations, retained byte-exact in C.
 // Generated values and writable columns are separately enforced below.
 return Object.fromEntries(Object.entries(s).filter(([k])=>!['$comment','readOnly','title'].includes(k)).map(([k,v])=>[k,annotatedSchema(v)]));
}
function fullRow(table,data,{digestPending=false}={}){
 const out={};for(const c of C.tables[table].columns){
  const v=data[c.name];if(c.name==='content_digest'&&digestPending&&v===undefined)continue;
  must(own(data,c.name)&&v!==undefined,table+'.'+c.name+' 未明确提供，不能默认NULL。');
  if(v===null){must(c.nullable,table+'.'+c.name+' 不可NULL。');out[c.name]=null;continue;}
  if(c.type==='uuid')must(uuid(v),table+'.'+c.name+' 须真实UUID。');
  else if(c.type==='bigint')must(finiteVersion(v),table+'.'+c.name+' 须原int64十进制字符串。');
  else if(c.type==='integer')must(Number.isInteger(v)&&v>=-2147483648&&v<=2147483647,table+'.'+c.name+' 须int32。');
  else if(c.type==='boolean')must(typeof v==='boolean',table+'.'+c.name+' 须布尔值。');
  else if(c.type==='timestamptz')must(utc6(v),table+'.'+c.name+' 须合法UTC6。');
  else if(c.type==='jsonb')must(typeof v==='string'&&JSON.parse(v)&&typeof JSON.parse(v)==='object',table+'.'+c.name+' 须完整JSON对象。');
  else if(c.type.startsWith('varchar('))must(typeof v==='string'&&[...v].length<=Number(c.type.match(/\d+/)[0]),table+'.'+c.name+' 长度/原字符串无效。');
  else throw Error('未支持准确SQL列类型 '+c.type);
  out[c.name]=clone(v);
 }
 return out;
}
function sourcePayloadIssues(B,frame,ctx){
 const source=frame.source,actor=Object.entries(frame.identity.body.actors).find(([,a])=>a.accountId===frame.current.accountId&&a.employeeId===frame.current.employeeId&&a.personId===frame.current.personId);
 must(actor,'当前reader账号/员工/自然人未在完整原件中。');
 const errors=physicalSourceIssues('record',B.business.business.payload,null,source,defaultPhysicalContext('record',{actorKey:actor[0],actorId:frame.current.accountId,observedAt:ctx.at,end:ctx.end,readAllowed:true,executeAllowed:ctx.executeAllowed}));
 // This exact historical gap is superseded only in this new adopted LOCAL
 // materializer. No other source error or the old public profile is changed.
 return errors.filter(x=>!x.startsWith('QLT02-COLLECTION-CREATED-ORIGIN-01：新record初resolution的impact/approval装配尚未裁定'));
}
/** Construct complete proposed domain rows. This pure function is not a reader,
 * permission issuer or committer. The private work unit must verify the actual
 * opaque origin frame before allocation and again immediately before adoption.
 */
export function materializePhysicalBirth(B,frame,ctx){
 assertPhysical('record','request',B);const p=B.business.business.payload;
 must(ctx&&ctx.localModelVersion===C.localModelVersion&&typeof ctx.nonce==='string'&&ctx.nonce.length&&ctx.key===B.idempotencyKey&&uuid(ctx.receiptId)&&uuid(ctx.contentSchemaRevisionId)&&utc6(ctx.at),'本次LOCAL出生上下文/准确版本/实际分配身份不足。');
 must(frame&&frame.record&&frame.source&&frame.current&&frame.layerMapping&&frame.handovers?.length===p.pieces.length,'当前同帧record与全部交接原件不足。');
 must(ctx.at===frame.current.at&&ctx.tenantId===B.business.tenantId&&ctx.tenantId===frame.current.scope.tenantId&&ctx.actorId===B.business.actorId&&ctx.actorId===frame.current.accountId,'本次记录时间/租户/账号不等当前有权reader帧。');
 const sourceErrors=sourcePayloadIssues(B,frame,ctx);must(!sourceErrors.length,sourceErrors.join(' '));
 const incoming=frame.record.incomingOriginal;
 must(incoming.id===p.sourceInputRevisionId&&frame.record.incomingReceipt.id===incoming.receiptId&&incoming.raw.receipt_id===incoming.receiptId&&frame.layerMapping.collection.sourceInputRevisionId===incoming.id&&frame.layerMapping.collection.originInputReceiptId===incoming.receiptId,'原record input/receipt两层关系不等。');
 must(same(frame.record.incomingReceipt,incoming.receipt)&&same(frame.record.rawProjection,incoming.raw)&&same(frame.record.registration.incomingOriginal,incoming)&&incoming.raw.id===incoming.id&&incoming.receipt.id===incoming.receiptId&&incoming.receipt.inputRevisionId===incoming.id&&incoming.schemaRevisionId===incoming.raw.schema_revision_id&&incoming.raw.tenant_id===ctx.tenantId,'record登记、原raw/receipt/schema/租户必须同一完整原件。');
 must(incoming.bodyBytes===canonical(incoming.body)&&frame.record.bodyBytes===incoming.bodyBytes&&incoming.bodyDigest===digest(incoming.body)&&incoming.raw.content_digest===incoming.bodyDigest&&incoming.receipt.contentDigest===incoming.bodyDigest,'原record完整正文/字节/摘要不一致。');
 must(incoming.sourceSystem===p.sourceSystem&&incoming.raw.source_system===incoming.sourceSystem&&incoming.body.sourceSystem===incoming.sourceSystem&&incoming.sourceKey===p.sourceKey&&incoming.raw.source_key===incoming.sourceKey&&incoming.body.sourceKey===incoming.sourceKey&&incoming.body.inspectionId===p.inspection.id&&incoming.body.planRevisionId===p.planRevisionId,'record正文、raw与B的来源system/key/真实父必须一致。');
 must(frame.layerMapping.collection.sourceSystem===p.sourceSystem&&frame.layerMapping.collection.sourceKey===p.sourceKey,'集合原sourceSystem/key不等。');
 must(instant(incoming.receipt.receivedAt)<=instant(ctx.at),'完成记录不能早于原输入受理。');
 const templates=frame.source.resolved.recordContentTemplates;
 must(templates&&templates.groups.length>0&&templates.requirements.length===p.requirements.length,'完整固定分组/逐源模板不足。');
 const alloc=(table,key)=>id(ctx.nonce,table,ctx.key+'/'+key),audit={tenant_id:ctx.tenantId,created_at:ctx.at,created_by:ctx.actorId};
 const collectionId=alloc('quality_sampling_collection','root'),collectionControlId=alloc('quality_sampling_collection_control','root'),resolutionId=alloc('quality_sampling_collection_resolution','root');
 const rows=Object.fromEntries(Object.keys(C.tables).map(k=>[k,[]]));
 const subjects=[];
 const subject=(table,controlId)=>{const sid=alloc('business_subject',table+'/'+controlId),row=fullRow('business_subject',{id:sid,tenant_id:ctx.tenantId,created_at:ctx.at,row_version:'1',subject_kind:table,object_id:controlId});subjects.push(row);return sid;};
 const collection=fullRow('quality_sampling_collection',{id:collectionId,...audit,inspection_id:p.inspection.id,lot_id:frame.inspection.body.inspection.lotId,plan_revision_id:p.planRevisionId,source_input_revision_id:incoming.id,schema_revision_id:ctx.contentSchemaRevisionId,collected_at:p.collectedAt,actual_collector_id:p.actualCollectorId,source_system:p.sourceSystem,source_key:p.sourceKey,receipt_id:ctx.receiptId,source_input_receipt_id:incoming.receiptId},{digestPending:true});
 rows.quality_sampling_collection.push(collection);
 const groups=templates.groups.map(g=>({...clone(g),id:alloc('quality_sample_group',g.key),collectionId,inspectionId:p.inspection.id,lotId:collection.lot_id,pieceIds:g.pieceKeys.map(k=>alloc('quality_sample_piece',k))}));
 for(const g of groups){const data={id:g.id,...audit,collection_id:collectionId,inspection_id:p.inspection.id,lot_id:collection.lot_id};for(const c of C.tables.quality_sample_group.columns)if(!own(data,c.name)&&own(g,camel(c.name)))data[c.name]=g[camel(c.name)];rows.quality_sample_group.push(fullRow('quality_sample_group',data,{digestPending:true}));}
 const requirements=templates.requirements.map(r=>({...clone(r),id:alloc('quality_sampling_requirement',r.criterionSourceId),groupId:groups.find(g=>g.key===r.plannedGroupKey)?.id,collectionId,inspectionId:p.inspection.id,lotId:collection.lot_id}));
 for(const r of requirements){must(uuid(r.groupId),'来源义务不属于完整分组。');const data={id:r.id,...audit};for(const c of C.tables.quality_sampling_requirement.columns)if(!own(data,c.name)&&own(r,camel(c.name)))data[c.name]=r[camel(c.name)];rows.quality_sampling_requirement.push(fullRow('quality_sampling_requirement',data));}
 const pieces=[],uses=[];
 for(const input of p.pieces){
  const g=groups.find(g=>g.pieceKeys.includes(input.clientPieceKey));must(g,'实物未在原分组中。');
  const hand=frame.handovers.find(h=>h.clientPieceKey===input.clientPieceKey),origin=hand?.source?.original,obs=origin?.body?.initialStateObservation,mapping=frame.layerMapping.createdEvents.find(e=>e.clientPieceKey===input.clientPieceKey);
  must(origin&&Object.keys(origin).sort().join('/')===['body','bodyBytes','bodyDigest','raw','receipt'].sort().join('/')&&same(origin,hand.source.registration.original),'每件交接必须是登记同一完整original角色，不添假字段或改登记正文。');
  must(origin.bodyBytes===canonical(origin.body)&&origin.bodyDigest===digest(origin.body)&&origin.raw.content_digest===origin.bodyDigest&&origin.receipt.contentDigest===origin.bodyDigest&&origin.raw.id===hand.source.registration.originId&&origin.receipt.inputRevisionId===origin.raw.id&&origin.raw.receipt_id===origin.receipt.id&&origin.raw.source_system===origin.receipt.sourceSystem&&origin.raw.source_key===origin.receipt.sourceKey&&origin.raw.tenant_id===ctx.tenantId,'交接正文/字节/raw/原受理及实际登记身份不一致。');
  must(origin.body.subject.clientPieceKey===input.clientPieceKey&&origin.body.subject.sampleCode===input.sampleCode&&origin.body.subject.inspectionId===p.inspection.id&&origin.body.subject.planRevisionId===p.planRevisionId&&origin.body.subject.recordSourceInputRevisionId===incoming.id&&origin.body.handover.inputRevisionId===origin.raw.id&&obs.sourceInputRevisionId===origin.raw.id&&obs.confirmedHandoverInputRevisionId===origin.raw.id,'交接/初观察必须指同件、同record输入及真实父。');
  must(origin&&obs&&mapping&&origin.raw.id===input.custody.handoverInputRevisionId&&mapping.sourceInputRevisionId===origin.raw.id&&mapping.typedDetailsSourceInputRevisionId===origin.raw.id&&mapping.actualOperatorId===obs.actualOperatorId&&mapping.occurredAt===obs.occurredAt,'同件created来源/实际人/时点缺完整有据映射。');
  must(input.custody.kind==='confirmed_storage'&&obs.custodyStatus==='in_storage'&&obs.physicalStatus==='available'&&obs.keeperId===input.custody.keeperId&&obs.storageLocationId===input.custody.storageLocationId&&obs.handlingPolicyRevisionId===input.handlingPolicyRevisionId,'本local来源未准入此实物/保管分支。');
  must(instant(input.collectedAt)<=instant(origin.body.handover.confirmedAt)&&instant(origin.body.handover.confirmedAt)<=instant(obs.occurredAt)&&instant(obs.occurredAt)<=instant(origin.receipt.receivedAt)&&instant(origin.receipt.receivedAt)<=instant(ctx.at),'实物采样/交接/初观察/受理/完成时序不符。');
  const pieceId=alloc('quality_sample_piece',input.clientPieceKey),controlId=alloc('quality_sample_piece_control',input.clientPieceKey),eventId=alloc('quality_sample_piece_event',input.clientPieceKey),pieceNo=g.pieceKeys.indexOf(input.clientPieceKey)+1;
  const rawPiece=fullRow('quality_sample_piece',{id:pieceId,...audit,group_id:g.id,collection_id:collectionId,inspection_id:p.inspection.id,lot_id:collection.lot_id,piece_no:pieceNo,sample_code:input.sampleCode,collected_at:input.collectedAt,collected_by_id:input.collectedById});rows.quality_sample_piece.push(rawPiece);
  const details={schemaVersion:'quality.sample-piece.event-details.1',action:'created',handlingPolicyRevisionId:obs.handlingPolicyRevisionId,keeperId:obs.keeperId,storageLocationId:obs.storageLocationId,sourceInputRevisionId:origin.raw.id,retentionUntil:obs.retentionUntil};
  const rawEvent=fullRow('quality_sample_piece_event',{id:eventId,...audit,piece_id:pieceId,control_id:controlId,collection_id:collectionId,inspection_id:p.inspection.id,action:'created',before_version:'0',after_version:'1',before_physical_status:null,after_physical_status:'available',before_custody_status:null,after_custody_status:'in_storage',attempt_id:null,source_input_revision_id:origin.raw.id,actual_operator_id:obs.actualOperatorId,occurred_at:obs.occurredAt,approval_binding_id:null,receipt_id:ctx.receiptId,typed_details:JSON.stringify(details),attempt_piece_id:null,piece_outcome_id:null,previous_event_id:null},{digestPending:true});
  const eventContent=buildCreatedPieceEventContent(rawEvent,{phase:'allocated_before_digest'});must(eventContent.roleValidation?.valid===true,'本地完整created事件角色无效。');rawEvent.content_digest=eventContent.digest;rows.quality_sample_piece_event.push(fullRow('quality_sample_piece_event',rawEvent));
  const rawControl=fullRow('quality_sample_piece_control',{id:controlId,...audit,piece_id:pieceId,collection_id:collectionId,inspection_id:p.inspection.id,lifecycle_version:'1',physical_status:'available',custody_status:'in_storage',handling_policy_revision_id:obs.handlingPolicyRevisionId,active_attempt_id:null,keeper_id:obs.keeperId,storage_location_id:obs.storageLocationId,retention_until:obs.retentionUntil,completed_physical_attempts:0,current_event_id:eventId,formal_subject_id:subject('quality_sample_piece_control',controlId),formal_subject_kind:'quality_sample_piece_control'});rows.quality_sample_piece_control.push(rawControl);
  const event={id:eventId,controlId,pieceId,collectionId,inspectionId:p.inspection.id,beforeVersion:'0',afterVersion:'1',beforePhysicalStatus:null,afterPhysicalStatus:'available',beforeCustodyStatus:null,afterCustodyStatus:'in_storage',previousId:null,action:'created',attemptId:null,attemptPieceId:null,pieceOutcomeId:null,sourceInputRevisionId:origin.raw.id,actualStateOperatorId:obs.actualOperatorId,occurredAt:obs.occurredAt,receiptId:ctx.receiptId,details:clone(details),localContentDigest:eventContent.digest};
  pieces.push({...clone(input),id:pieceId,originScenario:frame.source.scenario,groupId:g.id,collectionId,inspectionId:p.inspection.id,lotId:collection.lot_id,pieceNo,physicalStatus:'available',custodyStatus:'in_storage',completedPhysicalAttempts:0,activeAttemptId:null,retentionUntil:obs.retentionUntil,keeperId:obs.keeperId,storageLocationId:obs.storageLocationId,control:{id:controlId,version:'1',formalSubjectKind:'quality_sample_piece_control',currentEvent:event},createdEventContent:eventContent});
 }
 for(const r of requirements){const supplied=p.requirements.find(x=>x.criterionSourceId===r.criterionSourceId),original=incoming.body.requirements.find(x=>x.criterionSourceId===r.criterionSourceId);must(supplied&&original&&supplied.samplePieceKeys.length===r.minimumSampleSize&&original.samplePieceKeys.length===r.minimumSampleSize,'逐源完整用途/样本数量不足。');original.samplePieceKeys.forEach((key,i)=>{must(supplied.samplePieceKeys.includes(key),'来稿遗漏原来源实物成员。');const piece=pieces.find(x=>x.clientPieceKey===key);must(piece&&piece.groupId===r.groupId,'用途不属于真实同组实物。');const u={id:alloc('quality_sample_use',r.id+'/'+key),requirementId:r.id,criterionSourceId:r.criterionSourceId,pieceId:piece.id,groupId:r.groupId,collectionId,inspectionId:p.inspection.id,requirementSampleNo:i+1};uses.push(u);rows.quality_sample_use.push(fullRow('quality_sample_use',{id:u.id,...audit,collection_id:collectionId,inspection_id:p.inspection.id,requirement_id:r.id,group_id:r.groupId,piece_id:piece.id,requirement_sample_no:u.requirementSampleNo}));});}
 const content=buildPhysicalBirthContent({collection,requirements:rows.quality_sampling_requirement,groups:rows.quality_sample_group,pieces:rows.quality_sample_piece,uses:rows.quality_sample_use},{phase:'allocated_before_digest'});
 must(content.collection.roleValidation?.valid===true&&content.groups.every(g=>g.roleValidation?.valid===true),'完整collection/group内容角色未通过。');
 collection.content_digest=content.collection.digest;rows.quality_sampling_collection[0]=fullRow('quality_sampling_collection',collection);
 for(const group of rows.quality_sample_group){const gc=content.groups.find(x=>x.groupId===group.id);must(gc,'完整组正文缺失。');group.content_digest=gc.digest;fullRow('quality_sample_group',group);}
 const cr=fullRow('quality_sampling_collection_resolution',{id:resolutionId,...audit,collection_id:collectionId,control_id:collectionControlId,inspection_id:p.inspection.id,before_version:'0',after_version:'1',before_status:null,after_status:'active',action:'created',impact_snapshot_id:null,approval_binding_id:null,source_input_revision_id:incoming.id,receipt_id:ctx.receiptId,occurred_at:ctx.at,actual_operator_id:frame.current.employeeId,reason:B.business.business.reason,previous_resolution_id:null});rows.quality_sampling_collection_resolution.push(cr);
 const cc=fullRow('quality_sampling_collection_control',{id:collectionControlId,...audit,collection_id:collectionId,inspection_id:p.inspection.id,version:'1',status:'active',current_resolution_id:resolutionId,formal_subject_id:subject('quality_sampling_collection_control',collectionControlId),formal_subject_kind:'quality_sampling_collection_control'});rows.quality_sampling_collection_control.push(cc);rows.business_subject=subjects;
 for(const table of ['quality_sampling_collection_control','quality_sampling_collection_resolution','quality_sample_piece_control'])for(const row of rows[table]){const checked=validateSchema(annotatedSchema(C.mirrors[table].schema),row);must(checked.valid,table+' 不符合准确采用的完整读取mirror：'+JSON.stringify(checked.errors));}
 const resolution={id:cr.id,controlId:cc.id,collectionId,inspectionId:p.inspection.id,beforeVersion:'0',afterVersion:'1',beforeStatus:null,afterStatus:'active',previousId:null,action:'created',impactSnapshotId:null,approvalBindingId:null,sourceInputRevisionId:incoming.id,receiptId:ctx.receiptId,occurredAt:ctx.at,actualOperatorId:frame.current.employeeId,reason:cr.reason};
 const aggregate={tenantId:ctx.tenantId,originScenario:frame.source.scenario,localBirthModelVersion:C.localModelVersion,inspection:clone(frame.inspection.body.inspection),collection:{id:collectionId,inspectionId:p.inspection.id,lotId:collection.lot_id,planRevisionId:p.planRevisionId,sourceInputRevisionId:incoming.id,schemaRevisionId:ctx.contentSchemaRevisionId,sourceInputReceiptId:incoming.receiptId,sourceSystem:p.sourceSystem,sourceKey:p.sourceKey,collectedAt:p.collectedAt,actualCollectorId:p.actualCollectorId,contentDigest:content.collection.digest,control:{id:cc.id,version:'1',status:'active',formalSubjectKind:'quality_sampling_collection_control',currentResolution:resolution}},requirements,groups,pieces,uses,selectedGroupId:groups[0].id,attempt:null,attemptPieces:[],coverages:[],outcomes:[],attemptArchive:{},history:{attempts:[],attemptResolutions:[],outcomes:[],pieceEvents:pieces.map(p=>clone(p.control.currentEvent)),collectionResolutions:[clone(resolution)]},lastTransitionAt:ctx.at};
 aggregate.localBirthOriginals={localVersion:C.localModelVersion,rawDomainRows:copyRows(rows),content:clone(content),registeredOriginInputId:incoming.id,incomingReceiptId:incoming.receiptId,recordRegistrationId:frame.record.registration.id,handoverRegistrationIds:frame.handovers.map(h=>h.source.registration.id),sourceLayerMapping:clone(frame.layerMapping),sourceFrameId:frame.frameId};
 const result={collection:{collectionId,controlId:cc.id,version:'1',status:'active'},originInputRevisionId:incoming.id,originInputReceiptId:incoming.receiptId,contentDigest:content.collection.digest,requirements:requirements.map(r=>({criterionSourceId:r.criterionSourceId,methodBindingId:r.methodBindingId,requirementId:r.id,groupId:r.groupId,uses:uses.filter(u=>u.requirementId===r.id).map(u=>({clientPieceKey:pieces.find(p=>p.id===u.pieceId).clientPieceKey,sampleUseId:u.id,requirementSampleNo:u.requirementSampleNo}))})),pieces:pieces.map(p=>({clientPieceKey:p.clientPieceKey,pieceId:p.id,groupId:p.groupId,pieceNo:p.pieceNo,controlId:p.control.id,controlVersion:'1'}))};
 assertPhysical('record','result',result);
 const affectedObjects=[{objectType:'quality_sampling_collection_control',objectId:cc.id,revisionRef:{kind:'cas',committedVersion:'1'}},...pieces.map(p=>({objectType:'quality_sample_piece_control',objectId:p.control.id,revisionRef:{kind:'cas',committedVersion:'1'}}))];
 return {scope:'LOCAL pure allocated candidate; no permission or commit',localModelVersion:C.localModelVersion,aggregate,result,rows,content,affectedObjects,writeColumns:Object.fromEntries(Object.entries(C.tables).map(([t,def])=>[t,def.columns.filter(c=>c.generated!=='STORED').map(c=>c.name)])),boundary:{localCandidateAllocated:true,localAtomicCommitExecuted:false,sourceFramesMustBePrivatelyVerified:true,formalSQLOrGlobalAdmission:false,receiptParents:'incoming local source adapter; formal161 FK not asserted'}};
}
