import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {inspectActualGenericDraftRoleRegistry} from './coreGenericDraftRoleRegistry.js';
import {projectActualGenericOrdinaryRequest} from './coreGenericDraftOrdinaryRequest.js';

const must=(ok,reason)=>{if(!ok)throw Error(reason);};
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const hash=x=>sha256(coreCanonical(x)),same=(a,b)=>coreCanonical(a)===coreCanonical(b);
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const flags=freeze({sourceQualified:false,businessApprovalProduced:false,executionAuthorized:false,nativeParentQualification:false,productionExecutionAuthorized:false});
const commands=freeze({
  'draft.submitForApproval':{unit:'UNIT515-9743e798ec2f778cc0278770',av:'AV460-ed86f021c2111aa68fe6',resultKind:'requested',eventType:'draft.approval.submitted'},
  'draft.reviewApproval':{unit:'UNIT515-884c8b1c579ab5a44b5b3d0b',av:'AV460-ff39ef66e6fc1ea952aa',resultKind:'recorded',eventType:'draft.approval.reviewed'},
});
const preparedRecords=new WeakMap();
// Pure original-contract projections. Caller identities, intent references and
// completion facts are shape-checked DTOs, never authority or committed facts.
// No IDs, clocks, files, signatures, permissions or business effects are issued.
export function preparePurchaseApprovalCommandProjection({registry,commandCode,request,intentRef,tenantId,actorId}){
  must(Object.hasOwn(commands,commandCode),'fixed_purchase_approval_source_command_required');
  must(uuid(tenantId)&&uuid(actorId),'approval_projection_context_UUID_required');
  const before=inspectActualGenericDraftRoleRegistry(registry),fixed=commands[commandCode];
  const projection=projectActualGenericOrdinaryRequest({registry,commandCode,request});
  const command=registry.command(commandCode);
  must(command.identity.unit===fixed.unit&&command.identity.av===fixed.av,'original_approval_source_identity_required');
  const ref=coreCopy(intentRef),nativeResponseSchema=registry.schemaDefinition(command.selectedNative.response.baseUri),domainResponseSchema=registry.schemaDefinition('urn:mrpmes:envelope428:domain-response-'+fixed.av);
  must(nativeResponseSchema&&domainResponseSchema,'original_approval_response_registrations_required');
  const manifest=freeze({namespace:'LOCAL-PURCHASE-APPROVAL-COMMAND-PROJECTION.1',registry:before,command,ordinaryProjector:'coreGenericDraftOrdinaryRequest.js',selectedBranch:0,resultProjection:'actual native R0 -> original domain receipt context -> original outer R',secondNativeEndpointInvoked:false});
  const T={schemaVersion:'mes.command-transport.design.428.1',actionVariantKey:fixed.av,commandCode,commandRevisionId:command.commandRevisionId,idempotencyKey:projection.originalIdempotencyKey,intentRef:ref,approvalBindingRef:null};
  must(registry.inspectOriginalRole(commandCode,'transport',T).status==='shape_valid','original_approval_transport_shape_required');
  const E={schemaVersion:'mes.private-execution.design.428.1',actionVariantKey:fixed.av,commandCode,tenantId,actorId,selectedCommandRevisionId:command.commandRevisionId,
    transportSchemaRevisionId:command.roles.transport.schemaRevisionId,logicalRequestSchemaRevisionId:command.roles.logicalRequest.schemaRevisionId,executionSchemaRevisionId:command.roles.execution.schemaRevisionId,
    nativeRequestSchemaRevisionId:projection.nativeRequest.schemaRevisionId,nativeRequestSchemaUri:projection.nativeRequest.schemaCode,frozenIntentRef:ref,payloadDigest:projection.logicalRequestDigest,transportDigest:hash(T),projectionManifestDigest:hash(manifest),actualNativeRequest:projection.B,
    newPrivateExecutionContextProduced:true,secondNativeEndpointInvoked:false,logicalRequestSchemaUri:command.roles.logicalRequest.schemaCode,responseSchemaUri:command.roles.response.schemaCode,selectedResultProjectionSchemaUri:domainResponseSchema.schemaCode};
  must(registry.inspectOriginalRole(commandCode,'execution',E).status==='shape_valid','original_approval_execution_shape_required');
  must(same(before,inspectActualGenericDraftRoleRegistry(registry)),'same_approval_projection_registry_required');
  const output=freeze({projection,manifest,T,E,transportDigest:hash(T),executionDigest:hash(E),...flags});
  preparedRecords.set(output,{registry,before,command,commandCode,fixed,projection});return output;
}

export function completePurchaseApprovalCommandProjection({registry,prepared,receiptId,eventId,completedAt,result,affectedObjects,sequence}){
  const saved=preparedRecords.get(prepared);must(saved&&saved.registry===registry,'own_approval_projection_preparation_required');
  const {before,command,commandCode,fixed,projection}=saved;
  must(same(before,inspectActualGenericDraftRoleRegistry(registry)),'same_approval_projection_registry_required');
  must(Number.isSafeInteger(sequence)&&sequence>=1,'original_approval_event_sequence_required');
  const value=coreCopy(result),objects=coreCopy(affectedObjects);
  const nativeReceipt={receiptId,commandCode,idempotencyKey:projection.originalIdempotencyKey,resultKind:fixed.resultKind,completedAt,replayed:false,affectedObjects:objects};
  const R0={status:'completed',receipt:nativeReceipt,result:value};
  must(registry.inspectSelectedNative(commandCode,'response',R0).status==='shape_valid','original_approval_native_response_required');
  if(commandCode==='draft.submitForApproval')must(value.draftId===projection.B.payload.draft.id,'approval_response_same_submitted_draft_required');
  else must(value.approvalRequestId===projection.B.payload.approvalRequest.id&&value.decision===({approve:'approved',return:'returned',reject:'rejected'})[projection.B.payload.decision],'approval_response_same_request_and_decision_required');
  const context={requestSchemaVersion:projection.L.schemaVersion,requestSchemaRevisionId:command.roles.logicalRequest.schemaRevisionId,requestSchemaUri:command.roles.logicalRequest.schemaCode,requestDigest:projection.logicalRequestDigest};
  const R={schemaVersion:'mes.command-response.design.428.1',actionVariantKey:fixed.av,status:'completed',receipt:{receiptId,commandCode,idempotencyKey:projection.originalIdempotencyKey,...context,completedAt,replayed:false,commandOutcome:'posted'},result:{status:'completed',receipt:{...nativeReceipt,...context},result:value}};
  must(registry.inspectOriginalRole(commandCode,'response',R).status==='shape_valid','original_approval_outer_response_required');
  const event={eventId,eventType:fixed.eventType,schemaVersion:'u21-core.1',receiptId,sequence,occurredAt:completedAt,result:value,requestSchemaVersion:projection.L.schemaVersion,requestSchemaUri:command.roles.logicalRequest.schemaCode,requestSchemaRevisionId:command.roles.logicalRequest.schemaRevisionId};
  must(registry.inspectOriginalRole(commandCode,'event',event).status==='shape_valid','original_approval_event_required');
  must(same(before,inspectActualGenericDraftRoleRegistry(registry)),'same_approval_projection_registry_required');
  return freeze({R0,R,event,nativeResponseBytes:coreCanonical(R0),responseBytes:coreCanonical(R),eventBytes:coreCanonical(event),nativeResponseDigest:hash(R0),responseDigest:hash(R),eventDigest:hash(event),...flags});
}
