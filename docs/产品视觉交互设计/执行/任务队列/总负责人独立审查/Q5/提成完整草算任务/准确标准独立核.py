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
A=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/02-提成完整来源与原生草算'
meta=json.loads((A/'准确身份与完整原请求响应.json').read_text());parts={};readnodes=[]
for role,key in [('B','nativeInput'),('R','actualResponse')]:
 pin=meta['pins'][key];p=R/pin['path'];assert sha(p.read_bytes())==pin['sha256'];node=json.loads(p.read_text())
 for k in pin['pointer'].split('/')[1:]:node=node[k.replace('~1','/').replace('~0','~')]
 assert node==meta['originals'][key];parts[role]=node;readnodes.append({**pin,'node':node})
p=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/committed.objects.schema.json';obj=json.loads(p.read_text());readnodes.append({'path':str(p.relative_to(R)),'sha256':sha(p.read_bytes()),'node':obj});registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('external retrieval denied '+u))).with_resource(obj['$id'],Resource.from_contents(obj));checks=[]
def ck(name,role,x,ok=True):
 schema=parts[role];cls=validators.validator_for(schema,default=None);cls.check_schema(schema);errors=list(cls(schema,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(x));assert (not errors)==ok,(name,[e.message for e in errors]);checks.append({'name':name,'expectedValid':ok,'actualValid':not errors})
xs=[]
for name in ['04-计提完整原件.json','08-预计兑现完整原件.json','11-新费用计提完整原件.json','14-新费用预计兑现完整原件.json']:
 x=json.loads((A/'实际浏览器'/name).read_text());xs.append(x);ck(name+'完整B','B',x['attempt']['nativeRequest']);ck(name+'完整R含7回执列','R',x['attempt']['response'])
b=deepcopy(xs[0]['attempt']['nativeRequest']);del b['dependencySnapshotId'];ck('依赖原可选省略','B',b)
b['approvalRef']=None;ck('可选批准不能NULL','B',b,False)
b=deepcopy(xs[0]['attempt']['nativeRequest']);b['reason']='😀'*2000;ck('2000码点原B合法','B',b);b['reason']+='😀';ck('2001码点拒','B',b,False)
b=deepcopy(xs[0]['attempt']['nativeRequest']);b['payload']['period']['expectedVersion']=9007199254741293;ck('大CAS必须原字符串','B',b,False)
for field in ['receiptId','commandCode','idempotencyKey','resultKind','completedAt','replayed','affectedObjects']:
 x=deepcopy(xs[0]['attempt']['response']);del x['receipt'][field];ck('逐一删除回执'+field,'R',x,False)
for field in ['commissionRunId','totalAmount','currencyCode']:
 x=deepcopy(xs[0]['attempt']['response']);del x['result'][field];ck('逐一删除结果'+field,'R',x,False)
x=deepcopy(xs[0]['attempt']['response']);x['result']['purpose']='accrual';ck('闭R不能添口径','R',x,False)
x=deepcopy(xs[0]['attempt']['response']);x['receipt']['affectedObjects'][0]['version']=1;ck('实际受影响对象版类型不可换','R',x,False)
BRIDGE.close();(O/'准确所读标准节点与pin.json').write_text(json.dumps(readnodes,ensure_ascii=False,indent=2));(O/'标准层独立首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'scope':'完整原生B/R标准层，不授来源语义或正式writer资格'},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(checks),'nodePatterns':BRIDGE.calls}))
