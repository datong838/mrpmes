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
schemaPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/native489/contracts/future139.entry.bundle.schema.json'
schema=json.loads(schemaPath.read_text());assert sha(schemaPath)=='aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c'
base=validators.validator_for(schema,default=None);assert base is not None
base.check_schema(schema)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-local-node-'+version)(extended)
cls=validators.validator_for(schema,default=None);FC=FormatChecker(formats=['uuid','date','date-time']);results=[]
registry=Registry(retrieve=deny)

originals=json.loads((OUT.parent/'两准确身份完整原请求响应.json').read_text());wage=next(x for x in originals if x['identity']['commandCode']=='payroll.calculateDraft')['originals'];request=wage['nativeInput'];response=wage['actualResponse']
for doc in [request,response]:assert doc==schema['$defs'][doc['$id'].rsplit(':',1)[-1]]
nestedPath=ROOT/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/nested347/payroll-calculation.schema.json';assert sha(nestedPath)=='76073f3035483b4c88c00b0ec7a4035bfc4518751cbb342ab05050c3f331f557';nested=json.loads(nestedPath.read_text());base.check_schema(nested)
fragments={'business':{'$schema':schema['$schema'],**request['properties']['business']},'result':{'$schema':schema['$schema'],**response['properties']['result']},'snapshot':nested}
for fragment in fragments.values():base.check_schema(fragment)
def run(value,role,name,expected=True):
 errors=list(cls(fragments[role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
actual=[]
for filename in ['05-首草算完整原件与347原文.json','09-争议草算完整原件与347原文.json']:
 x=json.loads((OUT/filename).read_text());actual.append(x);run(x['attempt']['business'],'business',filename+' actual B');run(x['attempt']['result'],'result',filename+' actual R')
 for i,line in enumerate(x['run']['lines']):run(line['calculation_snapshot'],'snapshot',filename+' actual 347 line '+str(i))
 print('checked browser full B/R and 8 snapshots: '+filename,flush=True)
for filename,index in [('03-首草算实际unknown.json',0),('06-争议草算实际unknown.json',1)]:
 x=json.loads((OUT/filename).read_text());assert x['attempts'][index]['result'] is None;run(x['attempts'][index]['business'],'business','actual unknown '+filename)
node=json.loads((OUT.parent/'模型检查/固定85与原80已付70原文.json').read_text());assert node['surface']=='node_local_model_not_browser';o=node['original'];run(o['attempt']['business'],'business','Node-only fixed85 B');run(o['attempt']['result'],'result','Node-only fixed85 R');run(o['run']['lines'][0]['calculation_snapshot'],'snapshot','Node-only fixed85 347')
r=deepcopy(actual[0]['attempt']['result']);r['totalAmount']=None;run(r,'result','result cannot carry unknown total',False)
r=deepcopy(actual[0]['attempt']['result']);r['resultInterpretationProfile']='PAYROLL-CALCULATION-LINE-SUM.local.1';run(r,'result','profile cannot extend closed R',False)
b=deepcopy(actual[0]['attempt']['business']);b['payload']['period']['expectedVersion']=1;run(b,'business','numeric period CAS rejected',False)
v=deepcopy(actual[0]['run']['lines'][0]['calculation_snapshot']);v['amount']='-1.0000';run(v,'snapshot','nonnegative component negative rejected',False)
v=deepcopy(actual[0]['run']['lines'][0]['calculation_snapshot']);v['sourceRows']=[];run(v,'snapshot','fixed component still needs source row roles',False)
v=deepcopy(next(l['calculation_snapshot']for l in actual[0]['run']['lines']if l['component_code']=='HOURS'));del next(r for r in v['sourceRows']if r['table']=='labor_entry_data')['identity']['created_at'];run(v,'snapshot','partition created_at is required',False)
v=deepcopy(actual[0]['run']['lines'][0]['calculation_snapshot']);del v['assignmentArchive']['documentRevisionId'];run(v,'snapshot','assignment archive actual document required',False)
BRIDGE.close();assert not retrievals
result={'scope':'TWO_ACTUAL_BROWSER_PAYROLL_B_R_AND_16_ORIGINAL347_SNAPSHOTS_PLUS_SEPARATE_NODE_FIXED85','caseCount':len(results),'cases':results,'sourcePins':{str(p.relative_to(ROOT)):sha(p)for p in [source,bridge,schemaPath,nestedPath]},'dialect':schema['$schema'],'metaCheckSchema':True,'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'nativeOuterValidated':False,'trustedAlgorithmOrSourceUsedIssued':False,'limits':'Shape/format/pattern only; source/IO/contribution/private owner semantics checked separately. Node fixed85 is not browser evidence. No statement/bank effect.'}
(OUT/'实际工资B_R与347标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k not in ['cases','sourcePins']},ensure_ascii=False,indent=2))
