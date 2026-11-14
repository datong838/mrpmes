from pathlib import Path
import json,gzip,hashlib,datetime
from jsonschema import Draft202012Validator,FormatChecker
B=next(p.parent for p in Path('docs').rglob('input-before-final-platform.json') if p.parent.name=='method_policy').parent
H=lambda b:hashlib.sha256(b).hexdigest();canon=lambda x:json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'));ms=lambda x:int(datetime.datetime.fromisoformat(x.replace('Z','+00:00')).timestamp()*1000);checks=[];transports=[]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
for scenario in ['method_policy','quality_policy','instrument_publish']:
 R=B/scenario;before=json.load(gzip.open(R/'actual-before-final-platform.json.gz','rt'));res=json.loads((R/'actual-final-platform-window-result.json').read_text());view=json.load(gzip.open(R/'after-view.json.gz','rt'));accounts={x['row']['id'] for x in before['identity']['rows'] if x['table']=='user_account'}
 for r in before['records']:
  registry=r.get('registry') or before['beforeView']['registry'];op=r['command'].split('.')[-1];cmd=registry['commands'][op];schemas={x['id']:x['schema_document'] for x in registry['schemas']}
  for part,val in [('request',r['request']),('response',r['response']),('event',r['event'])]:ck(scenario+'/'+op+'/'+part+'_schema',not list(Draft202012Validator(schemas[cmd[part+'_schema_id']],format_checker=FormatChecker()).iter_errors(val)))
  ck(scenario+'/'+op+'/actual_request_digest',H(canon(r['request']).encode())==r['requestDigest']);ck(scenario+'/'+op+'/actual_actor_account',r['request']['actorId'] in accounts)
  images=list(r.get('rowImages',{}).values())+r.get('encodedRows',[])
  for row in images:ck(scenario+'/'+op+'/'+row['table']+'/row_digest',canon(json.loads(row['canonicalRowBytes']))==row['canonicalRowBytes'] and H(row['canonicalRowBytes'].encode())==row['rowDigest'])
 ck(scenario+'/exact_final_gate_callback_and_business_deadline',res['hit'] and res['lateMillis']>=ms(res['deadline']));ck(scenario+'/identity_still_available_and_epoch1',res['afterIdentity']['status']=='available' and res['epochBefore']==res['epochAfter']=='1' and res['lateMillis']<ms(res['identityWindow']['validUntil']));ck(scenario+'/expected_reject_without_original',res['response']['ok'] is False and res['response']['state']==('inventory_window_expired_at_final_identity_observation' if scenario=='instrument_publish' else 'policy_window_expired_at_final_identity_observation') and res['unexpectedOriginal'] is None and not (R/'unexpected-issued-original.json.gz').exists())
 if scenario=='method_policy':
  reg=before['beforeView']['registry'];ck('method_policy/actual_product_parameters_not_arbitrary',before['records'][0]['request']['parameters']==reg['products']['validation']['parameters'] and before['records'][0]['request']['parameters']['targetCommandRevisionId']==reg['manifest']['targetCommandRevisionId']);ck('method_policy/history_validated2_unchanged',view['history']==before['beforeView']['history'] and view['history'][-1]['response']['result']['revision']['status']=='validated')
 elif scenario=='quality_policy':
  v=before['records'][1]['response']['result'];p=before['records'][0]['request']['parameters'];ck('quality_policy/no_fake_dependency_and_full_independent_parameters',v['dependency'] is None and p['sharingMode']=='independent' and len(p['requiredEqual'])==5 and v['definition']['matching_date_basis']=='event_date');ck('quality_policy/no_sequence_or_head_or_review_commit',view['sequence']==before['beforeView']['sequence'] and view['states']['sampling_sharing']['revision']['row_version']=='2' and view['states']['sampling_sharing']['review'] is None)
 else:ck('inventory/no_site_or_instrument_or_head_commit',view['sequence']==before['beforeView']['sequence'] and view['viewEpoch']==before['beforeView']['viewEpoch'] and view['draft']['version']=='2' and view['draft']['state']=='reviewed' and not view['sites'] and not view['instruments'])
 lock=json.loads((R/'startup58-lock.json').read_text());ck(scenario+'/58_end_bytes_same',all(H((R/'完整运行依赖'/x['path']).read_bytes())==x['sha256'] for x in lock['files']))
 for f in sorted(R.glob('*.gz')):
  raw=gzip.decompress(f.read_bytes());json.loads(raw);transports.append({'scenario':scenario,'path':f.name,'gzipSha256':H(f.read_bytes()),'rawSha256':H(raw),'rawBytes':len(raw)})
(B/'独立实际来源与运输标准核对.json').write_text(json.dumps({'scope':'3 targeted timed producer cases, full prior B/R/E schema and actual account/digest/final-window rejection; not full Method/Quality qualification','count':len(checks),'checks':checks,'allPass':True,'transports':transports},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'count':len(checks),'transports':len(transports),'allPass':True}))
