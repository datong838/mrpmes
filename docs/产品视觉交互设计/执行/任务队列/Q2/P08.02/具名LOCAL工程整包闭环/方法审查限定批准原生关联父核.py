# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
run=Path(sys.argv[1]);e=json.loads((run/'完整原件.json').read_text());checks=[]
def check(label,ok):
 checks.append({'label':label,'passed':bool(ok)})
 if not ok:raise AssertionError(label)
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode()).hexdigest()
for name in ['approved','rejected','expiredReturn','staleReturn']:
 r=e[name];h=r['head'];reg=r['registry'];schemas={x['id']:x['schema_document'] for x in reg['schemas']};cmd=reg['commands']['review'];b=r['request'];a=h['approval'];s=h['step'];binding=h['approvalBinding'];v=h['validation'];decision=b['decision']
 for part in ['request','response','event']:
  Draft202012Validator(schemas[cmd[part+'_schema_id']],format_checker=FormatChecker()).validate(r[part]);check(name+':'+part+' complete registered schema',True)
 check(name+':original B',digest(b)==r['requestDigest']==r['receiptRow']['payload_digest'])
 check(name+':one receipt',r['receiptRow']['id']==r['response']['receipt']['id']==r['event']['receiptId'])
 check(name+':real reviewer/tenant',r['receiptRow']['actor_id']==b['actorId']==reg['manifest']['roles']['reviewer']==s['assignee_id'] and a['requester_id']!=b['actorId'] and a['tenant_id']==s['tenant_id']==r['receiptRow']['tenant_id']==h['draft']['tenant_id'])
 check(name+':assigned pending input versions',b['approval']['id']==a['id'] and b['approval']['expectedVersion']=='1' and a['row_version']=='2' and b['step']['id']==s['id'] and b['step']['expectedVersion']=='1' and s['instance_id']==a['id'])
 check(name+':draft CAS transition',int(h['draft']['version'])==int(b['draft']['expectedVersion'])+1 and s['subject_row_version']==b['draft']['expectedVersion'])
 check(name+':real primary subject',a['subject_id']==h['subject']['id'] and h['subject']['object_id']==h['draft']['id'])
 check(name+':full intent unchanged',a['payload_digest']==digest(h['publishIntent']) and h['publishIntent']['business']['draft']['id']==h['draft']['id'])
 check(name+':same report revision',b['validationReportId']==v['report']['id'] and v['report']['draft_revision_id']==h['revision']['id'])
 check(name+':command target preserved',a['command_code']==reg['commands']['publish']['command_code'])
 check(name+':no conversion yet',h['draft']['converted_receipt_id'] is None and r['response']['result']['methodRevisionId'] is None and r['response']['result']['conversionId'] is None)
 if decision=='approve':
  check(name+':approved instance and step',a['status']=='approved' and s['decision']=='approved' and s['row_version']=='2' and h['draft']['state']=='approved' and s['decided_at'] is not None)
  check(name+':real finite282',binding is not None and binding['state']=='active' and binding['lifecycle_version']=='1' and binding['starts_at']<binding['expires_at']<=v['report']['expires_at'] and binding['expires_at']<=h['approvalWindow']['expiresAt'])
  check(name+':binding full actual parent graph',binding['approval_id']==a['id'] and binding['command_revision_id']==reg['commands']['publish']['id'] and binding['draft_revision_id']==h['revision']['id'] and binding['dependency_snapshot_id']==v['snapshot']['id'] and binding['validation_report_id']==v['report']['id'] and binding['validation_outcome']=='passed')
  check(name+':binding report-body FK and separate complete intent',binding['content_digest']==v['report']['content_digest']==h['revision']['content_digest'] and binding['scope_digest']==v['report']['scope_digest'] and int(h['draft']['version'])==int(h['publishIntent']['business']['draft']['expectedVersion']))
  rows={}
  for image in r['encodedRows']+v['encodedRows']:
   row=json.loads(image['canonicalRowBytes']);rows.setdefault(image['table'],{})[row['id']]=row
  for row in reg['schemas']:rows.setdefault('contract_schema_revision',{})[row['id']]=row
  for row in reg['commands'].values():rows.setdefault('contract_command_revision',{})[row['id']]=row
  catalog=json.loads((run/'完整运行依赖/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodRowCatalog.json').read_text())
  for index,fk in enumerate(catalog['tables']['approval_command_binding']['foreign_keys']):
   if fk['target'] in ['tenant','user_account']:continue
   source_tuple=[binding[k] for k in fk['columns']]
   if any(x is None for x in source_tuple):continue
   check(name+':282 exact full FK '+str(index),any(source_tuple==[target[k] for k in fk['target_columns']] for target in rows.get(fk['target'],{}).values()))
  check(name+':binding actual review actor',binding['created_by']==b['actorId'] and binding['tenant_id']==b['tenantId'])
 else:
  check(name+':no false binding',binding is None and r['response']['result']['approvalBindingId'] is None)
  if decision=='return':check(name+':cancel and release, no fake reject step',a['status']=='cancelled' and h['draft']['state']=='draft' and s['decision']=='pending' and s['row_version']=='1' and s['decided_at'] is None)
  else:check(name+':real rejection',a['status']=='rejected' and s['decision']=='rejected' and s['row_version']=='2' and h['draft']['state']=='rejected')
check('actual late event no half binding',e['late']['ok'] is False and e['late']['state']=='approval_window_expired')
check('actual stale approve refuses but return possible',not e['staleApprove']['ok'] and e['staleReturn']['head']['draft']['state']=='draft')
check('actual expired approve refuses but return possible',not e['expiredApprove']['ok'] and e['expiredReturn']['head']['draft']['state']=='draft')
(run/'审查与282原生关联父核.json').write_text(json.dumps({'scope':'parent checks; not independent review, SQL/FK or full publication','count':len(checks),'checks':checks},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(checks),'run':str(run)}))
