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
from referencing import Resource
CAT=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选/本地效果执行/outcomeExecutionContracts.json';raw=CAT.read_bytes();c=json.loads(raw);assert sha(raw)=='d49881caec2cc0051bc17cd4f65e273f3e82a93b87f2e67366708edb1d4d79e6';registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('external fetch denied '+u)))
for uri,n in c['registry'].items():registry=registry.with_resource(uri,Resource.from_contents(n))
y=json.loads((O/'独立新效果角色.json').read_text());p=y['packet'];checks=[]
for role,v in [('logical',y['B']),('response',p['R']),('transport',p['transport']),('execution',p['privateExecution']),('event',p['event'])]:
 uri=next(u for u in c['roots']if ':envelope428:'+role+'-' in u);n=c['registry'][uri];cl=validators.validator_for(n,default=None);errors=list(cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert not errors,(role,[e.message for e in errors]);checks.append({'role':role,'valid':True,'uri':uri})
BRIDGE.close();(O/'独立新提交标准首证.json').write_text(json.dumps({'checks':checks,'nodePatterns':BRIDGE.calls,'catalogSha256':sha(raw),'notRepeatOldArchive':True},ensure_ascii=False,indent=2));print('checks',len(checks))
