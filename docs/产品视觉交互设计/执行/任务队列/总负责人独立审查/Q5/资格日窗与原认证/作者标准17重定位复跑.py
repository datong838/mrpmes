# -*- coding: utf-8 -*-
from pathlib import Path
import json,hashlib,ast,subprocess,collections,sys
from copy import deepcopy
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=next(p for p in Path(__file__).resolve().parents if (p/'HANDOFF.md').exists())
SRC=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q5/P19.01/03-资格日窗与原认证原包/实际浏览器'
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
record=json.loads((SRC.parent/'资格准确原请求响应及显式覆盖.json').read_text());pinsToCheck=[record['selectionChain']['selectedDetail']['pins']['nativeInput'],record['selectionChain']['selectedDetail']['pins']['actualResponse']];bundles=[]
for meta in pinsToCheck:
 path=ROOT/meta['path'];assert sha(path)==meta['sha256'];bundles.append(json.loads(path.read_text()))
request=record['request'];response=record['response'];assert request==bundles[0]['$defs'][request['$id'].rsplit(':',1)[-1]];assert response==bundles[1]['$defs'][response['$id'].rsplit(':',1)[-1]]
overlay=record['selectedOverlay'];assert overlay['id']=='D515-HR-01' and overlay['exactEntry']=='UNIT515-d3f8090dd440a567ddb87e7f';assert [x['field']for x in overlay['nativeCandidateOverrides']]==['/payload/validFrom','/payload/validTo','/payload/qualificationLevel']
original={'$schema':request['$schema'],'title':'原native未改投影','type':'object','additionalProperties':False,'properties':{k:deepcopy(request['properties'][k])for k in ['businessDate','reason','approvalRef','payload']},'required':['businessDate','reason','payload','approvalRef']}
expected=deepcopy(original);expected['title']='D515-HR-01显式覆盖的本地业务投影（非原生wire）';props=expected['properties']['payload']['properties'];props['validFrom']={'type':'string','format':'date','description':'D515-HR-01真实日历日期，不截时刻'};props['validTo']={'oneOf':[{'type':'string','format':'date'},{'type':'null'}],'description':'D515-HR-01含终日；NULL明确无期限'};props['qualificationLevel']['maxLength']=64
candidate=json.loads((SRC.parent/'仅本地D515业务投影核验.schema.json').read_text());assert candidate==expected
base=validators.validator_for(candidate,default=None);assert base is not None
for doc in [*bundles,candidate]:base.check_schema(doc)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-local-node-'+version)(extended)
cls=validators.validator_for(candidate,default=None);FC=FormatChecker(formats=['uuid','date','date-time']);registry=Registry(retrieve=deny);results=[];resultSchema={'$schema':response['$schema'],**response['properties']['result']}
def run(value,role,name,expected=True,originalNative=False):
 fragment=original if originalNative else candidate if role=='business' else resultSchema;errors=list(cls(fragment,registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'role':role,'originalNativeUnmodifiedProjection':originalNative,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
group=json.loads((SRC/'资格三已知一未知完整原件.json').read_text())
for i,a in enumerate(group['attempts']):
 run(a['business'],'business','actual business '+str(i))
 if a['status']=='recorded':run(a['result'],'result','actual result '+str(i))
 else:assert a['result'] is None and a['resultDigest'] is None
for file in ['首日认证unknown原输入.json','旧单日读取后无期限仍unknown原件.json']:
 v=json.loads((SRC/file).read_text());a=v[-1]if isinstance(v,list)else v;assert a['status']=='unknown' and a['result'] is None;run(a['business'],'business','prior unknown '+file)
a=group['attempts'][0];b=deepcopy(a['business']);b['payload']['validFrom']='2026-10-28T00:00:00+08:00';run(b,'business','date-time cannot be truncated',False)
b=deepcopy(a['business']);b['payload']['validFrom']='2026-02-30';run(b,'business','real calendar date required',False)
b=deepcopy(a['business']);del b['payload']['validTo'];run(b,'business','NULL cannot be omitted',False)
b=deepcopy(group['attempts'][2]['business']);b['payload']['qualificationLevel']+='G';run(b,'business','65 characters refused by explicit overlay',False)
b=deepcopy(a['business']);del b['approvalRef'];run(b,'business','required approvalRef retained',False)
r=deepcopy(a['result']);r['version']='1';run(r,'result','result cannot fabricate source version',False)
r=deepcopy(a['result']);r['canStart']=True;run(r,'result','result cannot grant start',False)
run(a['business'],'business','old native date-time projection remains incompatible, not relabeled',False,True)
BRIDGE.close();assert not retrievals
checkedPaths=[source,bridge]+[ROOT/meta['path'] for meta in pinsToCheck]
result={'scope':'EXPLICIT_D515_HR_01_LOCAL_BUSINESS_AND_ORIGINAL_RESULT_ONLY','selectedOverlayId':overlay['id'],'overlayFieldsExactlyThree':True,'requiredApprovalRefPreserved':True,'originalNativeUnmodified':True,'dialect':candidate['$schema'],'metaCheckSchema':True,'caseCount':len(results),'cases':results,'sourcePins':{str(path.relative_to(ROOT)):sha(path) for path in checkedPaths},'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeWireOrTrustedApprovalOrResourceFreezeVerified':False,'limits':'Four actual B projections, three actual result objects, two earlier unknown inputs, seven rejection controls and one explicit unchanged-old-native incompatibility check. Local B is not the original native request envelope; only explicitly selected day/NULL/64 overrides are applied.'}
(OUT/'作者标准17单独复跑.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
