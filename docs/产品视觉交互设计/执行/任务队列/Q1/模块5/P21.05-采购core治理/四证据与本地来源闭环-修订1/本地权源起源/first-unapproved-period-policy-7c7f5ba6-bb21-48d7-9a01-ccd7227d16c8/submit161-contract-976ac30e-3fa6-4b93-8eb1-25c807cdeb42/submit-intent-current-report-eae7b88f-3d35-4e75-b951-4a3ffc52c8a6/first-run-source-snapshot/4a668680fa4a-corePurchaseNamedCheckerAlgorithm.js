import {inspectFirstUnapprovedEffectPlanContent} from './corePurchaseFirstUnapprovedEffectPlan.js';
import authorImported from './corePurchaseAuthorCatalog.json' with {type:'json'};
import {coreCanonical,coreCopy,coreDigest} from './corePurchaseCodec.js';
import {sha256} from './localDigest.js';
import {purchaseAuthorDigest} from './corePurchaseAuthorCodec.js';
import {inspectPurchaseBusiness} from './corePurchaseBody.js';
import {PURCHASE_CHECKS,purchaseCandidateShapeIssues,guardPurchaseCheckEvidence} from './corePurchaseCheckGuards.js';
const author=coreCopy(authorImported),hash=x=>sha256(coreCanonical(x)),same=(a,b)=>typeof a==='string'&&typeof b==='string'&&a.toLowerCase()===b.toLowerCase();
const equal=(a,b)=>coreCanonical(a)===coreCanonical(b),must=(v,e)=>{if(!v)throw Error(e);};
const freeze=x=>{if(x&&typeof x==='object'){Object.values(x).forEach(freeze);Object.freeze(x);}return x;};
export const PURCHASE_NAMED_CHECKER_ALGORITHM_PROFILE=freeze({code:'LOCAL-PURCHASE-REQUEST-CHECK.1',inputSchemaRole:'capture',outputSchemaRole:'result',parameterSchemaRole:'parameters',comparisonSchemaRole:'comparison',
 requiredChecks:PURCHASE_CHECKS,quantityArithmetic:'BigInt scaled exact decimal strings',dateBasis:'event_date',incompletePrecedesFailed:true,
 inputAuthority:'actual_private_collector_only; pure_algorithm_output_is_not_a_report_or_permission',sourceUniverse:'complete_owned_LOCAL_origin_namespace_only'});
function decimal(s){must(typeof s==='string'&&/^(?:0|[1-9][0-9]{0,13})(?:\.[0-9]{1,6})?$/.exec(s)?.[0]===s,'exact_decimal_string_required');const [i,f='']=s.split('.');return BigInt(i)*1000000n+BigInt(f.padEnd(6,'0'));}
// Pure semantic algorithm. A caller may evaluate JSON, but only a genuine
// qualified private collector and report transaction can give it an effect.
export function evaluateNamedPurchaseChecker(captureValue,comparisonValue,privateEvidence){
 const capture=coreCopy(captureValue),comparison=coreCopy(comparisonValue),proof=coreCopy(privateEvidence);
 must(purchaseCandidateShapeIssues('capture',capture).length===0&&purchaseCandidateShapeIssues('comparison',comparison).length===0,'typed_checker_capture_and_comparison_required');
 must(capture.sourceSets.length===8&&new Set(capture.sourceSets.map(x=>x.checkCode)).size===8&&PURCHASE_CHECKS.every(code=>capture.sourceSets.some(x=>x.checkCode===code)),'exact_eight_checker_sources_required');
 const checks=[],issues=[],resource=proof.resource,selected=resource?.selected,head=selected?.head,revision=selected?.revision,body=revision?.payload,reference=proof.references;
 const facts=reference?.facts||[],find=(kind,id)=>{const rows=facts.filter(x=>x.fact.kind===kind&&same(x.fact.id,id));return rows.length===1&&!rows[0].retired&&rows[0].fact.state==='active'?rows[0].fact:null;};
 const reason=(checkCode,severity,reasonCode)=>issues.push({checkCode,severity,reasonCode});
 function run(code,fn){const set=capture.sourceSets.find(x=>x.checkCode===code),blocking=[],missing=[];
  const bad=r=>blocking.push(r),unknown=r=>missing.push(r);try{fn(bad,unknown);}catch{unknown('typed_dependency_or_decimal_unavailable');}
  if(set.completeness==='incomplete')missing.push(...set.reasonCodes);
  if(set.completeness==='not_applicable')missing.push('required_purchase_check_must_have_actual_applicable_source');
  const why=[...new Set([...missing,...blocking])];for(const r of blocking)reason(code,'blocking',r);for(const r of [...new Set(missing)])reason(code,'warning',r);
  checks.push({checkCode:code,result:missing.length?'incomplete':blocking.length?'failed':'passed',completeness:set.completeness,reasonCodes:why});
 }
 run('current_draft_contract',(bad,unknown)=>{
  if(!head||!revision||!proof.registry)return unknown('actual_current_draft_or_contract_source_missing');
  if(!same(head.id,capture.parameters.draftId)||!same(head.current_revision_id,revision.id)||!same(revision.id,capture.parameters.draftRevisionId)||!same(revision.draft_id,head.id))bad('current_draft_revision_mismatch');
  if(head.draft_kind!=='purchase.request'||head.state!=='draft'||head.converted_receipt_id!==null)bad('draft_not_current_editable_purchase');
  if(proof.registry.targetCommand.identity.commandCode!=='purchase.submitRequestDraft'||!same(proof.registry.targetCommand.id,capture.targetCommandRevision.id)||!same(capture.targetSchemaRevision.id,proof.registry.targetSchema.id))bad('actual_target_contract_mismatch');
  if(proof.registry.targetCommand.kind==='registered_LOCAL_submit161'){
   const command=proof.registry.targetCommand,native=command.nativeCommandRow,L=proof.registry.targetSchema,B=proof.registry.targetBusinessSchema,projection=proof.registry.targetProjection;
   if(!native||!B||!projection||native.command_code!=='purchase.submitRequestDraft'||!same(native.id,command.id)||!same(native.request_schema_id,L.id)||native.request_digest!==L.schemaDigest||capture.targetSchemaRevision.digest!==L.schemaDigest||hash(L.schema)!==L.schemaDigest||hash(B.schema)!==B.schemaDigest||L.role!=='target_logical_request'||B.role!=='target_business_projection'||projection.businessPointer!=='/business'||!same(projection.logicalSchemaRevisionId,L.id)||!same(projection.businessSchemaRevisionId,B.id)||L.schema.properties.business.$ref!==projection.businessSchemaURI||projection.businessSchemaDigest!==B.schemaDigest||command.publisherManifestDigest!==native.manifest_digest)bad('actual_submit161_target_L_B_schema_relation_mismatch');
  }
  if(!same(revision.command_revision_id,capture.sourceCommandRevision.id)||!same(revision.schema_revision_id,capture.sourceSchemaRevision.id)||!same(selected.contentSchemas.body.id,revision.schema_revision_id)||hash(selected.contentSchemas.body.schema)!==selected.contentSchemas.body.digest)bad('immutable_source_contract_or_body_schema_mismatch');
 });
 run('complete_payload_lines',(bad,unknown)=>{
  if(!body||!reference?.resolutionComplete||!selected.currentRevisionLogicalRequest)return unknown('actual_body_lines_or_reference_source_missing');
  const logical=selected.currentRevisionLogicalRequest,analyzed=inspectPurchaseBusiness(logical.action,logical.originalBusiness);
  if(!analyzed.originalBusinessShapePassed||!analyzed.candidateDraftProjection||analyzed.candidateDraftProjection.representationIssues.length)return bad('original_author_body_not_valid');
  if(!equal(body,analyzed.candidateDraftProjection.T)||coreCanonical(body)!==capture.canonicalDraftBytes)bad('original_body_projection_mismatch');
  if(body.lines.length!==selected.lines.length||new Set(body.lines.map(x=>x.clientLineKey)).size!==body.lines.length)bad('payload_line_count_or_key_mismatch');
  const lineProjections=body.lines.map(l=>({lineSchema:{code:author.schemaPins.lineCode,digest:author.schemaPins.lineDigest},clientLineKey:l.clientLineKey,lineKind:'flat',linePayload:l}));
  for(let i=0;i<body.lines.length;i++){const row=selected.lines[i];if(!row||row.client_line_key!==body.lines[i].clientLineKey||row.line_no!==i+1||!same(row.draft_revision_id,revision.id)||!equal(row.line_payload,body.lines[i])||row.line_digest!==purchaseAuthorDigest('line',lineProjections[i]))bad('stored_line_content_or_order_mismatch');}
  const refs=reference.references.map(({path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion})=>({path,lineKey,role,targetKind,referenceMode,objectId,expectedVersion}));
  const content={schemaPins:author.schemaPins,tenantId:resource.tenantId,legalEntityId:revision.legal_entity_id,businessDate:logical.originalBusiness.businessDate,T:body,lines:lineProjections,references:refs};
  if(purchaseAuthorDigest('content',content)!==revision.content_digest)bad('current_revision_content_digest_mismatch');
 });
 run('site_legal_tenant',(bad,unknown)=>{
  if(!body||!proof.permission)return unknown('actual_scope_or_permission_source_missing');const site=find('site',body.site.id);if(!site)return unknown('actual_current_site_missing');
  if(!same(site.data.legalEntityId,revision.legal_entity_id)||!same(revision.legal_entity_id,capture.parameters.legalEntityId)||!same(body.site.id,capture.parameters.siteId)||!same(resource.tenantId,capture.parameters.tenantId)||!same(proof.permission.tenantId,resource.tenantId)||!same(proof.permission.actorId,capture.context.actorId))bad('site_legal_tenant_or_actor_mismatch');
  for(const row of [head,revision,...selected.lines,...selected.references])if(!same(row.tenant_id,resource.tenantId))bad('stored_row_tenant_mismatch');
 });
 run('quantity_uom_currency',(bad,unknown)=>{
  if(!body||!reference?.resolutionComplete)return unknown('actual_quantity_reference_source_missing');
  for(const line of body.lines){const item=find('item',line.item.id),uom=find('uom',line.quantity.uomId),currencies=facts.filter(x=>x.fact.kind==='currency'&&x.fact.data.code===line.currencyCode&&!x.retired&&x.fact.state==='active');
   if(!item||!uom||currencies.length!==1){unknown('actual_item_uom_or_currency_unavailable');continue;}
   if(!item.data.purchasingEnabled||!item.data.allowedQuantityUomIds.some(x=>same(x,uom.id))||uom.data.dimensionCode!==item.data.quantityDimensionCode||decimal(line.quantity.value)<=0n||((line.quantity.value.split('.')[1]||'').replace(/0+$/,'').length>uom.data.maxScale))bad('quantity_uom_or_scale_not_allowed');
   if(Object.hasOwn(line,'requestedUnitPrice')&&line.requestedUnitPrice!==null&&decimal(line.requestedUnitPrice)<0n)bad('negative_reference_price');
   if(line.requestedPriceUomId!==null){const price=find('uom',line.requestedPriceUomId);if(!price)unknown('actual_price_uom_missing');else if(price.data.dimensionCode!==item.data.priceDimensionCode||!item.data.allowedPriceUomIds.some(x=>same(x,price.id)))bad('reference_price_uom_not_allowed');}
  }
 });
 run('production_or_ordinary_purpose',(bad,unknown)=>{
  if(!body)return unknown('actual_purchase_body_missing');const policy=find('business_rule_revision',body.draftPolicyRevisionId);if(!policy)return unknown('actual_draft_purpose_policy_missing');
  for(const line of body.lines){const item=find('item',line.item.id);if(!item){unknown('actual_item_purpose_missing');continue;}
   if(!policy.data.allowedPurposeCodes.includes(line.purpose)||!item.data.purposeCodes.includes(line.purpose))bad('purpose_not_allowed_by_item_and_policy');
   if(line.purpose==='production'&&!line.productionOrder)bad('production_order_required');
   if(line.productionOrder){const order=find('production_order',line.productionOrder.id);if(!order)unknown('actual_production_order_missing');else if(order.data.closed||!same(order.data.siteId,body.site.id)||!same(order.data.legalEntityId,revision.legal_entity_id)||!same(order.data.itemId,line.item.id))bad('production_order_context_mismatch');}
   if(line.requestedSupplier){const supplier=find('business_partner',line.requestedSupplier.id);if(!supplier)unknown('actual_supplier_missing');else if(!supplier.data.supplier||supplier.data.purchasingBlocked||!same(supplier.data.legalEntityId,revision.legal_entity_id))bad('supplier_not_purchasable_in_scope');}
  }
 });
 run('registered_references',(bad,unknown)=>{
  if(!reference?.resolutionComplete||!selected)return unknown('actual_registered_reference_source_missing');
  if(reference.references.length!==selected.references.length)bad('reference_count_mismatch');
  for(const expected of reference.references){const rows=selected.references.filter(r=>r.reference_path===expected.path),fact=find(expected.targetKind,expected.objectId),subject=reference.subjects.find(s=>same(s.id,expected.subjectId));
   if(!fact||!subject){unknown('current_fact_or_subject_missing');continue;}
   if(rows.length!==1||!same(rows[0].subject_id,expected.subjectId)||rows[0].target_kind!==expected.targetKind||rows[0].reference_mode!==expected.referenceMode||rows[0].expected_version!==expected.expectedVersion||hash(fact)!==expected.factDigest||hash(subject)!==expected.subjectDigest)bad('registered_reference_identity_mode_or_digest_mismatch');
  }
 });
 run('governing_policy_authority_period',(bad,unknown)=>{
  const permission=proof.permission,policies=proof.policies;
  if(!permission||!policies?.validation_policy||!policies?.approval_workflow)return unknown('actual_permission_or_independent_policy_source_missing');
  if(permission.decision!=='allow_local_generic_draft_scope'||permission.commandCode!=='draft.validateCurrent'||!same(permission.draftId,head.id)||!same(permission.draftRevisionId,revision.id)||permission.contentDigest!==revision.content_digest)bad('current_generic_permission_does_not_bind_draft');
  if(policies.validation_policy.body.targetCommand!=='purchase.submitRequestDraft'||!equal(policies.validation_policy.body.requiredChecks,PURCHASE_CHECKS)||policies.validation_policy.body.matchingDateBasis!=='event_date')bad('actual_validation_policy_not_selected');
  const period=proof.periodSource;
  if(!period)return unknown('qualified_event_date_period_requirements_not_bound');
  if(period.dateBasis!=='event_date'||!same(period.tenantId,resource.tenantId)||!same(period.legalEntityId,revision.legal_entity_id))bad('period_requirement_scope_or_date_mismatch');
  if(period.completeness!=='complete'){for(const reason of period.reasonCodes||['period_source_incomplete'])unknown(reason);return;}
  if(period.kind==='policy_verified_no_period_effect'){
   if(period.phase!=='pre_materialization'||period.classifierCode!=='LOCAL-FIRST-UNAPPROVED-PERIOD-CLASSIFIER.1'||!period.policy?.original||!period.policy?.publicationOriginal||!period.adoption?.original||!same(period.policy.revision.id,period.adoption.policyRevisionId)||period.policy.publisherIdentitySubject===period.adoption.adopterIdentitySubject)bad('actual_independent_period_policy_not_adopted');
   if(!period.writerStage||period.writerStage.requestBasis!=='candidate_draft_governance_not_actual_submit_B'||!same(period.writerStage.writerNamespaceId,resource.writerNamespaceId)||period.writerStage.planDigest!==hash(period.plan)||!period.plan?.physicalRows||!period.plan?.writerPrepared)bad('actual_owned_writer_stage_not_bound');
   if(!period.plan||inspectFirstUnapprovedEffectPlanContent(period.plan).length||period.plan.binding.eventDate!==period.eventDate||!same(period.plan.draftId,head.id)||!same(period.plan.draftRevisionId,revision.id)||!same(period.plan.binding.targetCommandRevisionId,capture.targetCommandRevision.id)||!same(period.plan.binding.actorId,permission.actorId)||period.plan.binding.logicalRequestDigest!==period.logicalRequestDigest||period.plan.binding.fieldPolicyDigest!==permission.fieldPolicyDigest)bad('actual_first_unapproved_effect_plan_mismatch');
   if(period.requirements.length||period.blockers.length)bad('actual_period_requirement_or_blocker_cannot_be_waived');
   if(!period.calendarOriginal||period.calendar.startsOn>period.eventDate||period.eventDate>=period.calendar.endsBefore||period.sourceQueries.length!==4||period.sourceQueries.some(q=>!q.terminal||q.returnedCount!==q.totalCount))unknown('complete_current_period_policy_sources_required');
   return;
  }
  unknown('qualified_nonempty_scope_period_states_not_bound');
 });
 run('prior_materialization_claim',(bad,unknown)=>{
  const source=proof.materializationSource;if(!source)return unknown('qualified_current_materialization_claim_source_not_bound');
  if(!same(source.draftId,head.id)||!same(source.writerNamespaceId,resource.writerNamespaceId)||!same(source.tenantId,resource.tenantId))bad('materialization_query_scope_mismatch');
  if(head.converted_receipt_id!==null||source.claims.length||source.conversions.length||source.materializedObjects.length)bad('prior_materialization_or_claim_exists');
 });
 const result={outcome:checks.some(x=>x.result==='incomplete')?'incomplete':checks.some(x=>x.result==='failed')?'failed':'passed',checks,issues,comparisonDigest:coreDigest('comparison',comparison)};
 const guard=guardPurchaseCheckEvidence(capture,comparison,result);must(guard.evidenceConsistent,'actual_checker_result_evidence_inconsistent:'+guard.issues.map(x=>x.path+':'+x.code).join(',')+';'+checks.filter(x=>x.result==='incomplete').map(x=>x.checkCode+'='+x.reasonCodes.join('|')).join(';'));
 return freeze(result);
}
