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
A=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q5/P19.02/01-工资完整来源与草算原包';native=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';b=native.read_bytes();assert sha(b)=='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c';N=json.loads(b);original=next(x for x in json.loads((A/'两准确身份完整原请求响应.json').read_text()) if x['identity']['actionVariantKey']=='AV458-5bfe7d4f5b44bfc77cd8');selected=original['originals'];parts={};nodes=[]
for role,key,field in [('B','nativeInput','business'),('R','actualResponse','result')]:
 n=selected[key];k=n['$id'].rsplit(':',1)[-1];assert n==N['$defs'][k];parts[role]={'$schema':N['$schema'],**n['properties'][field]};nodes.append({'path':str(native.relative_to(R)),'sha256':sha(b),'pointer':'/$defs/'+k+'/properties/'+field,'node':n['properties'][field]})
p=R/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/nested347/payroll-calculation.schema.json';snap=json.loads(p.read_text());assert sha(p.read_bytes())=='76073f3035483b4c88c00b0ec7a4035bfc4518751cbb342ab05050c3f331f557';parts['snapshot']=snap;nodes.append({'path':str(p.relative_to(R)),'sha256':sha(p.read_bytes()),'pointer':'','node':snap});registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network denied '+u)));checks=[]
def ck(name,role,v,ok=True):
 s=parts[role];cls=validators.validator_for(s,default=None);cls.check_schema(s);errors=list(cls(s,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert (not errors)==ok,(name,[e.message for e in errors]);checks.append({'name':name,'valid':not errors,'expected':ok})
actual=[]
for file in ['05-首草算完整原件与347原文.json','09-争议草算完整原件与347原文.json']:
 x=json.loads((A/'实际浏览器'/file).read_text());actual.append(x);ck(file+' B','B',x['attempt']['business']);ck(file+' R','R',x['attempt']['result'])
 for i,l in enumerate(x['run']['lines']):ck(file+' snapshot '+str(i),'snapshot',l['calculation_snapshot'])
for file,i in [('03-首草算实际unknown.json',0),('06-争议草算实际unknown.json',1)]:
 x=json.loads((A/'实际浏览器'/file).read_text());assert x['attempts'][i]['result'] is None;ck(file+' original B','B',x['attempts'][i]['business'])
x=json.loads((O/'独立新原件.json').read_text())[-1];ck('separate fixed85 B','B',x['attempt']['business']);ck('separate fixed85 R','R',x['attempt']['result']);ck('separate fixed85 snapshot','snapshot',x['run']['lines'][0]['calculation_snapshot'])
for name,modify in [('missing true period',lambda b:b['payload'].pop('period')),('numeric period CAS',lambda b:b['payload']['period'].__setitem__('expectedVersion',9007199254741293)),('extra net field in closed R',None)]:
 if modify:
  v=deepcopy(actual[0]['attempt']['business']);modify(v);ck(name,'B',v,False)
 else:
  v=deepcopy(actual[0]['attempt']['result']);v['projectedNet']='2790.0000';ck(name,'R',v,False)
BRIDGE.close();(O/'准确所读标准节点与pin.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2)+'\n');(O/'准确标准有效首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'scope':'actual B/R and347 fragment shape only; not sourceUsed/issuer/native outer/IAM/writer'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'patterns':BRIDGE.calls}))
