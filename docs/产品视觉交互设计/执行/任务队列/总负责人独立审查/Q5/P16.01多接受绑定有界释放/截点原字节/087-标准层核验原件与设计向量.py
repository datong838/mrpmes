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
f=json.loads((OUT/'无量服务与零额未执行设计向量.json').read_text())
Bs=[f['positiveService']['bindB'],*f['positiveService']['releaseDesignInputs'],f['zeroService']['bindB'],f['zeroService']['releaseB']]
for i,b in enumerate(Bs):run(b,'B',b['actionVariantKey'],'unexecuted service design B '+str(i))
raw=json.loads((OUT/'第三红跨成员归属完整原件.json').read_text())
for label in ['firstA','firstB']:
 for i,a in enumerate(raw[label]['originalAttempts']):
  run(a['business'],'B',a['actionVariantKey'],label+' captured red-model B '+str(i));run(a['result'],'R',a['actionVariantKey'],label+' captured red-model R '+str(i))
b=deepcopy(Bs[0]);b['payload']['financialLine']['id']='invalid-uuid';run(b,'B',b['actionVariantKey'],'invalid UUID formats ON',False);run(b,'B',b['actionVariantKey'],'invalid UUID formats OFF control',True,False)
b=deepcopy(Bs[0]);b['businessDate']='2026-02-30';run(b,'B',b['actionVariantKey'],'invalid date',False)
b=deepcopy(Bs[0]);b['payload']['financialLine']['expectedVersion']+='\n';run(b,'B',b['actionVariantKey'],'version trailing LF Node pattern',False)
b=deepcopy(Bs[0]);b['payload']['bindings'][0]['quantity']={'value':'1','uomId':'16180000-0000-4000-8000-000000000099'};run(b,'B',b['actionVariantKey'],'service with invented quantity',False)
BRIDGE.close();assert not retrievals
result={'status':'STANDARD_DECLARED_DIALECT_AND_NODE_PATTERN_LAYER_ONLY','dialect':schema['$schema'],'metaCheckSchema':True,'python':sys.version,'sourcePins':{str(p.relative_to(ROOT)):sha(p)for p in [source,bridge,schemaPath]},'cases':results,'caseCount':len(results),'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'businessTailRedClosed':False,'businessRuntimeAccepted':False,'limits':'Captured B/R are from known incorrect order.3 model and remain red; structural validity does not close original-member rounding defect. Service inputs are unexecuted design templates; no success R manufactured. No eager compile or complete source/roles/issuer approval claim.'}
(OUT/'标准层原件及设计向量核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2))
print(json.dumps({k:v for k,v in result.items() if k!='cases'},ensure_ascii=False,indent=2))
