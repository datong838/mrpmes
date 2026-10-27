"""Validate only original business/L result capability and preserved old red.
This does not define or validate the new local.2 role Schema (owned by parent).
"""
from pathlib import Path
import json,hashlib,subprocess,sys
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
HERE=Path(__file__).resolve().parent;ROOT=next(p for p in HERE.parents if(p/'HANDOFF.md').exists());BASE=HERE.parent.parent
load=lambda p:json.loads(p.read_text());sha=lambda b:hashlib.sha256(b).hexdigest()
CAT=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/corePurchaseContractCatalog.json'
OLD=BASE/'完整作者命令角色候选';FORMAT=BASE/'采购正文注册完整候选'
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
BRIDGE=BASE/'隔离标准Schema工具/node-pattern-bridge.mjs'
cat=load(CAT);resources={};pins={str(CAT.relative_to(ROOT)):sha(CAT.read_bytes()),str(BRIDGE.relative_to(ROOT)):sha(BRIDGE.read_bytes())};dialects={}
def ptr(n,s):
 for k in s.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');n=n[int(k)]if isinstance(n,list)else n[k]
 return n
for item in cat['schemaResources']:
 pin=item['pin'];p=ROOT/pin['path'];raw=p.read_bytes();assert sha(raw)==pin['sha256'];pins[pin['path']]=sha(raw);n=json.loads(raw);dialect=n.get('$schema');loc=''
 for part in pin['pointer'].split('/')[1:]:
  loc+='/'+part;n=ptr(json.loads(raw),loc)
  if isinstance(n,dict)and '$schema'in n:dialect=n['$schema']
 assert dialect is not None,'no dialect default permitted';assert n['$id']==item['resourceId'];resources[item['resourceId']]=n;dialects[item['resourceId']]=dialect
for p in list(FORMAT.glob('*.schema.json'))+list(OLD.glob('*.schema.json')):
 s=load(p);assert s['$id']not in resources;resources[s['$id']]=s;dialects[s['$id']]=s['$schema'];pins[str(p.relative_to(ROOT))]=sha(p.read_bytes())
bridge=subprocess.Popen([NODE,str(BRIDGE)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,pattern,instance,schema):
 if type(instance)is not str:return
 bridge.stdin.write(json.dumps({'pattern':pattern,'value':instance})+'\n');bridge.stdin.flush();r=json.loads(bridge.stdout.readline());assert r['ok'],r
 if not r['matched']:yield exceptions.ValidationError('Node ECMA pattern mismatch')
classes={}
for dialect in set(dialects.values()):
 base=validators.validator_for({'$schema':dialect},default=None);assert base is not None
 cls=validators.extend(base,{'pattern':pattern});validators.validates(dialect)(cls);classes[dialect]=cls
attempts=[]
def deny(uri):attempts.append(uri);raise ValueError('no implicit retrieve')
registry=Registry(retrieve=deny).with_resources((uri,Resource(s,specification_with(dialects[uri])))for uri,s in resources.items())
fc=FormatChecker(formats=['uuid','date','date-time']);witness=load(HERE/'physical-positive-witness.json');checks=[]
def valid(uri,value):return classes[dialects[uri]](resources[uri],registry=registry,format_checker=fc).is_valid(value)
def test(name,result):assert result,name;checks.append({'name':name,'passed':True})
for action,w in witness['actions'].items():
 logical=load(OLD/(action+'.logical.schema.json'));business_result=load(OLD/(action+'.business-result.schema.json'));old_response=load(OLD/(action+'.response.schema.json'))
 test(action+' complete teaching L matches old frozen L role',valid(logical['$id'],w['logical']))
 test(action+' full business-result ALL fields and17 committed witnesses match original result capability',valid(business_result['$id'],w['response']['result']))
 for kind in ['domain_draft','domain_draft_revision','domain_draft_line','domain_draft_reference']:test(action+' includes original committed kind '+kind,any(x['objectType']==kind for x in w['response']['result']['committedBusinessObjects']))
 bad=json.loads(json.dumps(w['response']['result']));bad['committedBusinessObjects'][1]['version']='1';test(action+' immutable revision cannot invent physical version',not valid(business_result['$id'],bad))
 old=load(HERE/'old-posted-first-red-preserved.json')['originalResponseConflict'];old=next(x['candidate']for x in old if x['action']==action)
 test(action+' preserved first red is genuinely old-Schema legal',valid(old_response['$id'],old))
 test(action+' new complete physical R is NOT misreported old-Schema compatible',not valid(old_response['$id'],w['response']))
# Actual deep-ref bridge anti-control: SHA string tail LF may not pass Python $.
sample=witness['actions']['create'];bad=json.loads(json.dumps(sample['response']['result']));bad['contentDigest']+='\n';test('original result deep-ref SHA trailing LF rejected under Node',not valid(load(OLD/'create.business-result.schema.json')['$id'],bad))
assert not attempts
for p,h in pins.items():assert sha((ROOT/p).read_bytes())==h
bridge.stdin.close();assert bridge.wait()==0
report={'scope':'original L/business-result capability and old-red standard shape checks only. New local2 role schemas are deliberately not defined here.','checks':checks,'passed':len(checks),'formatsEnabled':sorted(fc.checkers),'dialects':sorted(set(dialects.values())),'sourcePins':pins,'inputWitnessSHA256':sha((HERE/'physical-positive-witness.json').read_bytes()),'scriptSHA256':sha(Path(__file__).read_bytes()),'implicitRetrieveAttempts':attempts,'externalSourceIssuerOrActualSQLProven':False}
text=json.dumps(report,ensure_ascii=False,indent=2)+'\n';p=HERE/'original-shape-controls.json'
if '--check'in sys.argv:assert p.read_text()==text
else:p.write_text(text)
print(json.dumps({'passed':len(checks),'newLocal2SchemaValidated':False,'SQLorIssuerQualified':False}))
