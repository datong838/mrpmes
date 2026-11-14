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
nativePath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json'
responsePath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/version.fork.bundle.schema.json'
objectsPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/committed.objects.schema.json'
original=json.loads((OUT.parent/'准确身份与完整原请求响应.json').read_text());request=original['originals']['nativeInput'];response=original['originals']['actualResponse']
assert sha(nativePath)==original['pins']['nativeInput']['sha256'];assert sha(responsePath)==original['pins']['actualResponse']['sha256']
native=json.loads(nativePath.read_text());responses=json.loads(responsePath.read_text());objects=json.loads(objectsPath.read_text())
assert native['$defs']['01deb32d6690b0a228b6de79']==request
assert responses['$defs']['0f00dd7671cf43446f4c9a7c']==response
base=validators.validator_for(request,default=None);base.check_schema(request);base.check_schema(response);base.check_schema(objects)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-commission-node-'+version)(extended)
cls=validators.validator_for(request,default=None);FC=FormatChecker(formats=['uuid','date','date-time']);results=[]
registry=Registry(retrieve=deny).with_resource(objects['$id'],Resource.from_contents(objects))
fragments={'request':request,'response':response,'result':{'$schema':request['$schema'],**response['properties']['result']}}
def run(value,role,name,expected=True):
 errors=list(cls(fragments[role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message[:150] for e in errors]);results.append({'name':name,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message[:180]}for e in errors]})
actual=[]
for filename in ['04-计提完整原件.json','08-预计兑现完整原件.json','11-新费用计提完整原件.json','14-新费用预计兑现完整原件.json']:
 x=json.loads((OUT/filename).read_text());actual.append(x);run(x['attempt']['nativeRequest'],'request',filename+' full native request');run(x['attempt']['response'],'response',filename+' full native response');run(x['attempt']['result'],'result',filename+' closed result')
x=deepcopy(actual[0]['attempt']['nativeRequest']);del x['dependencySnapshotId'];run(x,'request','optional dependency can be absent')
x=deepcopy(actual[0]['attempt']['nativeRequest']);x['approvalRef']=None;run(x,'request','optional approval cannot be null',False)
x=deepcopy(actual[0]['attempt']['nativeRequest']);x['payload']['period']['expectedVersion']=1;run(x,'request','period actual bigint must be string',False)
x=deepcopy(actual[0]['attempt']['nativeRequest']);x['reason']='😀'*2000;run(x,'request','2000 codepoints pass')
x['reason']='😀'*2001;run(x,'request','2001 codepoints reject',False)
x=deepcopy(actual[0]['attempt']['response']);del x['receipt']['affectedObjects'];run(x,'response','complete receipt cannot omit affected objects',False)
x=deepcopy(actual[0]['attempt']['result']);x['totalAmount']=None;run(x,'result','unknown total cannot be successful R',False)
x=deepcopy(actual[0]['attempt']['result']);x['purpose']='accrual';run(x,'result','purpose cannot extend closed result',False)
BRIDGE.close();assert not retrievals
result={'scope':'FOUR_ACTUAL_BROWSER_FULL_NATIVE_COMMISSION_REQUEST_RESPONSE_RESULT','caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p)for p in [source,bridge,nativePath,responsePath,objectsPath]},'dialect':request['$schema'],'metaCheckSchema':True,'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'formalWriterOrApprovalIssued':False,'localSnapshotsNotRegisteredOriginalCodecs':True}
(OUT/'实际提成完整原生标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
