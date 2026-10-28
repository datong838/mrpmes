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
base=validators.validator_for(schema,default=None);assert base is not None
base.check_schema(schema)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-local-node-'+version)(extended)
cls=validators.validator_for(schema,default=None);FC=FormatChecker(formats=['uuid','date','date-time']);results=[]
registry=Registry(retrieve=deny)
keys={'AV458-36e838ff3b457c700b52':('e3d90eee444a4e72cf3678a5','f6f52be1e9b2606eee21a693'),'AV458-8460028c393f71c2f110':None}
originals=json.loads((OUT.parent.parent/'01-任职完整原包/两任职身份完整原请求响应.json').read_text());fragments={}
for row in originals:
 for container in ['request','response']:
  original=row[container];assert original==schema['$defs'][original['$id'].rsplit(':',1)[-1]]
 for role,container,prop in [('business','request','business'),('result','response','result')]:
  fragment=row[container]['properties'][prop]
  # Original fragments are self-contained; no URI adapter or rewritten native envelope.
  assert '"$ref"' not in json.dumps(fragment)
  fragments[(row['av'],role)]={'$schema':schema['$schema'],**fragment}
def run(value,role,av,name,expected=True):
 errors=list(cls(fragments[(av,role)],registry=registry,format_checker=FC).iter_errors(value));valid=not errors
 assert valid==expected,(name,valid,[e.message for e in errors])
 results.append({'name':name,'role':role,'av':av,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message} for e in errors]})


correct=json.loads((OUT/'05-更正原键found.json').read_text())['attempts'][0];close=json.loads((OUT/'09-关闭原键found.json').read_text())['attempts'][1];av=correct['actionVariantKey']
for name,a in [('correct',correct),('close',close)]:run(a['business'],'business',av,name+' actual B');run(a['result'],'result',av,name+' actual R')
for n,index in [('04-更正实际unknown.json',0),('07-关闭实际unknown.json',1)]:
 a=json.loads((OUT/n).read_text())['attempts'][index];assert a['result'] is None;run(a['business'],'business',av,'actual unknown '+n)
b=deepcopy(correct['business']);b['payload']['correctionBody']=None;run(b,'business',av,'correct requires body',False)
b=deepcopy(close['business']);b['payload']['correctionBody']=deepcopy(correct['business']['payload']['correctionBody']);run(b,'business',av,'close cannot carry body',False)
b=deepcopy(close['business']);b['payload']['employeeControl']=None;run(b,'business',av,'resolution requires actual control',False)
b=deepcopy(close['business']);b['payload']['employeeControl']['expectedVersion']='0';run(b,'business',av,'zero control version rejected',False)
b=deepcopy(close['business']);b['payload']['employee']['expectedVersion']=1;run(b,'business',av,'numeric employee CAS rejected',False)
r=deepcopy(close['result']);r['originalAssignmentMutated']=True;run(r,'result',av,'original assignment mutation rejected',False)
BRIDGE.close();assert not retrievals
result={'scope':'ACTUAL_SAME_EMPLOYEE_RESOLUTION_BUSINESS_RESULT_FRAGMENTS','caseCount':len(results),'cases':results,'dialect':schema['$schema'],'metaCheckSchema':True,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'nativeCurrentSourceUsedValidated':False,'original505TypedBodiesValidated':False,'limits':'Two actual correct/close B/R, two original unknown B, six refusal controls. Original prepared-envelope captures03/06 are truncated and excluded; event archives18/19 verified separately, not typed505/native outer.'}
(OUT/'实际原任职处理标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
