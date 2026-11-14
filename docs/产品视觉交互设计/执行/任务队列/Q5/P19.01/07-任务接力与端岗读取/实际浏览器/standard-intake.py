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
base=validators.validator_for(schema,default=None);assert base is not None;base.check_schema(schema)
for version,klass in list(validators._VALIDATORS.items()):
 if klass is base:
  extended=validators.extend(klass,{'pattern':node_pattern});validators.validates('q5-local-node-'+version)(extended)
cls=validators.validator_for(schema,default=None);FC=FormatChecker(formats=['uuid','date','date-time']);registry=Registry(retrieve=deny);results=[]
chain=json.loads((OUT.parent.parent/'01-任职完整原包/十四准确身份现行选择链.json').read_text())['entries'];entry=next(e['selectedDetail'] for e in chain if e['av']=='AV458-36e838ff3b457c700b52');pin=entry['pins']['nativeInput'];assert sha(ROOT/pin['path'])==pin['sha256'];request=json.loads((ROOT/pin['path']).read_text())
for key in pin['pointer'].strip('/').split('/'):request=request[key]
business=request['properties']['business'];payload=business['properties']['payload'];employee=payload['properties']['employee']
pub=next(e['selectedDetail'] for e in chain if e['command']=='master.employee.publishDraft');pubDocs=[]
for key in ['nativeInput','actualResponse']:
 pin=pub['pins'][key];assert sha(ROOT/pin['path'])==pin['sha256'];doc=json.loads((ROOT/pin['path']).read_text())
 for part in pin['pointer'].strip('/').split('/'):doc=doc[part]
 pubDocs.append(doc)
fragments={'employee':{'$schema':schema['$schema'],**employee},'payload':{'$schema':schema['$schema'],**payload},'business':{'$schema':schema['$schema'],**business},'employee_publish_business':{'$schema':schema['$schema'],**pubDocs[0]['properties']['business']},'employee_publish_result':{'$schema':schema['$schema'],**pubDocs[1]['properties']['result']}}
for fragment in fragments.values():base.check_schema(fragment)
def run(value,role,name,expected=True):
 errors=list(cls(fragments[role],registry=registry,format_checker=FC).iter_errors(value));valid=not errors;assert valid==expected,(name,valid,[e.message for e in errors]);results.append({'name':name,'role':role,'expectedValid':expected,'actualValid':valid,'errors':[{'path':list(e.path),'message':e.message}for e in errors]})
origin=json.loads((OUT/'员工前步实际原件.json').read_text())['attempts'][-1];run(origin['business'],'employee_publish_business','actual original employee publish B');run(origin['result'],'employee_publish_result','actual original employee publish R')
first=json.loads((OUT/'任职实际受领准备.json').read_text())['intakes'][0];fresh=json.loads((OUT/'新读取代次实际任职准备.json').read_text())['intakes'][1]
run(first['partialPayload']['employee'],'employee','first actual intake exact employee child')
run(fresh['partialPayload']['employee'],'employee','new read generation exact employee child')
run(fresh['partialPayload'],'payload','partial input is not complete assignment payload',False)
run({'payload':fresh['partialPayload']},'business','partial intake is not a native business input',False)
bad=deepcopy(fresh['partialPayload']['employee']);bad['expectedVersion']=1;run(bad,'employee','numeric employee CAS rejected',False)
BRIDGE.close();assert not retrievals
result={'scope':'ACTUAL_EMPLOYEE_PUBLISH_B_R_AND_EXACT_ASSIGNMENT_EMPLOYEE_CHILD_ONLY','caseCount':len(results),'cases':results,'dialect':schema['$schema'],'metaCheckSchema':True,'nodePatternCalls':BRIDGE.calls,'networkRetrievals':retrievals,'assignmentBusinessOrNativeOuterIssued':False,'limits':'Seven checks: original employee publish B/R, two actual intake employee child fragments; partial payload and business deliberately fail complete original assignment requirements; numeric CAS rejected. Missing eleven required payload fields are not fabricated.'}
(OUT/'实际前结果与任职字段标准层核验.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({k:v for k,v in result.items()if k!='cases'},ensure_ascii=False,indent=2))
