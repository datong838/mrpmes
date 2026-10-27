# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
OUT=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/06-多接受绑定与有界释放/实际浏览器')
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
groups={name:json.loads((OUT/file).read_text()) for name,file in [('order','订单三原BR与当前.json'),('service','服务三原BR与当前.json'),('zero','零服务两原BR与当前.json')]}
for profile,group in groups.items():
 for i,a in enumerate(group['attempts']):
  run(a['business'],'B',a['actionVariantKey'],profile+' actual browser B '+str(i));run(a['result'],'R',a['actionVariantKey'],profile+' actual browser R '+str(i))
for file in ['订单绑定unknown完整原B.json','订单释放unknown完整原包.json','零服务绑定unknown原B.json','零服务释放unknown原B.json']:
 a=json.loads((OUT/file).read_text())[-1];assert a['status']=='unknown' and a['result'] is None;run(a['business'],'B',a['actionVariantKey'],'unknown exact original B '+file)
a=groups['order']['attempts'][0];b=deepcopy(a['business']);b['payload']['financialLine']['expectedVersion']+='\n';run(b,'B',a['actionVariantKey'],'version LF',False)
a=groups['order']['attempts'][1];b=deepcopy(a['business']);b['payload']['quantity']['value']='0.000000';run(b,'B',a['actionVariantKey'],'order release zero quantity',False)
r=deepcopy(a['result']);del r['restoredQuoteBasisAmount'];run(r,'R',a['actionVariantKey'],'required nullable field absent',False)
r=deepcopy(a['result']);r['allocationVersion']=2;run(r,'R',a['actionVariantKey'],'big version numeric',False)
a=groups['service']['attempts'][0];b=deepcopy(a['business']);b['payload']['bindings'][0]['quantity']={'value':'1','uomId':'16170000-0000-4000-8000-000000000099'};run(b,'B',a['actionVariantKey'],'service fabricated quantity',False)
BRIDGE.close();assert not retrievals
result={'status':'STANDARD_DECLARED_DIALECT_AND_NODE_PATTERN_LAYER_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'python':sys.version,'sourcePins':{str(p.relative_to(ROOT)):sha(p)for p in [source,bridge,schemaPath]},'cases':results,'caseCount':len(results),'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'businessTailRedClosed':'limited local cases tested separately; not derived from schema validity','businessRuntimeAccepted':False,'limits':'Actual browser saved DOM originals, separate from isolated Node cases. Standard schema validity does not prove complete source closure, enterprise approved policy, issuer or physical writer. NULL versus zero semantics asserted in separate actual-byte verifier.'}
(Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q5/P16.01多接受绑定有界释放/原标准层仅输出隔离.json')).write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k!='cases'},ensure_ascii=False,indent=2))
