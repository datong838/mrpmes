# coding: utf-8
from pathlib import Path
import json,gzip,hashlib
r=Path('/Users/ddt/work/projects/aiagent/mrpmes');d=r/'docs/产品视觉交互设计/执行/整包私有撤销与新意图-20261101';load=lambda n:json.loads(gzip.decompress((d/(n+'.json.gz')).read_bytes()));a=load('浏览器原整包批准');q=load('浏览器撤销授权申请');g=load('浏览器撤销独立批准');w=load('浏览器实际四稿撤销');checks=[]
def test(name,ok):
 assert ok,name
 checks.append(name)
test('current control scope and exact original approved instance preserved',w['control']['state']=='withdrawn' and w['control']['version']=='5' and w['approval']==a['approval'] and a['approval']['status']=='approved')
test('main publication binding active historical original, revoked current image',a['binding']['state']=='active' and w['binding']['id']==a['binding']['id'] and w['binding']['state']=='revoked' and w['binding']['lifecycle_version']=='2')
test('different governing approval with independent actor and fixed scope',g['revocation']['approval']['id']!=a['approval']['id'] and g['revocation']['approval']['status']=='approved' and g['revocation']['step']['assignee_id']!=g['revocation']['approval']['requester_id'] and w['resolution']['governing_approval_id']==g['revocation']['approval']['id'] and g['revocation']['target']['controlVersion']==a['control']['version'])
test('private governing permit consumed, original approved permit retained as history',g['revocation']['binding']['state']=='active' and w['revocation']['binding']['state']=='consumed' and w['revocation']['binding']['version']=='2')
test('four actual same IDs and fixed revisions released together from v3 to v4',set(w['releasedDraftRows'])==set(a['reviewedDraftRows']) and len(w['transitions'])==4 and all(h['id']==a['reviewedDraftRows'][role]['id'] and h['current_revision_id']==a['reviewedDraftRows'][role]['current_revision_id'] and h['version']=='4' and h['state']=='draft' and h['converted_receipt_id'] is None for role,h in w['releasedDraftRows'].items()))
test('current release resolution references actual governing approval and request evidence',w['resolution']['action']=='revoke_before_publish' and w['resolution']['approval_id']==a['approval']['id'] and [e['document_revision_id'] for e in w['evidenceRows']]==q['revocation']['target']['evidenceRevisionIds'] and q['revocation']['evidence'][0]['body']['purpose']=='revocation')
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
for n,record in [('request',q),('review',g),('withdraw',w)]:
 for env in record['encodedRows']:
  raw=json.loads(env['canonicalRowBytes']);assert hashlib.sha256(canon(raw).encode()).hexdigest()==env['rowDigest'],(n,env['table'])
checks.append('all request/review/withdraw native row image digests independently recomputed')
test('governing exact target hash bound to current approval instance',hashlib.sha256(canon(g['revocation']['target']).encode()).hexdigest()==g['revocation']['approval']['payload_digest']==g['revocation']['binding']['targetDigest'])
test('withdrawal references report without pretending to consume publication validation',w['result']['checkerEvidenceMode']=='not_applicable' and w['resolution']['validation_report_id']==a['resolution']['validation_report_id'])
test('no formal conversion or enterprise write created',w['formalConversion'] is None and not w['enterpriseIssued'])
result={'passed':True,'checks':checks,'actualBundleId':a['control']['bundle_revision_id'],'originalApprovalId':a['approval']['id'],'governingApprovalId':g['revocation']['approval']['id'],'withdrawalResolutionId':w['resolution']['id'],'source':'four browser-downloaded raw originals; independent read-only audit, not authority reconstruction','scope':'actual browser four-head release only; not new intent/browser resubmission, formal publication or all-workspace acceptance'};(d/'浏览器实际四稿撤销独立核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'passed':True,'checks':len(checks)},ensure_ascii=False))
