# coding: utf-8
from pathlib import Path
import json,hashlib,subprocess
from jsonschema import Draft202012Validator,FormatChecker,validators,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
r=Path.cwd();o=Path(__file__).resolve().parent;b=r/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选';load=lambda p:json.loads(p.read_text());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();checks=[];pins={};docs={}
def ck(n,v,detail=None):checks.append(dict(name=n,status='pass' if v else 'fail',detail=detail))
def at(v,p):
 for k in p.split('/')[1:]:v=v[int(k)] if isinstance(v,list) else v[k.replace('~1','/').replace('~0','~')]
 return v
C=load(b/'本地出生/physicalBirthContracts.json');P=load(b/'编码/physicalContracts.json');X=load(b/'本地出生/physicalBirthExecutionContracts.json');E=load(b/'本地出生/physicalBirthEventContract.json');S=load(b.parent/'合同读源/schema-catalog.json');content=load(b/'本地出生内容/physicalBirthContentContracts.json');registry={**P['registry'],**X['registry']};specSources={**S['sources'],**X['sources'],E['uri']:E['source']};before={}
for uri,s in specSources.items():
 p=r/s['path'];h=sha(p);before[s['path']]=h;ck('准确来源SHA '+uri,h==s['sha256'])
 if s['path'] not in docs:docs[s['path']]=load(p)
 if uri in registry:
  raw=at(docs[s['path']],s['pointer']);candidate=registry[uri]
  # Original closure intentionally drops unused $defs; all retained keys must equal original.
  def retained(a,z):
   if isinstance(z,dict):return isinstance(a,dict) and all(k in a and retained(a[k],v) for k,v in z.items())
   if isinstance(z,list):return isinstance(a,list) and len(a)==len(z) and all(retained(x,y) for x,y in zip(a,z))
   return a==z
  ck('保留原节点无值改写 '+uri,retained(raw,candidate))
resources={}
def scan(x):
 if isinstance(x,dict):
  if '$id'in x:resources[x['$id']]=Resource.from_contents(x,default_specification=DRAFT202012)
  for v in x.values():scan(v)
 elif isinstance(x,list):
  for v in x:scan(v)
for doc in docs.values():scan(doc)
for uri,v in registry.items():resources.setdefault(uri,Resource.from_contents(v,default_specification=DRAFT202012))
reg=Registry().with_resources(resources.items());bridge=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具/node-pattern-bridge.mjs';before[str(bridge.relative_to(r))]=sha(bridge);proc=subprocess.Popen(['/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node',str(bridge)],stdin=subprocess.PIPE,stdout=subprocess.PIPE,text=True)
def pattern(v,pat,x,s):
 if not isinstance(x,str):return
 proc.stdin.write(json.dumps(dict(pattern=pat,value=x))+'\n');proc.stdin.flush();z=json.loads(proc.stdout.readline());assert z['ok']
 if not z['matched']:yield exceptions.ValidationError('actual Node Unicode pattern rejected')
cls=validators.extend(Draft202012Validator,{'pattern':pattern});validators.validates('https://json-schema.org/draft/2020-12/schema')(cls);fc=FormatChecker(formats=['uuid','date','date-time'])
def valid(name,schema,value,registry=reg):
 errors=[dict(path=list(e.path),message=e.message) for e in cls(schema,registry=registry,format_checker=fc).iter_errors(value)];ck(name,not errors,errors)
originals=load(o/'03-独立实际出生与完整原件.json')['originals']
for original in originals:
 rec=original['record'];p=rec['packet'];kind=original['kind'];roles=[('logical',P['commands']['record']['requestId'],rec['B']),('transport',next(x for x in X['roots'] if ':transport-' in x),p['transport']),('private-execution',next(x for x in X['roots'] if ':execution-' in x),p['privateExecution']),('response',P['commands']['record']['responseId'],p['R']),('event',E['uri'],p['E'])]
 for role,uri,value in roles:
  meta=specSources[uri];schema=at(docs[meta['path']],meta['pointer']);valid(kind+'准确原 '+role,schema,value)
 # Full local docs/schemas checked from actual committed registry, not self boolean flags.
 localRegs={x['schemaUri']:Resource.from_contents(x['schema'],default_specification=DRAFT202012) for x in p['schemaRecords']};localReg=reg.with_resources(localRegs.items());schemas={x['id']:x for x in p['schemaRecords']}
 for document in p['documents']:
  schema=schemas[document['contentSchemaRevisionId']]['schema'];valid(kind+'具名完整文档 '+document['role'],schema,document['body'],localReg);ck(kind+'文档实际UTF8 SHA '+document['role'],hashlib.sha256(document['bodyBytes'].encode()).hexdigest()==document['bodyDigest'])
 for rowTable,rows in rec['rows'].items():
  definition=C['tables'][rowTable];ck(kind+'完整列集合 '+rowTable,all(set(row)=={z['name'] for z in definition['columns']} for row in rows))
  for fk in definition['foreign_keys']:
   if fk['target'] not in rec['rows']:continue
   for row in rows:
    values=[row[k] for k in fk['columns']]
    if any(v is None for v in values):continue
    ck(kind+'内部完整同父FK '+rowTable+'→'+fk['target']+' '+str(fk['columns'])+' '+row['id'],any(values==[parent[k] for k in fk['target_columns']] for parent in rec['rows'][fk['target']]))
 contentRows=rec['aggregate']['localBirthOriginals']['content'];valid(kind+'collection准确固定内容',content['roles']['collection']['schema'],contentRows['collection']['body'])
 for row in contentRows['groups']:valid(kind+'group准确固定内容 '+row['groupId'],content['roles']['group']['schema'],row['body'])
 for event in rec['rows']['quality_sample_piece_event']:valid(kind+'created准确内层 '+event['id'],content['roles']['createdDetails']['schema'],json.loads(event['typed_details']))
 ck(kind+'普通NULL批准不冒全球免批',p['transport']['approvalBindingRef'] is None and p['executionBoundary']['globalApprovalPolicyResolved'] is False and p['boundary']['formal161ReceiptParentsResolved'] is False)
proc.stdin.close();assert proc.wait()==0
after={p:sha(r/p) for p in before};ck('准确原来源前后稳定',after==before);res=dict(scope='exact original schema roles plus full local docs and internal FK projection; external SQL FK/issuer not asserted',total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,sourceStart=before,sourceEnd=after);(o/'05-真实Schema与父链实际结果.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed']}));print(json.dumps([x for x in checks if x['status']=='fail'][:4],ensure_ascii=False))
