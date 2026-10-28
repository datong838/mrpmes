from pathlib import Path
import json,hashlib,ast,collections,subprocess
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
R=Path.cwd();O=Path(__file__).resolve().parent;HERE=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest()
toolpins=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(R)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-q5-delta-'+version)(validators.extend(cls,{'pattern':node_pattern}))
from referencing import Resource
base=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包';contract=base/'离线候选/编码/physicalContracts.json';catalog=base/'合同读源/schema-catalog.json';c=json.loads(contract.read_text());cat=json.loads(catalog.read_text());reg=c['registry'];files={};nodes=[]
for uri,node in reg.items():
 meta=cat['sources'][uri];p=R/meta['path']
 if str(p) not in files:
  data=p.read_bytes();assert sha(data)==meta['sha256'];files[str(p)]={'data':json.loads(data),'sha':sha(data)}
 actual=files[str(p)]['data']
 for part in meta['pointer'].split('/')[1:]:actual=actual[int(part)] if isinstance(actual,list) else actual[part.replace('~1','/').replace('~0','~')]
 
 def subset(a,b,path=''):
  if isinstance(b,dict):
   assert isinstance(a,dict) and (set(b)<=set(a) if path.endswith('/$defs') else set(b)==set(a)),(uri,path,'keys')
   for k,v in b.items():subset(a[k],v,path+'/'+k)
  else:assert a==b,(uri,path,'value')
 subset(actual,node);
 nodes.append({'uri':uri,'path':meta['path'],'pointer':meta['pointer'],'sha256':meta['sha256'],'node':node})
registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network denied '+u))).with_resources((uri,Resource.from_contents({'$schema':'https://json-schema.org/draft/2020-12/schema',**node})) for uri,node in reg.items());checks=[]
def ck(n,s,v,ok=True):
 s={'$schema':'https://json-schema.org/draft/2020-12/schema',**s};cls=validators.validator_for(s,default=None);cls.check_schema(s);err=list(cls(s,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert (not err)==ok,(n,[(list(e.path),e.message) for e in err][:3]);checks.append({'name':n,'valid':not err,'expected':ok})

x=json.loads((O/'独立新开始实际原件.json').read_text())[0]['original']['packet'];entry=c['commands']['start'];ck('independent new actual logical B',reg[entry['requestId']],x['B']);ck('independent new actual full R',reg[entry['responseId']],x['R']);BRIDGE.close();(O/'新原件标准有效首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'scope':'new actual original only; unchanged archived group not repeated; no global139/641/issuer/SQL qualification'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'patterns':BRIDGE.calls}))
