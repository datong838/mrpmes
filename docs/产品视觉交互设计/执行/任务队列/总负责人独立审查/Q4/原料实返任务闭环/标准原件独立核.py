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
P=R/'docs/system/新MES系统设计/全波次设计附件';paths=[P/'U25整轮审查/integration465/contracts'/('subcontract454.'+kind+'-AV458-bd5b17dff730a7581c3b.schema.json') for kind in ['business','outcome','result']]+[P/'U25整轮审查/integration462/contracts/committed.objects.schema.json',P/'U21完整契约/equivalence447/contracts/document.ref.schema.json'];schemas=[json.loads(p.read_text()) for p in paths];registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network disallowed '+u)))
from referencing import Resource
registry=registry.with_resources((s['$id'],Resource.from_contents(s)) for s in schemas);checks=[]
def ck(n,s,v,ok=True,onlySource=False):
 cls=validators.validator_for(s,default=None);cls.check_schema(s);err=list(cls(s,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert (not err)==ok,(n,[e.message for e in err])
 if onlySource:assert len(err)==1 and list(err[0].path)==['sourceUsed'] and err[0].validator=='type',(n,[(list(e.path),e.message) for e in err])
 checks.append({'name':n,'valid':not err,'expected':ok,'expectedOnlyMissingSourceUsed':onlySource})
A=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q4/P13.02/原料实返任务闭环';a=json.loads((O/'独立新两件原件.json').read_text())[0];bodies=[('new1',a['first']['body']),('new2',a['second']['body'])]+[(n,json.loads((A/n).read_text())) for n in ['当前源06-原键恢复第一件原结果.json','当前源10-第二件当前源原结果.json']]
for n,b in bodies:
 ck(n+' actual B candidate',schemas[0],b['nativeBusinessCandidate']);ck(n+' actual outcome',schemas[1],b['nativeResultCandidate']['outcome']);[ck(n+' typed committed '+str(j),schemas[3],obj) for j,obj in enumerate(b['nativeResultCandidate']['committedObjects'])];ck(n+' fullR intentionally incomplete',schemas[2],b['nativeResultCandidate'],False,True);assert b['nativeAdmission'] is False and b['nativeResultCandidate']['sourceUsed'] is None
# accurate current selection, exact AV not same code family
sel=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json';entries=json.loads(sel.read_text())['entries'];matches=[(i,x) for i,x in enumerate(entries) if x['actionVariantKey']=='AV458-bd5b17dff730a7581c3b'];assert len(matches)==1;i,e=matches[0];assert e['unitKey']=='UNIT515-10d2b2867ee34e8deec1c546' and e['commandCode']=='subcontract.receivePartial'
BRIDGE.close();(O/'准确Schema与入口所读节点.json').write_text(json.dumps({'schemas':[{'path':str(p.relative_to(R)),'sha256':sha(p.read_bytes()),'pointer':'','node':s} for p,s in zip(paths,schemas)],'entry':{'path':str(sel.relative_to(R)),'sha256':sha(sel.read_bytes()),'pointer':'/entries/'+str(i),'node':e}},ensure_ascii=False,indent=2)+'\n');(O/'标准独立有效首证.json').write_text(json.dumps({'checks':checks,'patternCalls':BRIDGE.calls,'allExpected':True,'nativeFullResultAccepted':False,'nativeMissing':'sourceUsed type NULL, cannot substitute local document or 148/layout/15 guards'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'nativeFullRExpectedIncomplete':4,'patterns':BRIDGE.calls}))
