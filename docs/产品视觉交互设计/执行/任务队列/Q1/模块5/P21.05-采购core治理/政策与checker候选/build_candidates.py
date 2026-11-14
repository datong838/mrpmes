import json,hashlib
from pathlib import Path
ROOT=Path(__file__).resolve().parents[9]
# Resolve explicitly from project root, without modifying any source.
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').is_file())
OUT=Path(__file__).parent
SRC=ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1采购前置'
def read(p): return json.loads(p.read_text())
def digest(b): return hashlib.sha256(b).hexdigest()
def write(n,d):
 b=(json.dumps(d,ensure_ascii=False,indent=2)+'\n').encode();(OUT/n).write_bytes(b);return {'path':str((OUT/n).relative_to(ROOT)),'sha256':digest(b)}
sources=read(SRC/'本次只读源指纹.json');modelpath=ROOT/sources[3]['path']; model=read(modelpath)
verified=[]
for s in sources:
 actual=digest((ROOT/s['path']).read_bytes());verified.append({**s,'actualSha256':actual,'matchesPriorRead':actual==s['sha256']})
write('本次准确源核验.json',verified)
modelpin={'path':str(modelpath.relative_to(ROOT)),'sha256':digest(modelpath.read_bytes())}
tables={t['name']:(i,t) for i,t in enumerate(model['tables'])}
base=read(SRC/'161准确前置表完整摘录.json')['tables']
names=[t['definition']['name'] for t in base]+['tenant','site','legal_entity','user_account','employee','role','permission','role_permission','user_role','uom','item','item_uom_conversion','production_order','purchase_request','purchase_request_line','employment_assignment','employment_assignment_scope','access_policy_revision','accounting_period','period_scope_state','period_command_scope_requirement','access_authority_control','access_role_revision','access_scope_revision','access_scope_selector','access_role_rule','access_role_assignment','document','document_revision','command_receipt','business_state_event']
names=sorted(set(names));missing=[n for n in names if n not in tables];assert not missing,missing
write('161准确治理与业务原表.json',{'status':'candidate-source-reading-only','source':modelpin,'tables':[{'pointer':f'/tables/{tables[n][0]}','definition':tables[n][1]} for n in names]})
# Full registry is deliberately separate from executable collection predicates.
write('161全表来源注册manifest.json',{'status':'candidate-registry-not-executable-collector','source':modelpin,'tableCount':len(model['tables']),'capturePlanTableNames':names,'tables':[{'name':t['name'],'pointer':f'/tables/{i}','definitionDigest':digest(json.dumps(t,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode()),'columns':[c['name'] for c in t['columns']]} for i,t in enumerate(model['tables'])]})
def obj(p,required=None):return {'type':'object','properties':p,'required':list(p) if required is None else required,'additionalProperties':False}
def arr(x,minn=0):return {'type':'array','items':x,'minItems':minn}
def enum(*xs):return {'type':'string','enum':list(xs)}
S={'type':'string','minLength':1};U={'type':'string','format':'uuid'};H={'type':'string','pattern':'^[0-9a-f]{64}$'};TIME={'type':'string','format':'date-time'};V={'type':'string','pattern':'^[1-9][0-9]*$'}
PIN=obj({'id':U,'digest':H}); ROW=obj({'table':enum(*names),'modelPointer':S,'canonicalRowBytes':S,'rowDigest':H})
OBS=obj({'subjectId':U,'sourceSchemaId':U,'versionMode':enum('mutable','immutable','unknown'),'observedVersion':{'anyOf':[V,{'type':'null'}]},'observedDigest':{'anyOf':[H,{'type':'null'}]},'observedAt':TIME})
CHECKS=['current_draft_contract','complete_payload_lines','site_legal_tenant','quantity_uom_currency','production_or_ordinary_purpose','registered_references','governing_policy_authority_period','prior_materialization_claim']
PARAM=obj({'draftId':U,'draftRevisionId':U,'targetCommandRevisionId':U,'tenantId':U,'siteId':U,'legalEntityId':U})
SET=obj({'checkCode':enum(*CHECKS),'parameters':PARAM,'completeness':enum('complete','incomplete','not_applicable'),'notApplicablePolicyRevisionId':{'anyOf':[U,{'type':'null'}]},'emptyEvidence':enum('not_empty','complete_predicate_empty','read_incomplete','policy_not_applicable'),'rows':arr(ROW),'members':arr(OBS),'setDigest':H,'capturedAt':TIME,'reasonCodes':arr(S)})
CAP=obj({'checkerRevisionId':U,'algorithmRevisionId':U,'sourceCommandRevision':PIN,'sourceSchemaRevision':PIN,'targetCommandRevision':PIN,'targetSchemaRevision':PIN,'validationPolicyRevision':PIN,'draftPolicyRevision':PIN,'schemaManifestDigest':H,'parameters':PARAM,'canonicalDraftBytes':S,'canonicalBusinessBytes':S,'context':obj({'actorId':U,'employeeId':U,'purposeCode':S,'tenantId':U,'siteId':U,'legalEntityId':U,'capturedAt':TIME,'authorizationDigest':H}),'sourceSets':arr(SET,len(CHECKS))})
COMP=obj({'checkerRevisionId':U,'algorithmRevisionId':U,'parameters':PARAM,'sourceCommandRevision':PIN,'sourceSchemaRevision':PIN,'targetCommandRevision':PIN,'targetSchemaRevision':PIN,'validationPolicyRevision':PIN,'draftPolicyRevision':PIN,'canonicalBusinessBytes':S,'scopeDigest':H,'sourceSetDigests':arr(obj({'checkCode':enum(*CHECKS),'setDigest':H}),len(CHECKS))})
ISSUE=obj({'checkCode':enum(*CHECKS),'severity':enum('blocking','warning','info'),'reasonCode':S,'fieldPath':S,'sourceLineKey':S},['checkCode','severity','reasonCode'])
RESULT=obj({'outcome':enum('passed','failed','incomplete'),'checks':arr(obj({'checkCode':enum(*CHECKS),'result':enum('passed','failed','incomplete','not_applicable'),'completeness':enum('complete','incomplete','not_applicable'),'reasonCodes':arr(S)}),len(CHECKS)),'issues':arr(ISSUE),'comparisonDigest':H})
schemapins={}
for role,schema in [('parameters',PARAM),('capture',CAP),('comparison',COMP),('result',RESULT)]:
 schema={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':f'urn:mrpmes:local-candidate:purchase-request-check:1:{role}','$comment':'本地候选；不是现行已发行Schema，不接客户端capture或自报passed。canonicalRowBytes须按原161完整列与原内容Schema解码校验，本Schema不单独证明真实源。',**schema}
 schemapins[role]=write(f'checker-{role}.schema.json',schema)
validation=obj({'family':{'const':'local.purchaseRequestValidation'},'targetCommand':{'const':'purchase.submitRequestDraft'},'requiredChecks':{'const':CHECKS},'reportRequired':{'const':True},'strictSameTenant':{'const':True},'scopeSource':{'const':'trusted-draft-site-legal-entity'},'unknownRequiredSourceOutcome':{'const':'incomplete'},'businessViolationOutcome':{'const':'failed'},'reportLifetimeSeconds':{'type':'integer','minimum':1,'maximum':3600},'sourceRecaptureRequired':{'const':True},'emptyRequiredChecksAllowed':{'const':False},'selfApprovalInComparison':{'const':False},'quantityComparison':{'const':'exact-decimal-string'},'matchingDateBasis':{'const':'event_date'}})
workflow=obj({'family':{'const':'local.purchaseRequestConversionApproval'},'targetCommand':{'const':'purchase.submitRequestDraft'},'subjectKind':{'const':'domain_draft'},'validationRequired':{'const':True},'requiredApprovals':{'const':1},'distinctNaturalPersonRequired':{'const':True},'reviewerSelection':{'const':'exactly-one-assignee-from-published-route'},'bindingOnlyAfterAllRequiredSteps':{'const':True},'bindingLifetimeSeconds':{'type':'integer','minimum':1,'maximum':3600},'recaptureBeforeDecision':{'const':True},'matchingDateBasis':{'const':'event_date'},'coreReviewResultBindingId':{'const':False}})
for label,x in [('validation-policy',validation),('approval-workflow',workflow)]:write(label+'.schema.json',{'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'urn:mrpmes:local-candidate:purchase:'+label+':1',**x})
manifest={'candidateCode':'Q1-PURCHASE-PREREQ-1','status':'design-candidate-not-adopted-or-issued','unit':None,'av':None,'formalExecutionAuthorized':False,'checkerCode':'PURCHASE-REQUEST-DRAFT-CHECK.1','model':modelpin,'schemas':schemapins,'algorithm':{'code':'LOCAL-PURCHASE-REQUEST-CHECK.1','implementationDigest':None,'inputSchemaRole':'capture','outputSchemaRole':'result','parameterSchemaRole':'parameters','comparisonSchemaRole':'comparison','implemented':False},'requiredChecks':CHECKS,'invariants':['incomplete precedence over failed; retain blocking issues','exactly one set/check result per required check; no duplicates or unknown checks','not_applicable requires published applicable policy and complete branch evidence','capture service private; no client source/count/complete/result acceptance','comparison excludes this-run report/approval/binding/receipt/conversion and mutable head.state/version changes caused only by same lifecycle; business revision and permissions remain included','report source_command_revision/schema from immutable draft revision; target command/request schema separately','approvalId and approvalRequestId denote the same true instance, not two generated objects','new/removed/changed/consumed/revoked member requires recheck; historical outcome immutable'], 'publicationBlockers':['explicit adoption of local synthetic historical seed boundary','freeze governing two policies, scope, report/binding TTL and independent reviewer original evidence','exact source collector predicates and schema decoding for every capture set','algorithm implementation digest and executable independent semantic tests','site to legal entity bridge and currency source exact registration: not inferred from absent site.legal_entity_id','complete current IAM graph, trust/adoption graph and ordinary purpose typed parent if required','128/2000 upper-bound decision: no claim of whole original B compatibility']}
write('候选登记与算法IO.json',manifest)
print('written',len(list(OUT.glob('*'))),'tables',len(names),'registry',len(model['tables']))
# Manager-adopted local design premise; no native issuance history is created.
v=read(OUT/'validation-policy.schema.json');v['properties']['policyCode']={'const':'PurchaseDraftValidationPolicy.local.1'};v['required'].append('policyCode');write('validation-policy.schema.json',v)
w=read(OUT/'approval-workflow.schema.json');w['properties']['policyCode']={'const':'PurchaseDraftApprovalWorkflow.local.1'};w['properties']['reviewerRoleCode']={'const':'local.purchase-request-independent-reviewer'};w['required']+=['policyCode','reviewerRoleCode'];write('approval-workflow.schema.json',w)
for label,sch in [('validation-policy',v),('approval-workflow',w)]:
 body={k:x['const'] for k,x in sch['properties'].items() if 'const'in x};body['reportLifetimeSeconds' if label=='validation-policy' else 'bindingLifetimeSeconds']=900;write(label+'.body.json',body)
manifest['status']='adopted-independent-local-design-premise-pending-implementation-and-root-review';manifest['issuanceBoundary']='outside-selected-public-author-issuance';manifest['publicationBlockers'][0]='root independent review and implementation of adopted local design premise';manifest['policyNames']=['PurchaseDraftValidationPolicy.local.1','PurchaseDraftApprovalWorkflow.local.1'];manifest['policyBodies']=[{'path':str((OUT/(x+'.body.json')).relative_to(ROOT)),'sha256':digest((OUT/(x+'.body.json')).read_bytes())} for x in ['validation-policy','approval-workflow']];write('候选登记与算法IO.json',manifest)

codec={'name':'q1.purchase.core.canonical.1','objectKeyOrder':'UTF-16 code unit; JavaScript ordinary .sort(); no locale','arrays':'original order; collector owns registered stable set ordering','unicodeNormalization':False,'exactQuantitiesAmountsAndVersions':'decimal strings','jsonNumbers':'safe integer tokens only; reject -0, exponent and fractional tokens','digest':'coreDigest uses role-domain separation; distinct B/L/T projections','compatibility':'candidate only; not proven 477 hash compatible; not adopted as revision final content codec','coverage':'codec finite checks do not prove collector, original row decoding or lifecycle'}
manifest['codec']=codec
for role,pin in schemapins.items():
 schema=read(OUT/Path(pin['path']).name);schema['$comment']+=' Codec候选q1.purchase.core.canonical.1：UTF-16 code unit键序、数组原序、不Unicode正规化；量/版本字符串；JSON数值仅安全整数并拒-0/指数/小数token。coreDigest为角色域分离候选，不冒477兼容或revision最终content codec；不代collector。';schemapins[role]=write(Path(pin['path']).name,schema)
manifest['schemas']=schemapins
write('候选登记与算法IO.json',manifest)
