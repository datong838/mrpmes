from pathlib import Path
import json,hashlib,ast,collections,subprocess,re,datetime
from jsonschema import validators,FormatChecker,exceptions
from referencing import Registry,Resource
R=Path.cwd();O=Path(__file__).resolve().parent;P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/四证据与本地来源闭环-修订1/本地权源起源';M=P/'安装材料与父图';HERE=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/隔离标准Schema工具';NODE='/Users/ddt/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin/node';source=HERE/'standard_review.py';bridge=HERE/'node-pattern-bridge.mjs';sha=lambda b:hashlib.sha256(b).hexdigest();canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'));dh=lambda x:sha(canon(x).encode())
toolpins=json.loads((R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/模块5标准Schema工具/审前指纹.json').read_text())
for p in [source,bridge]:assert sha(p.read_bytes())==next(r['sha256'] for r in toolpins if r['path']==str(p.relative_to(R)))
astnodes=[n for n in ast.parse(source.read_text()).body if isinstance(n,(ast.ClassDef,ast.FunctionDef)) and n.name in ['NodeBridge','node_pattern']];exec(compile(ast.Module(body=astnodes,type_ignores=[]),str(source),'exec'),globals());BRIDGE=NodeBridge();pattern_classes=collections.Counter()
for version,cls in list(validators._VALIDATORS.items()):
 if cls.META_SCHEMA.get('$id')=='https://json-schema.org/draft/2020-12/schema':validators.validates('root-r3-node-'+version)(validators.extend(cls,{'pattern':node_pattern}))
artifact='actual-route-targets-a20a93ad-36af-4e8e-96c7-ef1a1428f054.json';x=json.loads((P/artifact).read_text());meta=json.loads((M/'exact-material-sources.json').read_text());resources=dict(meta['schemas']);pins=[];readnodes=[]
for m in meta['pins']:
 p=R/m['path'];b=p.read_bytes();assert sha(b)==m['sha256'];pins.append({**m,'bytes':len(b)})
 if p.suffix=='.json' and 'model-proposal' not in p.name:
  v=json.loads(b)
  if v.get('$id') in resources:assert v==resources[v['$id']];readnodes.append({'path':m['path'],'pointer':'','sha256':sha(b),'node':v})
# only actual selected 8 model nodes, never duplicate full model
model=next(m for m in meta['pins'] if 'model-proposal' in m['path']);modeljson=json.loads((R/model['path']).read_text())
for name,v in meta['tables'].items():
 node=modeljson
 for k in v['pointer'].split('/')[1:]:node=node[int(k)] if isinstance(node,list) else node[k]
 assert node==v['definition'];readnodes.append({'path':model['path'],'pointer':v['pointer'],'sha256':model['sha256'],'node':node})
for p in sorted((M/'显式LOCAL目标材料').glob('record-*.schema.json')):
 s=json.loads(p.read_text());kind=p.name[len('record-'):-len('.schema.json')];assert dh(s)==x['targetRecordSchemaDigests'][kind];resources[s['$id']]=s;pins.append({'path':str(p.relative_to(R)),'sha256':sha(p.read_bytes())});readnodes.append({'path':str(p.relative_to(R)),'pointer':'','sha256':sha(p.read_bytes()),'node':s})
for k in ['scopeBindingsSchema','targetDecisionSchema']:resources[x[k]['$id']]=x[k]
for reg in x['actualInputObjects']['schemaRegistrations']:
 s=json.loads(reg['schemaDocumentBytes']);assert dh(s)==reg['schemaDigest'];resources[s['$id']]=s
registry=Registry(retrieve=lambda u:(_ for _ in ()).throw(Exception('network disallowed '+u))).with_resources((u,Resource.from_contents(s)) for u,s in resources.items());checker=FormatChecker(formats=['uuid','date','date-time']);checks=[]
@checker.checks('utc6')
def utc6(v):
 if not isinstance(v,str):return True
 if not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z',v):return False
 try:datetime.datetime.strptime(v,'%Y-%m-%dT%H:%M:%S.%fZ');return True
 except ValueError:return False
def ck(n,s,v,ok=True):
 cls=validators.validator_for(s,default=None);cls.check_schema(s);errs=list(cls(s,registry=registry,format_checker=checker).iter_errors(v));assert (not errs)==ok,(n,[e.message for e in errs]);checks.append({'name':n,'valid':not errs,'expected':ok})
for i,row in enumerate(x['targetPublication']['records']):
 s=resources['urn:mrpmes:local:authority-target-record:'+row['carrierKind']+':1'];ck('actual record '+str(i)+' '+row['carrierKind'],s,row);ck('closed record rejects extra '+str(i),s,{**row,'unexpected':True},False)
regs={r['id']:json.loads(r['schemaDocumentBytes']) for r in x['actualInputObjects']['schemaRegistrations']}
for d in x['actualInputObjects']['documents']:
 assert sha(d['bytes'].encode())==d['sha256'];body=json.loads(d['bytes']);ck('actual input document '+d['revisionId'],regs[d['schemaRevisionId']],body)
 if body.get('schemaVersion')=='LOCAL-GENESIS-ORIGIN-DOCUMENT.1':assert sha(body['payloadBytes'].encode())==body['payloadSHA256']
ck('original416 full plan',resources['urn:mrpmes:auth416:bootstrap.plan'],x['actualInputPlan']);ck('original416 full request',resources['urn:mrpmes:auth416:bootstrap.request'],x['actualInputRequest']);ck('original416 actual R',resources['urn:mrpmes:auth416:bootstrap.response'],x['targetPublication']['original'])
for field in ['allowEverything','bootstrapBypass']:
 bad=json.loads(canon(x['actualInputPlan']));bad[field]=True;ck('original416 rejects new backdoor '+field,resources['urn:mrpmes:auth416:bootstrap.plan'],bad,False)
ck('actual complete Scope carrier',x['scopeBindingsSchema'],x['targetPublication']['scopeBindings'])
for i,decision in enumerate(x['targetDecisions']):
 ck('actual v2 owner decision '+str(i),x['targetDecisionSchema'],{'challenge':decision['challenge'],'signature':decision['signature']}) if 'challenge' in x['targetDecisionSchema'].get('properties',{}) else None
# decision documents are the actual schema carrier, not arbitrary output wrapper
for row in x['targetPublication']['records']:
 if row['carrierKind']=='document' and row['body']['schemaUri']==x['targetDecisionSchema']['$id']:
  body=json.loads(row['body']['bytes']);ck('actual v2 signed document '+row['id'],x['targetDecisionSchema'],body)
  for field in ['scopeAssessmentDigest','scopeAssessmentValidFrom','scopeAssessmentValidUntil']:
   bad=json.loads(canon(body));del bad['challenge'][field];ck('v2 requires '+field+' '+row['id'],x['targetDecisionSchema'],bad,False)
BRIDGE.close();(O/'准确原节点与Schema.json').write_text(json.dumps(readnodes,ensure_ascii=False,indent=2)+'\n');(O/'标准所读源pin.json').write_text(json.dumps(pins,ensure_ascii=False,indent=2)+'\n');(O/'标准独立有效首证.json').write_text(json.dumps({'artifact':artifact,'artifactSha256':sha((P/artifact).read_bytes()),'allPass':True,'recordCount':len(x['targetPublication']['records']),'inputDocuments':len(x['actualInputObjects']['documents']),'checks':checks,'nodePatternCalls':BRIDGE.calls,'schemaSourceNodes':len(readnodes),'scope':'actual current R3 local records, original416 shape plus closed local scopes/v2 decisions; not issuer/IAM/writer qualification'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'pass':True,'checks':len(checks),'patterns':BRIDGE.calls,'sourceNodes':len(readnodes)}))
