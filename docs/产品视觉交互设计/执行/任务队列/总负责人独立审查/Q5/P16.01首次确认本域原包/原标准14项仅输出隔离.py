# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
OUT=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/08-接受报价首次来源确认/实际浏览器')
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
schemaPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json'
schema=json.loads(schemaPath.read_text());assert sha(schemaPath)=='7cd8135b517ee809eab7b72f303aedbbfb17ace839c4d862ada4eeda86eff630'
base=validators.validator_for(schema,default=None);assert base is not None
base.check_schema(schema)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-local-node-'+version)(extended)
cls=validators.validator_for(schema,default=None)
registry=Registry(retrieve=deny).with_resource(schema['$id'],Resource(schema,specification_with(schema['$schema'])))
FC=FormatChecker(formats=['uuid','date','date-time']);results=[]
def run(value,role,av,name,expected=True,formats=True):
 v=cls({'$schema':schema['$schema'],'$ref':schema['$id']+'#/$defs/'+role+'-'+av},registry=registry,format_checker=FC if formats else None)
 errors=list(v.iter_errors(value));actual=not errors
 assert actual==expected,(name,actual,[e.message for e in errors])
 results.append({'name':name,'role':role,'av':av,'expectedValid':expected,'actualValid':actual,'errors':[{'path':list(e.path),'schemaPath':list(e.schema_path),'message':e.message}for e in errors]})
groups={name:json.loads((OUT/file).read_text()) for name,file in [('unit','17-同价两批DOM原文无损.json'),('split','18-异价二批DOM原文无损.json')]}
for profile,group in groups.items():
 for i,a in enumerate(group['attempts']):
  run(a['business'],'B',a['actionVariantKey'],profile+' actual browser B '+str(i))
  if a['status']=='recorded': run(a['result'],'R',a['actionVariantKey'],profile+' actual browser R '+str(i))
  else: assert a['result'] is None and a['resultDigest'] is None
for file in ['首批unknown完整原B.json','二批unknown完整原包.json']:
 a=json.loads((OUT/file).read_text())[-1];assert a['status']=='unknown' and a['result'] is None;run(a['business'],'B',a['actionVariantKey'],'unknown original B '+file)
a=groups['unit']['attempts'][0];av=a['actionVariantKey']
b=deepcopy(a['business']);b['payload']['sources'][0]['acceptanceBindings'][0]['capacityExpectedVersion']+='\n';run(b,'B',av,'capacity version LF',False)
b=deepcopy(a['business']);b['payload']['sources'][0]['pricePolicyRevisionId']='16190000-0000-4000-8000-000000000999';run(b,'B',av,'accepted quote caller policy forbidden',False)
b=deepcopy(a['business']);b['payload']['sources'][0]['acceptanceBindings'][0]['quantity']['value']='-1.000000';run(b,'B',av,'negative acceptance quantity',False)
r=deepcopy(a['result']);del r['priceSourceMappings'][0]['acceptanceAllocationIds'];run(r,'R',av,'required acceptance allocation mapping absent',False)
r=deepcopy(a['result']);r['priceSourceMappings'][0]['acceptanceAllocationIds']=[];run(r,'R',av,'empty bridges schema permits; semantic layer rejects',True)
BRIDGE.close();assert not retrievals
result={'status':'STANDARD_DECLARED_DIALECT_AND_NODE_PATTERN_LAYER_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'python':sys.version,'sourcePins':{str(p.relative_to(ROOT)):sha(p)for p in [source,bridge,schemaPath]},'cases':results,'caseCount':len(results),'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'businessRuntimeAccepted':False,'limits':'Four actual browser B, three actual R, two earlier unknown B, four negative controls and one schema-permitted semantic counterexample. Complete original DOM text and contemporaneous AX matched separately. No typed writer adoption or full terminal acceptance.'}
(Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/P16.01首次确认本域原包/原标准14项仅输出隔离.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
