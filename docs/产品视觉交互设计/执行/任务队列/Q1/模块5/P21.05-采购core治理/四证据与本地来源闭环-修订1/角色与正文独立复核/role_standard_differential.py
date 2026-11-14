from pathlib import Path
import hashlib,json,subprocess,sys
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
P=Path(__file__).resolve().parent;ROOT=next(p for p in P.parents if(p/'HANDOFF.md').exists());D=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';load=lambda p:json.loads(p.read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
corpus_path=P/'role-corpus-a848fef7-c0df-4543-b568-580f62a9cc1c.json';corpus=load(corpus_path);catalog=load(D/'corePurchaseRoleCatalog.json');assert sha(D/'corePurchaseRoleRegistry.js')==corpus['sourceSHA256'];assert sha(D/'corePurchaseRoleCatalog.json')==corpus['catalogSHA256']
node='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';bridge_path=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';bridge=subprocess.Popen([node,str(bridge_path)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,rule,instance,schema):
 if type(instance)is not str:return
 bridge.stdin.write(json.dumps({'pattern':rule,'value':instance})+'\n');bridge.stdin.flush();r=json.loads(bridge.stdout.readline());assert r['ok'],r
 if not r['matched']:yield exceptions.ValidationError('Node ECMA pattern mismatch')
base=validators.Draft202012Validator;cls=validators.extend(base,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(cls);fc=FormatChecker(formats=['uuid','date','date-time']);attempts=[]
def deny(uri):attempts.append(uri);raise ValueError('implicit retrieve denied')
reg=Registry(retrieve=deny);meta=[]
for uri,s in catalog['resources'].items():
 assert s['$schema']=='https://json-schema.org/draft/2020-12/schema','no dialect default';cls.check_schema(s,format_checker=fc);reg=reg.with_resource(uri,Resource(s,specification_with(s['$schema'])));meta.append({'uri':uri,'actualDialect':s['$schema'],'checkSchemaPassed':True})
refs=[];false_positions=[]
def scan(s,base,p=''):
 if type(s)is bool:
  if s is False:false_positions.append({'base':base,'pointer':p})
  return
 base=s.get('$id',base)
 if '$ref'in s:reg.resolver(base).lookup(s['$ref']);refs.append({'base':base,'pointer':p,'ref':s['$ref']})
 for key in ['properties','$defs']:
  for name,child in s.get(key,{}).items():scan(child,base,p+'/'+key+'/'+name.replace('~','~0').replace('/','~1'))
 for key in ['allOf','anyOf','oneOf']:
  for i,child in enumerate(s.get(key,[])):scan(child,base,p+'/'+key+'/'+str(i))
 for key in ['items','additionalProperties','not','if','then','else']:
  if key in s:scan(s[key],base,p+'/'+key)
for uri,s in catalog['resources'].items():scan(s,uri)
assert len(refs)==catalog['compileEvidence']['resolvedReferenceCount'];assert not attempts
cases=[]
for c in corpus['cases']:
 errors=list(cls(catalog['resources'][c['schemaCode']],registry=reg,format_checker=fc).iter_errors(c['value']));standard=not errors;finite=c['result']['status']=='shape_valid';cases.append({'name':c['name'],'schemaCode':c['schemaCode'],'finiteStatus':c['result']['status'],'standardValid':standard,'matched':standard==finite,'errors':[{'path':list(e.path),'schemaPath':list(e.schema_path),'message':e.message[:250]}for e in errors[:2]]})
bridge.stdin.close();assert bridge.wait()==0
for p,h in catalog['compileEvidence']['sourcePins'].items():assert sha(ROOT/p)==h,('compiled original source drift',p)
assert sha(D/'corePurchaseRoleRegistry.js')==corpus['sourceSHA256']
report={'scope':'independent83 actual14-root input cases vs jsonschema4.26 with Node ECMA pattern and actual2020 dialect; not generic full JSONSchema implementation/issuer qualification','corpusFile':corpus_path.name,'corpusSHA256':sha(corpus_path),'sourceSHA256':corpus['sourceSHA256'],'catalogSHA256':sha(D/'corePurchaseRoleCatalog.json'),'scriptSHA256':sha(Path(__file__)),'nodeBridgeSHA256':sha(bridge_path),'resourceMeta':meta,'referenceCount':len(refs),'implicitRetrieveAttempts':attempts,'falseSchemaPositions':false_positions,'cases':cases,'passed':sum(c['matched']for c in cases),'failed':sum(not c['matched']for c in cases),'metadataControls27Matched':all(c['matched']for c in corpus['metadataControls']),'originalSourcePinsStable':True,'inputAndAlgorithmDomain':'current finite FormatChecker domain year1..9999, scalar Unicode accepted by input codec, native ECMA patterns; no statement about all RFC3339 calendar variants'}
text=json.dumps(report,ensure_ascii=False,indent=2)+'\n';p=P/'role-standard-final-differential.json'
if '--check'in sys.argv:assert p.read_text()==text
else:p.write_text(text)
print(json.dumps({'resources':len(meta),'refs':len(refs),'cases':len(cases),'matched':report['passed'],'red':report['failed'],'mismatches':[x for x in cases if not x['matched']]},ensure_ascii=False));assert report['failed']==0
