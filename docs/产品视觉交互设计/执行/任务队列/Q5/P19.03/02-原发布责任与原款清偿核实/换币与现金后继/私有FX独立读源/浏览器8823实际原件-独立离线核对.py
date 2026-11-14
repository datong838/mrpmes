from pathlib import Path
import json,hashlib,re
from decimal import Decimal,ROUND_HALF_UP,getcontext
getcontext().prec=60
HERE=Path(__file__).resolve().parent; B=HERE.parent/'浏览器8823'; checks=[]
def check(name,v,details=None):
 checks.append(dict(name=name,passed=bool(v),**({'details':details} if details is not None else {})))
def load(prefix): return json.loads(next(B.glob(prefix+'-*.json')).read_text())
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def sha(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
def eq(a,b):return canonical(a)==canonical(b)
pre=load('17');post=load('37'); originals=[load(n) for n in ['27','30','36']];effects=[r['effect'] for r in originals]
# Independent document envelope, body hashing and full-reference scan; no application verifier imports.
docs={};conflicts=[]
def walk(x):
 if isinstance(x,dict):
  yield x
  for v in x.values():yield from walk(v)
 elif isinstance(x,list):
  for v in x:yield from walk(v)
roots=[pre,post,*originals]
for root in roots:
 for d in walk(root):
  if isinstance(d.get('reference'),dict) and 'body' in d:
   key=d['reference'].get('documentRevisionId')
   if key in docs and not eq(docs[key],d):conflicts.append(key)
   docs[key]=d
bad_envelopes=[]
for key,d in docs.items():
 r=d['reference']
 shape_ok=(set(d)==set(['reference','codec','localSchemaRole','formalIssuerIssued','body']) and d['formalIssuerIssued'] is False) or (set(d)==set(['reference','codec','nativeRegisteredSchemaIssued','body']) and d['codec'] in (['local.historical-assignment-archive.1']+['local.payroll.'+code+'.1' for code in ['assignment_archive','algorithm_input','algorithm_output','basis','payroll_source','labor_entry','labor_entry_data','attendance_entry','attendance_entry_data','employee','payroll_component_revision','wage_rule_revision','source_archive']]) and d['nativeRegisteredSchemaIssued'] is False)
 if not shape_ok or set(r)!=set(['documentRevisionId','schemaRevisionId','digest']) or sha(d['body'])!=r['digest']:bad_envelopes.append({'id':key,'shapeOK':shape_ok,'bodyHashOK':sha(d['body'])==r['digest'],'codec':d['codec']})
check('all collected actual document envelopes/body digests immutable',not conflicts and not bad_envelopes,{'uniqueDocuments':len(docs),'conflicts':conflicts,'bad':bad_envelopes})
refs={};bad_refs=[]
for root in roots:
 for x in walk(root):
  r=None
  if set(['documentRevisionId','schemaRevisionId','digest'])<=set(x):r={k:x[k] for k in ['documentRevisionId','schemaRevisionId','digest']}
  elif set(['id','contentSchemaRevisionId','contentDigest'])<=set(x):r=dict(documentRevisionId=x['id'],schemaRevisionId=x['contentSchemaRevisionId'],digest=x['contentDigest'])
  if r:
   refs[canonical(r)]=r; d=docs.get(r['documentRevisionId'])
   if not d or not eq(d['reference'],r):bad_refs.append(r)
check('every encountered full DocRef/content reference resolves to exact actual tuple',not bad_refs,{'uniqueFullReferences':len(refs),'unresolved':list({canonical(x):x for x in bad_refs}.values())})
def resolve(r):
 d=docs[r['documentRevisionId']];assert eq(d['reference'],r);return d['body']
check('first USD original bytes stable after all operations',next(B.glob('27-*.json')).read_bytes()==next(B.glob('38-*.json')).read_bytes(),{'bytes':len(next(B.glob('27-*.json')).read_bytes()),'sha256':hashlib.sha256(next(B.glob('27-*.json')).read_bytes()).hexdigest()})
expected=[('allocate','USD','21.0000','3.0000','91.0000'),('refund','GBP','9.0000','1.0000','82.0000'),('reverse','USD','12.0000','1.7143','70.0000')]
initial=pre['currentData']['payrollAllocations'];rows=list(initial);controls=pre['controls'];snapshots=[];receipts=[];outboxes=[];summaries=[]
check('initial original paid70 row and final counts3/3/3/4',len(initial)==1 and initial[0]['payroll_amount']=='70.0000' and initial[0]['allocation_kind']=='allocate' and len(post['currentData']['payrollAllocations'])==4 and len(post['completedReceiptRows'])==len(post['completedSnapshotRefs'])==len(post['outbox'])==3)
for i,(r,e,exp) in enumerate(zip(originals,effects,expected)):
 b=r['business'];receipt=e['receiptRow'];frame=resolve(e['traceBody']['inputSourceFrame']);source=resolve(b['payload']['reconciliationSource']);approval=resolve(r['approvalBinding']);a=e['objects']['payroll_payment_allocation'][0];m=source['matches'][0];conversion=resolve(m['conversion']['conversion']);before=frame['actualCurrentData'];payment=next(p for p in before['payments'] if p['id']==a['payment_id']);line=next(l for l in before['lines'] if l['id']==a['payment_counterparty_line_id']);valuation=next(v for v in before['valuations'] if v['id']==a['payment_valuation_id']);rate=next(x for x in before['fxRates'] if x['id']==a['fx_rate_revision_id']);result=e['result']['matches'][0];newrows=e['objects']['payroll_payment_allocation'];kind,currency,pa,ma,net=exp
 check(f'{i+1}: B/request/receipt/snapshot/response bind exact original key',sha(b)==r['requestDigest']==e['requestDigest']==receipt['payload_digest']==e['snapshotBody']['requestDigest'] and b['idempotencyKey']==r['attempt']['key']==receipt['idempotency_key']==e['snapshotBody']['originalKey'] and eq(b,e['business']) and eq(b,e['snapshotBody']['request']) and sha(e['response'])==e['responseDigest']==r['attempt']['responseDigest'] and eq(e['response'],e['snapshotBody']['response']) and eq(e['snapshotBody'],resolve(e['snapshotRef'])) and eq(e['result'],r['attempt']['result']['nativeResult']['result']))
 check(f'{i+1}: all previous full rows and snapshots are exact ordered predecessors',eq(before['payrollAllocations'],rows) and eq(frame['actualCompletedSnapshotRefs'],snapshots) and eq(frame['actualCompletedReceipts'],receipts) and eq(frame['controls'],controls) and eq(e['dataAfter']['payrollAllocations'],rows+newrows))
 unchanged=[k for k in before if k!='payrollAllocations'];check(f'{i+1}: all immutable source arrays and properties unchanged',all(eq(before[k],pre['currentData'][k]) and eq(e['dataAfter'][k],before[k]) for k in unchanged))
 people=approval['threeIndependentPeople'];check(f'{i+1}: three different actual natural people and approved exact B',len(people)==3 and len({p['naturalPersonId'] for p in people})==3 and [p['role'] for p in people]==['author','validator','approver'] and people[0]['id']==receipt['actor_id']==a['created_by'] and approval['approvalInstance']['status']=='approved' and eq(approval['business'],b) and approval['requestDigest']==sha(b) and approval['approvalInstance']['id']==b['approvalRef']==a['approval_id'])
 check(f'{i+1}: actual37-column row binds original payment/valuation/line/statement/conversion',len(a)==37 and a['allocation_kind']==kind and a['payroll_currency_code']=='CNY' and a['payment_currency_code']==currency and a['payroll_amount']==pa and a['payment_amount']==ma and a['payment_id']==b['payload']['payment']['id']==valuation['payment_id']==line['payment_id'] and a['payment_valuation_id']==b['payload']['paymentValuationSnapshotId'] and a['bank_event_id']==line['bank_event_id'] and a['employee_id']==line['employee_id'] and a['statement_id']==conversion['statementId']==m['target']['statementId'] and a['fx_rate_revision_id']==conversion['fxRateRevisionId']==m['conversion']['fxRateRevisionId'] and a['receipt_id']==receipt['id'] and a['payment_amount']==conversion['paymentAmount'] and a['payroll_amount']==conversion['payrollAmount'] and a['conversion_document_revision_id']==m['conversion']['conversion']['documentRevisionId'])
 statement=next(x for x in frame['statements'] if x['id']==a['statement_id']); control=next(x for x in frame['controls'] if x['id']==m['target']['control']['id']);basis=next(x for x in frame['bases'] if x['id']==control['current_basis_id']);evidence=resolve(dict(documentRevisionId=a['payment_evidence_document_revision_id'],schemaRevisionId=a['payment_evidence_schema_revision_id'],digest=a['payment_evidence_digest']))
 check(f'{i+1}: direct original statement/legal employee/root/control/basis and bank evidence parents',statement['employee_id']==a['employee_id']==line['employee_id']==control['employee_id'] and statement['legal_entity_id']==a['legal_entity_id']==payment['legal_entity_id'] and statement['currency_code']==a['payroll_currency_code']=='CNY' and statement['liability_root_id']==a['liability_root_id']==control['liability_root_id'] and statement['liability_period_id']==a['liability_period_id']==control['liability_period_id'] and a['liability_basis_id']==basis['id'] and (kind!='allocate' or basis['primary_statement_id']==statement['id']) and payment['method']=='bank' and a['payment_evidence_kind']==evidence['kind']=='bank_statement' and eq(evidence,m['paymentEvidence']) and a['evidence_revision_id']==a['payment_evidence_document_revision_id'] and a['bank_statement_document_revision_id']==evidence['bankStatement']['documentRevisionId'] and a['bank_row_key_digest']==evidence['bankRowKeyDigest'] and a['created_at']==a['effective_at']==receipt['created_at'] and a['source_event_key']==m['sourceEventKey'] and a['policy_revision_id']==b['payload']['policyRevisionId'])
 plan=resolve(dict(documentRevisionId=b['recipientPlan']['id'],schemaRevisionId=b['recipientPlan']['contentSchemaRevisionId'],digest=b['recipientPlan']['contentDigest']));entry=next(x for x in plan['entries'] if x['sourceEventKey']==a['source_event_key']);check(f'{i+1}: approved stable recipient line/current revision',entry['lineId']==line['id'] and entry['currentRevisionId']==line['current_revision_id'])
 if kind!='reverse':
  check(f'{i+1}: own positive currency rate and fixed-point two amounts',rate['from_currency_code']==currency and rate['to_currency_code']=='CNY' and Decimal(rate['rate'])>0 and (Decimal(ma)*Decimal(rate['rate'])).quantize(Decimal('.0001'),rounding=ROUND_HALF_UP)==Decimal(pa) and rate['effective_at']<=frame['rateObservationAt']<rate['valid_until'])
 else:
  part=conversion['originalPartition'];check('3: original USD partition after GBP refund and expiry',a['original_allocation_id']==rows[1]['id'] and a['fx_rate_revision_id']==rows[1]['fx_rate_revision_id'] and a['statement_id']==rows[1]['statement_id'] and frame['rateObservationAt']==rate['valid_until'] and conversion['validationMode']=='original_currency_partition' and Decimal('3')*Decimal('9')/Decimal('21')>0 and (Decimal('3')*Decimal('9')/Decimal('21')).quantize(Decimal('.0001'),rounding=ROUND_HALF_UP)==Decimal('1.2857') and part['releasedOriginalPayment']=='1.7143' and part['refundRetainedOriginalShare']==part['originalPaymentStillConsumed']=='1.2857' and Decimal(part['releasedOriginalPayment'])+Decimal(part['refundRetainedOriginalShare'])==Decimal('3'))
 touched={x['liability_root_id'] for x in newrows};expectedcontrols=[dict(c,**({'row_version':str(int(c['row_version'])+1),'last_receipt_id':receipt['id']} if c['liability_root_id'] in touched else {})) for c in controls];check(f'{i+1}: full controls change one CAS per touched root only',eq(expectedcontrols,e['controlsAfter']))
 rows+=newrows;paid=sum((Decimal(x['payroll_amount'])*(1 if x['allocation_kind']=='allocate' else -1) for x in rows if x['liability_root_id']==a['liability_root_id']),Decimal(0));used=sum((Decimal(x['payment_amount'])*(-1 if x['allocation_kind']=='reverse' else 1) for x in rows if x['payment_id']==payment['id']),Decimal(0));budget=e['budgetAfter']['afterBudgetSnapshot'];check(f'{i+1}: independent Decimal root net and original currency payment/line budget',paid==Decimal(net)==Decimal(result['netPaidAfter']) and used==Decimal(budget['payment']['payrollNetUsed']) and Decimal(payment['amount'])-used==Decimal(budget['payment']['remainingAmount']) and Decimal(budget['recipients'][0]['actualAmount'])-used==Decimal(budget['recipients'][0]['remainingAmount']))
 actual=resolve(e['traceBody']['actualObjects']);check(f'{i+1}: actual objects/trace/output snapshots/outbox bind same receipt',eq(actual['payroll_payment_allocation'],newrows) and eq(actual['command_receipt'],receipt) and eq(actual['payroll_liability_control'],e['objects']['payroll_liability_control']) and e['objects']['outbox_event']['aggregate_id']==receipt['id'] and e['objects']['outbox_event']['payload']['responseDigest']==e['responseDigest'] and e['objects']['outbox_event']['payload']['actualResultSnapshotId']==e['snapshotBody']['id'] and eq(e['objects']['local_receipt_snapshot'],e['snapshotBody']) and eq(e['traceBody'],resolve(e['traceRef'])))
 summaries.append({'kind':kind,'paymentCurrency':currency,'payrollAmount':pa,'paymentAmount':ma,'netPaidAfter':str(paid),'paymentConsumed':str(used),'paymentRemaining':budget['payment']['remainingAmount'],'observedAt':frame['rateObservationAt'],'receiptId':receipt['id'],'key':b['idempotencyKey'],'naturalPeople':[p['naturalPersonId'] for p in people]});snapshots.append(e['snapshotRef']);receipts.append(receipt);outboxes.append(e['objects']['outbox_event']);controls=e['controlsAfter']
check('final current rows/controls/receipt/snapshot/outbox are exact three stage accumulation',eq(rows,post['currentData']['payrollAllocations']) and eq(controls,post['controls']) and eq(receipts,post['completedReceiptRows']) and eq(snapshots,post['completedSnapshotRefs']) and eq(outboxes,post['outbox']))
check('original basis/statement facts and immutable publication origin retained',eq(pre['origin'],post['origin']) and eq(pre['origin'],resolve(effects[-1]['traceBody']['inputSourceFrame'])['origin']) and eq(pre['currentData']['payrollAllocations'][0],rows[0]))
# Saved DOM texts corroborate parent-observed navigation/restriction evidence, not an independent Browser session.
texts={p.name:p.read_text() for p in B.glob('*.ax.txt')}
check('saved USD unknown original key occurs initial/navigation/offline/lookup evidence',all(originals[0]['business']['idempotencyKey'] in next(v for k,v in texts.items() if k.startswith(n+'-')) for n in ['19','21','24']))
check('saved cutoff rejection evidence contains rate-window denial',bool(re.search('率|时窗|有效|窗口',next(v for k,v in texts.items() if k.startswith('31-')))))
# Acyclic exact full/content-reference graph; arbitrary UUID/string fields do not create edges.
def body_refs(body):
 for x in walk(body):
  if set(['documentRevisionId','schemaRevisionId','digest'])<=set(x):yield x['documentRevisionId']
  elif set(['id','contentSchemaRevisionId','contentDigest'])<=set(x):yield x['id']
edges={key:set(body_refs(d['body'])) for key,d in docs.items()};colors={};cycles=[]
def dfs(key):
 if colors.get(key)==1:cycles.append(key);return
 if colors.get(key)==2:return
 colors[key]=1
 for to in edges[key]:
  if to in docs:dfs(to)
 colors[key]=2
for key in docs:dfs(key)
check('exact complete-reference body graph has no cycles',not cycles,{'nodes':len(docs),'edges':sum(map(len,edges.values())),'cycles':cycles})
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');modelpath=ROOT/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';model=json.loads(modelpath.read_text());tables={t['name']:(i,t) for i,t in enumerate(model['tables'])};columnChecks=[]
for e in effects:
 for table in ['payroll_payment_allocation','payroll_liability_control','command_receipt','outbox_event']:
  arr=e['objects'][table];arr=arr if isinstance(arr,list) else [arr];idx,t=tables[table]
  for row in arr:
   passed=set(row)=={c['name'] for c in t['columns']} and all(row[c['name']] is not None for c in t['columns'] if not c['nullable']);columnChecks.append({'table':table,'pointer':'/tables/'+str(idx),'id':row['id'],'passed':passed})
check('actual appended37/control17/receipt10/outbox14 exact original161 columns and nullability',all(c['passed'] for c in columnChecks),columnChecks)
check('actual snapshot model SHA equals directly read original161 file SHA',all(e['snapshotBody']['modelSha256']==hashlib.sha256(modelpath.read_bytes()).hexdigest() for e in effects))
entry=next((ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5').rglob('8823-FX公共接合技术稳定入口-*.json'));technical=json.loads(entry.read_text());badEvidence=[]
for evidence in technical['evidence']:
 ep=Path(evidence['path'])
 if not ep.exists() or len(ep.read_bytes())!=evidence['bytes'] or hashlib.sha256(ep.read_bytes()).hexdigest()!=evidence['sha256']:badEvidence.append(str(ep))
check('saved technical entry named evidence hashes agree on disk; no new HTTP verification',not badEvidence,{'entry':str(entry),'entrySHA256':hashlib.sha256(entry.read_bytes()).hexdigest(),'namedEvidence':len(technical['evidence']),'bad':badEvidence})
source=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/payrollSettlement';expectedPins={'ReconciliationFxPanel.jsx':'d5ad5483c15cca2df3dc8feef955cbe8c31b2545738f4d5f67d92c9ab4c88e74','PayrollSettlementFxWorkspace.jsx':'7cdd01bba89b1fb6f4cafcb6c060eab00016161945739b65c371fa9442cf2129','PublicationGuidedPresentationPanel.jsx':'4bdaa54a687384413001dd325f759ab0c165b62b7446d93f5224663afde4484f','publicationPrerequisiteGuidance.mjs':'433241958626dd57158de757383c92aa8216bbfc57763a48b09fa6e62a7e489f','reconciliationFxCase.mjs':'3e70c4ae8f25f63b4ed169bb58328528a1dcbd9b2a560ed6b8b57ae051d90a51','reconciliationFxOperations.mjs':'c9e1501c5bd128c9912d4f18393445b4f04d97fd2dde213579da4f95dadfe932','reconciliationFxEffect.mjs':'f844e27e2957b1325ca4f7ae97185268e5a93a056abc5327c1442e4685471009'}
actualPins={n:hashlib.sha256((source/n).read_bytes()).hexdigest() for n in expectedPins};check('current four UI and core pins remain stated fixed versions',actualPins==expectedPins,actualPins)

files={p.name:{'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()} for p in B.glob('*') if p.suffix in ['.json','.txt']}
report={'scope':'Independent offline inspection of actual saved parent Browser8823 artifacts; no browser or owner access, no application verifier used by this Python script.','checks':checks,'operations':summaries,'inputFiles':files,'limitations':['Saved files cannot independently prove browser provenance, event timing, absence of omitted captures or actual Provider/CAS race.','Generic full DocRef closure scan checks actual reference tuples and body hashes, not exhaustive role-schema or authority validation.','No formal139, actual SQL/IAM/bank/rate authority, six-client acceptance or live owner validation.']};(HERE/'浏览器8823实际原件-独立离线核对.actual.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print(json.dumps({'passed':sum(x['passed'] for x in checks),'total':len(checks),'failed':[x for x in checks if not x['passed']],'operations':summaries},ensure_ascii=False,indent=2));assert all(x['passed'] for x in checks)
