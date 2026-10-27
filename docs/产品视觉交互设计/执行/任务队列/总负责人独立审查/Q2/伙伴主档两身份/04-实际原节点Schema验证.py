# coding: utf-8
from pathlib import Path
import json,hashlib,subprocess
from jsonschema import Draft202012Validator,FormatChecker,validators,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
r=Path.cwd();o=Path(__file__).resolve().parent;d=r/'docs/产品视觉交互设计/交互原型/src/domains/customerDemand';b=r/'docs/产品视觉交互设计/执行/任务队列/Q2/P07.01/伙伴主档完整原件接续'
def load(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def at(x,p):
 for k in p.split('/')[1:]:x=x[int(k)] if isinstance(x,list) else x[k.replace('~1','/').replace('~0','~')]
 return x
idx=load(b/'伙伴双身份准确读源索引.json');cat=load(d/'partnerDraftContractCatalog.json');checks=[];pins={};docs={};resources={}
def ck(n,v,detail=None):checks.append(dict(name=n,status='pass' if v else 'fail',detail=detail))
def scan(x):
 if isinstance(x,dict):
  if '$id'in x:resources[x['$id']]=Resource.from_contents(x,default_specification=DRAFT202012)
  for v in x.values():scan(v)
 elif isinstance(x,list):
  for v in x:scan(v)
for z in idx['sources']:
 p=r/z['path'];pins[z['path']]=sha(p);ck('27准确源pin '+z['path'],sha(p)==z['sha256']);
 if p.suffix=='.json':docs[z['path']]=load(p);scan(docs[z['path']])
registry=Registry().with_resources(resources.items());bridge=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';pins[str(bridge.relative_to(r))]=sha(bridge);bridgeproc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,pat,x,s):
 if not isinstance(x,str):return
 bridgeproc.stdin.write(json.dumps(dict(pattern=pat,value=x))+'\n');bridgeproc.stdin.flush();a=json.loads(bridgeproc.stdout.readline());assert a['ok']
 if not a['matched']:yield exceptions.ValidationError('actual Node Unicode RegExp rejected')
cls=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(cls);fc=FormatChecker(formats=['uuid','date','date-time']);originals=[]
for rec in load(o/'03-独立模型与完整原件结果.json')['records']:
 mode='revise' if rec['input']['identity']['command'].endswith('reviseDraft') else 'create';roles=cat['identities'][mode]['roles'];vals=dict(pureBusiness=rec['input']['pureBusiness'],logicalRequest=rec['input']['logicalRequest'],historicalLogical428=rec['input']['replay428'],nativeRequest=rec['input']['nativeRequest'],nativeResponse=rec['nativeResponse'],nativeBusinessResult=rec['nativeResponse']['result'])
 for role,value in vals.items():
  z=roles[role];schema=at(docs[z['path']],z['pointer']);errs=[dict(path=list(e.path),message=e.message) for e in cls(schema,registry=registry,format_checker=fc).iter_errors(value)];ck('真实原Schema '+mode+' '+role+' '+rec['key'],not errs,errs)
  if role=='historicalLogical428':ck('本地Schema文档逐值原节点 '+mode,schema==rec['local']['requestSchemaArtifact']['body'])
for mode,entry in cat['identities'].items():
 for z in entry['selectionChain']:
  p=r/z['path'];ck('身份链SHA '+mode+z['pointer'],sha(p)==z['sha256']);originals.append(dict(path=z['path'],pointer=z['pointer'],value=at(docs.get(z['path'],load(p)),z['pointer'])))
bridgeproc.stdin.close();assert bridgeproc.wait()==0
(o/'05-准确原Schema与身份节点结果.json').write_text(json.dumps(dict(scope='actual27 sources and six exact schema layers; full outer protocol not implemented',checks=checks,total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),sourcePins=pins,identityNodes=originals),ensure_ascii=False,indent=2)+'\n');print(json.dumps(dict(total=len(checks),failed=sum(x['status']=='fail' for x in checks),failures=[x for x in checks if x['status']=='fail']),ensure_ascii=False))
