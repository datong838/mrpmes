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


from decimal import Decimal as D
O=Path(__file__).resolve().parent
read=lambda n:json.loads((O/n).read_text())
s=read('18-后继后当前完整来源.json');before=read('07-取消后当前完整依据.json');w=read('15-后继2.5完整原B与R.json');c=read('05-取消原B与R.json')
checks={}
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
h=lambda x:sha(canon(x).encode())
checks['firstWageExactBytes']=(O/'02-首笔工资原B与R.json').read_bytes()==(O/'16-首笔工资末读原B与R.json').read_bytes()
checks['cancelExactBytes']=(O/'05-取消原B与R.json').read_bytes()==(O/'17-取消末读原B与R.json').read_bytes()
checks['publicationOriginUnchanged']=s['origin']==before['origin']
ref=w['effect']['response']['nativeResult']['result']['paymentBudgetAfter'];docs=[d for d in s['documents'] if d['reference']==ref];assert len(docs)==1
body=docs[0]['body'];budget=body['afterBudgetSnapshot'];p=budget['payment'];line=budget['recipients'][0]
checks['actualBudgetDigest']=h(body)==ref['digest']
checks['actualNewRequestDigest']=h(w['business'])==w['requestDigest']
checks['remaining20']=p['remainingAmount']==line['remainingAmount']=='20.0000'
checks['wage20']=p['payrollNetUsed']==line['payrollUsedAmount']=='20.0000'
checks['ordinary30']=p['settlementNetUsed']==line['settlementNetUsed']=='30.0000'
checks['direct30']=p['otherNetUsed']==line['otherNetUsed']=='30.0000'
checks['paymentConservation']=D(p['amount'])-sum(D(p[k]) for k in ('settlementNetUsed','payrollNetUsed','otherNetUsed'))==D(p['remainingAmount'])
checks['lineConservation']=D(line['actualAmount'])-D(line['usedAmount'])==D(line['remainingAmount'])
checks['lineUsed80']=line['usedAmount']=='80.0000'
checks['twoPayrollReceipts']=len(s['completedReceiptRows'])==2
checks['oneCancellation']=len(s['ordinaryHistory'])==len(s['financeAttempts'])==1
checks['oneReversal']=len(s['currentData']['settlementReversals'])==1
checks['threeUseEvents']=len(s['currentData']['useEvents'])==3
checks['sameControlsOther']=[x for x in s['controls'] if x['employee_id']!=line.get('employeeId','19100000-0000-4000-8000-000000000010')]==[x for x in before['controls'] if x['employee_id']!='19100000-0000-4000-8000-000000000010']
for k in ('payments','lines','revisions','financialDocuments','settlementAllocations','allocationValuations','useScopes','useEvents','settlementReversals'):
 checks[k+'UnchangedAfterSuccessor']=s['currentData'][k]==before['currentData'][k]
old={x['id']:x for x in before['controls']};new={x['id']:x for x in s['controls']};cid=w['effect']['response']['nativeResult']['result']['matches'][0]['controlId'];checks['wageControlPlusOne']=int(new[cid]['row_version'])==int(old[cid]['row_version'])+1
checks['controlBasisStable']=new[cid]['current_basis_id']==old[cid]['current_basis_id']
checks['cancelNoControlAdvance']=s['ordinaryHistory'][0]['beforeControls']==s['ordinaryHistory'][0]['afterControls']
checks['allBeforeDocumentsPreserved']=all(next((z for z in s['documents'] if z['reference']==d['reference']),None)==d for d in before['documents'])
checks['137Docs']=len(s['documents'])==137
schemaPath=R/'docs/system/新MES系统设计/全波次设计附件/U25整轮审查/financeContracts510/P1-结算票据日息契约/19完整业务结果及票据读取.bundle.schema.json';schema=json.loads(schemaPath.read_text());fmt=FormatChecker(formats=['uuid','date','date-time'])
for kind,data in [('B',c['business']),('R',c['effect']['response']['result'])]:
 target={**schema,'$ref':'#/$defs/'+kind+'-AV458-428b6b1170d98dba2de6'};cls=validators.validator_for(target);errors=list(cls(target,format_checker=fmt).iter_errors(data));checks['selected510'+kind]=not errors
modelPath=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';raw=modelPath.read_bytes();assert sha(raw)=='46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63';table=next(t for t in json.loads(raw)['tables'] if t['name']=='allocation_valuation_snapshot');row=next(r for r in s['currentData']['allocationValuations'] if r['id']==c['business']['payload']['originalValuationSnapshotId']);checks['actual16ColumnValuation']=len(row)==16 and set(row)=={v['name'] for v in table['columns']};checks['originalValuationDigest']=h(row)==c['business']['payload']['originalDigest']
checks['nativeNotAuthorized']=c['effect']['response']['native139Compatible'] is False and body['nativeExecutionAuthorized'] is False
BRIDGE.close()
out={'scope':'根67真实后继与历史原件/来源/510内容独立核，不授native资格','checks':checks,'passed':all(checks.values()),'schemaSHA':sha(schemaPath.read_bytes()),'budget':budget,'actualOwnerCase':w['effect']['response']['nativeResult']['result']['sourceContextUsed']['actualLocalExecutionOrigin']}
(O/'19-根后继与首末原件独立核.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'failed':[k for k,v in checks.items() if not v]},ensure_ascii=False));assert all(checks.values())
