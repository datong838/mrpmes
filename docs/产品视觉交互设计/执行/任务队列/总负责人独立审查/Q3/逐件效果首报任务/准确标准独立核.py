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
CAT=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选/本地效果执行/outcomeExecutionContracts.json';c=json.loads(CAT.read_text());assert sha(CAT.read_bytes())=='d49881caec2cc0051bc17cd4f65e273f3e82a93b87f2e67366708edb1d4d79e6';cache={};read=[]
def eq(kept,raw,path=''):
 assert type(kept) is type(raw),(path,'type')
 if isinstance(kept,dict):
  assert set(kept)==set(raw),(path,'keys')
  for k,v in kept.items():
   if k=='$defs':
    assert set(v)<=set(raw[k]);[eq(x,raw[k][n],path+'/$defs/'+n) for n,x in v.items()]
   else:eq(v,raw[k],path+'/'+k)
 elif isinstance(kept,list):
  assert len(kept)==len(raw);[eq(v,raw[i],path+'/'+str(i)) for i,v in enumerate(kept)]
 else:assert kept==raw,(path,'value')
for uri,pin in c['sources'].items():
 p=R/pin['path']
 if pin['path'] not in cache:
  b=p.read_bytes();assert sha(b)==pin['sha256'];cache[pin['path']]=json.loads(b)
 n=cache[pin['path']]
 for k in pin['pointer'].split('/')[1:]:n=n[k.replace('~1','/').replace('~0','~')]
 eq(c['registry'][uri],n);read.append({'uri':uri,**pin,'actualRetainedNode':c['registry'][uri]})
registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network refused '+u)))
for uri,n in c['registry'].items():registry=registry.with_resource(uri,Resource.from_contents(n))
checks=[]
def ck(name,uri,value,expected=True):
 n=c['registry'][uri];cl=validators.validator_for(n,default=None);cl.check_schema(n);errors=list(cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(value));assert (not errors)==expected,(name,[e.message[:150]for e in errors]);checks.append({'name':name,'uri':uri,'expected':expected,'valid':not errors})
A=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/浏览器实操/实际效果完整任务/confirmed-outcome-five-roles.json';b=A.read_bytes();x=json.loads(b);roles={'logical':x['完整原逻辑输入 B'],'response':x['完整原响应 R'],'transport':x['准确原传输角色 transport'],'execution':x['准确原私有执行角色 private-execution'],'event':x['原领域事件与事务证据']['event']}
for role,v in roles.items():ck('实际浏览器完整'+role,next(u for u in c['roots']if ':envelope428:'+role+'-' in u),v)
for role,key in [('logical','commandCode'),('response','receipt'),('transport','intentRef'),('execution','actualNativeRequest'),('event','effectReceipt')]:
 v=deepcopy(roles[role]);del v[key];ck('缺必需角色字段 '+role,next(u for u in c['roots']if ':envelope428:'+role+'-' in u),v,False)
new=O/'独立新效果角色.json'
if new.exists():
 y=json.loads(new.read_text());p=y['packet']
 for role,v in [('logical',y['B']),('response',p['R']),('transport',p['transport']),('execution',p['privateExecution']),('event',p['event'])]:ck('独立实际新提交'+role,next(u for u in c['roots']if ':envelope428:'+role+'-' in u),v)
BRIDGE.close();(O/'selected592准确所读节点与pin.json').write_text(json.dumps(read,ensure_ascii=False,indent=2));(O/'准确标准独立首证.json').write_text(json.dumps({'checks':checks,'catalogSha':sha(CAT.read_bytes()),'actualBrowserSha':sha(b),'actualBrowserPath':str(A.relative_to(R)),'resourceCount':len(c['registry']),'rootCount':len(c['roots']),'sourceFilesParsedOnce':list(cache),'nodePatternCalls':BRIDGE.calls,'scope':'selected592 roles only, not issuer/SQL/whole source qualification'},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(checks),'patterns':BRIDGE.calls,'resources':len(c['registry'])}))
