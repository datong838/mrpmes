from pathlib import Path
import json,hashlib
from urllib.parse import unquote
from datetime import datetime,timezone
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');p=R/'docs/产品视觉交互设计/执行/任务队列/Q3/P11.02/采样与测量完整原包/离线候选/本地归约工作单元/actual-root-04-historical-proof';receipt=json.loads((p/'actual-author-terminal-receipt.json').read_text());r=json.loads((p/'committed-record.json').read_text());h=json.loads((p/'current-head.json').read_text());checks=[]
def ck(name,condition,detail=None):
 checks.append({'name':name,'pass':bool(condition),'detail':detail});assert condition,name
for x in receipt['selectedRuntimeSources']:
 q=R/x['exactCopy'];ck('exact captured selected source '+q.name,hashlib.sha256(q.read_bytes()).hexdigest()==x['sha256'])
for x in receipt['originals']:ck('actual archive reference '+x['kind'],hashlib.sha256(Path(x['path']).read_bytes()).hexdigest()==x['sha256'])
for name,key in [('Bbytes','B'),('Rbytes','R'),('eventBytes','event'),('transportBytes','transport'),('executionBytes','privateExecution')]:
 b=r['packet'][name];ck('actual canonical text decodes '+name,json.loads(b['canonicalText'])==r['packet'][key])
ck('same actual original request digest',r['requestDigest']==r['packet']['R']['receipt']['requestDigest']==r['packet']['localReceipt']['requestDigest'])
ck('same original operation key',r['key']==r['B']['idempotencyKey']==r['packet']['R']['receipt']['idempotencyKey']==r['packet']['archive']['key'])
ck('archived R is exact original R',r['packet']['archive']['response']==r['packet']['R'])
for x in r['packet']['documents']:
 a=x['artifact'];q=Path(unquote(a['file']));ck('actual document bytes '+x['role'],q.is_file() and hashlib.sha256(q.read_bytes()).hexdigest()==a['sha256'])
for action in ['insert','update']:
 for table,rows in r['rows'][action].items():
  current={x['id']:x for x in h['currentRawRows'][table]};ck('actual '+action+' rows reached current head '+table,all(current.get(x['id'])==x for x in rows),len(rows))
ck('only two revised outcomes',len(r['rows']['insert']['quality_measurement_attempt_piece_outcome'])==2)
raw=h['currentRawRows']['quality_measurement_attempt_piece_outcome'];current={x['id']:x for x in raw}
ck('seven immutable raw outcomes and five current outcomes',len(raw)==7 and len(h['aggregate']['outcomes'])==5 and len(current)==7)
new=r['rows']['insert']['quality_measurement_attempt_piece_outcome'];ck('new outcome original parent exists',all(x['previous_outcome_id'] in current and x['revision_no']==2 for x in new))
for table,rows in r['localRows'].items():
 ck('local receipt rows preserved in current '+table,all(x in h['currentRawRows'][table] for x in rows),len(rows))
ck('four facts not inflated',len(r['localRows']['command_receipt_fact'])==4)
bindings=h['currentRawRows']['approval_command_binding'];uses=h['currentRawRows']['local_reconciliation_approval_use'];ck('actual binding/use one each',len(bindings)==len(uses)==1)
ck('actual use points binding and same receipt',uses[0]['bindingId']==bindings[0]['id'] and uses[0]['receiptId']==r['packet']['localReceipt']['id'])
ck('raw110 rows,114 schema identities',sum(len(x) for x in h['currentRawRows'].values())==110 and len(h['currentSchemaRecords'])==114)
ck('current attempt completed4',h['aggregate']['attempt']['control']['status']=='completed' and h['aggregate']['attempt']['control']['version']=='4')
out=R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q3/归约actual04原件预审';out.mkdir(parents=True,exist_ok=True)
(out/'root-archived-content-consistency.json').write_text(json.dumps({'observedAtUtc':datetime.now(timezone.utc).isoformat(),'receiptSHA256':hashlib.sha256((p/'actual-author-terminal-receipt.json').read_bytes()).hexdigest(),'checks':checks,'pass':all(x['pass'] for x in checks),'adopted':False,'scope':'Independent static consistency of author actual archives only, not fresh runtime, historical full dependency capture, normal/browser/global/SQL qualification','limitation':'Root did not import JSON as owner.14 selected sources are not full transitive before/after. Earlier inspection helpers mistook history dictionary and canonicalText wrapper types, corrected from actual shapes; no product red inferred.'},ensure_ascii=False,indent=2)+'\n')
print('actual archive consistency checks',len(checks),'passed; runtime adoption remains false')
