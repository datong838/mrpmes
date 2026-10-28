from pathlib import Path
import json,hashlib,ast,collections,subprocess
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
ROOT=Path.cwd();OUT=Path(__file__).resolve().parent;DOM=OUT/'固定截点/docs/产品视觉交互设计/交互原型/src/domains/salesOrders';A=OUT/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q2/P07.03/订单两身份完整原件接续';HERE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest()
toolpins=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(ROOT)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-order-node-'+version)(validators.extend(cls,{'pattern':node_pattern}))
cat=json.loads((A/'orderDraftReadingCatalog.json').read_text());resources={};paths={};sourcepins={}
def index(v,p):
 if isinstance(v,dict):
  if '$id'in v:resources[v['$id']]=v
  for a in v.values():index(a,p)
 elif isinstance(v,list):
  for a in v:index(a,p)
for m in cat['sources']:
 p=m['path'];b=(ROOT/p).read_bytes();assert sha(b)==m['sha256'];sourcepins[p]=sha(b)
 try:paths[p]=json.loads(b);index(paths[p],p)
 except json.JSONDecodeError:pass
def pointer(v,p):
 for k in p.split('/')[1:]:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 return v
def resolve(v):
 if isinstance(v,list):return [resolve(a) for a in v]
 if not isinstance(v,dict):return v
 if '$ref'in v:
  uri,_,ptr=v['$ref'].partition('#');assert uri in resources,v['$ref'];base=pointer(resources[uri],ptr);assert len(v)==1,'ref siblings need explicit handling';return resolve(base)
 return {k:resolve(a) for k,a in v.items()}
actual={}
for command,entry in cat['identities'].items():
 actual[command]={}
 for role in ['nativeRequest','nativeResponse','pureBusiness','logicalRequest']:
  m=entry['roles'][role];s=resolve(pointer(paths[m['path']],m['pointer']));assert s==m['schema'],(command,role,'catalog differs original actual node/ref');actual[command][role]=s
registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network disallowed '+u)));checks=[]
def check(name,s,value,expect=True):
 s={'$schema':'https://json-schema.org/draft/2020-12/schema',**s};cls=validators.validator_for(s,default=None);cls.check_schema(s);errs=list(cls(s,format_checker=FormatChecker(formats=['uuid','date','date-time']),registry=registry).iter_errors(value));assert (not errs)==expect,(name,[(list(e.path),e.message) for e in errs]);checks.append({'name':name,'valid':not errs,'expected':expect})
records=json.loads((OUT/'独立实际成功原件.json').read_text())
for i,r in enumerate(records):
 for role,k in [('nativeRequest','nativeRequest'),('nativeResponse','nativeResponse'),('pureBusiness','pureBusiness'),('logicalRequest','currentLogical')]:check('independent actual '+str(i)+' '+role,actual[r['identity']['command']][role],r[k])
 # actual closed R excludes quote-only fields
 bad=json.loads(json.dumps(r['nativeResponse']));bad['result']['contentDigest']='0'*64;check('extra quote digest R '+str(i),actual[r['identity']['command']]['nativeResponse'],bad,False)
# independent actual archived DOM originals, not author's pass count
names=['浏览器组1事项1两计价原第1版.json','浏览器组1事项1第2版unknown失写核原件.json','浏览器组1事项2-unit_piece-完整原件.json','浏览器组1事项3-unit_weight-完整原件.json','浏览器组1事项4-unit_length-完整原件.json','浏览器组1事项5-fixed_total-完整原件.json','浏览器组1事项6-long_keys-完整原件.json']
def find(x):
 if isinstance(x,dict):
  if all(k in x for k in ['nativeRequest','nativeResponse','head','identity']):return x
  for v in x.values():
   y=find(v)
   if y:return y
 elif isinstance(x,list):
  for v in x:
   y=find(v)
   if y:return y
 return None
archive=[]
for n in names:
 x=find(json.loads((A/n).read_text()));assert x,n;c=x['identity']['command']
 for role,k in [('nativeRequest','nativeRequest'),('nativeResponse','nativeResponse'),('pureBusiness','pureBusiness'),('logicalRequest','currentLogical')]:check('archive '+n+' '+role,actual[c][role],x[k])
 archive.append({'file':n,'sha256':sha((A/n).read_bytes()),'command':c,'version':x['head']['version'],'key':x['key']})
BRIDGE.close();(OUT/'实际原B-R标准独立首证.json').write_text(json.dumps({'allPass':True,'originalSourcesPinned':sourcepins,'actualRoleExpansionEqualsCatalog':True,'independentActualRecords':len(records),'archivedBrowserRecords':archive,'standardAssertions':checks,'patternCalls':BRIDGE.calls,'scope':'declared draft2020 + Node ECMA pattern, uuid/date/date-time; no whole meta/eager closure or issuer/writer qualification'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'allPass':True,'independentActualRecords':len(records),'archive':len(archive),'standardAssertions':len(checks),'patternCalls':BRIDGE.calls}))
