from pathlib import Path
import json,gzip,hashlib
d=Path(__file__).parent
load=lambda n:json.loads(gzip.decompress((d/(n+'.json.gz')).read_bytes()))
a,w,c,s=map(load,['正式样式原整包批准','正式样式原整包撤销','正式样式新整包四稿组合','正式样式新整包冻结送审'])
checks=[]
def check(n,v):
 assert v,n
 checks.append(n)
check('旧包批准历史完整保留',a['approval']==w['approval'] and a['approval']['status']=='approved' and w['binding']['state']=='revoked')
check('新旧整包身份独立且原四稿不复制',c['control']['bundle_revision_id']!=a['control']['bundle_revision_id'] and len(c['memberRows'])==4)
for role,old in a['reviewedDraftRows'].items():
 released=w['releasedDraftRows'][role];new=s['submittedDraftRows'][role];member=next(x for x in c['memberRows'] if x['role']==role)
 check(role+'同身份同固定修订v3到v4到v5',old['id']==released['id']==new['id']==member['draft_id'] and old['current_revision_id']==released['current_revision_id']==new['current_revision_id']==member['draft_revision_id'] and old['version']=='3' and released['version']=='4' and new['version']=='5' and released['state']=='draft' and new['state']=='submitted' and member['observed_draft_version']=='4')
check('新送审为新独审实例与当前报告',s['control']['state']=='submitted' and s['approval']['id']!=a['approval']['id'] and s['approval']['status']=='pending' and s['validationReportId']==s['control']['latest_validation_report_id'] and s['validationReportId']!=a['control']['latest_validation_report_id'])
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
for record in [a,w,c,s]:
 for env in record['encodedRows']:
  assert hashlib.sha256(canon(json.loads(env['canonicalRowBytes'])).encode()).hexdigest()==env['rowDigest']
checks.append('四份下载原件原生行摘要独立重算一致')
check('无正式发布或企业写入',all(x['formalConversion'] is None and not x['enterpriseIssued'] for x in [a,w,c,s]))
result={'passed':True,'checks':checks,'oldBundleId':a['control']['bundle_revision_id'],'newBundleId':s['control']['bundle_revision_id'],'source':'tab159四份实际下载原件，只读比对，不从JSON恢复拥有者','scope':'本轮实际批准→撤销→沿同四稿重新送审；非正式发布、非全工作区验收'}
(d/'浏览器同四稿新整包重新送审独立核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'passed':True,'checks':len(checks)},ensure_ascii=False))
