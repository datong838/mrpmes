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
D=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/直交多来源目标任务';base=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration465/contracts';paths={'B':base/'subcontract454.business-AV458-ea658ca3a0872ffb91c4.schema.json','outcome':base/'subcontract454.outcome-AV458-ea658ca3a0872ffb91c4.schema.json','R':base/'subcontract454.result-AV458-ea658ca3a0872ffb91c4.schema.json','committed':R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/committed.objects.schema.json','docref':R/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json'};schemas={};registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('unexpected remote '+u)));read=[]
for role,p in paths.items():
 b=p.read_bytes();n=json.loads(b);schemas[role]=n;registry=registry.with_resource(n['$id'],Resource.from_contents(n));read.append({'path':str(p.relative_to(R)),'sha256':sha(b),'role':role,'node':n})
checks=[];validatorCache={}
def ck(name,role,v,expected=True):
 n=schemas[role];cl=validators.validator_for(n,default=None);
 if role not in validatorCache:cl.check_schema(n);validatorCache[role]=cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time']))
 es=list(validatorCache[role].iter_errors(v));assert (not es)==expected,(name,[e.message for e in es]);checks.append({'name':name,'expectedValid':expected,'valid':not es,'errors':[{'path':list(e.path),'validator':e.validator}for e in es]});return es
records=[(x['name'],x['body'])for x in json.loads((O/'独立真实八件与来源.json').read_text())]
for f in ['原件3-B4之一-R.json','修后30-B4先办实际R.json','撤回31-A20撤回中B4独立实际R.json','撤回31-A20新批后实际R.json']:records.append((f,json.loads((D/f).read_text())))
assert sha(paths['B'].read_bytes())=='44dc0d80d276c0b20bcfd48d5a1abb66681dda1063e725cd9273b9ddb27e94ee'
for name,b in records:
 ck(name+' B','B',b['business']);ck(name+' outcome','outcome',b['nativeResultCandidate']['outcome']);es=ck(name+' nativeR仅source欠证','R',b['nativeResultCandidate'],False);assert [(list(e.path),e.validator)for e in es]==[(['sourceUsed'],'type')]
 for i,c in enumerate(b['nativeResultCandidate']['committedObjects']):ck(name+' typed'+str(i),'committed',c)
b=deepcopy(records[0][1]['business']);b['request']['payload']['handoverStockMode']['dimension']['groupTargets'][0]['targetState']['targetPattern']='all_existing';ck('不许只改flag冒已存在强父','B',b,False)
BRIDGE.close();(O/'准确原B-R与typed标准独立首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'freshOriginals':8,'archivedSelectedOriginals':4,'fullNativeAdmission':False},ensure_ascii=False,indent=2));(O/'准确原标准所读节点.json').write_text(json.dumps(read,ensure_ascii=False,indent=2));print('standard expected checks',len(checks),'patterns',BRIDGE.calls)
