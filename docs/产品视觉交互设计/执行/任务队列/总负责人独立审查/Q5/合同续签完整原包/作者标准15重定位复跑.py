# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
SRC=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/02-合同续签完整原包/实际浏览器'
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
original=json.loads((SRC.parent/'续签准确来源与完整原请求响应.json').read_text());fragments={}
for role,container,prop in [('business','request','business'),('result','response','result')]:
 doc=original[container];assert doc==schema['$defs'][doc['$id'].rsplit(':',1)[-1]];fragment=doc['properties'][prop];assert '"$ref"' not in json.dumps(fragment);fragments[role]={'$schema':schema['$schema'],**fragment}
def run(value,role,name,expected=True):
 errors=list(cls(fragments[role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
groups={name:json.loads((SRC/file).read_text()) for name,file in [('chain','连续两已知一未知完整原件.json'),('boundary64','64字符完整原结果及当前.json')]}
for name,g in groups.items():
 for i,a in enumerate(g['attempts']):
  run(a['business'],'business',name+' actual business '+str(i))
  if a['status']=='recorded':run(a['result'],'result',name+' actual result '+str(i))
  else:assert a['result'] is None and a['resultDigest'] is None
for file in ['首年续签unknown原输入.json','读首年后次年仍unknown完整原件.json']:
 value=json.loads((SRC/file).read_text());a=value[-1] if isinstance(value,list) else value;assert a['status']=='unknown' and a['result'] is None;run(a['business'],'business','prior unknown '+file)
a=groups['boundary64']['attempts'][0];b=deepcopy(a['business']);b['payload']['contractNumber']+='A';run(b,'business','65 chars native schema allows; 161 local guard rejects',True)
b=deepcopy(a['business']);b['payload']['endsOn']='2027-02-30';run(b,'business','invalid real calendar date',False)
r=deepcopy(a['result']);r['originalContractOverwritten']=True;run(r,'result','original overwrite forbidden',False)
b=deepcopy(a['business']);b['payload']['previousContract']['expectedVersion']=1;run(b,'business','numeric version forbidden',False)
r=deepcopy(a['result']);del r['renewalId'];run(r,'result','renewal relationship required',False)
b=deepcopy(a['business']);b['payload']['documentRevisionId']='19020000-0000-4000-8000-000000000055';run(b,'business','root UUID schema permits; source role guard rejects',True)
BRIDGE.close();assert not retrievals
result={'scope':'EXACT_NATIVE_RENEWAL_BUSINESS_RESULT_FRAGMENTS_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'nativeSourceUsedOrRealSignatureOrPhysicalWriterVerified':False,'limits':'Four actual business inputs, three actual result projections, two prior unknown inputs, four rejected structural controls and two schema-permitted semantic counters. Original native contractNumber max2000 retained; local 161/source guard rejects65 and document-root substitution separately.'}
(OUT/'作者标准15单独复跑.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
