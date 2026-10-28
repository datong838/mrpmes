# coding: utf-8
from pathlib import Path
import json,hashlib,subprocess,collections,importlib.metadata,sys
import jsonschema
from jsonschema import validators,exceptions,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
H=Path(__file__).parent;P=H/'01-\u5c01\u5b58\u8f93\u5165';sha=lambda b:hashlib.sha256(b).hexdigest()
def load(p):return json.loads(p.read_text())
def save(n,v):
 with (H/n).open('x') as f:json.dump(v,f,ensure_ascii=False,indent=2);f.write('\n')
S=[(f,load(f)) for f in sorted(P.glob('schema-body*.json'))];D=[(f,load(f)) for f in sorted(P.glob('document-*.json'))];directory=load(P/'actual-reconcile-schema-directory.visible.json');byid={s['id']:s for f,s in S};assert len(S)==len(byid)==len(directory)==39 and len(D)==20
joins=[]
for f,s in S:
 d=next(x for x in directory if x['id']==s['id']);ok=sha(s['schemaBytes'].encode())==s['schemaDigest'] and json.loads(s['schemaBytes'])==s['schema'] and s['schema'].get('$id')==s['schemaUri'] and all(d[k]==s[k] for k in ['id','schemaUri','schemaDigest','state']) and s['state']=='active_local';assert ok;joins.append({'kind':'schema','file':f.name,'id':s['id'],'URI':s['schemaUri'],'allExact':ok})
assert {x['id'] for x in load(P/'actual-current-original-document-options.json')}=={d['id'] for f,d in D};assert len({d['id'] for f,d in D})==20
for f,d in D:
 s=byid[d['contentSchemaRevisionId']];ok=sha(d['bodyBytes'].encode())==d['bodyDigest'] and json.loads(d['bodyBytes'])==d['body'] and d['role']==s['role'];assert ok;joins.append({'kind':'document','file':f.name,'id':d['id'],'schemaId':s['id'],'schemaURI':s['schemaUri'],'allExact':ok})
manifest=[]
for name,key in [('actual-schema-body-capture-progress.json','files'),('actual-registered-documents-capture-progress.json','completed')]:
 for x in load(P/name)[key]:
  b=(P/x['file']).read_bytes();ok=sha(b)==x['sha256'] and len(b)==x['utf8Bytes'];assert ok;manifest.append({'file':x['file'],'manifest':name,'hashAndSizeMatch':ok})
save('03-exact-directory-body-joins.json',{'checks':joins,'captureManifestChecks':manifest,'schemas':39,'documents':20})
resources={};provenance=collections.defaultdict(list)
for f,s in S:
 for uri,v in {**s.get('closure',{}),s['schemaUri']:s['schema']}.items():
  assert uri not in resources or resources[uri]==v,'URI conflict:'+uri
  resources[uri]=v;provenance[uri].append(f.name)
kws=collections.Counter();formats=collections.Counter();dialects=collections.Counter();patterns=set();refs=[]
single=['not','if','then','else','contains','items','additionalProperties','unevaluatedItems','unevaluatedProperties','propertyNames','additionalItems','contentSchema'];maps=['properties','patternProperties','$defs','definitions','dependentSchemas'];arrays=['allOf','anyOf','oneOf','prefixItems']
def walk(s,p):
 if not isinstance(s,dict):return
 for k in s:kws[k]+=1
 if 'format' in s:formats[s['format']]+=1
 if '$schema' in s:dialects[s['$schema']]+=1
 if 'pattern' in s:patterns.add(s['pattern'])
 for k in ['$ref','$dynamicRef']:
  if k in s:refs.append({'at':p+'/'+k,'value':s[k]})
 for k in single:
  if isinstance(s.get(k),(dict,bool)):walk(s[k],p+'/'+k)
 for k in maps:
  for n,v in s.get(k,{}).items():walk(v,p+'/'+k+'/'+n)
 for k in arrays:
  for i,v in enumerate(s.get(k,[])):walk(v,p+'/'+k+'/'+str(i))
for u,s in resources.items():walk(s,u)
assert set(dialects)=={'https://json-schema.org/draft/2020-12/schema'} and not kws['patternProperties'] and not kws['$dynamicRef'] and set(formats)<={'uuid','date','date-time'}
retrievals=[]
def no_retrieve(uri):retrievals.append(uri);raise RuntimeError('implicit local/remote retrieval disabled:'+uri)
registry=Registry(retrieve=no_retrieve)
for uri,s in resources.items():registry=registry.with_resource(uri,Resource(s,DRAFT202012))
registry=registry.crawl();resolved=[]
for ref in sorted({x['value'] for x in refs}):
 try:got=registry.resolver().lookup(ref);resolved.append({'ref':ref,'resolved':True,'type':type(got.contents).__name__})
 except Exception as e:resolved.append({'ref':ref,'resolved':False,'error':str(e)})
save('04-real-ref-closure-inventory.json',{'resources':len(resources),'URIs':{u:{'files':provenance[u],'normalizedSHA256':sha(json.dumps(s,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode())} for u,s in resources.items()},'keywordInventory':dict(kws),'formats':dict(formats),'dialects':dict(dialects),'refNodes':refs,'resolvedRefs':resolved,'retrievals':retrievals});assert all(x['resolved'] for x in resolved)
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';bridge=P/'node-pattern-bridge.mjs';bridgeSHA='61ad5878eb32380d9147ba79b0216b0b352da94f9045c5684ad7d8dc680ccf23';assert sha(bridge.read_bytes())==bridgeSHA
proc=subprocess.Popen([NODE,str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=subprocess.PIPE,text=True,bufsize=1);cache={};calls=0;classes=collections.Counter()
def ecma(pattern,value=None,syntax=False):
 global calls
 key=(pattern,value,syntax)
 if key not in cache:
  proc.stdin.write(json.dumps({'pattern':pattern,'value':value,'syntaxOnly':syntax},ensure_ascii=False)+'\n');proc.stdin.flush();line=proc.stdout.readline();assert line,'bridge ended';cache[key]=json.loads(line);calls+=1
 return cache[key]
def node_pattern(v,p,i,s):
 if not v.is_type(i,'string'):return
 classes[type(v).__name__]+=1;r=ecma(p,i)
 if not r['ok']:yield exceptions.ValidationError('ECMA pattern syntax: '+r['error'])
 elif not r['matched']:yield exceptions.ValidationError('ECMA Unicode pattern mismatch')
ECMA=validators.extend(jsonschema.Draft202012Validator,{'pattern':node_pattern});ECMA.__name__='Q3FrozenECMA202012';validators.validates('q3-frozen-ecma-202012')(ECMA)
FC=FormatChecker(formats=['uuid','date','date-time']);assert set(FC.checkers)=={'uuid','date','date-time'}
probe={'$schema':'https://json-schema.org/draft/2020-12/schema','$id':'urn:q3:standard-evolve-probe','type':'string','pattern':'^[1-9][0-9]*$'};pr=registry.with_resource(probe['$id'],Resource(probe,DRAFT202012));pv=ECMA({'$ref':probe['$id']},registry=pr,format_checker=FC);toy={'class':type(pv.evolve(schema=probe)).__name__,'positive':pv.is_valid('9'),'trailingLF':pv.is_valid('9\n')};assert toy['class']=='Q3FrozenECMA202012' and toy['positive'] and not toy['trailingLF']
syntax=[{'pattern':p,'result':ecma(p,syntax=True)} for p in sorted(patterns)];assert all(x['result']['ok'] for x in syntax)
meta=[]
for u,s in resources.items():
 try:jsonschema.Draft202012Validator.check_schema(s);raw={'passed':True}
 except Exception as e:raw={'passed':False,'error':str(e)}
 try:ECMA.check_schema(s,format_checker=FC);checked={'passed':True}
 except Exception as e:checked={'passed':False,'error':str(e)}
 meta.append({'uri':u,'originalEngineMeta':raw,'separateECMAPatternSyntaxMeta':checked})
save('05-standard-meta-and-pattern-syntax.json',{'meta':meta,'patternSyntax':syntax,'deepRefProbe':toy,'bridgeSHA256':bridgeSHA})
results=[]
for f,d in D:
 s=byid[d['contentSchemaRevisionId']]
 try:errors=[{'instancePath':list(e.path),'schemaPath':list(e.schema_path),'validator':e.validator,'message':e.message} for e in ECMA(s['schema'],registry=registry,format_checker=FC).iter_errors(d['body'])];item={'file':f.name,'schemaId':s['id'],'schemaURI':s['schemaUri'],'valid':not errors,'errors':errors}
 except Exception as e:item={'file':f.name,'valid':False,'exception':repr(e)}
 results.append(item);print(f.name,item['valid'],flush=True)
byrole=collections.defaultdict(list)
for f,s in S:byrole[s['role']].append(s)
for name,role in [('actual-reconcile-B.visible.json','logical'),('actual-reconcile-transport.visible.json','transport'),('actual-reconcile-private-execution.visible.json','execution'),('actual-reconcile-R.visible.json','response'),('actual-reconcile-event.visible.json','event')]:
 assert len(byrole[role])==1;s=byrole[role][0]
 try:errors=[{'instancePath':list(e.path),'schemaPath':list(e.schema_path),'validator':e.validator,'message':e.message} for e in ECMA(s['schema'],registry=registry,format_checker=FC).iter_errors(load(P/name))];item={'file':name,'role':role,'schemaId':s['id'],'schemaURI':s['schemaUri'],'valid':not errors,'errors':errors}
 except Exception as e:item={'file':name,'valid':False,'exception':repr(e)}
 results.append(item)
proc.stdin.close();proc.wait(timeout=10)
report={'scope':'sealed actual schemas and bodies standard structural validation only; no owner/business execution/browser','packages':{x:importlib.metadata.version(x) for x in ['jsonschema','referencing','jsonschema-specifications']},'python':sys.version,'NodeBinarySHA256':sha(Path(NODE).read_bytes()),'schemaRecords':39,'uniqueResources':len(resources),'meta':meta,'bodyChecks':results,'actual20Valid':all(x['valid'] for x in results[:20]),'public5Valid':all(x['valid'] for x in results[20:]),'allMetaValid':all(x['separateECMAPatternSyntaxMeta']['passed'] for x in meta),'retrievals':retrievals,'patternCalls':calls,'patternValidatorClasses':dict(classes),'formatChecker':list(FC.checkers),'formatProbe':{'badUUID':FC.conforms('wrong','uuid'),'badDate':FC.conforms('2026-02-30','date'),'timeNoOffset':FC.conforms('2026-10-28T04:00:00','date-time')},'bridgeSHA256':bridgeSHA,'evolveProbe':toy,'ownerLoaded':False,'oldSource2NotOverridden':True};save('06-actual-bodies-standard-independent-results.json',report);print(json.dumps({'actual20Valid':report['actual20Valid'],'public5Valid':report['public5Valid'],'allMetaValid':report['allMetaValid'],'retrievals':retrievals,'nodeQueries':calls}))
