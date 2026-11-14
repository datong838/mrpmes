from pathlib import Path
import json,gzip,hashlib,datetime
from jsonschema import Draft202012Validator,FormatChecker
B=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源/真实质量来源聚合集成候选/同批具名账号Method与Quality联动候选/最终可信时刻重核修后');R=B/'SourceAdoption与token独立定向复核';X=B/'最终平台业务窗交错独立复核';H=lambda x:hashlib.sha256(x).hexdigest();canon=lambda x:json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'));checks=[]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
for name in ['same-key-normal-review-original.json.gz','actual-unknown-adopt-original.json.gz']:
 r=json.load(gzip.open(R/name,'rt'));c=r['registry']['commands']['adopt' if r['command'].endswith('.adopt') else 'review'];schemas={x['id']:x['schema_document'] for x in r['registry']['schemas']}
 for k,v in [('request',r['request']),('response',r['response']),('event',r['event'])]:ck(name+'/'+k+'_schema',not list(Draft202012Validator(schemas[c[k+'_schema_id']],format_checker=FormatChecker()).iter_errors(v)))
 ck(name+'/request_digest',H(canon(r['request']).encode())==r['requestDigest']==r['receiptRow']['payload_digest']);ck(name+'/receipt_event_links',r['response']['receipt']['id']==r['receiptRow']['id']==r['event']['receiptId'])
 for x in r['encodedRows']:ck(name+'/'+x['table']+'/row_bytes_digest',canon(json.loads(x['canonicalRowBytes']))==x['canonicalRowBytes'] and H(x['canonicalRowBytes'].encode())==x['rowDigest'])
f=json.load(gzip.open(R/'actual-unknown-adopt-original.json.gz','rt'));ck('first_actual287_after_failed_allocation',f['formal']['row']['revision_no']==1 and f['ordinaryConversion'] is None);t=json.loads((R/'pure-token-test.json').read_text());ck('pure_token_actual_zero_clock_getter',t['pureClockCalls']==0 and t['getterCalls']==0 and t['pureAnswers']['inside'] and not t['pureAnswers']['endExcluded']);result=json.loads((X/'business-window-fixed-result.json').read_text());ms=lambda x:int(datetime.datetime.fromisoformat(x.replace('Z','+00:00')).timestamp()*1000);ck('actual_same_late_business_clock_hit',result['hit'] and result['lateMillis']>=ms(result['approvalWindow']['expiresAt']));ck('identity_available_with_epoch1',result['sourceAfter']['status']=='available' and result['epochBefore']==result['epochAfter']=='1' and result['lateMillis']<ms(result['identityWindow']['validUntil']));ck('new_final_point_rejects_expired_business_review',not result['result']['ok'] and result['result']['state']=='approval_expired_at_final_identity_observation' and result['fixConfirmed']);ck('failed_key_has_no_issued_R',not (X/'unexpected-review-original.json.gz').exists());transport=[]
for D in [R,X]:
 lock=json.loads((D/'startup58-lock.json').read_text());ck(D.name+'/end58_bytes_same',all(H((D/'完整运行依赖'/x['path']).read_bytes())==x['sha256'] for x in lock['files']))
 for p in sorted(D.glob('*.gz')):
  raw=gzip.decompress(p.read_bytes());json.loads(raw);transport.append({'directory':D.name,'path':p.name,'gzipSha256':H(p.read_bytes()),'rawSha256':H(raw),'rawBytes':len(raw)})
(R/'独立原件Schema与运输核对.json').write_text(json.dumps({'role':'bounded actual fix record/schema and evidence checks only, not full source chain qualification','count':len(checks),'checks':checks,'allPass':True,'transports':transport},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'count':len(checks),'transports':len(transport),'allPass':True}))
