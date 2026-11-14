from pathlib import Path
import json,gzip,hashlib,datetime
from jsonschema import Draft202012Validator,FormatChecker
B=Path('docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/质量成员具名方法接续读源/真实质量来源聚合集成候选/同批具名账号Method与Quality联动候选/最终身份观察门修后');R=B/'SourceAdoption独立定向复核';X=B/'最终平台观察内业务窗交错独立反例'
H=lambda b:hashlib.sha256(b).hexdigest();canon=lambda x:json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'))
facts=[]
def ck(n,v):
 assert v,n
 facts.append({'name':n,'pass':True})
for directory,names in [(R,['same-key-normal-review-original.json.gz','actual-unknown-adopt-original.json.gz']),(X,['actual-review-beyond-approval-window.json.gz'])]:
 for name in names:
  r=json.load(gzip.open(directory/name,'rt'));cmd=r['registry']['commands']['adopt' if r['command'].endswith('.adopt') else 'review'];schemas={x['id']:x['schema_document'] for x in r['registry']['schemas']}
  for part,v in [('request',r['request']),('response',r['response']),('event',r['event'])]:ck(directory.name+'/'+name+'/'+part+'_exact_registered_schema',not list(Draft202012Validator(schemas[cmd[part+'_schema_id']],format_checker=FormatChecker()).iter_errors(v)))
  ck(name+'/requestDigest',H(canon(r['request']).encode())==r['requestDigest']==r['receiptRow']['payload_digest']);ck(name+'/receipt_event_links',r['receiptRow']['id']==r['response']['receipt']['id']==r['event']['receiptId'])
  for row in r['encodedRows']:ck(name+'/'+row['table']+'/canonical_digest',canon(json.loads(row['canonicalRowBytes']))==row['canonicalRowBytes'] and H(row['canonicalRowBytes'].encode())==row['rowDigest'])
formal=json.load(gzip.open(R/'actual-unknown-adopt-original.json.gz','rt'));ck('samekey_retry_revision_no1_actual287',formal['formal']['row']['revision_no']==1 and formal['formal']['row']['approval_id']==formal['head']['approval']['id']);ck('approved_parent_subject_version2',formal['head']['step']['subject_row_version']=='2' and formal['head']['step']['instance_id']==formal['head']['approval']['id']);ck('original_is_adopted_not_ordinary_conversion',formal['ordinaryConversion'] is None)
red=json.loads((X/'actual-business-expiry-during-final-identity-read.json').read_text());ms=lambda t:int(datetime.datetime.fromisoformat(t.replace('Z','+00:00')).timestamp()*1000);ck('red_last_platform_business_expired_identity_still_valid',red['lateMillis']>=ms(red['approvalWindow']['expiresAt']) and red['lateMillis']<ms(red['identityWindow']['validUntil']) and red['sourceAfter']['status']=='available' and red['redConfirmed']);ck('red_no_epoch_change_actual_approved3',red['epochBefore']==red['epochAfter']=='1' and red['result']['head']['version']=='3' and red['result']['approval']['status']=='approved');
transport=[]
for directory in [R,X]:
 lock=json.loads((directory/'startup58-lock.json').read_text());ck(directory.name+'/58_final_bytes_same',all(H((directory/'完整运行依赖'/x['path']).read_bytes())==x['sha256'] for x in lock['files']))
 for p in sorted(directory.glob('*.gz')):
  raw=gzip.decompress(p.read_bytes());json.loads(raw);transport.append({'directory':directory.name,'path':p.name,'gzipSha256':H(p.read_bytes()),'rawSha256':H(raw),'rawBytes':len(raw)})
(R/'修复正控及新首红原件标准核对.json').write_text(json.dumps({'scope':'standard checks of actual limited fix records + actual new red records, not whole product acceptance','count':len(facts),'checks':facts,'allEvidenceChecksTrue':True,'newRedProven':True,'transport':transport},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'count':len(facts),'transport':len(transport),'allEvidenceChecksTrue':True,'newRedProven':True}))
