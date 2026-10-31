# coding: utf-8
from pathlib import Path
import json,hashlib,datetime
p=Path('docs/产品视觉交互设计/执行/四稿采用实际接续-20261101');d=Path('/Users/ddt/Downloads');r=json.loads((d/'工程整包-独立审查决定-原记录.json').read_bytes());e=json.loads((d/'工程整包-独立审查意见-原记录.json').read_bytes());s=json.loads((d/'工程整包-四稿冻结提交-原记录.json').read_bytes());proof=json.loads((p/'实际校验冻结原件独立核对.json').read_text());checks=[]
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def c(n,v):checks.append({'name':n,'pass':bool(v)});assert v,n
c('审查决定及意见原请求摘要一致',digest(r['request'])==r['requestDigest'] and digest(e['request'])==e['requestDigest'])
c('审查者具名独立且与实际意见作者一致',r['request']['actorId']==e['body']['authorId'] and r['request']['actorId']!=s['approval']['requester_id'])
c('本次实际私有意见被决定原件消费',len(r['decisionEvidence'])==1 and r['decisionEvidence'][0]['response']['receipt']['id']==e['response']['receipt']['id'] and r['decisionEvidence'][0]['revision']['id']==e['revision']['id'] and e['body']['assessment']['decision']=='approve')
c('四稿一并从submitted2变approved3',len(r['transitions'])==4 and all(x['from_state']=='submitted' and x['to_state']=='approved' and x['from_version']=='2' and x['to_version']=='3' for x in r['transitions']) and all(x['state']=='approved' and x['version']=='3' for x in r['reviewedDraftRows'].values()))
c('批准绑定本报告固定目标与时窗',r['binding']['validation_report_id']==proof['reportId'] and r['binding']['bundle_revision_id']==proof['bundleRevisionId'] and r['binding']['expires_at']==proof['expiresAt'] and r['binding']['state']=='active' and r['binding']['lifecycle_version']=='1')
c('批准时实际报告消费来源和权限匹配',r['sourceCurrentAtDecision'] is True and r['reportConsumption']['currentSourceQualified'] is True and r['reportConsumption']['authorityEpoch']==r['reportConsumption']['originalReportAuthorityEpoch'])
c('批准发生在有效窗内',r['binding']['starts_at']<=r['reportConsumption']['readAt']<r['binding']['expires_at'])
c('批准结果仍非发布或真实企业业务',r['response']['result']['state']=='approved' and r['formalConversion'] is None and r['enterpriseIssued'] is False and r['originalM5RuntimeQualified'] is False)
(p/'实际独审原件独立核对.json').write_text(json.dumps({'scope':'实际浏览器独立审查意见、决定与批准绑定，不证明原子发布','checks':checks,'allPass':True,'binding':r['binding'],'countsChanged':False},ensure_ascii=False,indent=2)+'\n');print({'passed':len(checks),'bindingId':r['binding']['id']})
