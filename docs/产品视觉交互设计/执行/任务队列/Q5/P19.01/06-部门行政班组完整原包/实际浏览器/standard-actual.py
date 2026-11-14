# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
OUT=Path(__file__).resolve().parent
HERE=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具'
NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node'
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
pins=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs'
for target in [source,bridge]:
 pin=next(x for x in pins if x['path']==str(target.relative_to(ROOT)))
 assert sha(target)==pin['sha256'],('tool drift',str(target))
parsed=ast.parse(source.read_text());nodes=[n for n in parsed.body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']]
assert len(nodes)==2
exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals())
BRIDGE=NodeBridge();pattern_classes=collections.Counter();retrievals=[]
def deny(uri):
 retrievals.append(uri);raise RuntimeError('no retrieval: '+uri)
schemaPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json'
schema=json.loads(schemaPath.read_text());assert sha(schemaPath)=='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c'
base=validators.validator_for(schema,default=None);assert base is not None;base.check_schema(schema)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-local-node-'+version)(extended)
cls=validators.validator_for(schema,default=None);FC=FormatChecker(formats=['uuid','date','date-time']);registry=Registry(retrieve=deny);results=[]
entries=json.loads((OUT.parent/'六准确身份原请求响应事件与选择.json').read_text());fragments={};originalPaths=[]
for row in entries:
 command=row['selectionChain']['command'];pair={}
 for role,sourceRole in [('business','nativeInput'),('result','actualResponse')]:
  raw=row['roles'][sourceRole];p=ROOT/raw['pin']['path'];assert sha(p)==raw['pin']['sha256'];definition=json.loads(p.read_text())
  for key in raw['pin']['pointer'].strip('/').split('/'):definition=definition[int(key)] if isinstance(definition,list) else definition[key]
  assert definition==raw['definition'];originalPaths.append(p)
  if role=='business':
   transport={'schemaVersion','idempotencyKey'};fragment={'$schema':definition['$schema'],'type':'object','additionalProperties':False,'properties':{k:v for k,v in definition['properties'].items() if k not in transport},'required':[k for k in definition['required'] if k not in transport]}
  else:fragment={'$schema':definition['$schema'],**definition['properties']['result']}
  base.check_schema(fragment);assert '\"$ref\"' not in json.dumps(fragment);pair[role]=fragment
 fragments[command]=pair
def run(value,command,role,name,expected=True):
 errors=list(cls(fragments[command][role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'command':command,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
groups={name:json.loads((OUT/file).read_text()) for name,file in [('department','部门三原结果完整当前.json'),('team','班组三原结果完整当前.json'),('departmentAmend','根部门两已知一未知完整原件.json'),('teamAmend','班组变更两已知一未知完整原件.json')]}
for name,g in groups.items():
 for i,a in enumerate(g['attempts']):
  run(a['business'],a['commandCode'],'business',name+' actual B '+str(i))
  if a['status']=='recorded':run(a['result'],a['commandCode'],'result',name+' actual R '+str(i))
  else:assert a['result'] is None and a['receiptId'] is None and a['resultDigest'] is None
for file in ['部门创建unknown原输入.json','部门修订unknown原输入.json','部门发布unknown原输入.json','班组发布unknown原输入.json']:
 a=json.loads((OUT/file).read_text())['attempts'][-1];assert a['status']=='unknown' and a['result'] is None;run(a['business'],a['commandCode'],'business','prior unknown '+file)
a=groups['department']['attempts'][0]
for name,mutate in [('parent omitted not NULL',lambda b:b['payload']['fields'].update(parentId=None)),('numeric site CAS',lambda b:b['payload']['fields']['siteId'].update(expectedVersion=1)),('code65 rejected',lambda b:b['payload']['fields'].update(code='X'*65)),('future objectId forbidden',lambda b:b['payload'].update(objectId='19060000-0000-4000-8000-000000000999'))]:
 b=deepcopy(a['business']);mutate(b);run(b,a['commandCode'],'business',name,False)
a=groups['department']['attempts'][1];b=deepcopy(a['business']);del b['payload']['contentDigest'];run(b,a['commandCode'],'business','replacement digest required',False)
a=groups['department']['attempts'][2];b=deepcopy(a['business']);del b['approvalRef'];run(b,a['commandCode'],'business','publish approval required',False)
r=deepcopy(a['result']);r['draftId']=groups['department']['attempts'][0]['result']['draftId'];run(r,a['commandCode'],'result','employee style extra draft field forbidden',False)
r=deepcopy(a['result']);r['objectVersion']='0';run(r,a['commandCode'],'result','zero object version rejected',False)
BRIDGE.close();assert not retrievals
result={'scope':'EXACT_SIX_ORGANIZATION_NATIVE_BUSINESS_RESULT_FRAGMENTS_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath,*set(originalPaths)]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'formalIssuerRegisteredDraftKindOrPhysicalWriterVerified':False,'limits':'Twelve actual B/ten actual R, four early unknown B and eight structural countercontrols. Remove only schemaVersion/idempotencyKey for local B; preserve optional top-level fields in validation and required publish approvalRef. No overlays.'}
(OUT/'实际组织业务输入与结果标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
