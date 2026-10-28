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
X=json.loads((O/'独立实际取消角色.json').read_text());p=X['packet'];registered=json.loads((O/'实际零outcome内容角色.json').read_text());new={s['schema']['$id']:s['schema']for s in registered['schemas']};registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('external ref denied '+u)))
for uri,n in new.items():registry=registry.with_resource(uri,Resource.from_contents(n))
checks=[]
def ck(name,n,v,ok=True):
 cl=validators.validator_for(n,default=validators.Draft202012Validator);cl.check_schema(n);es=list(cl(n,registry=registry,format_checker=FormatChecker(formats=['uuid','date','date-time'])).iter_errors(v));assert (not es)==ok,(name,[e.message for e in es]);checks.append({'name':name,'expected':ok,'valid':not es,'errors':[{'path':list(e.path),'validator':e.validator,'message':e.message[:120]}for e in es]});return es
rr=X['rows']['insert']['quality_measurement_attempt_resolution'][0];facts=json.loads(rr['typed_outcome']);events=X['rows']['insert']['quality_sample_piece_event'];details=[json.loads(e['typed_details']) for e in events];ck('new memberFacts inner','urn:local:qlt02:cancel-member-facts.1'and new['urn:local:qlt02:cancel-member-facts.1'],facts)
for i,d in enumerate(details):ck('new eventDetails inner '+str(i),new['urn:local:qlt02:cancel-member-event-details.1'],d)
for doc in p['documents']:
 if doc.get('target'):
  uri='urn:local:qlt02:cancel-resolution-content.2' if doc['target']['table']=='quality_measurement_attempt_resolution' else 'urn:local:qlt02:cancel-piece-event-content.2';ck('new exact outer '+doc['target']['id'],new[uri],doc['body'])
Cpath=O/'固定截点/docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选/物化/physicalRawContracts.json';C=json.loads(Cpath.read_text());old=[]
for k in ['attempt_resolution.outcome','piece_event.details','quality_measurement_attempt_resolution.content']:
 pin=C['roles'][k];a=(R/pin['path']).read_bytes();assert sha(a)==pin['sha256'];n=json.loads(a);assert n==pin['schema'];old.append({'role':k,'path':pin['path'],'sha256':pin['sha256'],'node':n})
oldTyped={'schemaVersion':'quality.attempt-resolution.outcome.1','phase':'cancelled','pieceOutcomes':[{**{k:m[k]for k in ['attemptPieceId','pieceId','physicalEffect','startedAt','finishedAt','observedAt','actualReporterId','actualOperatorId','operatorIdentityState']},'sourceInputRevisionId':m['notStartedInputRevisionId']}for m in facts['members']],'dispatchFenceClosed':True,'notStartedEvidenceRevisionId':facts['notStartedInputRevisionId']}
ck('original268 typed rejects no phantom IDs',old[0]['node'],oldTyped,False);es=ck('old cancelled branch exact missing actual outcome IDs',old[0]['node']['oneOf'][2],oldTyped,False);assert len(es)==10 and all(e.validator=='required' and any(k in e.message for k in ['pieceOutcomeId','revisionNo'])for e in es)
oldDetail={'schemaVersion':'quality.sample-piece.event-details.1','action':'outcome_recorded','attemptPieceId':facts['members'][0]['attemptPieceId']};ck('original268 eventDetails rejects absent pieceOutcomeId',old[1]['node'],oldDetail,False)
rdoc=next(d for d in p['documents']if d.get('target',{}).get('table')=='quality_measurement_attempt_resolution');v=deepcopy(rdoc['body']);v['schemaVersion']=old[2]['node']['properties']['schemaVersion']['const'];v['resolution']['typed_outcome']=oldTyped;ck('original resolution outer rejects honest zero outcome inner',old[2]['node'],v,False)
q=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q3/实际取消任务/实际注册Schema共存证据.json';oldOuter=json.loads(q.read_text())['cancel']['schema'];evdoc=next(d for d in p['documents']if d.get('target',{}).get('table')=='quality_sample_piece_event');v=deepcopy(evdoc['body']);v['schemaVersion']=oldOuter['properties']['schemaVersion']['const'];v['event']['typed_details']=oldDetail;ck('old local event outer embedding268 rejects missing outcome ID',oldOuter,v,False)
v=deepcopy(facts);v['members'][0]['pieceOutcomeId']=facts['attemptId'];ck('new facts cannot append phantom future outcome ID',new['urn:local:qlt02:cancel-member-facts.1'],v,False)
v=deepcopy(details[0]);v['startedAt']='2026-10-28T00:00:00.000000Z';ck('not started details cannot fabricate time',new['urn:local:qlt02:cancel-member-event-details.1'],v,False)
v=deepcopy(rdoc['body']);del v['resolution']['typed_outcome']['dispatchFenceProofInputRevisionId'];ck('new outer cannot omit proof parent',new['urn:local:qlt02:cancel-resolution-content.2'],v,False)
BRIDGE.close();(O/'新旧内容角色标准首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'original268Compatible':False,'newLocalClosedRoles':True,'scope':'actual new registered inner/outer schemas; old compatibility rejection preserved; not formal issuer'},ensure_ascii=False,indent=2));(O/'新旧内容角色准确节点.json').write_text(json.dumps({'old':old,'oldLocalEventOuter':{'path':str(q.relative_to(R)),'sourceSha256':sha(q.read_bytes()),'node':oldOuter},'newActualRegistered':registered},ensure_ascii=False,indent=2));print('checks',len(checks),'patterns',BRIDGE.calls)
