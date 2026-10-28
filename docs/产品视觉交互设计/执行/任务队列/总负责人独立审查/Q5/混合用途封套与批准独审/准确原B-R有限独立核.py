from pathlib import Path
import json,hashlib,ast,collections,subprocess
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry
R=Path.cwd();O=Path(__file__).resolve().parent;HERE=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest()
toolpins=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(R)))
nodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=nodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-q5-delta-'+version)(validators.extend(cls,{'pattern':node_pattern}))
from referencing import Resource
D=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.03/02-原发布责任与原款清偿核实';meta=json.loads((D/'准确身份与完整原节点.json').read_text());nativePath=R/meta['identity']['business']['path'];raw=nativePath.read_bytes();assert sha(raw)==meta['identity']['business']['sha256'];native=json.loads(raw);fork=native['$defs']['8e338d4a82047ca645fd4eb3'];registry=Registry().with_resource(fork['$id'],Resource.from_contents(fork));B=fork['$defs']['nf16d8ddeaa5bddb2ebe670f4'];RN=fork['$defs']['n6a58b5a61fe3547b4d5d29ab']['properties']['result'];match=fork['$defs']['nce0b38b21759e0897152ff8a'];checks=[];formats=FormatChecker(formats=['uuid','date','date-time']);cache={}
def ck(name,role,n,v,expected=True):
 if role not in cache:
  schema={'$schema':'https://json-schema.org/draft/2020-12/schema',**n};cl=validators.validator_for(schema);cl.check_schema(schema);cache[role]=cl(schema,registry=registry,format_checker=formats)
 es=list(cache[role].iter_errors(v));assert (not es)==expected,(name,[e.message for e in es]);checks.append({'name':name,'expected':expected,'valid':not es,'errors':[{'path':list(e.path),'validator':e.validator}for e in es]});return es

o=json.loads((O/'合法实际原B与原R.json').read_text());e=o['effect']
ck('合法原B12','B',B,o['business']);es=ck('原native完整result仍欠sourceContextUsed','R',RN,e['result'],False);assert all(list(x.path)[0]=='sourceContextUsed' for x in es)
for m in e['result']['matches']:ck('合法13字段原match','match',match,m)
BRIDGE.close();(O/'准确原B-R有限独立核.json').write_text(json.dumps({'sourcePath':str(nativePath),'sourceSHA256':sha(raw),'BPointer':'/$defs/8e338d4a82047ca645fd4eb3/$defs/nf16d8ddeaa5bddb2ebe670f4','checks':checks,'nativeFullRQualified':False,'roleEnvelopeIsLocalNotIssuedSchema':True},ensure_ascii=False,indent=2));print('B/result/match original bounded checks',len(checks))
