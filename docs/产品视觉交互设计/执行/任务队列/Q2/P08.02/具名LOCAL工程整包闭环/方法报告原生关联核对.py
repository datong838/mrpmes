# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from datetime import datetime
from jsonschema import Draft202012Validator,FormatChecker
run=Path(sys.argv[1]);e=json.loads((run/'完整原件.json').read_text());checks=[]
def check(label,condition):
 checks.append({'label':label,'passed':bool(condition)})
 if not condition:raise AssertionError(label)
def canon(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def digest(x):return hashlib.sha256(canon(x).encode()).hexdigest()
for name in ['report','failedReport','incomplete']:
 r=e[name];v=r['validation'];reg=r['registry'];checker=r['checker'];report=v['report'];capture=v['capture'];out=v['outcome'];dep=v['set'];head=r['head'];schemas={x['id']:x['schema_document'] for x in reg['schemas']+checker['schemas']}
 for part,schemaId in [('request',reg['commands']['validate']['request_schema_id']),('response',reg['commands']['validate']['response_schema_id']),('event',reg['commands']['validate']['event_schema_id'])]:
  Draft202012Validator(schemas[schemaId],format_checker=FormatChecker()).validate(r[part]);check(name+':'+part+' schema',True)
 check(name+':501 source actual draft/revise',report['source_command_revision_id']==head['revision']['command_revision_id'])
 check(name+':501 target full publish request',report['target_schema_revision_id']==reg['commands']['publish']['request_schema_id'])
 check(name+':501 actual body schema',report['schema_revision_id']==head['revision']['schema_revision_id'])
 check(name+':501 actual policy',report['policy_revision_id']==capture['capture_body']['parameters']['policyRevisionId'])
 check(name+':501 same report snapshot',report['dependency_snapshot_id']==v['snapshot']['id'])
 check(name+':501 target',report['command_revision_id']==reg['commands']['publish']['id'])
 check(name+':report receipt',report['receipt_id']==out['receipt_id']==r['receiptRow']['id']==r['response']['receipt']['id']==r['event']['receiptId'])
 check(name+':report expiry',report['started_at']<=report['completed_at']<report['expires_at'])
 check(name+':capture outcome parents',capture['draft_report_id']==out['draft_report_id']==dep['report_id']==report['id'] and capture['draft_dependency_set_id']==dep['id'] and out['capture_id']==capture['id'])
 check(name+':capture bundle NULL',all(x is None for x in [capture['bundle_report_id'],capture['bundle_dependency_set_id'],out['bundle_report_id']]))
 check(name+':capture digest',digest(capture['capture_body'])==capture['capture_digest'])
 check(name+':capture bytes',len(canon(capture['capture_body']).encode())==int(capture['byte_size']))
 check(name+':result digest',digest(out['result_body'])==out['result_digest'])
 Draft202012Validator(schemas[capture['capture_schema_id']],format_checker=FormatChecker()).validate(capture['capture_body']);Draft202012Validator(schemas[out['result_schema_id']],format_checker=FormatChecker()).validate(out['result_body'])
 check(name+':capture/result registered schemas',True)
 if dep['completeness']=='complete':
  check(name+':complete count/digest',int(dep['member_count'])==len(v['members']) and dep['set_digest'] is not None)
  Draft202012Validator(schemas[out['comparison_schema_id']],format_checker=FormatChecker()).validate(out['comparison_body']);check(name+':comparison original digest',digest(out['comparison_body'])==out['comparison_digest']==capture['comparison_digest'])
 else:check(name+':incomplete NULLs',all(x is None for x in [dep['member_count'],dep['set_digest'],capture['comparison_schema_id'],capture['comparison_digest'],out['comparison_schema_id'],out['comparison_body'],out['comparison_digest']]))
 bridges={json.loads(x['canonicalRowBytes'])['id']:json.loads(x['canonicalRowBytes']) for x in r['encodedRows'] if x['table']=='business_subject'}
 projections={(x['table'],x['row']['id']):x['row'] for x in capture['capture_body']['sources']}
 for m in v['members']:
  check(name+':member native mode',m['version_mode'] in ['mutable','immutable','unknown'])
  check(name+':member native digest',m['observed_digest'] is not None and ((m['version_mode']=='mutable' and m['observed_version'] is not None and int(m['observed_version'])>0) or (m['version_mode']=='immutable' and m['observed_version'] is None)))
  check(name+':member parent',m['report_id']==report['id'] and m['dependency_set_id']==dep['id'])
  b=bridges.get(m['subject_id'])
  # A preexisting source bridge may have been committed by an earlier report;
  # find it in earlier actual originals, never synthesize its identity.
  if b is None:
   for old in [e['report'],e['failedReport'],e['incomplete']]:
    for image in old['encodedRows']:
     if image['table']=='business_subject':
      row=json.loads(image['canonicalRowBytes'])
      if row['id']==m['subject_id']:b=row
  check(name+':actual bridge exists',b is not None)
  source=projections[(b['subject_kind'],b['object_id'])]
  Draft202012Validator(schemas[m['source_schema_id']],format_checker=FormatChecker()).validate(source);check(name+':member exact source schema',True)
  check(name+':member actual digest',digest(source)==m['observed_digest'])
  if m['version_mode']=='mutable':check(name+':actual source version',m['observed_version']==source.get('row_version',source.get('lifecycle_version',source.get('version'))))
 for i,x in enumerate(v['issues']):check(name+':issue fixed parent/order',x['issue_no']==i+1 and x['report_id']==report['id'] and x['dependency_set_id']==dep['id'] and x['checker_revision_id']==checker['checker']['id'] and x['severity'] in ['blocking','warning','info'])
check('formal method still zero',e['read']['formalMethodCount']==0)
(run/'原生关联与独立Schema父核.json').write_text(json.dumps({'scope':'parent checks, not independent review or SQL/enterprise authority','checks':checks,'count':len(checks)},ensure_ascii=False,indent=2))
print(json.dumps({'checks':len(checks),'run':str(run),'scope':'parent semantic and independent library schema checks'}))
