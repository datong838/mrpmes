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
D=R/'docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/直交新实收任务';base=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration465/contracts';paths={'B':base/'subcontract454.business-AV458-ea658ca3a0872ffb91c4.schema.json','outcome':base/'subcontract454.outcome-AV458-ea658ca3a0872ffb91c4.schema.json','R':base/'subcontract454.result-AV458-ea658ca3a0872ffb91c4.schema.json','committed':R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/integration462/contracts/committed.objects.schema.json','docref':R/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json'};schemas={};registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('unexpected remote '+u)));read=[]
for role,p in paths.items():
 b=p.read_bytes();n=json.loads(b);schemas[role]=n;registry=registry.with_resource(n['$id'],Resource.from_contents(n));read.append({'path':str(p.relative_to(R)),'sha256':sha(b),'role':role,'node':n})
checks=[];validatorCache={}
def ck(name,role,v,expected=True):
 n=schemas[role];cl=validators.validator_for(n,default=None);
 if role not in validatorCache:cl.check_schema(n);validatorCache[role]=cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time']))
 es=list(validatorCache[role].iter_errors(v));assert (not es)==expected,(name,[e.message for e in es]);checks.append({'name':name,'expectedValid':expected,'valid':not es,'errors':[{'path':list(e.path),'validator':e.validator}for e in es]});return es
records=[('独立新owner',json.loads((O/'独立真实新实收原件.json').read_text())),('实际UI28',json.loads((D/'实景08-原操作恢复新实收原结果.json').read_text()))]
for name,b in records:
 ck(name+'完整B','B',b['business']);ck(name+'outcome','outcome',b['nativeResultCandidate']['outcome']);es=ck(name+'nativeR仍欠source','R',b['nativeResultCandidate'],False);assert [(list(e.path),e.validator)for e in es]==[(['sourceUsed'],'type')]
 for i,c in enumerate(b['nativeResultCandidate']['committedObjects']):ck(name+'committed'+str(i),'committed',c)
b=deepcopy(records[0][1]['business']);del b['request']['payload']['handoverStockMode']['physicalReceiptEvidence'];ck('缺原交接DocRef','B',b,False)
b=deepcopy(records[0][1]['business']);b['request']['payload']['purchaseOrderLine']['expectedVersion']=9007199254741031;ck('CAS不得数值丢精度','B',b,False)
b=deepcopy(records[0][1]['business']);b['request']['payload']['sourceDeliveryKey']='😀'*2000;ck('原B2000码点合法但不冒LOCAL128支持','B',b)
b['request']['payload']['sourceDeliveryKey']='😀'*2001;ck('原B2001码点拒','B',b,False)
b=deepcopy(records[0][1]['nativeResultCandidate']['committedObjects'][6]);assert b['objectType']=='inventory_txn_line_data';del b['objectKey']['created_at'];ck('data复合key不可省时','committed',b,False)
BRIDGE.close();(O/'准确标准原节点.json').write_text(json.dumps(read,ensure_ascii=False,indent=2));(O/'准确原B-R与typed标准独立首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'nativeAdmission':False},ensure_ascii=False,indent=2));print('standards',len(checks),'patterns',BRIDGE.calls)
