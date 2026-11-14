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

p=json.loads((OUT/'15-同员完整任职实际准备.json').read_text());u=json.loads((OUT/'17-同员首次登记实际unknown.json').read_text());k=json.loads((OUT/'18-同员首次登记原键found.json').read_text());av=p['identity']['actionVariantKey']
run(p['business'],'business',av,'actual complete prepared business')
run(u['attempt']['business'],'business',av,'actual unknown original business');assert u['attempt']['result'] is None
run(k['attempt']['business'],'business',av,'actual found original business')
run(k['attempt']['result'],'result',av,'actual found original result')
b=deepcopy(p['business']);del b['payload']['assignmentPolicy'];run(b,'business',av,'missing required policy rejected',False)
b=deepcopy(p['business']);b['payload']['employee']['expectedVersion']=1;run(b,'business',av,'numeric employee CAS rejected',False)
b=deepcopy(p['business']);b['payload']['validTo']=None;run(b,'business',av,'optional string cannot be explicit NULL',False)
b=deepcopy(p['business']);b['payload']['positionId']='not-uuid';run(b,'business',av,'bad scope UUID rejected',False)
r=deepcopy(k['attempt']['result']);r['effectiveSegmentIds']=[];run(r,'result',av,'registered frame cannot be empty',False)
BRIDGE.close();assert not retrievals
result={'scope':'ACTUAL_SAME_EMPLOYEE_LINKED_ASSIGNMENT_NATIVE_BUSINESS_RESULT_FRAGMENTS','caseCount':len(results),'cases':results,'dialect':schema['$schema'],'metaCheckSchema':True,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'nativeCurrentSourceUsedValidated':False,'original505TypedBodiesValidated':False,'limits':'Complete local synthetic register B/R only; fixed native fragments unchanged. Native outer/SourceUsed/505 typed139/issuer/physical writer excluded.'}
(OUT/'实际同员完整任职标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items() if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
