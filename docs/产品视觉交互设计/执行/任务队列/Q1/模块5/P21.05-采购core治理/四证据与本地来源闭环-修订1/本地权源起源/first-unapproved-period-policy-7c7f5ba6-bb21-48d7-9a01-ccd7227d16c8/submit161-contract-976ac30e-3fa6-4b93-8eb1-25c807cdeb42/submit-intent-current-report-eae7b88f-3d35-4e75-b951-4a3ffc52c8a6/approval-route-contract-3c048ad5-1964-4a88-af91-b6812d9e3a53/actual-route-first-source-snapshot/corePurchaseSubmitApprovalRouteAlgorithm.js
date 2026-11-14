import {PURCHASE_SUBMIT_APPROVAL_ROUTE_SCHEMAS as schemas,PURCHASE_SUBMIT_APPROVAL_ROUTE_PROFILE as profile} from './corePurchaseSubmitApprovalRouteProfile.js';
import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
import {inspectPurchaseSubmit161Role} from './corePurchaseSubmit161Contracts.js';
const hash=x=>sha256(coreCanonical(x)),same=(a,b)=>coreCanonical(a)===coreCanonical(b),id=x=>typeof x==='string'?x.toLowerCase():x;
const freeze=x=>{if(x&&typeof x==='object'&&!Object.isFrozen(x)){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const utc=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z$/u.exec(x)?.[0]===x&&isCalendarDate(x.slice(0,10))&&+x.slice(11,13)<24&&+x.slice(14,16)<60&&+x.slice(17,19)<60;
const uuid=x=>typeof x==='string'&&/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/iu.exec(x)?.[0]===x;
const allowed=new Set(['$schema','$id','type','properties','required','additionalProperties','const','enum','items','minItems','maxItems','uniqueItems','pattern','format','minLength','maxLength','minimum','maximum','$ref']);
function shape(s,value){
 if(!Object.keys(s).every(k=>allowed.has(k)))throw Error('unsupported_purchase_approval_route_schema_keyword');
 if(s.$ref){if(s.$ref!=='urn:mrpmes:purchase477:logical.AV458-87af8b134681142b35dc')throw Error('unsupported_approval_route_reference');return inspectPurchaseSubmit161Role('logicalRequest',value).status==='shape_valid';}
 if(Object.hasOwn(s,'const')&&!same(value,s.const)||s.enum&&!s.enum.some(x=>same(x,value)))return false;
 const t=value===null?'null':Array.isArray(value)?'array':typeof value;if(s.type&&s.type!==t&&!(s.type==='integer'&&Number.isSafeInteger(value)&&!Object.is(value,-0)))return false;if(t==='number'&&(!Number.isFinite(value)||value<(s.minimum??-Infinity)||value>(s.maximum??Infinity)))return false;
 if(t==='object'&&(s.required?.some(k=>!Object.hasOwn(value,k))||Object.entries(value).some(([k,v])=>s.properties?.[k]?!shape(s.properties[k],v):s.additionalProperties===false)))return false;
 if(t==='array'&&(value.length<(s.minItems??0)||value.length>(s.maxItems??Infinity)||s.uniqueItems&&new Set(value.map(coreCanonical)).size!==value.length||s.items&&value.some(v=>!shape(s.items,v))))return false;
 if(t==='string'&&([...value].length<(s.minLength??0)||[...value].length>(s.maxLength??Infinity)||s.pattern&&new RegExp(s.pattern,'u').exec(value)?.[0]!==value||s.format==='uuid'&&!uuid(value)||s.format==='date-time'&&!utc(value)))return false;
 return true;
}
const scopeKeys={tenantIds:'tenantId',siteIds:'siteId',legalEntityIds:'legalEntityId',departmentIds:'departmentId',positionIds:'positionId'};
const personSame=(a,b)=>['userAccountId','employeeId'].every(k=>id(a[k])===id(b[k]))&&a.identitySubject===b.identitySubject&&a.publicKeySpkiBase64===b.publicKeySpkiBase64;
function parameterIssues(p,at){const out=[];if(!shape(schemas.parameters,p))return ['closed_parameters_shape'];
 if(!(p.validFrom<=at&&at<p.validUntil))out.push('route_half_open_window');
 if(p.nodes[0].approverUserId.toLowerCase()!==p.reviewer.userAccountId.toLowerCase())out.push('exact_published_reviewer_node_required');
 if(p.targetContract.logicalSchemaDigest!==profile.logicalSchemaDigest||p.targetContract.businessSchemaDigest!==profile.businessSchemaDigest)out.push('exact_original_L_B_schema_digests_required');
 if(p.targetContract.logicalSchemaDigest===p.targetContract.businessSchemaDigest||id(p.targetContract.logicalSchemaRevisionId)===id(p.targetContract.businessSchemaRevisionId))out.push('separate_L_B_schema_roles_required');
 for(const k of Object.keys(scopeKeys)){if(new Set(p.scope[k].map(id)).size!==p.scope[k].length)out.push('semantic_duplicate_scope:'+k);}
 if(p.workflowPolicy.original.contentDigest!==p.workflowPolicy.bodyDigest)out.push('original_workflow_body_digest_required');
 if(p.scope.tenantIds.length!==1||id(p.scope.tenantIds[0])!==id(p.tenantId))out.push('one_exact_route_tenant_required');
 return out;
}
export function inspectPurchaseSubmitApprovalRouteShape(role,value){if(!Object.hasOwn(schemas,role))throw Error('known_approval_route_schema_role_required');const fixed=coreCopy(value);return freeze({status:shape(schemas[role],fixed)?'shape_valid':'shape_invalid',sourceQualified:false});}
export function validatePurchaseSubmitApprovalRoute(value){const v=coreCopy(value);if(!shape(schemas.validationInput,v))throw Error('closed_approval_route_validation_input_required');const p=v.parameters,q=v.provenance,issues=parameterIssues(p,v.evaluatedAt);
 if(!same(p.targetContract,q.targetContract)||!same(p.workflowPolicy,q.workflowPolicy)||id(p.tenantId)!==id(q.tenantId))issues.push('exact_declared_target_workflow_tenant_required');
 const people=q.identityPeople,keys=['userAccountId','employeeId','identitySubject','publicKeySpkiBase64'];for(const k of keys)if(new Set(people.map(x=>['userAccountId','employeeId'].includes(k)?id(x[k]):x[k])).size!==people.length)issues.push('distinct_declared_natural_people:'+k);
 if(people.filter(x=>personSame(x,p.reviewer)).length!==1)issues.push('exact_declared_reviewer_person_required');
 for(const k of Object.keys(scopeKeys))if(p.scope[k].some(x=>!q.allowedScope[k].some(y=>id(x)===id(y))))issues.push('route_exceeds_declared_scope:'+k);
 return freeze({namespace:'LOCAL-PURCHASE-SUBMIT-APPROVAL-ROUTE-VALIDATION.1',outcome:issues.length?'failed':'passed',issues,parametersDigest:hash(p),sourceQualified:false,businessApprovalProduced:false});
}
export function simulatePurchaseSubmitApprovalRoute(value){const v=coreCopy(value);if(!shape(schemas.simulationInput,v))throw Error('closed_approval_route_simulation_input_required');const p=v.parameters,L=v.logicalRequest,issues=parameterIssues(p,v.evaluatedAt),logicalRequestDigest=hash(L),requester=v.requester,reviewer=v.reviewer;
 if(id(v.requesterContext.actorId)!==id(requester.userAccountId)||id(v.reviewerContext.actorId)!==id(reviewer.userAccountId))issues.push('declared_requester_reviewer_actor_contexts_required');
 for(const k of ['tenantId','siteId','legalEntityId'])if(id(v.requesterContext[k])!==id(v.reviewerContext[k]))issues.push('business_context_mismatch:'+k);
 if(!personSame(p.reviewer,reviewer))issues.push('exact_route_assignee_required');
 if(id(requester.userAccountId)===id(reviewer.userAccountId)||id(requester.employeeId)===id(reviewer.employeeId)||requester.identitySubject===reviewer.identitySubject||requester.publicKeySpkiBase64===reviewer.publicKeySpkiBase64)issues.push('independent_natural_reviewer_required');
 if(L.commandCode!==profile.targetIdentity.commandCode||L.actionVariantKey!==profile.targetIdentity.actionVariantKey)issues.push('exact_original_submit_L_required');
 for(const [k,field] of Object.entries(scopeKeys))if(!p.scope[k].some(x=>id(x)===id(v.reviewerContext[field])))issues.push('outside_route_scope:'+field);
 if(v.events.length>1)issues.push('one_non_replayed_required_decision');
 for(const e of v.events){if(id(e.assigneeId)!==id(reviewer.userAccountId))issues.push('decision_wrong_assignee');if(e.logicalRequestDigest!==logicalRequestDigest)issues.push('decision_changed_full_L');if(e.subjectVersion!==L.business.payload.draft.expectedVersion)issues.push('decision_changed_subject_version');}
 const decision=v.events[0]?.decision,outcome=issues.length?'invalid':!decision||decision==='unknown'?'pending':decision==='approved'?'simulated_approved':'simulated_rejected';
 return freeze({namespace:'LOCAL-PURCHASE-SUBMIT-APPROVAL-ROUTE-SIMULATION.1',outcome,issues,parametersDigest:hash(p),logicalRequestDigest,sourceQualified:false,businessApprovalProduced:false});
}
