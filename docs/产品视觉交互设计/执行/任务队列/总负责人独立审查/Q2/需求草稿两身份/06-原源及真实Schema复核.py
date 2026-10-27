# coding: utf-8
from pathlib import Path
import json,hashlib,subprocess,copy
from jsonschema import Draft202012Validator,FormatChecker,validators,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
r=Path.cwd();o=Path(__file__).resolve().parent;d=r/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand';b=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.01/准确合同与原件接续'
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def at(v,p):
 for k in p.split('/')[1:]:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 return v
manifest=load(b/'当前17合同源及浏览器八原件40投影核对.json')['sourcePins'];cat=load(d/'demandDraftContractCatalog.json');checks=[];pins={}
def ck(n,v,detail=None):checks.append(dict(name=n,status='pass' if v else 'fail',detail=detail))
for x in manifest:
 actual=sha(r/x['path']);pins[x['path']]=actual;ck('准确原源pin '+x['path'],actual==x['expected'],dict(expected=x['expected'],actual=actual))
resources={}
def scan(x):
 if isinstance(x,dict):
  if '$id'in x:resources[x['$id']]=Resource.from_contents(x,default_specification=DRAFT202012)
  for v in x.values():scan(v)
 elif isinstance(x,list):
  for v in x:scan(v)
for x in manifest:
 if x['path'].endswith('.json'):scan(load(r/x['path']))
registry=Registry().with_resources(resources.items());bridge=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';pins[str(bridge.relative_to(r))]=sha(bridge)
p=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,pat,x,s):
 if not isinstance(x,str):return
 p.stdin.write(json.dumps(dict(pattern=pat,value=x))+'\n');p.stdin.flush();a=json.loads(p.stdout.readline());assert a['ok']
 if not a['matched']:yield exceptions.ValidationError('actual Node Unicode pattern rejected')
cls=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(cls);fc=FormatChecker(formats=['uuid','date','date-time'])
for mode,z in cat['identities'].items():
 ck('直接pureB完整原值 '+mode,z['roles']['pureBusiness']['schema']==load(r/z['roles']['pureBusiness']['path']))
 for role,v in z['roles'].items():
  ck('角色源hash '+mode+role,sha(r/v['path'])==v['sha256']);pins[v['path']]=sha(r/v['path'])
  for trace in v['referenceTrace']:
   ck('准确ref原节点 '+mode+role+trace['pointer'],at(load(r/trace['path']),trace['pointer'])['$ref']==trace['ref'])
for x in load(o/'05-独立模型实际结果.json')['records']:
 for mode in ['create','revise']:
  record=x[mode];values=dict(pureBusiness=record['input']['pureBusiness'],logicalRequest=record['input']['currentLogical'],nativeRequest=record['input']['nativeRequest'],nativeResponse=record['nativeResponse'],nativeBusinessResult=record['nativeResponse']['result'])
  for role,value in values.items():
   entry=cat['identities'][mode]['roles'][role];schema=at(load(r/entry['path']),entry['pointer']) if entry['pointer'] else load(r/entry['path']);v=cls(schema,registry=registry,format_checker=fc);errs=[dict(path=list(e.path),message=e.message) for e in v.iter_errors(value)];ck('实际原Schema '+x['kind']+' '+mode+' '+role,not errs,errs)
p.stdin.close();assert p.wait()==0
for file in ['demandDraftSessionModel.js','demandDraftHash.js','demandDraftContractCatalog.json','DemandDraftWorkspace.jsx','demandDraft.css','CustomerDemandWorkspace.jsx','demandModel.js','customerDemand.css']:pins[str((d/file).relative_to(r))]=sha(d/file)
calendar=r/'docs/产品视觉交互设计/交互原型/src/shared/calendarTime.js';pins[str(calendar.relative_to(r))]=sha(calendar)
(o/'07-准确原源Schema实际结果.json').write_text(json.dumps(dict(total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,currentPins=pins,scope='actual source schema nodes with local registry and Node pattern; no network or issuer'),ensure_ascii=False,indent=2)+'\n');print(json.dumps(dict(total=len(checks),failed=sum(x['status']=='fail' for x in checks),failures=[x for x in checks if x['status']=='fail']),ensure_ascii=False))
