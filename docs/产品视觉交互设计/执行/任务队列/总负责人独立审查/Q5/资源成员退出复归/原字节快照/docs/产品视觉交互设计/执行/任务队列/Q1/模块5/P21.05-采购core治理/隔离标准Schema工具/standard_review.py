"""Isolated standard JSON Schema review plus explicit Node ECMA pattern extension.

No automatic network retrieval. Original source check_schema reds are recorded,
never fixed. check_schema / constructor / reference lookup / fixtures are separate.
"""
from pathlib import Path
from copy import deepcopy
from urllib.parse import unquote
import hashlib,importlib.metadata,inspect,json,platform,subprocess,sys,collections
import jsonschema
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with

HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
DOMAIN=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance'
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
sha=lambda b:hashlib.sha256(b).hexdigest()
load=lambda p:json.loads(p.read_text())
FC=FormatChecker(formats=['uuid','date','date-time'])
GROUPS={'coreDraft':load(DOMAIN/'coreDraftCatalog.json'),'purchase':load(DOMAIN/'corePurchaseContractCatalog.json'),'candidates':load(DOMAIN/'corePurchaseCheckerCatalog.json')}
rawdocs={};inputs={}
for name,file in [('coreDraft','coreDraftCatalog.json'),('purchase','corePurchaseContractCatalog.json'),('candidates','corePurchaseCheckerCatalog.json')]:inputs[str((DOMAIN/file).relative_to(ROOT))]=sha((DOMAIN/file).read_bytes())
for name in ['requirements-hashed.txt','官方包版本与wheel摘要.json']:inputs[str((HERE/name).relative_to(ROOT))]=sha((HERE/name).read_bytes())
input_path=HERE/'标准复核输入SHA.json'
if input_path.exists():assert load(input_path)==inputs,'frozen input changed; preserve this run and explicitly version new evidence'
else:input_path.write_text(json.dumps(inputs,ensure_ascii=False,indent=2)+'\n')


def pointer(n,p):
 assert p==''or p.startswith('/'),p
 for k in p.split('/')[1:]:
  k=k.replace('~1','/').replace('~0','~');n=n[int(k)]if isinstance(n,list)else n[k]
 return n

def read_original(pin):
 path=pin['path']
 if path not in rawdocs:
  b=(ROOT/path).read_bytes();rawdocs[path]=(sha(b),json.loads(b))
 assert rawdocs[path][0]==pin['sha256'],('source SHA changed',path)
 return pointer(rawdocs[path][1],pin.get('pointer',''))

def dialect(pin):
 read_original(pin);node=rawdocs[pin['path']][1];location='';found=None
 if isinstance(node,dict)and isinstance(node.get('$schema'),str):found=(node['$schema'],'')
 for part in pin.get('pointer','').split('/')[1:]:
  key=part.replace('~1','/').replace('~0','~');node=node[int(key)]if isinstance(node,list)else node[key];location+='/'+part
  if isinstance(node,dict)and isinstance(node.get('$schema'),str):found=(node['$schema'],location)
 if found is None:return {'known':False,'reason':'no $schema on resource or original-pin ancestors','pin':pin}
 cls=validators.validator_for({'$schema':found[0]},default=None)
 if cls is None:return {'known':False,'reason':'declared dialect not supported, no fallback','uri':found[0],'pin':pin}
 return {'known':True,'uri':found[0],'declarationPin':{**pin,'pointer':found[1]+'/$schema'},'validator':cls.__name__}

def brief(error):
 return {'kind':type(error).__name__,'message':str(getattr(error,'message',str(error)))[:600],
         'path':list(getattr(error,'path',[])),'schemaPath':list(getattr(error,'schema_path',[]))}

records=[];resources_by_group=collections.defaultdict(list);roots={};native_classes={}
def add(group,label,schema,pin,resource=False):
 original=read_original(pin);assert json.dumps(original,sort_keys=True)==json.dumps(schema,sort_keys=True),('catalog not exact source',label)
 d=dialect(pin);entry={'group':group,'label':label,'pin':pin,'dialect':d,'schema':schema}
 if d['known']:
  base=validators.validator_for({'$schema':d['uri']},default=None);native_classes[d['uri']]=base
  try:base.check_schema(schema,format_checker=FC);status={'passed':True,'metaFormats':['uuid','date','date-time']}
  except Exception as e:status={'passed':False,'error':brief(e)}
 else:status={'passed':False,'skipped':True,'reason':d['reason']}
 entry['nativeCheckSchema']=status;records.append(entry)
 if resource:resources_by_group[group].append(entry)
 else:roots[(group,label)]=entry
 return entry
for group in ['coreDraft','purchase']:
 cat=GROUPS[group]
 for pin in cat['sourcePins']:read_original(pin)
 for i,r in enumerate(cat['schemaResources']):add(group,'resource:'+r['schema']['$id'],r['schema'],r['pin'],True)
 for row in cat['entries']:
  code=row['identity']['commandCode']
  if group=='coreDraft':
   add(group,code+':B',row['B'],row['requestPin']);add(group,code+':R',row['R'],row['responsePin'])
  else:
   add(group,code+':B',row['B'],row['businessPin'])
   for role,schema in row['fiveRoleSchemas'].items():add(group,code+':'+role,schema,row['fiveRolePins'][role])
for key,obj in GROUPS['candidates']['inputs'].items():
 if key.endswith('.schema.json'):add('candidates',key,obj['value'],obj['pin'])
# Preserve unextended standard meta-schema failures before process-local registration.
meta_before=[{k:v for k,v in r.items()if k!='schema'}for r in records]
(HERE/'原引擎check_schema原结果.json').write_text(json.dumps(meta_before,ensure_ascii=False,indent=2)+'\n')

class NodeBridge:
 def __init__(self):
  self.process=subprocess.Popen([NODE,str(HERE/'node-pattern-bridge.mjs')],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,bufsize=1)
  self.cache={};self.calls=0
 def test(self,pattern,value=None,syntax=False):
  key=(pattern,value,syntax)
  if key not in self.cache:
   self.process.stdin.write(json.dumps({'pattern':pattern,'value':value,'syntaxOnly':syntax},ensure_ascii=False)+'\n');self.process.stdin.flush()
   line=self.process.stdout.readline();assert line,'Node regex bridge terminated'
   self.cache[key]=json.loads(line);self.calls+=1
  return self.cache[key]
 def close(self):
  self.process.stdin.close();self.process.wait(timeout=10)
BRIDGE=NodeBridge();pattern_classes=collections.Counter()
def node_pattern(validator,pattern,instance,schema):
 if not validator.is_type(instance,'string'):return
 pattern_classes[type(validator).__name__]+=1
 result=BRIDGE.test(pattern,instance)
 if not result['ok']:yield exceptions.ValidationError('Invalid ECMAScript Unicode pattern: '+result['error'])
 elif not result['matched']:yield exceptions.ValidationError('ECMAScript Unicode pattern did not match')

FC=FormatChecker(formats=['uuid','date','date-time'])
retrievals=[]
def no_retrieve(uri):
 retrievals.append(uri)
 raise RuntimeError('network/local implicit retrieval disabled: '+uri)

def registry_for(group):
 registry=Registry(retrieve=no_retrieve)
 for r in resources_by_group[group]:
  if r['dialect']['known']:
   registry=registry.with_resource(r['schema']['$id'],Resource(r['schema'],specification_with(r['dialect']['uri'])))
 return registry
REG={group:registry_for(group)for group in ['coreDraft','purchase']}
REG['candidates']=Registry(retrieve=no_retrieve)
# Witness the known evolve pitfall before overwriting dialect mappings.
base=jsonschema.Draft202012Validator
naive=validators.extend(base,{'pattern':node_pattern})
naive_probe_resource={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'urn:tool:ecma-evolve-probe','type':'string','pattern':'^[1-9][0-9]*$'}
probe_registry=Registry(retrieve=no_retrieve).with_resource(naive_probe_resource['$id'],Resource(naive_probe_resource,specification_with(naive_probe_resource['$schema'])))
probe_schema={'$ref':naive_probe_resource['$id']}
naive_evolved=naive(probe_schema,registry=probe_registry)
witness={'probeScope':'toy string, no business original','naiveRootClass':type(naive_evolved).__name__,
         'naiveEvolvedClass':type(naive_evolved.evolve(schema=naive_probe_resource)).__name__,
         'naiveDeepRefTrailingLFValid':naive_evolved.is_valid('9\n')}
# Register every recognized dialect *only inside this short-lived evidence process*.
# Otherwise evolve($schema) selects the unextended base class and reverts to re.
bridged={}
for version,klass in list(validators._VALIDATORS.items()):
 if version.startswith('tool-node-'):continue
 extended=validators.extend(klass,{'pattern':node_pattern})
 extended.__name__='NodeECMA_'+klass.__name__
 validators.validates('tool-node-'+version)(extended)
 for uri,baseclass in native_classes.items():
  if baseclass is klass:bridged[uri]=extended
bridge_probe=bridged['https://json-schema.org/draft/2020-12/schema'](probe_schema,registry=probe_registry)
witness.update({'bridgedEvolvedClass':type(bridge_probe.evolve(schema=naive_probe_resource)).__name__,
                'bridgedDeepRefTrailingLFValid':bridge_probe.is_valid('9\n'),
                'bridgePositiveValid':bridge_probe.is_valid('9')})
assert witness['naiveDeepRefTrailingLFValid']is True and witness['bridgedDeepRefTrailingLFValid']is False and witness['bridgePositiveValid']is True,witness
(HERE/'evolve与深ref正则桥见证.json').write_text(json.dumps(witness,ensure_ascii=False,indent=2)+'\n')
# Standard constructor and meta-schema check are distinct from eager compilation:
# jsonschema resolves refs lazily, so all original refs are looked up separately.
engine_checks=[];pattern_syntax={};schema_cache={}
for r in records:
 d=r['dialect'];item={'group':r['group'],'label':r['label'],'pin':r['pin'],'dialect':d,'nativeCheckSchema':r['nativeCheckSchema']}
 if d['known']:
  cls=bridged[d['uri']]
  try:cls.check_schema(r['schema'],format_checker=FC);item['bridgedCheckSchema']={'passed':True,'metaFormats':'only uuid/date/date-time; ECMA pattern syntax audited separately'}
  except Exception as e:item['bridgedCheckSchema']={'passed':False,'error':brief(e)}
  try:schema_cache[(r['group'],r['label'])]=cls(r['schema'],registry=REG[r['group']],format_checker=FC);item['validatorConstructed']=True
  except Exception as e:item['validatorConstructed']=False;item['constructorError']=brief(e)
 else:item.update({'validatorConstructed':False,'bridgedCheckSchema':{'skipped':True}})
 engine_checks.append(item)
 def patterns(node):
  if isinstance(node,dict):
   if isinstance(node.get('pattern'),str):pattern_syntax[node['pattern']]=BRIDGE.test(node['pattern'],syntax=True)
   for v in node.values():patterns(v)
  elif isinstance(node,list):
   for v in node:patterns(v)
 patterns(r['schema'])
lookup_reports=[]
for group in ['coreDraft','purchase']:
 failures=[];count=0
 for edge in GROUPS[group]['referenceClosure']['resolvedEdges']:
  count+=1
  # Resolve against the exact original resource base; target pin checked again.
  base_uri=edge.get('baseResourceId')or edge['resourceId']
  try:
   resolved=REG[group].resolver(base_uri).lookup(edge['ref'])
   target=read_original(edge['to'])
   assert json.dumps(resolved.contents,sort_keys=True)==json.dumps(target,sort_keys=True),'lookup not target original'
  except Exception as e:failures.append({'edge':edge,'error':brief(e)})
 lookup_reports.append({'group':group,'actualLookups':count,'passed':count-len(failures),'failures':failures})

cases=[];fixtures=[]
def run(group,label,value,expected,name,formats=True):
 entry=roots[(group,label)];d=entry['dialect']
 if not d['known']:
  cases.append({'name':name,'group':group,'schema':label,'skipped':True,'reason':d['reason']});return
 validator=bridged[d['uri']](entry['schema'],registry=REG[group],format_checker=FC if formats else None)
 try:
  errors=[]
  # Keep finite result output; validation may traverse many oneOf typed variants.
  for err in validator.iter_errors(value):
   errors.append(brief(err))
   if len(errors)==3:break
  actual=not errors
  case={'name':name,'group':group,'schema':label,'formatChecking':formats,'expectedValid':expected,'actualValid':actual,'matchedExpectation':actual is expected,'errors':errors}
 except Exception as e:case={'name':name,'group':group,'schema':label,'formatChecking':formats,'expectedValid':expected,'actualValid':None,'matchedExpectation':False,'runtimeError':brief(e)}
 cases.append(case);fixtures.append({'name':name,'group':group,'schema':label,'value':value,'teachingOnly':True,'businessOriginal':False})
 return case
u='11111111-1111-4111-8111-111111111111';v='22222222-2222-4222-8222-222222222222';t='2026-10-27T03:00:00Z';h='a'*64
ref={'id':u,'expectedVersion':'1'}
headers={'schemaVersion':'u21-core.1.native464','idempotencyKey':'TOOL-TEACHING-1','businessDate':'2026-10-27','reason':'Teaching only; no issuer or source authority'}
payloads=[{'draft':ref,'draftRevisionId':u,'targetCommandRevisionId':u,'validationPolicyRevisionId':u},
 {'draftType':'purchase.request','draft':ref,'contentDigest':h,'intendedCommand':'purchase.submitRequestDraft','dependencySnapshotId':u,'workflowPolicyRevisionId':u,'validationReportId':u},
 {'approvalRequest':ref,'draftId':u,'contentDigest':h,'decision':'approve','decisionEvidenceRevisionIds':[v],'resolutionReason':'teaching independent-review shape','validationReportId':u},
 {'draftType':'purchase.request','draft':ref,'resolutionReason':'teaching withdrawal','approvalRequest':ref},
 {'draftType':'purchase.request','draft':ref,'resolutionReason':'teaching cancellation'}]
results=[{'validationReportId':u,'draftRevisionId':u,'dependencySnapshotId':u,'contentDigest':h,'outcome':'passed','completedAt':t,'expiresAt':'2026-10-28T03:00:00Z'},
 {'draftId':u,'approvalRequestId':u,'state':'pending'},
 {'approvalRequestId':u,'decision':'approved','approvalId':u,'resolutionEventId':v},
 {'draftId':u,'resolutionEventId':v,'state':'draft'},
 {'draftId':u,'resolutionEventId':v,'state':'cancelled'}]
core_instances=[]
for i,row in enumerate(GROUPS['coreDraft']['entries']):
 code=row['identity']['commandCode'];b={**headers,'payload':deepcopy(payloads[i])}
 receipt={'receiptId':u,'commandCode':code,'idempotencyKey':'TOOL-TEACHING-1','resultKind':['validated','requested','recorded','recorded','recorded'][i],'completedAt':t,'replayed':False,'affectedObjects':[{'objectType':'tenant','objectKey':{'id':u},'versionKind':'physical_column','version':'1','versionColumn':'row_version'}]}
 r={'status':'completed','receipt':receipt,'result':deepcopy(results[i])};core_instances.append((code,b,r))
 run('coreDraft',code+':B',b,True,code+' B positive');run('coreDraft',code+':R',r,True,code+' R positive')
 bad=deepcopy(b);bad['payload']['unexpected']=True;run('coreDraft',code+':B',bad,False,code+' B closed unknown')
 bad=deepcopy(r);bad['receipt']['affectedObjects'][0]['version']='0';run('coreDraft',code+':R',bad,False,code+' R deep resource version zero')
 bad=deepcopy(r);bad['receipt']['affectedObjects'][0]['objectType']='made.up';run('coreDraft',code+':R',bad,False,code+' R deep resource unknown object type')
 bad=deepcopy(r);bad['receipt']['affectedObjects'][0]['version']='1\n';case=run('coreDraft',code+':R',bad,False,code+' R deep $schema resource trailing LF')
 assert case['actualValid']is False,case
# Original full-schema format on/off controls.
code,b,r=core_instances[0]
for field,badvalue,location in [('uuid','not-a-uuid','uuid'),('date','2026-02-30','date'),('date-time','2026-02-30T03:00:00Z','date-time')]:
 if location=='uuid':bad=deepcopy(b);bad['payload']['draft']['id']=badvalue;label=code+':B'
 elif location=='date':bad=deepcopy(b);bad['businessDate']=badvalue;label=code+':B'
 else:bad=deepcopy(r);bad['result']['completedAt']=badvalue;label=code+':R'
 run('coreDraft',label,bad,True,'original '+field+' without format checks',False);run('coreDraft',label,bad,False,'original '+field+' with format checks',True)
# Three original 475 business schemas, no author records promoted to raw source.
line={'clientLineKey':'LINE-1','item':ref,'purpose':'production','quantity':{'value':'2','uomId':u},'neededOn':'2026-10-30','productionOrder':ref,'currencyCode':'CNY','requestedPriceUomId':None}
body={'businessDate':'2026-10-27','reason':'Teaching only','payload':{'site':ref,'requestedOn':'2026-10-27','lines':[line],'draftPolicyRevisionId':u}}
for i,row in enumerate(GROUPS['purchase']['entries']):
 code=row['identity']['commandCode'];b=deepcopy(body)
 if i==1:b['payload'].update({'draft':ref,'contentDigest':h})
 if i==2:b={'businessDate':'2026-10-27','reason':'Teaching only','payload':{'draft':ref,'contentDigest':h,'validationReportId':u}}
 label=code+':B';run('purchase',label,b,True,code+' original475 positive')
 bad=deepcopy(b);bad['payload']['approvalBindingRef']=u;run('purchase',label,bad,False,code+' transport binding cannot enter475B')
 if i<2:
  bad=deepcopy(b);bad['payload']['lines'][0]['quantity']['value']='1.250000';run('purchase',label,bad,True,code+' ordinary six-digit decimal')
  probes=[('quantity',lambda x:x['payload']['lines'][0]['quantity'].__setitem__('value','2\n')),('currency',lambda x:x['payload']['lines'][0].__setitem__('currencyCode','CNY\n')),('siteVersion',lambda x:x['payload']['site'].__setitem__('expectedVersion','1\n'))]
 else:probes=[('contentDigest',lambda x:x['payload'].__setitem__('contentDigest',h+'\n')),('draftVersion',lambda x:x['payload']['draft'].__setitem__('expectedVersion','1\n'))]
 for name,mutate in probes:
  bad=deepcopy(b);mutate(bad);run('purchase',label,bad,False,code+' ECMA LF '+name)
# Actual policy bodies against their actual pinned schemas.
for stem in ['validation-policy','approval-workflow']:
 run('candidates',stem+'.schema.json',GROUPS['candidates']['inputs'][stem+'.body.json']['value'],True,stem+' real candidate body (not issued policy)')

def make(schema,key=''):
 if 'const'in schema:return deepcopy(schema['const'])
 if 'enum'in schema:return deepcopy(schema['enum'][0])
 if 'anyOf'in schema:return make(schema['anyOf'][0],key)
 typ=schema.get('type')
 if typ=='object':return {k:make(schema['properties'][k],k)for k in schema.get('required',[])}
 if typ=='array':return [make(schema['items'],key)for _ in range(schema.get('minItems',0))]
 if typ=='null':return None
 if typ=='boolean':return False
 if typ in ['integer','number']:return schema.get('minimum',1)
 if schema.get('format')=='uuid':return u
 if schema.get('format')=='date':return '2026-10-27'
 if schema.get('format')=='date-time':return t
 if 'pattern'in schema:return h if '64' in schema['pattern'] else '1'
 if key in ['canonicalBusinessBytes','canonicalDraftBytes']:return '{}'
 return 'teaching'
checker_cases={}
for role in ['parameters','capture','comparison','result']:
 name='checker-'+role+'.schema.json';sample=make(GROUPS['candidates']['inputs'][name]['value']);checker_cases[role]=sample
 run('candidates',name,sample,True,'checker '+role+' shape-only teaching positive; no real sources')
 bad=deepcopy(sample);bad['unexpected']=True;run('candidates',name,bad,False,'checker '+role+' unknown property')
 if role in ['capture','comparison','result']:
  key={'capture':'sourceSets','comparison':'sourceSetDigests','result':'checks'}[role]
  assert len(sample[key])>=8 and len({x['checkCode']for x in sample[key]})==1
  run('candidates',name,sample,True,'checker '+role+' duplicate checkCode accepted by shape, semantic guard still required')
# Independently show only the three installed format checks are enabled.
format_probes=[]
for fmt,good,bad in [('uuid',u,'bad'),('date','2026-10-27','2026-02-30'),('date-time',t,'2026-10-27T03:00:00')]:
 format_probes.append({'format':fmt,'positive':FC.conforms(good,fmt),'negativeRejected':not FC.conforms(bad,fmt)})
 assert format_probes[-1]['positive']and format_probes[-1]['negativeRejected']
# Inputs must remain frozen during this evidence-only run.
for p,d in inputs.items():assert sha((ROOT/p).read_bytes())==d
for p,(d,_)in rawdocs.items():assert sha((ROOT/p).read_bytes())==d
wheel_audit=[]
provenance=load(HERE/'官方包版本与wheel摘要.json')
for package in provenance['packages']:
 wheel=Path(provenance['temporaryEnvironment'])/'wheels'/package['wheel'];actual=sha(wheel.read_bytes());assert actual==package['sha256'];wheel_audit.append({'wheel':package['wheel'],'path':str(wheel),'sha256':actual,'matchedOfficialPinnedHash':True})
probe_attempts=[]
def deny_probe(uri):
 probe_attempts.append(uri);raise RuntimeError('isolated retrieval denied')
try:Registry(retrieve=deny_probe).resolver().lookup('https://example.invalid/no-network-probe')
except Exception as error:retrieval_probe={'attempts':probe_attempts,'rejected':True,'errorKind':type(error).__name__,'networkCalled':False}
else:raise AssertionError('missing registry retrieval was allowed')
regex_keywords=collections.Counter();observed_formats=set()
def vocabulary(node):
 if isinstance(node,dict):
  for k in ['pattern','patternProperties']:
   if k in node:regex_keywords[k]+=1
  if isinstance(node.get('format'),str):observed_formats.add(node['format'])
  for x in node.values():vocabulary(x)
 elif isinstance(node,list):
  for x in node:vocabulary(x)
for item in records:vocabulary(item['schema'])
report={'scope':'isolated standard meta-schema/constructor/local Registry lookup and teaching fixtures; NodeECMA extension is explicit, not native Python regex conformance',
 'environment':{'pythonExecutable':sys.executable,'python':platform.python_version(),'nodeExecutable':NODE,'node':subprocess.check_output([NODE,'--version'],text=True).strip(),'packages':{p:importlib.metadata.version(p)for p in ['jsonschema','referencing','attrs','jsonschema-specifications','rpds-py','typing-extensions','rfc3339-validator','six']},'installProvenance':'官方包版本与wheel摘要.json + requirements-hashed.txt; environment already installed by root; reviewer did not reinstall'},
 'regexKeywordInventory':dict(regex_keywords),'observedFormats':sorted(observed_formats),'unbridgedRegexVocabularyPresent':regex_keywords['patternProperties']>0,'toolSourcePins':{name:sha((HERE/name).read_bytes())for name in ['standard_review.py','node-pattern-bridge.mjs']},'wheelAudit':wheel_audit,'retrievalDisabledProbe':retrieval_probe,'formatsEnabled':sorted(FC.checkers),'formatProbes':format_probes,'dialects':sorted(native_classes),
 'schemaChecks':engine_checks,'patternSyntax':{'uniquePatterns':len(pattern_syntax),'invalid':[{'pattern':p,'actual':v}for p,v in pattern_syntax.items()if not v['ok']]},
 'lookupReports':lookup_reports,'implicitRetrieveAttempts':retrievals,'regexBridge':{'evolveWitness':witness,'patternValidatorClasses':dict(pattern_classes),'nodeQueries':BRIDGE.calls,'bridge':'actual new RegExp(pattern, u), cached isolated stdio; process-local registered dialect mappings retain bridge after evolve'},
 'cases':cases,'summary':{'schemaNodes':len(records),'distinctPinnedSchemaNodes':len({(r['pin']['path'],r['pin'].get('pointer',''))for r in records}),'dialectUnknown':sum(not r['dialect']['known']for r in records),'nativeCheckSchemaRed':sum(not r['nativeCheckSchema'].get('passed',False)for r in records),'bridgedCheckSchemaRed':sum(not x['bridgedCheckSchema'].get('passed',False)for x in engine_checks),'constructorsFailed':sum(not x['validatorConstructed']for x in engine_checks),'fixtureCases':len(cases),'fixtureExpectationFailures':sum(not x.get('matchedExpectation',False)for x in cases),'referenceLookupFailures':sum(len(x['failures'])for x in lookup_reports)},
 'standardValidationPerformed':True,'nativePythonPatternConformanceClaimed':False,'issuerAuthorized':False,'sourceComplete':False,'reportAuthorized':False,'businessInstancesCreated':False,
 'limitations':['jsonschema constructs validators and resolves lazily; no eager compile claim','Node pattern bridge is an extension; only actual pattern vocabulary covered, not a general proof of all ECMA features','format checks are not UTC-microsecond, temporal ordering, scope or permission proofs','teaching checker fixtures deliberately duplicate checks and lack true source authority; Schema acceptance is not semantic guard acceptance','source check_schema reds are preserved without changing source or schema']}
(HERE/'标准引擎复核结果.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
(HERE/'教学实例原包.json').write_text(json.dumps({'scope':'teaching-only input fixtures; not business source/receipts/issuance', 'fixtures':fixtures},ensure_ascii=False,indent=2)+'\n')
BRIDGE.close()
print(json.dumps(report['summary'],ensure_ascii=False))
