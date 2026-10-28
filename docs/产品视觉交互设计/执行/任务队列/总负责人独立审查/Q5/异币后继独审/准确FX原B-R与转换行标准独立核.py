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
modelPath=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';mb=modelPath.read_bytes();assert sha(mb)=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';model=json.loads(mb);table={t['name']:t for t in model['tables']};saved={}
saved['cash_vault']=table['cash_vault'];assert len(table['cash_vault']['columns'])==18
for row in json.loads((O/'独立FX初始完整来源.json').read_text())['currentData']['cashVaults']:
 cols={c['name']:c for c in table['cash_vault']['columns']};assert set(row)==set(cols);assert all(v is not None or cols[k]['nullable'] for k,v in row.items());checks.append({'name':'真实现金vault18完整列NULL','valid':True})
for item in json.loads((O/'独立三次完整原件.json').read_text()):
 name=item['name'];o=item['original'];e=o['effect'];ck(name+'完整12顶层6payload原B','B',B,o['business']);es=ck(name+'原native R仍欠source','R',RN,e['result'],False);assert all(x.path and list(x.path)[0]=='sourceContextUsed'for x in es)
 for i,r in enumerate(e['result']['matches']):ck(name+'原R13列match'+str(i),'match',match,r)
 for kind in ['payroll_payment_allocation','payroll_liability_control']:
  for row in e['objects'][kind]:
   cols={c['name']:c for c in table[kind]['columns']};assert set(row)==set(cols);assert all(v is not None or cols[k]['nullable']for k,v in row.items());saved[kind]=table[kind];checks.append({'name':name+kind+'完整列/NULL','valid':True})
 for kind,row in [('command_receipt',e['receiptRow']),('outbox_event',e['objects']['outbox_event'])]:
  cols={c['name']:c for c in table[kind]['columns']};assert set(row)==set(cols);assert all(v is not None or cols[k]['nullable']for k,v in row.items());saved[kind]=table[kind];checks.append({'name':name+kind+'完整原列/NULL','valid':True})

extraRoot=R/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts'
extraRows={};extraResources=[]
for f in extraRoot.glob('*.json'):
 data=json.loads(f.read_text())
 if '$id' in data:extraResources.append((data['$id'],Resource.from_contents(data)))
extraRegistry=Registry().with_resources(extraResources)
for item in json.loads((O/'独立三次完整原件.json').read_text()):
 o2=item['original'];e=o2['effect'];docs={d['reference']['documentRevisionId']:d for d in e['documents']};source=docs[o2['business']['payload']['reconciliationSource']['documentRevisionId']]['body']
 for role,value in [('payroll.match.source',source),('payroll.match.operation',source['matches'][0]),('payroll.conversion',source['matches'][0]['conversion'])]:
  f=extraRoot/(role+'.schema.json');node=json.loads(f.read_text());val=validators.validator_for(node)(node,registry=extraRegistry,format_checker=formats);es=list(val.iter_errors(value));assert not es,(role,[x.message for x in es]);checks.append({'name':item['name']+role,'valid':True});extraRows[role]={'path':str(f),'sha256':sha(f.read_bytes()),'node':node}
for row in json.loads((O/'独立FX初始完整来源.json').read_text())['currentData']['fxRates']:
 f=extraRoot/'row.fx_rate_revision.schema.json';node=json.loads(f.read_text());val=validators.validator_for(node)(node,registry=extraRegistry,format_checker=formats);es=list(val.iter_errors({'table':'fx_rate_revision','row':row}));assert not es,[e.message for e in es];checks.append({'name':'真实14列率原378标准','valid':True});extraRows['fx_rate_revision']={'path':str(f),'sha256':sha(f.read_bytes()),'node':node};saved['fx_rate_revision']=table['fx_rate_revision'];assert set(row)=={x['name'] for x in table['fx_rate_revision']['columns']}
(O/'准确FX转换角色与率父原节点.json').write_text(json.dumps(extraRows,ensure_ascii=False,indent=2))

b=deepcopy(o['business']);del b['partyAdmission'];ck('原B不可省partyAdmission','B',B,b,False);
extraRoot=R/'docs/system/新MES系统设计/全波次设计附件/U24逐栏输出/payroll378/contracts'
extraRows={};extraResources=[]
for f in extraRoot.glob('*.json'):
 data=json.loads(f.read_text())
 if '$id' in data:extraResources.append((data['$id'],Resource.from_contents(data)))
extraRegistry=Registry().with_resources(extraResources)
for item in json.loads((O/'独立三次完整原件.json').read_text()):
 o2=item['original'];e=o2['effect'];docs={d['reference']['documentRevisionId']:d for d in e['documents']};source=docs[o2['business']['payload']['reconciliationSource']['documentRevisionId']]['body']
 for role,value in [('payroll.match.source',source),('payroll.match.operation',source['matches'][0]),('payroll.conversion',source['matches'][0]['conversion'])]:
  f=extraRoot/(role+'.schema.json');node=json.loads(f.read_text());val=validators.validator_for(node)(node,registry=extraRegistry,format_checker=formats);es=list(val.iter_errors(value));assert not es,(role,[x.message for x in es]);checks.append({'name':item['name']+role,'valid':True});extraRows[role]={'path':str(f),'sha256':sha(f.read_bytes()),'node':node}
for row in json.loads((O/'独立FX初始完整来源.json').read_text())['currentData']['fxRates']:
 f=extraRoot/'row.fx_rate_revision.schema.json';node=json.loads(f.read_text());val=validators.validator_for(node)(node,registry=extraRegistry,format_checker=formats);es=list(val.iter_errors({'table':'fx_rate_revision','row':row}));assert not es,[e.message for e in es];checks.append({'name':'真实14列率原378标准','valid':True});extraRows['fx_rate_revision']={'path':str(f),'sha256':sha(f.read_bytes()),'node':node};saved['fx_rate_revision']=table['fx_rate_revision'];assert set(row)=={x['name'] for x in table['fx_rate_revision']['columns']}
(O/'准确FX转换角色与率父原节点.json').write_text(json.dumps(extraRows,ensure_ascii=False,indent=2))

b=deepcopy(o['business']);b['payload']['payment']['expectedVersion']=9007199254742093;ck('payment技术观察也不能数值丢精度','B',B,b,False)
BRIDGE.close();(O/'准确FX原B-R与实际行标准独立首证.json').write_text(json.dumps({'checks':checks,'nodePatternCalls':BRIDGE.calls,'nativeSourceQualified':False,'modelSha256':sha(mb),'scope':'actual three NEW FX commands B/match shape and raw column relations, not full native outer/SQL'},ensure_ascii=False,indent=2));(O/'准确FX所读模型与合同节点.json').write_text(json.dumps({'nativePath':str(nativePath),'nativeSha256':sha(raw),'B':B,'R':RN,'match':match,'modelPath':str(modelPath),'modelSha256':sha(mb),'tableNodes':saved},ensure_ascii=False,indent=2));print('schema/raw expected checks',len(checks),'patterns',BRIDGE.calls)
