from pathlib import Path
import json,sys
P=Path(__file__).resolve().parent
D=json.loads((P/'161出生字段与约束.json').read_text())['tables']
common={'id':'tx.allocateNewId(table); this design allocates no instance','tenant_id':'trustedContext.tenantId, never caller authority','created_at':'tx.actualServerTimestamp','created_by':'trustedContext.actorId'}
maps={
'engineering_bundle_revision':{
'spec_id':'actual product_spec.id matched B spec observation','observed_spec_version':'actual product_spec.version same trusted source frame','command_revision_id':'actual registered candidate command revision original','content_schema_id':'actual registered formula.1 Schema original','bundle_digest':'actual accepted formula.1 whole-content preimage; codec conformance gate','scope_digest':'actual trusted scope preimage, never caller shrink','effective_at':'frozen B payload.effectiveAt under current policy/time','policy_revision_id':'actual authorized engineering policy original matched B','primary_role':'literal spec','primary_draft_id':'actual spec source draft.id','primary_revision_id':'actual spec source immutable revision.id','primary_dependency_snapshot_id':'actual dependency snapshot under same primary revision','member_count':'actual distinct role count; assert exactly spec/route/bom/quality'},
'engineering_bundle_member':{
'bundle_revision_id':'same new tx bundle revision id','role':'one actual verified role from exact four-role set','draft_id':'actual source domain_draft.id','draft_revision_id':'actual immutable source revision.id','source_command_revision_id':'source revision.command_revision_id; not target compose','source_schema_id':'source revision.schema_revision_id; not bundle Schema','content_digest':'original source revision.content_digest, independently verified using its actual codec','observed_draft_version':'actual source head.version same source frame'},
'engineering_bundle_control':{
'bundle_revision_id':'same new tx bundle revision id','state':'literal prepared','version':'actual new control mutable state/version; no invented revision/member CAS','latest_validation_report_id':None,'current_submission_resolution_id':None,'submission_action':'literal submit; navigation kind does not imply submission exists'},
'command_receipt':{
'row_version':'actual receipt lifecycle row version','command_code':'engineering.composeDraftBundle','idempotency_key':'exact frozen raw logical key; tenant/code/raw key unique','payload_digest':'actual mes.command-envelope.1 original logical bytes digest, compatibility gate','actor_id':'same trusted actor','outcome':'posted only after same complete transaction success','completed_at':'actual committed completion instant'},
'command_receipt_snapshot':{
'receipt_id':'same actual transaction receipt.id','command_revision_id':'same actual registered candidate command revision','command_code':'same receipt.command_code','idempotency_key':'same receipt.idempotency_key and request_json.idempotencyKey','payload_digest':'same receipt.payload_digest','actor_id':'same trusted actor and receipt.actor_id','receipt_outcome':'literal posted, same receipt.outcome','completed_at':'same receipt.completed_at','request_schema_id':'actual candidate logical Schema id under same command revision','response_schema_id':'actual candidate response Schema id under same command revision','canonicalization_code':'literal mes.command-envelope.1, never local codec substitution','request_json':'exact original logical object including top-level raw key','response_json':'exact first full R; receipt.replayed=false, all IDs/key/UTC-six-digit time match same rows','response_digest':'actual mes.command-envelope.1 first response digest'},
}
out={}
for name,extra in maps.items():
 names={c['name']for c in D[name]['definition']['columns']};assign={k:v for k,v in common.items()if k in names};assign.update(extra);assert set(assign)==names,(name,set(assign)^names)
 out[name]={'modelPin':D[name]['pin'],'fieldAssignments':assign,'fkAndCheckContract':'all original 161 FK/CHECK/unique definitions in same package; not single UUID checks','runtimeImplemented':False}
out['engineering_bundle_active_member']={'writeMode':'no insert/update during compose','modelPin':D['engineering_bundle_active_member']['pin'],'reason':'prepared does not freeze drafts or occupy active-member uniqueness'}
v={'scope':'symbolic field-mapping interface only; no IDs/rows/control/report instances','tables':out};text=json.dumps(v,ensure_ascii=False,indent=2)+'\n';p=P/'出生逐列赋值接口.json'
if '--check'in sys.argv:assert p.read_text()==text
else:p.write_text(text)
print(json.dumps({'tables':len(out),'birthColumns':sum(len(x.get('fieldAssignments',{}))for x in out.values()),'runtimeImplemented':False}))
