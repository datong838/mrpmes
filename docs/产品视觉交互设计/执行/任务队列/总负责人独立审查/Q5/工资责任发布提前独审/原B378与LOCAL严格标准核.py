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
D=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.03/01-原工资独立复核与责任发布';io=json.loads((D/'普通发布完整原IO.json').read_text());original=json.loads((O/'独立实际发布完整原件.json').read_text());e=original['effect'];docs={d['reference']['documentRevisionId']:d for d in e['documents']};nativePath=R/io['identity']['business']['path'];raw=nativePath.read_bytes();assert sha(raw)==io['identity']['business']['sha256'];native=json.loads(raw);business=native['$defs']['bd16a0137ff1c4da515b9b83']['properties']['business'];assert business==io['business'];registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('not retrieved '+u)));nodes=[{'path':str(nativePath.relative_to(R)),'sha256':sha(raw),'pointer':'/$defs/bd16a0137ff1c4da515b9b83/properties/business','node':business}]
for name in ['parent-codec-1a41739c364d.schema.json','parent-codec-1bdec5a36c57.schema.json','parent-codec-1fc035b07f7b.schema.json']:
 path=R/'docs/system/新MES系统设计/全波次设计附件/U21完整契约/contracts440/contracts'/name
 if not path.exists():
  matches=list(path.parent.glob('parent-codec-1fc035b07f7b*'));assert len(matches)==1;path=matches[0]
 b=path.read_bytes();n=json.loads(b);registry=registry.with_resource(n['$id'],Resource.from_contents(n));nodes.append({'path':str(path.relative_to(R)),'sha256':sha(b),'pointer':'','node':n})
contracts=R/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts';index={}
for path in contracts.glob('*.json'):
 n=json.loads(path.read_text())
 if '$id' in n:index[n['$id']]=(path,n)
seen=set();todo=['urn:mrpmes:u24:payroll378:payroll.publication.source']
sourcepath=contracts/'payroll.publication.source.schema.json';source=json.loads(sourcepath.read_text());todo=[source['$id']]
import re
while todo:
 uri=todo.pop()
 if uri in seen:continue
 seen.add(uri);path,n=index[uri];registry=registry.with_resource(uri,Resource.from_contents(n));nodes.append({'path':str(path.relative_to(R)),'sha256':sha(path.read_bytes()),'pointer':'','node':n});todo.extend(ref.split('#')[0]for ref in re.findall(r'"\$ref":\s*"([^"]+)"',json.dumps(n))if ref.split('#')[0]and ref.split('#')[0]not in seen)
local=json.loads((O/'固定LOCAL实际Schema.json').read_text());registry=registry.with_resource(local['$id'],Resource.from_contents(local));checks=[]
def ck(name,n,value,ok=True):
 n={'$schema':'https://json-schema.org/draft/2020-12/schema',**n};cl=validators.validator_for(n,default=None);cl.check_schema(n);errors=list(cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(value));assert (not errors)==ok,(name,[x.message for x in errors]);checks.append({'name':name,'expectedValid':ok,'valid':not errors,'errors':[{'path':list(x.path),'validator':x.validator,'message':x.message[:100]}for x in errors]});return errors
ck('完整准确489 business with440 parents','business'and business,original['business']);ck('真实run parent strict440',nodes[1]['node'],original['business']['payload']['run']);ck('真实publicationSource DocRef strict440',nodes[2]['node'],original['business']['payload']['publicationSource']);src=docs[original['business']['payload']['publicationSource']['documentRevisionId']]['body'];assert len(src)==14;ck('真实14字段378 publicationSource+targets',source,src)
for part,value in [('result',e['result']),('trace',e['traceBody']),('receipt',e['receipt'])]:ck('LOCAL complete '+part,{**local,'$ref':'#/$defs/'+part},value)
for name,modify in [('missing source',lambda b:b['payload'].pop('publicationSource')),('numeric CAS',lambda b:b['payload']['run'].__setitem__('expectedVersion',2)),('overflow int64',lambda b:b['payload']['run'].__setitem__('expectedVersion','9223372036854775808')),('missing approval digest',lambda b:b['payload'].pop('resultApprovalDigest'))]:
 b=deepcopy(original['business']);modify(b);ck(name,business,b,False)
for part,key in [('result','sourceContextUsed'),('receipt','currentSourceUsed')]:
 b=deepcopy(e[part]);b[key]=None;ck('LOCAL still requires nonnull '+key,{**local,'$ref':'#/$defs/'+part},b,False)
# Preserve both original native SourceUsed gates; never replace required19 with a local DocRef.
cbb=native['$defs']['cbb1bce9e023121684f4b8e8'];registry=registry.with_resource(cbb['$id'],Resource.from_contents(cbb));nR=native['$defs']['93525a37853ef3d7f232b9fb'];nodes.extend([{'path':str(nativePath.relative_to(R)),'sha256':sha(raw),'pointer':'/$defs/cbb1bce9e023121684f4b8e8','node':cbb},{'path':str(nativePath.relative_to(R)),'sha256':sha(raw),'pointer':'/$defs/93525a37853ef3d7f232b9fb','node':nR}]);assert len(cbb['required'])==19
es=ck('原native R未通过SourceContextUsed','native R'and nR['properties']['result'],e['result'],False);assert all(list(x.path)and list(x.path)[0]=='sourceContextUsed'for x in es)
ck('原outer currentSourceUsed门未通过',nR['properties']['currentSourceUsed'],e['receipt']['currentSourceUsed'],False)
BRIDGE.close();(O/'准确原节点与标准pin.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2));(O/'原B378与LOCAL严格标准首证.json').write_text(json.dumps({'checks':checks,'parent440Strict':True,'source378RefResources':len(seen),'nativeSourceGatesPassed':False,'localActualPositiveAllowed':True,'nodePatternCalls':BRIDGE.calls},ensure_ascii=False,indent=2));print('checks',len(checks),'patterns',BRIDGE.calls)
