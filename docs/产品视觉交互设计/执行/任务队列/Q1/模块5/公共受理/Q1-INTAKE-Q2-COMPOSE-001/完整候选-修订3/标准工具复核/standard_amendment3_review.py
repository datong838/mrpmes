"""Separate Q2 candidate standard-engine group. Reads candidate; never changes it."""
from pathlib import Path
from copy import deepcopy
from urllib.parse import unquote
import ast,collections,hashlib,json,subprocess,sys
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
CAND=HERE.parent
TOOL=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具'
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
sha=lambda b:hashlib.sha256(b).hexdigest();load=lambda p:json.loads(p.read_text())
registration=load(CAND/'完整ref注册与边.json');source_pins=load(CAND/'冻结原源.json')['pins'];docs={};records=[]
inputs={str((CAND/n).relative_to(ROOT)):sha((CAND/n).read_bytes())for n in ['完整ref注册与边.json','候选选择与差异manifest.json','冻结原源.json','非spec原件槽教学计划.json','physical-spec教学原包.json']}
for p in CAND.glob('*.schema.json'):inputs[str(p.relative_to(ROOT))]=sha(p.read_bytes())
inputs[str((TOOL/'standard_review.py').relative_to(ROOT))]=sha((TOOL/'standard_review.py').read_bytes())
inputfile=HERE/'修订3完整标准复核输入SHA.json'
if inputfile.exists():assert load(inputfile)==inputs,'Q2/tool input changed; version evidence explicitly'
else:inputfile.write_text(json.dumps(inputs,ensure_ascii=False,indent=2)+'\n')

def ptr(node,p):
 assert p==''or p.startswith('/')
 for k in p.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');node=node[int(k)]if isinstance(node,list)else node[k]
 return node

def file(path):
 if path not in docs:
  p=CAND/path[11:]if path.startswith('@candidate/')else ROOT/path;b=p.read_bytes()
  if not path.startswith('@candidate/'):assert sha(b)==source_pins[path]
  docs[path]=(sha(b),json.loads(b))
 return docs[path][1]

def dialect(path,pointer):
 n=file(path);found=(n.get('$schema'),'')if isinstance(n,dict)and isinstance(n.get('$schema'),str)else None;loc=''
 for part in pointer.split('/')[1:]:
  k=part.replace('~1','/').replace('~0','~');n=n[int(k)]if isinstance(n,list)else n[k];loc+='/'+part
  if isinstance(n,dict)and isinstance(n.get('$schema'),str):found=(n['$schema'],loc)
 if found is None:return {'known':False,'reason':'no explicit declaration or ancestor; no default'}
 cls=validators.validator_for({'$schema':found[0]},default=None)
 return {'known':cls is not None,'uri':found[0],'declaration':{'path':path,'pointer':found[1]+'/$schema'},'baseClass':cls.__name__ if cls else None}

# Import only reviewed bridge/helper definitions, not the main script's I/O/run.
helper=TOOL/'standard_review.py';tree=ast.parse(helper.read_text());names={'NodeBridge','node_pattern','brief'}
selected=ast.Module(body=[n for n in tree.body if isinstance(n,(ast.ClassDef,ast.FunctionDef))and n.name in names],type_ignores=[])
exec(compile(selected,str(helper),'exec'),globals())
FC=FormatChecker(formats=['uuid','date','date-time']);native={}
for item in registration['resources']:
 pin=item['pin'];root=file(pin['path']);assert docs[pin['path']][0]==pin['sha256'];node=ptr(root,pin['pointer']);assert node['$id']==item['uri'];d=dialect(pin['path'],pin['pointer']);r={'uri':item['uri'],'pin':pin,'dialect':d,'schema':node}
 if d['known']:
  cls=validators.validator_for({'$schema':d['uri']},default=None);native[d['uri']]=cls
  try:cls.check_schema(node,format_checker=FC);r['nativeCheckSchema']={'passed':True}
  except Exception as e:r['nativeCheckSchema']={'passed':False,'error':brief(e)}
 else:r['nativeCheckSchema']={'passed':False,'skipped':True}
 records.append(r)
(HERE/'修订3原引擎check_schema原结果.json').write_text(json.dumps([{k:v for k,v in r.items()if k!='schema'}for r in records],ensure_ascii=False,indent=2)+'\n')
BRIDGE=NodeBridge();pattern_classes=collections.Counter();bridged={}
for version,cls in list(validators._VALIDATORS.items()):
 if version.startswith('tool-node-'):continue
 ext=validators.extend(cls,{'pattern':node_pattern});ext.__name__='NodeECMA_'+cls.__name__;validators.validates('tool-node-'+version)(ext)
 for uri,c in native.items():
  if c is cls:bridged[uri]=ext
attempts=[]
def deny(uri):attempts.append(uri);raise RuntimeError('implicit retrieval denied')
registry=Registry(retrieve=deny)
for r in records:
 if r['dialect']['known']:registry=registry.with_resource(r['uri'],Resource(r['schema'],specification_with(r['dialect']['uri'])))
byuri={r['uri']:r for r in records};constructors=[];syntax={}
for r in records:
 data={k:v for k,v in r.items()if k!='schema'}
 if r['dialect']['known']:
  cls=bridged[r['dialect']['uri']]
  try:cls.check_schema(r['schema'],format_checker=FC);data['bridgedCheckSchema']={'passed':True}
  except Exception as e:data['bridgedCheckSchema']={'passed':False,'error':brief(e)}
  try:cls(r['schema'],registry=registry,format_checker=FC);data['constructed']=True
  except Exception as e:data['constructed']=False;data['constructorError']=brief(e)
 else:data['constructed']=False
 constructors.append(data)
 def collect(n):
  if isinstance(n,dict):
   if isinstance(n.get('pattern'),str):syntax[n['pattern']]=BRIDGE.test(n['pattern'],syntax=True)
   for v in n.values():collect(v)
  elif isinstance(n,list):
   for v in n:collect(v)
 collect(r['schema'])
failures=[]
for edge in registration['edges']:
 try:
  got=registry.resolver(edge['baseResourceId']).lookup(edge['ref']).contents;expected=ptr(file(edge['to']['path']),edge['to']['pointer']);assert json.dumps(got,sort_keys=True)==json.dumps(expected,sort_keys=True)
 except Exception as e:failures.append({'edge':edge,'error':brief(e)})
# A real referenced original descendant with its own $schema must not lose bridge.
probe_uri='urn:tool:q2:deep-ecma';probe={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':probe_uri,'type':'string','pattern':'^[1-9][0-9]*$'}
probe_registry=registry.with_resource(probe_uri,Resource(probe,specification_with(probe['$schema'])))
probe_validator=bridged[probe['$schema']]({'$ref':probe_uri},registry=probe_registry,format_checker=FC)
bridge_witness={'positive':probe_validator.is_valid('9'),'trailingLFRejected':not probe_validator.is_valid('9\n'),'evolvedClass':type(probe_validator.evolve(schema=probe)).__name__};assert bridge_witness['positive']and bridge_witness['trailingLFRejected']

u='11111111-1111-4111-8111-111111111111';h='a'*64;cases=[];fixtures=[]
def sample_merge(a,b):
 result=deepcopy(a)
 for k,v in b.items():
  if k in result and isinstance(result[k],dict) and isinstance(v,dict):result[k]=sample_merge(result[k],v)
  elif k=='required':result[k]=list(dict.fromkeys(result.get(k,[])+v))
  else:result[k]=deepcopy(v)
 return result
def sample(s,key=''):
 # This constructs teaching data only; actual validation remains the full standard engine.
 for op in ['anyOf','oneOf']:
  if op in s and ('type'in s or 'properties'in s):return sample(sample_merge({k:v for k,v in s.items()if k!=op},s[op][0]),key)
 if '$ref'in s:
  name,sep,frag=s['$ref'].partition('#');assert name in byuri;return sample(ptr(byuri[name]['schema'],unquote(frag)if sep else''),key)
 if 'const'in s:return deepcopy(s['const'])
 if 'enum'in s:return deepcopy(s['enum'][0])
 if 'anyOf'in s:return sample(s['anyOf'][0],key)
 if 'oneOf'in s:return sample(s['oneOf'][0],key)
 t=s.get('type')
 if t=='object':return {k:sample(s['properties'][k],k)for k in s.get('required',[])}
 if t=='array':return [sample(s['items'],key)for _ in range(s.get('minItems',0))]
 if t=='boolean':return key=='isDefault'
 if t=='null':return None
 if t in ['integer','number']:return s.get('minimum',1)
 if s.get('format')=='uuid':return u
 if s.get('format')=='date':return '2026-10-27'
 if s.get('format')=='date-time':return '2026-10-27T03:00:00.000000Z'
 if 'pattern'in s:return h if '64'in s['pattern']else'1'
 return 'teaching-only'[:s.get('maxLength',13)]
def run(name,uri,value,expected):
 r=byuri[uri];cls=bridged[r['dialect']['uri']];v=cls(r['schema'],registry=registry,format_checker=FC)
 try:
  errors=[]
  for e in v.iter_errors(value):
   errors.append(brief(e))
   if len(errors)==3:break
  actual=not errors;case={'name':name,'uri':uri,'expectedValid':expected,'actualValid':actual,'matchedExpectation':actual is expected,'errors':errors}
 except Exception as e:case={'name':name,'uri':uri,'expectedValid':expected,'actualValid':None,'matchedExpectation':False,'error':brief(e)}
 cases.append(case);fixtures.append({'name':name,'uri':uri,'value':value,'teachingOnly':True,'realBusinessInstance':False})
prefix='urn:mrpmes:local:compose-formula:1:'
for role in ['native-B','native-R','native-E']:
 uri=prefix+role;s=sample(byuri[uri]['schema']);run(role+' teaching positive, no real births',uri,s,True)
 bad=deepcopy(s);bad['schemaVersion']='u21-engineering-workflow.5';run(role+' old revision rejected by new',uri,bad,False)
 bad=deepcopy(s);bad['extra']=True;run(role+' closed extra key',uri,bad,False)
 if role in ['native-R','native-E']:
  bad=deepcopy(s);bad['result']['checkerEvidenceMode']='report_created';run(role+' planned cannot become report_created',uri,bad,False)
 if role=='native-B':
  bad=deepcopy(s);bad['payload']['spec']['expectedVersion']='1\n';run('nativeB LF bigint rejected',uri,bad,False)
# New physical projection shape checks are separate from the resolver's joins.
obs_schema=byuri[prefix+'source']['schema']['properties']['specObservation']
obs_validator=bridged[byuri[prefix+'source']['dialect']['uri']](obs_schema,registry=registry,format_checker=FC)
field_fixtures=load(CAND/'physical-spec教学原包.json')['fixtures'];positive=field_fixtures[0]['source']['specObservation']
projection_cases=[]
def projection(name,value,expected):
 errors=list(obs_validator.iter_errors(value));actual=not errors;projection_cases.append({'name':name,'expectedValid':expected,'actualValid':actual,'matchedExpectation':actual is expected,'errors':[brief(e)for e in errors[:2]],'teachingOnly':True,'physicalVersionCodepoints':[ord(c)for c in value.get('projection',{}).get('row_version','')]});assert actual is expected,name
projection('actual physical row_version big integer string',positive,True)
wrong=deepcopy(positive);wrong['projection']['version']=wrong['projection'].pop('row_version');projection('DTO version cannot replace row_version',wrong,False)
wrong=deepcopy(positive);wrong['physicalVersionColumn']='version';projection('wrong physical column literal',wrong,False)
wrong=deepcopy(positive);wrong['projection']['row_version']='1'+chr(10);projection('physical bigint trailing LF',wrong,False)
wrong=deepcopy(positive);wrong['projection']['row_version']='9223372036854775807';projection('max BIGINT stays string',wrong,True)
wrong=deepcopy(positive);wrong['projection']['tenant_id']='22222222-2222-4222-8222-222222222222';projection('other tenant is shape-valid but resolver must reject',wrong,True)
wrong=deepcopy(positive);wrong['frameId']='TEACHING-OLD-FRAME';projection('old frame label is shape-valid but resolver must reject',wrong,True)
assert byuri[prefix+'source']['schema']['properties']['candidateAmendment']=={'const':3}
# Non-spec metadata envelope checks are shape-only, separate from observation joins.
model_path=next(x for x in source_pins if x.endswith('model-proposal.json'));model=file(model_path);table_indices={t['name']:i for i,t in enumerate(model['tables'])}
envelope_cases=[];source_record=byuri[prefix+'source'];source_cls=bridged[source_record['dialect']['uri']];old_source=load(CAND.parent/'完整候选-修订2/source.schema.json')
for c in load(CAND/'非spec原件槽教学计划.json')['cases']:
 table=c['table'];assert table in table_indices;pointer='/tables/'+str(table_indices[table]);value={'table':table,'modelPointer':pointer,'canonicalRowBytes':'{}','rowDigest':'a'*64}
 sub=ptr(source_record['schema'],c['sourcePointer']);old_sub=ptr(old_source,c['sourcePointer']);new_valid=source_cls(sub,registry=registry,format_checker=FC).is_valid(value);old_valid=source_cls(old_sub,registry=registry,format_checker=FC).is_valid(value)
 assert new_valid and not old_valid,c
 envelope_cases.append({**c,'modelPin':{'path':model_path,'sha256':source_pins[model_path],'pointer':pointer},'input':value,'amendment2Valid':old_valid,'amendment3Valid':new_valid,'expected':True,'matchedExpectation':True})
spec_shape=source_record['schema']['properties']['specOriginal'];spec_validator=source_cls(spec_shape,registry=registry,format_checker=FC);spec_controls=[]
for label,table,pointer,expected in [('correct spec envelope','product_spec','/tables/17',True),('wrong actual table','draft_dependency_snapshot','/tables/17',False),('wrong actual pointer','product_spec','/tables/280',False),('both wrong','access_role_assignment','/tables/766',False)]:
 value={'table':table,'modelPointer':pointer,'canonicalRowBytes':'{}','rowDigest':'a'*64};actual=spec_validator.is_valid(value);assert actual is expected;spec_controls.append({'name':label,'input':value,'expected':expected,'actual':actual,'matchedExpectation':True})
# Full source teaching shape has four distinct real-role branches. It remains incomplete.
full_source=sample(source_record['schema']);full_source['members']=[sample(branch)for branch in source_record['schema']['properties']['members']['items']['oneOf']];full_source['sourceCompleteness']='incomplete';full_source['missingReasons']=['TEACHING: no actual source owner, issuer, codec or program qualifications'];full_source['programPremises']=[sample(source_record['schema']['properties']['programPremises']['items'])]
full_source['codecConformance']['status']='unverified'
def set_schema_path(instance,p,value):
 parts=p.split('/')[1:];n=instance;i=0
 while i<len(parts):
  if parts[i]=='properties':
   key=parts[i+1];i+=2
   if i==len(parts):n[key]=deepcopy(value);return
   n=n[key]
  elif parts[i]=='items':
   if not n:n.append({})
   if i+1==len(parts):n[0]=deepcopy(value);return
   n=n[0];i+=1
  else:raise AssertionError(parts[i])
for c in envelope_cases:set_schema_path(full_source,c['sourcePointer'],c['input'])
run('full source teaching incomplete with all14 genuine table metadata representatives',prefix+'source',full_source,True)
for key in ['table','modelPointer']:
 bad=deepcopy(full_source);bad['specOriginal'][key]='wrong';run('full source rejects wrong spec '+key,prefix+'source',bad,False)
source_audit=[]
for source_path,expected in source_pins.items():
 actual=sha((ROOT/source_path).read_bytes());assert actual==expected;source_audit.append({'path':source_path,'sha256':actual,'matched':True})
for path,digest in inputs.items():assert sha((ROOT/path).read_bytes())==digest
report={'scope':'Q2 separate standard-engine meta/constructor/local registry review and tutorial native fixtures only','helperDefinitionsSHA':sha(ast.unparse(selected).encode()),'toolPins':{'script':sha(Path(__file__).read_bytes()),'bridgeHelper':sha(helper.read_bytes()),'bridgeNode':sha((HERE/'node-pattern-bridge.mjs').read_bytes())},'formatsEnabled':sorted(FC.checkers),'schemaChecks':constructors,'regexSyntax':{'patterns':len(syntax),'invalid':[{'pattern':p,'result':r}for p,r in syntax.items()if not r['ok']]},'referenceLookup':{'count':len(registration['edges']),'passed':len(registration['edges'])-len(failures),'failures':failures},'implicitRetrieveAttempts':attempts,'bridgeWitness':bridge_witness,'patternClasses':dict(pattern_classes),'cases':cases,'candidateAmendment':3,'nonSpecEnvelopeCases':envelope_cases,'specEnvelopeControls':spec_controls,'physicalProjectionCases':projection_cases,'allOriginalSourceSHA':source_audit,'summary':{'resources':len(records),'candidateSchemaFiles':len(list(CAND.glob('*.schema.json'))),'nativeCheckSchemaRed':sum(not x['nativeCheckSchema'].get('passed')for x in records),'constructorsFailed':sum(not x['constructed']for x in constructors),'referenceLookupFailures':len(failures),'fixtureCases':len(cases),'fixtureExpectationFailures':sum(not x['matchedExpectation']for x in cases),'nonSpecEnvelopeCases':len(envelope_cases),'specEnvelopeControls':len(spec_controls),'physicalProjectionCases':len(projection_cases),'physicalProjectionFailures':sum(not x['matchedExpectation']for x in projection_cases)},'runtimeAdopted':False,'codecCompatibilityProven':False,'sourceComplete':False,'reportAuthorized':False,'realBusinessInstancesCreated':False,'limitations':['standard construction is not eager compile','standard Schema shape tests do not establish four actual members, true program originals, codec conformance or same-parent writer effects','NodeECMA extension retained by explicit isolated process dialect registration; not native Python regex conformance','original/candidate schema and source files remain unchanged']}
(HERE/'修订3标准引擎复核结果.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');(HERE/'修订3教学实例原包.json').write_text(json.dumps({'teachingOnly':True,'fixtures':fixtures},ensure_ascii=False,indent=2)+'\n');BRIDGE.close();print(json.dumps(report['summary'],ensure_ascii=False))
