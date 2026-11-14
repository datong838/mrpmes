# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
run=Path(sys.argv[1]);e=json.loads((run/'完整原件.json').read_text());checks=[]
def check(label,condition):
 checks.append({'label':label,'passed':bool(condition)})
 if not condition:raise AssertionError(label)
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True).encode()).hexdigest()
r=e['submit'];h=r['head'];a=h['approval'];s=h['step'];reg=r['registry'];schemas={x['id']:x['schema_document'] for x in reg['schemas']};command=reg['commands']['submit'];v=h['validation'];b=r['request'];intent=h['publishIntent']
for part in ['request','response','event']:
 Draft202012Validator(schemas[command[part+'_schema_id']],format_checker=FormatChecker()).validate(r[part]);check('actual submit '+part+' complete schema',True)
check('true submit receipt',r['command']==command['command_code']==b['command']==r['receiptRow']['command_code'])
check('one receipt identity',r['receiptRow']['id']==r['response']['receipt']['id']==r['event']['receiptId'])
check('original B digest',r['requestDigest']==r['receiptRow']['payload_digest']==digest(b))
check('true actor tenant',r['receiptRow']['actor_id']==b['actorId']==a['requester_id']==reg['manifest']['roles']['author'] and r['receiptRow']['tenant_id']==h['draft']['tenant_id']==a['tenant_id']==s['tenant_id'])
check('subject same actual method draft',a['subject_id']==h['subject']['id'] and h['subject']['object_id']==h['draft']['id'])
check('submitted CAS',h['draft']['state']=='submitted' and int(h['draft']['version'])==int(b['draft']['expectedVersion'])+1)
check('original report same draft/revision',v['report']['draft_id']==h['draft']['id'] and v['report']['draft_revision_id']==h['revision']['id'] and b['validationReportId']==v['report']['id'])
check('pending new instance/step',a['status']=='pending' and a['row_version']=='1' and s['decision']=='pending' and s['row_version']=='1' and s['instance_id']==a['id'] and s['step_no']==1)
check('actual assigned independent reviewer',s['assignee_id']==reg['manifest']['roles']['reviewer'] and s['assignee_id']!=a['requester_id'])
check('step original subject observed version',s['subject_row_version']==h['draft']['version'])
check('pending no fabricated decision',s['decided_at'] is None and s['comment'] is None)
check('target real publish contract',a['command_code']==intent['business']['command']==reg['commands']['publish']['command_code'] and intent['commandRevisionId']==reg['commands']['publish']['id'])
check('actual workflow target policy',a['route_rule_revision_id']==intent['policyRevisionId'])
check('full approved intent',a['payload_digest']==digest(intent) and intent['payload']==h['revision']['payload'] and intent['business']['reason']==b['reason'] and intent['business']['businessDate']==b['businessDate'] and intent['business']['actorId']==reg['manifest']['roles']['issuer'])
check('future approved draft CAS',intent['business']['draft']['id']==h['draft']['id'] and int(intent['business']['draft']['expectedVersion'])==int(h['draft']['version'])+1)
check('finite shortest window',h['approvalWindow']['startsAt']==a['created_at'] and h['approvalWindow']['startsAt']<h['approvalWindow']['expiresAt']<=v['report']['expires_at'])
check('no approval binding yet',h['approvalBinding'] is None and r['response']['result']['approvalBindingId'] is None)
check('no conversion/formal yet',h['draft']['converted_receipt_id'] is None and r['response']['result']['methodRevisionId'] is None and r['response']['result']['conversionId'] is None and e['read']['formalMethodCount']==0)
check('all new row images are exact typed complete',all(json.loads(x['canonicalRowBytes'])['tenant_id']==h['draft']['tenant_id'] for x in r['encodedRows']))
check('source drift head/current split',e['staleRead']['values'][0]['headCurrent'] and not e['staleRead']['values'][0]['validationCurrent'] and not e['staleRead']['values'][0]['validationPassed'])
check('late expiry no half write observed by actual test',e['late']['state']=='approval_window_expired' and not e['late']['ok'])
check('unknown recovery same receipt',e['unknown']['state']=='unknown' and e['replay']['receiptRow']['id']==r['receiptRow']['id'])
(run/'送审原生关联父核.json').write_text(json.dumps({'scope':'parent semantics+Python jsonschema; not independent or SQL FK proof','checks':checks,'count':len(checks)},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(checks),'run':str(run)}))
