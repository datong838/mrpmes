"""Local design package only. No runtime import, issuance, fixture IDs or writes outside this folder."""
from pathlib import Path
from urllib.parse import unquote
from copy import deepcopy
import hashlib,json,subprocess,sys
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
U21='docs/system/新MES系统设计/全波次设计附件/U21完整契约/'
U25='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/'
REVIEW='docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1工程compose采用/01-准确源逐指针与出生约束独立回核.json'
AUTH='docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1工程compose采用/03-总负责人制作授权与接口冻结门.md'
PREFIX='urn:mrpmes:local:compose-formula:1:'
KEY='Q1-COMPOSE-FORMULA.local.1'
REV='u21-engineering-compose.formula.local.1'
AV='AV458-9e3285faecd590269f11'
SCHEMA='https://json-schema.org/draft/2020-12/schema'
FROZEN=HERE/'冻结原源.json'
FROZEN_PINS=json.loads(FROZEN.read_text())['pins'] if FROZEN.exists() else None
DOCS={};RESOURCES={};USED={};CANDIDATES={};RESOLVED={}
def digest(raw):return hashlib.sha256(raw).hexdigest()
def read(path,sha=None):
 if path not in DOCS:
  raw=(ROOT/path).read_bytes()
  if FROZEN_PINS is not None:assert path in FROZEN_PINS and digest(raw)==FROZEN_PINS[path],('unfrozen/changed source',path)
  DOCS[path]=(digest(raw),json.loads(raw))
 assert sha is None or DOCS[path][0]==sha,('source pin changed',path)
 return DOCS[path][1]
def pin(path,pointer=''):return {'path':path,'sha256':DOCS[path][0],'pointer':pointer}
def ptr(node,pointer):
 assert not pointer or pointer.startswith('/'),pointer
 for k in pointer.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');node=node[int(k)] if isinstance(node,list) else node[k]
 return node
def esc(k):return str(k).replace('~','~0').replace('/','~1')
def index(path):
 d=read(path)
 def walk(n,p):
  if isinstance(n,dict):
   if '$id' in n:
    v=(path,p,n)
    if not any(x[:2]==v[:2]for x in RESOURCES.setdefault(n['$id'],[])):
     RESOURCES[n['$id']].append(v);RESOLVED.pop(n['$id'],None)
   for k,v in n.items():walk(v,p+'/'+esc(k))
  elif isinstance(n,list):
   for i,v in enumerate(n):walk(v,p+'/'+str(i))
 walk(d,'')
def resource(uri):
 if uri in CANDIDATES:return ('@candidate/'+uri.split(':')[-1]+'.schema.json','',CANDIDATES[uri])
 if uri in RESOLVED:return RESOLVED[uri]
 if uri not in RESOURCES:
  assert uri.startswith('urn:'),('non-URN unresolved',uri)
  if FROZEN_PINS is None:
   r=subprocess.run(['rg','-l','-F','"$id": '+json.dumps(uri),'--glob','*.json','docs/system'],cwd=ROOT,capture_output=True,text=True);assert r.returncode in (0,1)
   paths=r.stdout.splitlines()
  else:paths=[p for p in FROZEN_PINS if p.endswith('.json') and '"$id": '+json.dumps(uri) in (ROOT/p).read_text()]
  assert paths,('unresolved real resource',uri)
  for p in paths:index(p)
 values=RESOURCES.get(uri,[]);assert values,('missing original id',uri)
 assert len(values)==1 or len({json.dumps(n,ensure_ascii=False,sort_keys=True)for p,l,n in values})==1,('conflicting original id',uri,[(p,l)for p,l,n in values])
 RESOLVED[uri]=sorted(values,key=lambda x:x[:2])[0]
 return RESOLVED[uri]
def ref(name):return {'$ref':PREFIX+name}
def obj(props,required=None):return {'type':'object','additionalProperties':False,'properties':props,'required':list(props) if required is None else required}
def array(items,minimum=0,maximum=None):
 v={'type':'array','items':items,'minItems':minimum}
 if maximum is not None:v['maxItems']=maximum
 return v
UUID={'type':'string','format':'uuid'};HASH={'type':'string','pattern':'^[0-9a-f]{64}$'};TEXT={'type':'string','minLength':1}
def schema(name,value):
 value=json.loads(json.dumps(value,ensure_ascii=False));value['$id']=PREFIX+name;value['$schema']=SCHEMA;value['$comment']='Independent local candidate, not selected public contract, runtime issuance or source-complete evidence.';CANDIDATES[value['$id']]=value;return value
def output(name,value):
 text=json.dumps(value,ensure_ascii=False,indent=2)+'\n';p=HERE/name
 if '--check' in sys.argv:assert p.read_text()==text,('candidate drift',name)
 else:p.write_text(text)

review=read(REVIEW)
for path,sha in review['pins'].items():
 if path.endswith('.json'):read(path,sha)
 else:
  raw=(ROOT/path).read_bytes();assert digest(raw)==sha
  if FROZEN_PINS is not None:assert FROZEN_PINS[path]==sha
  DOCS[path]=(sha,None)
authraw=(ROOT/AUTH).read_bytes()
if FROZEN_PINS is not None:assert digest(authraw)==FROZEN_PINS[AUTH]
DOCS[AUTH]=(digest(authraw),None)
selected=read(U25+'eventAdopt502/618入口仅48事件角色修正设计选择502.json')['entries'][39]
legacy={}
for role,p in selected['selectedFiveSchemaRoles'].items():
 d=read(p['path'],p['sha256']);index(p['path']);legacy[role]={'pin':p,'schema':ptr(d,p['pointer'])}
for mode in ['request','response','event']:
 path=U21+'schemas/engineering.composeDraftBundle.'+mode+'.schema.json';d=read(path);node=d['oneOf'][3];assert node['properties']['schemaVersion']['const']=='u21-engineering-workflow.5';index(path);legacy['native-'+mode]={'pin':pin(path,'/oneOf/3'),'schema':node}
output('旧版五角色与native原件.json',legacy)
# Read exact registry objects, not just the five labels.
formula_registry=read(U21+'formula-group302/公式工程发布正文与七映射角色登记.json')
for p in [formula_registry[k]for k in ['bomBody','bundleContent','formalBom','targetFragment']]+formula_registry['sourceRows']:
 path=U21+p['path'];read(path,p['sha256']);index(path)
customer=read(U21+'customer-confirmation309/工程客户确认四操作精确角色目录.json');roles=customer['checkerRoles'];checker=[]
for entry in roles['unchangedCheckers']:
 entry=deepcopy(entry)
 for p in entry['roles'].values():p['path']=U21+p['path'];read(p['path'],p['sha256']);index(p['path'])
 checker.append(entry)
newroles={}
for p in roles['newRoles']+roles['sourceCodecs']:
 path=U21+p['path'];d=read(path,p['sha256']);index(path)
 if 'engineering_spec_requirements.customer8.' in path:
  role=Path(path).name.split('.')[-3];newroles['parameter' if role=='parameters' else role]={'path':path,'sha256':p['sha256'],'pointer':'','uri':d['$id']}
checker.append({'code':'engineering_spec_requirements','revision':'8-customer','roles':newroles})
assert set(newroles)=={'parameter','capture','comparison','result'},newroles
# New B keeps all original observed inputs. Full independent native role set follows.
b=deepcopy(legacy['native-request']['schema']);b.pop('$id');b['properties']['schemaVersion']={'const':REV};b['properties']['payload']['properties']['bundleContentContractCode']={'const':'engineering.bundle.content.formula.1'};schema('native-B',b)
oldbusiness=read(U21+'chain436/contracts/business.engineering.composeDraftBundle.schema.json')
business=deepcopy(oldbusiness);business.pop('$id');business['properties']['schemaVersion']={'const':KEY+'.business'};business['properties']['wireVersion']={'const':REV};business['properties']['business']['properties']['payload']=deepcopy(b['properties']['payload']);schema('B',business)
formula=read(U21+'formula-group302/engineering.bundle-content.formula.schema.json');formula_id=formula['$id']
schema('T',{'$ref':formula_id})
checker_plan=obj({'contractCode':{'const':'u21-engineering-checker.customer.8'},'revisionCode':{'const':'mixed-formula7-customer8'},'evidenceMode':{'const':'planned'},'roleRegistryDigest':HASH,'revisions':obj({c['code']:{'const':c['revision']}for c in checker})})
schema('checker-plan',checker_plan)
r=deepcopy(legacy['native-response']['schema']);r.pop('$id');r['properties']['schemaVersion']={'const':REV};r['properties']['receipt']['properties']['idempotencyKey']['maxLength']=128
rp=r['properties']['result']['properties'];rp['bundleContentContractCode']={'const':'engineering.bundle.content.formula.1'};rp['checkerSetContractCode']={'const':'u21-engineering-checker.customer.8'};rp['checkerRevisionCode']={'const':'mixed-formula7-customer8'};rp['checkerPlan']=ref('checker-plan');r['properties']['result']['required']+=['checkerPlan'];rp['latestValidationReportId']={'type':'null'};rp['currentSubmissionResolutionId']={'type':'null'};r['properties']['result']['required']+=['latestValidationReportId','currentSubmissionResolutionId'];schema('native-R',r)
e=deepcopy(legacy['native-event']['schema']);e.pop('$id');e['properties']['schemaVersion']={'const':REV};er=e['properties']['result']['properties'];er['bundleContentContractCode']={'const':'engineering.bundle.content.formula.1'};er['checkerSetContractCode']={'const':'u21-engineering-checker.customer.8'};er['checkerRevisionCode']={'const':'mixed-formula7-customer8'};er['checkerPlan']=ref('checker-plan');e['properties']['result']['required']+=['checkerPlan'];schema('native-E',e)
# Only the six non-report outputs can be described as births; no instances emitted.
raw_envelope=obj({'table':TEXT,'modelPointer':TEXT,'canonicalRowBytes':TEXT,'rowDigest':HASH})
member_source=obj({'role':{'enum':['spec','route','bom','quality']},'draftObservation':deepcopy(b['properties']['payload']['properties']['specDraft']),'sourceCommandRevision':raw_envelope,'sourceSchemaRevision':raw_envelope,'draft':raw_envelope,'revision':raw_envelope,'allLines':array(raw_envelope),'allReferences':array(raw_envelope),'decodedBody':{'type':'object'},'sourceState':{'enum':['complete','incomplete']}})
member_source={'oneOf':[obj({**deepcopy(member_source['properties']),'role':{'const':branch['properties']['member']['properties']['role']['const']},'decodedBody':deepcopy(branch['properties']['bodyPayload'])})for branch in formula['properties']['members']['items']['oneOf']]}
program_original=obj({'formulaRevision':raw_envelope,'formulaProgramRevision':raw_envelope,'formulaBindingOriginal':raw_envelope,'compileReportOriginal':raw_envelope,'governanceProfile':raw_envelope,'adoptionAndAuthorityRows':array(raw_envelope,1),'parametersOriginal':raw_envelope,'scopeOriginal':raw_envelope,'bodyArchiveSchemaOriginal':raw_envelope})
program_original['properties'].update({'decodedFormulaRevision':{'$ref':read(U21+'formula-group302/formula_revision.source.schema.json')['$id']},'decodedProgramRevision':{'$ref':read(U21+'formula-group302/formula_program_revision.source.schema.json')['$id']},'decodedGovernanceProfile':{'$ref':read(U21+'formula-group302/formula_governance_profile_revision.source.schema.json')['$id']},'programCaptureOriginal':raw_envelope});program_original['required']=list(program_original['properties'])
schema('source',obj({'candidateSelectionKey':{'const':KEY},'capturedAt':{'type':'string','format':'date-time'},'trustedContext':obj({'tenantId':UUID,'actorId':UUID,'purposeCode':TEXT,'currentAuthorizationRows':array(raw_envelope,1)}),'frozenB':ref('B'),'members':array(member_source,4,4),'primaryDependencyOriginal':raw_envelope,'specOriginal':raw_envelope,'engineeringPolicyOriginal':raw_envelope,'programPremises':array(program_original),'sourceCompleteness':{'enum':['complete','incomplete']},'missingReasons':array(TEXT),'codecConformance':obj({'status':{'enum':['unverified','verified']},'contentCodecProfile':{'const':'q1.engineering.compose.json.local.1'},'receiptCodecProfile':{'const':'mes.command-envelope.1'},'independentConformanceOriginals':array(raw_envelope)})}))
# Amendment 3 is an isolated alias correction, not a newly issued command/URI.
physical_version=deepcopy(b['properties']['payload']['properties']['spec']['properties']['expectedVersion'])
spec_observation=obj({'kind':{'const':'product_spec.physical-observation.local.2'},'table':{'const':'product_spec'},'modelPointer':{'const':'/tables/17'},'physicalVersionColumn':{'const':'row_version'},'projection':obj({'id':UUID,'tenant_id':UUID,'row_version':physical_version}),'frameId':TEXT,'capturedAt':{'type':'string','format':'date-time'}})
source2=CANDIDATES[PREFIX+'source'];source2['properties']['specOriginal']=deepcopy(source2['properties']['specOriginal']);source2['properties'].update({'candidateAmendment':{'const':3},'frameId':TEXT,'specObservation':spec_observation});source2['required']+=['candidateAmendment','frameId','specObservation'];source2['properties']['specOriginal']['properties']['table']={'const':'product_spec'};source2['properties']['specOriginal']['properties']['modelPointer']={'const':'/tables/17'}
def assert_no_alias(node,seen=None):
 if seen is None:seen=set()
 if isinstance(node,(dict,list)):
  assert id(node) not in seen,'shared mutable schema object';seen.add(id(node))
  for value in (node.values() if isinstance(node,dict) else node):assert_no_alias(value,seen)
source2=json.loads(json.dumps(source2,ensure_ascii=False));CANDIDATES[PREFIX+'source']=source2
assert_no_alias(source2)
probe=deepcopy(source2);probe['properties']['specOriginal']['properties']['table']={'const':'MUTATION-PROBE'}
assert probe['properties']['primaryDependencyOriginal']['properties']['table']=={'type':'string','minLength':1}
assert source2['properties']['specOriginal']['properties']['table']=={'const':'product_spec'}
source_schema=CANDIDATES[PREFIX+'source'];source_schema['properties']['members']['allOf']=[{'contains':{'properties':{'role':{'const':r}},'required':['role']},'minContains':1,'maxContains':1}for r in ['spec','route','bom','quality']];source_schema['allOf']=[{'if':{'properties':{'sourceCompleteness':{'const':'complete'},'members':{'contains':{'properties':{'role':{'const':'bom'},'decodedBody':{'properties':{'lines':{'contains':{'properties':{'quantityKind':{'const':'formula'}},'required':['quantityKind']}}},'required':['lines']}},'required':['role','decodedBody']}}},'required':['sourceCompleteness','members']},'then':{'properties':{'programPremises':{'minItems':1}}}}]
schema('guard',obj({'candidateSelectionKey':{'const':KEY},'outcome':{'enum':['eligible','incomplete','rejected']},'checkedPredicates':obj({name:{'enum':['passed','incomplete','failed']}for name in ['four_roles_exact','same_parent_identity','typed_members','current_spec_and_heads','scope_equal','program_originals','member_digest_original_codec','codecs_verified','registered_bindings','complete_source_predicates','current_authorization_period','original_key_frame','no_prior_effect_conflict','formula1_target','planned_checker_set']}),'sourceFrameDigest':HASH,'bindingManifestDigest':HASH,'issues':array(TEXT),'reportCreated':{'const':False},'approvalCreated':{'const':False}}))
guard_schema=CANDIDATES[PREFIX+'guard'];guard_schema['allOf']=[{'if':{'properties':{'outcome':{'const':'eligible'}},'required':['outcome']},'then':{'properties':{'checkedPredicates':{'properties':{k:{'const':'passed'}for k in guard_schema['properties']['checkedPredicates']['properties']}},'issues':{'maxItems':0}}}}]
schema('bindings',obj({'candidateSelectionKey':{'const':KEY},'commandRevisionName':{'const':REV},'actualCommandRevisionOriginal':raw_envelope,'roleSchemaOriginals':obj({role:raw_envelope for role in ['transport','logicalRequest','execution','response','event','native-B','native-R','native-E','B','T','source','guard','bindings','checker-plan']}),'actualContentSchemaOriginal':raw_envelope,'checkerRegistryOriginals':array(raw_envelope,20,20),'actualCodecAdoptionOriginals':array(raw_envelope,1)}))
for role,old in legacy.items():
 if role.startswith('native'):continue
 v=deepcopy(old['schema']);v.pop('$id');v['properties']['schemaVersion']={'const':KEY+'.'+role}
 if role=='logicalRequest':v['properties']['business']=ref('B')
 elif role=='execution':
  v['properties']['actualNativeRequest']=ref('native-B');v['properties']['nativeRequestSchemaUri']={'const':PREFIX+'native-B'};v['properties']['logicalRequestSchemaUri']={'const':PREFIX+'logicalRequest'};v['properties']['responseSchemaUri']={'const':PREFIX+'response'};v['properties']['selectedResultProjectionSchemaUri']={'const':PREFIX+'native-R#/properties/result'}
  v['properties'].update({'source':ref('source'),'guard':ref('guard'),'bindings':ref('bindings')});v['required']+=['source','guard','bindings']
 elif role=='response':
  v['properties']['result']=ref('native-R');rec=v['properties']['receipt']['properties'];rec['requestSchemaVersion']={'const':KEY+'.logicalRequest'};rec['requestSchemaUri']={'const':PREFIX+'logicalRequest'}
 elif role=='event':v=obj({'schemaVersion':{'const':KEY+'.event'},'actionVariantKey':{'const':AV},'commandCode':{'const':'engineering.composeDraftBundle'},'candidateSelectionKey':{'const':KEY},'tenantId':UUID,'actorId':UUID,'nativeEvent':ref('native-E'),'createsSecondBusinessEffect':{'const':False}})
 if role in ['response','event']:
  v['properties']['sourceUsedDescriptor']=obj({'kind':{'const':'private_original_frame_reference'},'ownerDescriptor':TEXT,'sourceFrameDigest':HASH,'bindingManifestDigest':HASH});v['required']+=['sourceUsedDescriptor']
 if role=='execution':
  v['allOf']=[{'if':{'properties':{'source':{'properties':{'sourceCompleteness':{'const':'incomplete'}}}},'required':['source']},'then':{'properties':{'guard':{'properties':{'outcome':{'const':'incomplete'}}}}}},{'if':{'properties':{'source':{'properties':{'codecConformance':{'properties':{'status':{'const':'unverified'}}}}}},'required':['source']},'then':{'properties':{'guard':{'properties':{'outcome':{'const':'incomplete'}}}}}}]
 schema(role,v)
# Explicit on-disk original resource registry; reference edges never fabricate {}.
edges={};visited=set()
def walk(n,path,loc,base):
 key=(path,loc,base)
 if key in visited:return
 visited.add(key)
 if isinstance(n,dict):
  base=n.get('$id',base)
  if '$id'in n:USED[base]=resource(base)
  if '$ref'in n:
   uri,sep,frag=n['$ref'].partition('#');uri=uri or base;targetpath,targetloc,targetroot=resource(uri);fragment=unquote(frag)if sep else'';target=ptr(targetroot,fragment);USED[uri]=(targetpath,targetloc,targetroot)
   edges[(path,loc+'/$ref')]={'from':{'path':path,'pointer':loc+'/$ref'},'ref':n['$ref'],'baseResourceId':base,'resourceId':uri,'to':{'path':targetpath,'pointer':targetloc+fragment}}
   walk(target,targetpath,targetloc+fragment,uri)
  for k,v in n.items():
   if k!='$ref':walk(v,path,loc+'/'+esc(k),base)
 elif isinstance(n,list):
  for i,v in enumerate(n):walk(v,path,loc+'/'+str(i),base)
for uri,n in CANDIDATES.items():walk(n,'@candidate/'+uri.split(':')[-1]+'.schema.json','',uri)
for old in legacy.values():
 n=old['schema'];walk(n,old['pin']['path'],old['pin']['pointer'],n['$id'])
for c in checker:
 for p in c['roles'].values():
  d=read(p['path']);walk(d,p['path'],'',d['$id'])
while True:
 before=len(USED)
 for uri,(path,loc,n)in list(USED.items()):walk(n,path,loc,uri)
 if len(USED)==before:break
for uri,n in CANDIDATES.items():output(uri.split(':')[-1]+'.schema.json',n)
registry=[]
for uri,(path,loc,n)in sorted(USED.items()):registry.append({'uri':uri,'pin':({'path':path,'sha256':digest((json.dumps(n,ensure_ascii=False,indent=2)+'\n').encode()),'pointer':loc}if path.startswith('@candidate')else pin(path,loc))})
output('完整ref注册与边.json',{'resources':registry,'identicalResourceAliases':[{'uri':uri,'pins':[pin(p,l)for p,l,n in RESOURCES.get(uri,[])]}for uri in USED if len(RESOURCES.get(uri,[]))>1],'edges':list(edges.values()),'unresolved':[],'standardValidatorCompile':False,'consumer':'Resolve @candidate names in this folder, original path/pointer from frozen repository bytes. Never map missing resources to {}.'})
output('准确checker整组计划.json',{'contract':'u21-engineering-checker.customer.8','revision':'mixed-formula7-customer8','evidenceMode':'planned','checkerRoles':checker,'reportInstances':[],'algorithmRegisteredOrAdopted':False,'fullRegistrySourcePin':pin(U21+'customer-confirmation309/工程客户确认四操作精确角色目录.json')})
modelpath=next(p for p in review['pins']if p.endswith('model-proposal.json'));model=read(modelpath)
tables={}
for name in ['product_spec','engineering_bundle_revision','engineering_bundle_member','engineering_bundle_control','command_receipt','command_receipt_snapshot','engineering_bundle_active_member','domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference','draft_dependency_snapshot']:
 i,t=next((i,t)for i,t in enumerate(model['tables'])if t['name']==name);tables[name]={'pin':pin(modelpath,'/tables/'+str(i)),'definition':t}
output('161出生字段与约束.json',{'tables':tables,'actualInstances':[],'modelNotModified':True,'transactionInterface':'see 事务与私有回执接口.md'})
# Verify all read inputs remain byte-identical throughout the generation.
for p,(sha,_)in DOCS.items():assert digest((ROOT/p).read_bytes())==sha,('input changed during build',p)
frozen={'scope':'read source pins, not runtime registration or acceptance','pins':{p:s for p,(s,_)in sorted(DOCS.items())},'sourceCount':len(DOCS)}
if FROZEN_PINS is None:output('冻结原源.json',frozen)
else:assert frozen['pins']==FROZEN_PINS,'source set drift'
output('候选选择与差异manifest.json',{'candidateSelectionKey':KEY,'candidateAmendment':3,'amendsReadOnlyPackage':'完整候选-修订2','commandRevisionName':REV,'unit':'UNIT515-4cd527a897c3902b39cf12a0','av':AV,'adopted':False,'runtimeRegistered':False,'writerImplemented':False,'originalSelectionChanged':False,'oldVersion':'u21-engineering-workflow.5','newContent':'engineering.bundle.content.formula.1','newCheckerPlan':{'four':'7-formula','spec_requirements':'8-customer','mode':'planned'},'newRoles':sorted(uri for uri in CANDIDATES),'sourceCount':len(DOCS),'resourceCount':len(USED),'refCount':len(edges),'birthGate':'requires verified complete original members/program premises, codec conformance and root interface adoption; these are not instantiated in this design package','unresolvedNonRef':['exact canonical-json-v1 and mes.command-envelope.1 compatibility/adoption proof','independent program/governance/adoption/parameter originals','actual registered command/content/role revisions and source-owner implementations','Q2 writer transaction, owner isolation and browser evidence']})
print(json.dumps({'candidateOnly':True,'sources':len(DOCS),'resources':len(USED),'refs':len(edges),'schemas':len(CANDIDATES),'runtimeAccepted':False},ensure_ascii=False))
