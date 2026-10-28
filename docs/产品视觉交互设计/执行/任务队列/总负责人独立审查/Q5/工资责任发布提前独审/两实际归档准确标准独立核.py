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

for filename in ['实际浏览器/候选8812/15-实际发布完整原件.json','措辞与标签补正/实际浏览器/07-8813正常发布完整原件.json']:
 o=json.loads((D/filename).read_text()); e=o['effect']; docs={d['reference']['documentRevisionId']:d for d in e['documents']}
 ck(filename+'准确原B',business,o['business']);ck(filename+'完整378来源14',source,docs[o['business']['payload']['publicationSource']['documentRevisionId']]['body'])
 for part in ['result','receipt','trace']:ck(filename+' LOCAL '+part,{**local,'$ref':'#/$defs/'+part},e['traceBody'] if part=='trace'else e[part])
BRIDGE.close();(O/'两实际归档准确标准独立首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'freshBrowser':False},ensure_ascii=False,indent=2));print('actual archives standard',len(checks),'patterns',BRIDGE.calls)
