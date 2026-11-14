import {coreCanonical,coreCopy} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {isCalendarDate} from '../../shared/calendarTime.js';
import definition from './corePurchaseFirstUnapprovedPeriodPolicy.json' with {type:'json'};
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
const hash=x=>sha256(coreCanonical(x)),must=(x,e)=>{if(!x)throw Error(e);};
const columns=freeze(definition.applicability.allApprovedFieldsRule.columns.map(x=>x.name));
export const FIRST_UNAPPROVED_EFFECT_PLAN_PROFILE=freeze({code:'LOCAL-PURCHASE-FIRST-UNAPPROVED-EFFECT-PLAN.1',targetCommand:'purchase.submitRequestDraft',modelSHA256:definition.provenance.sources.find(x=>x.path.endsWith('/model-proposal.json')).sha256,
 phase:'pre_materialization',approvedColumns:columns,effectTables:['purchase_request','purchase_request_line','business_subject','draft_materialization_claim','draft_conversion','draft_line_mapping','domain_draft','business_state_event','business_state_event_data','command_receipt','command_receipt_snapshot','command_execution_binding','document','document_revision','command_result_document','command_result_document_data','outbox_event'],
 deferredGeneratedColumns:['id','created_at','updated_at','row_version','request_no','request_id'],executionAvailable:false,nativeRowsAlreadyExist:false});
// Pure content projection. It grants nothing. The protected period collector
// must supply a genuinely qualified resource, permission and complete claim frame.
export function prepareFirstUnapprovedEffectPlanContent(resource,binding){
 const s=resource.selected,h=s.head,r=s.revision,body=r.payload,lines=s.lines;
 must(h.state==='draft'&&h.converted_receipt_id===null&&lines.length>0&&lines.length===body.lines.length&&new Set(lines.map(x=>x.id)).size===lines.length,'complete_first_draft_required_for_effect_plan');
 must(isCalendarDate(binding.eventDate)&&binding.targetCommandRevisionId&&binding.calendarOriginal,'actual_effect_date_command_and_calendar_required');
 const plannedLines=lines.map((line,n)=>{const p=line.line_payload;must(p&&p.clientLineKey===line.client_line_key&&body.lines.some(x=>x.clientLineKey===p.clientLineKey&&coreCanonical(x)===coreCanonical(p)),'exact_actual_draft_line_mapping_required');
  return {sourceDraftLineId:line.id,sourceClientLineKey:line.client_line_key,lineNo:n+1,fields:{item_id:p.item.id,quantity:p.quantity.value,uom_id:p.quantity.uomId,needed_on:p.neededOn,production_order_id:p.productionOrder?.id??null,requested_unit_price:p.requestedUnitPrice??null,requested_vendor_id:p.requestedSupplier?.id??null,purpose:p.purpose,requested_currency_code:p.currencyCode??null,requested_price_uom_id:p.requestedPriceUomId??null,...Object.fromEntries(columns.map(k=>[k,null]))}};});
 const plan={profileCode:FIRST_UNAPPROVED_EFFECT_PLAN_PROFILE.code,phase:'pre_materialization',tenantId:resource.tenantId,writerNamespaceId:resource.writerNamespaceId,draftId:h.id,draftRevisionId:r.id,draftVersion:h.version,contentDigest:r.content_digest,
  binding:coreCopy(binding),headerFields:{site_id:body.site.id,status:'submitted',requested_on:binding.eventDate},plannedLines,effectTables:[...FIRST_UNAPPROVED_EFFECT_PLAN_PROFILE.effectTables],economicEffects:[],deferredGeneratedColumns:[...FIRST_UNAPPROVED_EFFECT_PLAN_PROFILE.deferredGeneratedColumns],nativeRowsAlreadyExist:false,executionAvailable:false};
 const issues=inspectFirstUnapprovedEffectPlanContent(plan);must(!issues.length,'first_unapproved_effect_plan_not_eligible:'+issues.join('|'));return freeze({...plan,planDigest:hash(plan)});
}
export function inspectFirstUnapprovedEffectPlanContent(plan){
 const issues=[];if(!plan||plan.profileCode!==FIRST_UNAPPROVED_EFFECT_PLAN_PROFILE.code||plan.phase!=='pre_materialization')return ['unknown_effect_plan'];
 if(plan.nativeRowsAlreadyExist!==false||plan.executionAvailable!==false)issues.push('plan_is_not_an_existing_fact_or_execution_grant');
 if(!Array.isArray(plan.plannedLines)||!plan.plannedLines.length)return [...issues,'complete_lines_missing'];
 if(new Set(plan.plannedLines.map(x=>x.sourceDraftLineId)).size!==plan.plannedLines.length)issues.push('duplicate_source_line');
 for(const line of plan.plannedLines)for(const k of columns){if(!Object.hasOwn(line.fields||{},k))issues.push('approved_column_missing:'+k);else if(line.fields[k]!==null)issues.push('approved_column_non_null:'+k);}
 if(coreCanonical(plan.effectTables)!==coreCanonical(FIRST_UNAPPROVED_EFFECT_PLAN_PROFILE.effectTables)||!Array.isArray(plan.economicEffects)||plan.economicEffects.length)issues.push('economic_or_unknown_write_effect');
 if(plan.physicalRows){const rows=plan.physicalRows,header=rows.purchase_request,lines=rows.purchase_request_line,subjects=rows.business_subject;
  if(Object.keys(rows).sort().join('|')!==['business_subject','purchase_request','purchase_request_line'].sort().join('|'))issues.push('unknown_physical_candidate_write_table');
  if(!Array.isArray(header)||header.length!==1||header[0].requested_by!==plan.binding.actorId||header[0].requested_on!==plan.binding.eventDate||header[0].status!=='submitted')issues.push('actual_owned_candidate_header_mismatch');
  if(!Array.isArray(lines)||lines.length!==plan.plannedLines.length||!Array.isArray(subjects)||subjects.length!==plan.plannedLines.length+1||!Array.isArray(plan.lineMappings)||plan.lineMappings.length!==plan.plannedLines.length)issues.push('actual_owned_candidate_rows_or_mapping_incomplete');
  else for(const [i,line] of lines.entries()){for(const k of columns){if(!Object.hasOwn(line,k))issues.push('physical_approved_column_missing:'+k);else if(line[k]!==null)issues.push('physical_approved_column_non_null:'+k);}const map=plan.lineMappings[i];if(line.request_id!==header?.[0]?.id||line.line_no!==plan.plannedLines[i].lineNo||map.draftLineId!==plan.plannedLines[i].sourceDraftLineId||map.formalLineId!==line.id||map.formalLineSubjectId!==subjects[i+1].id||subjects[i+1].object_id!==line.id)issues.push('actual_owned_candidate_line_mapping_mismatch');}
 }
 return [...new Set(issues)];
}
