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
entries=json.loads((OUT.parent/'三准确身份原请求响应事件与选择.json').read_text());fragments={}
for row in entries:
 command=row['selectionChain']['command'];pair={}
 for role,sourceRole,prop in [('business','nativeInput','business'),('result','actualResponse','result')]:
  raw=row['roles'][sourceRole];definition=raw['definition'];assert definition==schema['$defs'][raw['pin']['pointer'].rsplit('/',1)[-1]];fragment={'$schema':schema['$schema'],**definition['properties'][prop]};base.check_schema(fragment);assert '\"$ref\"' not in json.dumps(fragment);pair[role]=fragment
 fragments[command]=pair
def run(value,command,role,name,expected=True):
 errors=list(cls(fragments[command][role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'command':command,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
groups={name:json.loads((OUT/file).read_text()) for name,file in [('new','新员工三原结果完整当前.json'),('amend','归口两已知一未知完整原件.json')]}
for name,g in groups.items():
 for i,a in enumerate(g['attempts']):
  run(a['business'],a['commandCode'],'business',name+' actual B '+str(i))
  if a['status']=='recorded':run(a['result'],a['commandCode'],'result',name+' actual R '+str(i))
  else:assert a['result'] is None and a['receiptId'] is None and a['resultDigest'] is None
for file in ['新建unknown原输入.json','修订unknown原输入.json','发布unknown原输入.json']:
 a=json.loads((OUT/file).read_text())['attempts'][-1];assert a['status']=='unknown' and a['result'] is None;run(a['business'],a['commandCode'],'business','prior unknown '+file)
a=groups['new']['attempts'][0];b=deepcopy(a['business']);b['payload']['target']=None;run(b,a['commandCode'],'business','target omitted not NULL',False)
b=deepcopy(a['business']);b['payload']['fields']['hiredOn']=None;run(b,a['commandCode'],'business','hiredOn omitted not NULL',False)
b=deepcopy(a['business']);b['payload']['fields']['code']='X'*65;run(b,a['commandCode'],'business','code65 rejected',False)
b=deepcopy(a['business']);b['payload']['fields']['departmentId']['expectedVersion']=1;run(b,a['commandCode'],'business','numeric department CAS rejected',False)
a=groups['new']['attempts'][1];b=deepcopy(a['business']);del b['payload']['contentDigest'];run(b,a['commandCode'],'business','replacement digest required',False)
a=groups['new']['attempts'][2];b=deepcopy(a['business']);b['payload']['effectiveAt']='2026-10-28T10:00:00';run(b,a['commandCode'],'business','publish timezone required',False)
r=deepcopy(a['result']);r['assignmentControlCreated']=True;run(r,a['commandCode'],'result','invented assignment control effect rejected',False)
r=deepcopy(a['result']);r['employeeId']=None;r['employeeVersion']=None;run(r,a['commandCode'],'result','published employee must exist',False)
BRIDGE.close();assert not retrievals
result={'scope':'EXACT_THREE_NATIVE_EMPLOYEE_ARCHIVE_BUSINESS_RESULT_FRAGMENTS_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'formalIssuerOrPhysicalWriterVerified':False,'limits':'Six actual B/five R, three prior unknown B and eight rejected structural controls. Local independent role review is not a registered native approval/validation producer.'}
(OUT/'实际档案业务输入与结果标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
