# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
SRC=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/04-资源成员完整原包/实际浏览器'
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
original=json.loads((SRC.parent/'准确身份原请求响应事件与来源.json').read_text());request=original['nativeInput']['definition'];response=original['actualResponse']['definition']
assert request==schema['$defs']['9f21b21d2e7727005e0a16e6']
responsePath=ROOT/original['actualResponse']['pin']['path'];assert sha(responsePath)==original['actualResponse']['pin']['sha256'];assert response==json.loads(responsePath.read_text())['$defs']['0ba8f1fbb1bb74ef0d2e6118']
transport={'schemaVersion','idempotencyKey'}
fragments={'business':{'$schema':schema['$schema'],'type':'object','additionalProperties':False,'properties':{k:v for k,v in request['properties'].items() if k not in transport},'required':[k for k in request['required'] if k not in transport]},'result':{'$schema':schema['$schema'],**response['properties']['result']}}
for f in fragments.values():base.check_schema(f);assert '\"$ref\"' not in json.dumps(f)
def run(value,role,name,expected=True):
 errors=list(cls(fragments[role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
g=json.loads((SRC/'三已知一未知完整原件.json').read_text())
for i,a in enumerate(g['attempts']):
 run(a['business'],'business','actual business '+str(i))
 if a['status']=='recorded':run(a['result'],'result','actual result '+str(i))
 else:assert a['result'] is None and a['receiptId'] is None and a['resultDigest'] is None
for file in ['甲退出unknown原输入.json','甲复归unknown原输入.json']:
 a=json.loads((SRC/file).read_text())['attempts'][-1];assert a['status']=='unknown' and a['result'] is None;run(a['business'],'business','prior unknown '+file)
b=deepcopy(g['attempts'][0]['business']);del b['approvalRef'];run(b,'business','required approval retained',False)
b=deepcopy(g['attempts'][0]['business']);b['payload']['resource']['expectedVersion']=9007199254741093;run(b,'business','numeric CAS rejected',False)
b=deepcopy(g['attempts'][0]['business']);b['payload']['effectiveAt']='2026-10-10T00:00:00';run(b,'business','timezone required',False)
b=deepcopy(g['attempts'][0]['business']);b['payload']['effectiveAt']='2026-02-30T00:00:00+08:00';run(b,'business','invalid calendar date',False)
b=deepcopy(g['attempts'][0]['business']);b['payload']['action']='remove';run(b,'business','unknown action',False)
r=deepcopy(g['attempts'][0]['result']);del r['constraintsEpoch'];run(r,'result','epoch required',False)
r=deepcopy(g['attempts'][0]['result']);r['sequenceNo']='0';run(r,'result','zero sequence rejected',False)
r=deepcopy(g['attempts'][0]['result']);r['canStart']=True;run(r,'result','invented start result rejected',False)
BRIDGE.close();assert not retrievals
result={'scope':'EXACT_NATIVE_MEMBERSHIP_BUSINESS_RESULT_FRAGMENTS_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath,responsePath]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'realCollectorApprovalOrPhysicalWriterVerified':False,'projection':'Remove only schemaVersion/idempotencyKey from native top-level request to validate local business projection; optional dependencySnapshotId preserved in fragment and omitted by actual cases. No overlays.'}
(OUT/'作者标准17单独复跑.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items() if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
