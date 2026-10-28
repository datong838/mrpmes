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

originals=json.loads((OUT.parent/'两准确身份完整原请求响应.json').read_text());wage=next(x for x in originals if x['identity']['commandCode']=='payroll.calculateDraft')['originals'];request=wage['nativeInput'];response=wage['actualResponse']
for doc in [request,response]:assert doc==schema['$defs'][doc['$id'].rsplit(':',1)[-1]]
nestedPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/nested347/payroll-calculation.schema.json';assert sha(nestedPath)=='76073f3035483b4c88c00b0ec7a4035bfc4518751cbb342ab05050c3f331f557';nested=json.loads(nestedPath.read_text());base.check_schema(nested)
fragments={'business':{'$schema':schema['$schema'],**request['properties']['business']},'result':{'$schema':schema['$schema'],**response['properties']['result']},'snapshot':nested}
for fragment in fragments.values():base.check_schema(fragment)
def run(value,role,name,expected=True):
 errors=list(cls(fragments[role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})

b=json.loads((OUT/'17-原因2000码点实际B.json').read_text());assert len(b['reason'])==2000;run(b,'business','actual browser 2000 Unicode codepoint B');bad=deepcopy(b);bad['reason']+='😀';run(bad,'business','2001 Unicode codepoints rejected',False)
BRIDGE.close();assert not retrievals
result={'scope':'NEW_PAYROLL_REASON_CODEPOINT_BOUNDARY_ONLY','caseCount':len(results),'cases':results,'metaCheckSchema':True,'dialect':schema['$schema'],'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'noNewRunExecuted':True};(OUT/'实际原因码点标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k!='cases'},ensure_ascii=False))
