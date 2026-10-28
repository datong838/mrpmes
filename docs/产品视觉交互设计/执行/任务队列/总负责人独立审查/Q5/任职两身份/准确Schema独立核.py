# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
OUT=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/01-任职完整原包/实际浏览器'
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
originals=json.loads((OUT.parent/'两任职身份完整原请求响应.json').read_text());fragments={}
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
groups={name:json.loads((OUT/file).read_text()) for name,file in [('existing','已有控制三原结果及当前.json'),('bootstrap','首次案例两已知一未知完整原件.json')]}
for name,g in groups.items():
 for i,a in enumerate(g['attempts']):
  run(a['business'],'business',a['actionVariantKey'],name+' actual business '+str(i))
  if a['status']=='recorded':run(a['result'],'result',a['actionVariantKey'],name+' actual result '+str(i))
  else:assert a['result'] is None and a['resultDigest'] is None
for file in ['已有控制首登记unknown原输入.json','读首登记后关闭仍unknown.json','首次未来任职取消unknown原输入.json']:
 value=json.loads((OUT/file).read_text());a=value[-1] if isinstance(value,list) else value;assert a['status']=='unknown' and a['result'] is None;run(a['business'],'business',a['actionVariantKey'],'prior unknown '+file)
a=groups['existing']['attempts'][0];b=deepcopy(a['business']);b['payload']['employeeControl']['expectedVersion']='0';run(b,'business',a['actionVariantKey'],'zero control version forbidden',False)
a=groups['existing']['attempts'][2];b=deepcopy(a['business']);b['payload']['correctionBody']=None;run(b,'business',a['actionVariantKey'],'correct missing original body',False)
a=groups['existing']['attempts'][1];b=deepcopy(a['business']);b['payload']['correctionBody']=deepcopy(groups['existing']['attempts'][2]['business']['payload']['correctionBody']);run(b,'business',a['actionVariantKey'],'close cannot carry correction body',False)
r=deepcopy(a['result']);r['originalAssignmentMutated']=True;run(r,'result',a['actionVariantKey'],'original assignment mutation forbidden',False)
a=groups['existing']['attempts'][0];r=deepcopy(a['result']);r['effectiveSegmentIds']=[];run(r,'result',a['actionVariantKey'],'register requires nonempty current frame',False)
for a in [groups['existing']['attempts'][0],groups['existing']['attempts'][1]]:
 b=deepcopy(a['business']);b['reason']='🙂'*2000;run(b,'business',a['actionVariantKey'],'original native legal 2000 codepoints '+a['actionVariantKey']);b['reason']='🙂'*2001;run(b,'business',a['actionVariantKey'],'original native illegal 2001 codepoints '+a['actionVariantKey'],False)
BRIDGE.close();assert not retrievals
result={'scope':'EXACT_NATIVE_BUSINESS_AND_RESULT_FRAGMENTS_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p) for p in [source,bridge,schemaPath]},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterEnvelopeValidated':False,'nativeCurrentSourceUsedValidated':False,'businessRuntimeAccepted':False,'limits':'Six actual business inputs, five actual result projections, three prior unknown inputs, five refusal controls. Original native outer request/response/SourceUsed, 505 typed documents, trusted issuer and full 161 physical writer remain outside this fragment validation.'}
(ROOT/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/任职两身份/准确Schema与Unicode独立证据.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
