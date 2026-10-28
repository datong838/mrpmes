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
D=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/真实发出任务';pins=json.loads((D/'准确原源指纹.json').read_text());base=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration465/contracts';paths={'B':base/'subcontract454.business-AV458-703e12eb0ac49a74b92c.schema.json','outcome':base/'subcontract454.outcome-AV458-703e12eb0ac49a74b92c.schema.json','R':base/'subcontract454.result-AV458-703e12eb0ac49a74b92c.schema.json','committed':R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/committed.objects.schema.json','docref':R/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json'};schemas={};registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('unexpected remote '+u)));read=[]
for role,p in paths.items():
 b=p.read_bytes();h=sha(b)
 if str(p.relative_to(R)) in pins:assert h==pins[str(p.relative_to(R))]
 n=json.loads(b);schemas[role]=n;registry=registry.with_resource(n['$id'],Resource.from_contents(n));read.append({'path':str(p.relative_to(R)),'sha256':h,'role':role,'node':n})
checks=[]
def ck(name,role,v,expected=True):
 n=schemas[role];cl=validators.validator_for(n,default=None);cl.check_schema(n);es=list(cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert (not es)==expected,(name,[e.message for e in es]);checks.append({'name':name,'role':role,'expectedValid':expected,'valid':not es,'errors':[{'path':list(e.path),'validator':e.validator}for e in es]});return es
records=[]
for f in ['实景06-首件原键恢复原结果.json','实景11-第二件当前原结果.json']:records.append((f,json.loads((D/f).read_text())))
for f in ['独立第一件原件.json','独立第二件原件.json']:records.append((f,json.loads((O/f).read_text())['body']))
for name,body in records:
 ck(name+' B','B',body['business']);ck(name+' outcome','outcome',body['nativeResultCandidate']['outcome']);es=ck(name+' full native R known incomplete','R',body['nativeResultCandidate'],False);assert [(list(e.path),e.validator)for e in es]==[(['sourceUsed'],'type')]
b=deepcopy(records[0][1]['business']);del b['request']['payload']['lines'][0]['sourceBalance'];ck('missing actual source parent','B',b,False)
b=deepcopy(records[0][1]['business']);b['request']['payload']['lines'][0]['clientLineKey']='😀'*2001;ck('2001 codepoints invalid original B','B',b,False)
b=deepcopy(records[0][1]['business']);b['request']['payload']['subcontractOrder']['expectedVersion']=9007199254740993;ck('big CAS cannot numeric','B',b,False)
b=deepcopy(records[0][1]['nativeResultCandidate']['outcome']);b['createdGroupMappings']=[{}];ck('cannot fabricate new group mapping','outcome',b,False)
BRIDGE.close();(O/'准确标准所读原节点.json').write_text(json.dumps(read,ensure_ascii=False,indent=2));(O/'原B与outcome标准独立首证.json').write_text(json.dumps({'checks':checks,'nodePatterns':BRIDGE.calls,'scope':'4 actual LOCAL B/outcome standards; full native R expected incomplete sourceUsed only; not native admission'},ensure_ascii=False,indent=2));print('checks',len(checks),'patterns',BRIDGE.calls)
