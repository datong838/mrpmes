from pathlib import Path
import json,hashlib,ast,collections,subprocess
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
R=Path.cwd();O=Path(__file__).resolve().parent;A=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/09-同员原任职处理与当前帧/实际浏览器';HERE=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest()
toolpins=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(R)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-q5-delta-'+version)(validators.extend(cls,{'pattern':node_pattern}))
P=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json';b=P.read_bytes();assert sha(b)=='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c';orig=json.loads(b);q=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/01-任职完整原包/两任职身份完整原请求响应.json').read_text());row=next(r for r in q if r['av']=='AV458-8460028c393f71c2f110');selected={};actualnodes=[]
for role,k,prop in [('B','request','business'),('R','response','result')]:
 n=row[k];ptr='/$defs/'+n['$id'].rsplit(':',1)[-1];assert n==orig['$defs'][ptr.rsplit('/',1)[-1]];s=n['properties'][prop];assert '$ref' not in json.dumps(s);selected[role]={'$schema':orig['$schema'],**s};actualnodes.append({'path':str(P.relative_to(R)),'sha256':sha(b),'pointer':ptr+'/properties/'+prop,'node':s})
checks=[];registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network denied '+u)))
def ck(n,role,v,ok=True):
 s=selected[role];cls=validators.validator_for(s,default=None);cls.check_schema(s);err=list(cls(s,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert (not err)==ok,(n,[e.message for e in err]);checks.append({'name':n,'valid':not err,'expected':ok})
arch=[]
for name,i in [('05-更正原键found.json',0),('09-关闭原键found.json',1)]:
 a=json.loads((A/name).read_text())['attempts'][i];arch.append(a);ck('actual archived '+name+' B','B',a['business']);ck('actual archived '+name+' R','R',a['result'])
for name,i in [('04-更正实际unknown.json',0),('07-关闭实际unknown.json',1)]:
 a=json.loads((A/name).read_text())['attempts'][i];assert a['result'] is None;ck('unknown original B '+name,'B',a['business'])
new=json.loads((O/'独立新实际原件.json').read_text())[0]
for label in ['first','last']:
 a=new[label]['attempt'];ck('independent new '+label+' B','B',a['business']);ck('independent new '+label+' R','R',a['result'])
for name,idx,modify in [('correct missing correction',0,lambda b:b['payload'].__setitem__('correctionBody',None)),('close with correction',1,lambda b:b['payload'].__setitem__('correctionBody',deepcopy(arch[0]['business']['payload']['correctionBody']))),('control version zero',1,lambda b:b['payload']['employeeControl'].__setitem__('expectedVersion','0')),('wrong extra company field',1,lambda b:b['payload'].__setitem__('autoGrantSalary',True)),('numeric employee version',1,lambda b:b['payload']['employee'].__setitem__('expectedVersion',1))]:
 b=deepcopy(arch[idx]['business']);modify(b);ck(name,'B',b,False)
r=deepcopy(arch[1]['result']);r['originalAssignmentMutated']=True;ck('cannot advertise original assignment rewrite','R',r,False)
BRIDGE.close();(O/'准确所读B-R原节点.json').write_text(json.dumps(actualnodes,ensure_ascii=False,indent=2)+'\n');(O/'标准差异独立有效首证.json').write_text(json.dumps({'allPass':True,'checks':checks,'nodePatternCalls':BRIDGE.calls,'originalNativeSha':sha(P.read_bytes()),'scope':'actual B/R fragments only; native envelope/sourceUsed/505 correction typed body not validated'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'passed':len(checks),'patternCalls':BRIDGE.calls}))
