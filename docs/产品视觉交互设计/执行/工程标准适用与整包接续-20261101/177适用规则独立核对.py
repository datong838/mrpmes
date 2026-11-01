from pathlib import Path
import json,gzip,hashlib
r=Path.cwd();b=r/'docs/产品视觉交互设计/执行/工程标准适用与整包接续-20261101';x=json.loads((b/'177适用规则实际原件.json').read_text());q=json.loads(gzip.decompress((r/'docs/产品视觉交互设计/执行/质量方法证明按需核读-20261101/177完整标准原结果.json.gz').read_bytes()))[0]
v=x['view'];h=x['handoff'];d=v['issued']['document'];checks=[]
def check(n,ok):assert ok,n;checks.append({'name':n,'passed':True})
check('实际同一质量稿第1版且current已收到',v['state']=='current_received' and v['current'] is True and v['scope']['qualityDraftId']==q['draft']['id'] and v['scope']['qualityDraftVersion']=='1' and v['scope']['qualityRevisionId']==q['revision']['id'])
check('scope摘要与质量原稿一致',v['scope']['qualityContentDigest']==q['revision']['content_digest'])
roles=v['delegation']['sourceDelegation']['roles'];check('三个岗位身份独立',len(set(roles.values()))==3)
check('编制独审签发同规则同正文',v['draft']['revisionId']==d['revisionId']==v['review']['draftRevisionId'] and v['draft']['body']==d['body'] and v['draft']['contentDigest']==d['contentDigest']==v['review']['contentDigest'])
check('三实际身份与委派一致',d['authorId']==roles['author'] and d['review']['actorId']==roles['reviewer'] and d['issuance']['actorId']==roles['issuer'])
check('实际三步原历史齐',len(v['history'])==3 and [a['action'] for a in v['history']]==['draft','review','issue'])
check('已独审通过且控制active',d['review']['decision']=='approve' and d['state']=='issued' and d['control']=={'state':'active','version':'1'})
check('共同判定算法不代批次放行',d['body']['algorithmCode']=='all_applicable_v1' and d['body']['purpose']=='plan_source_participation_not_lot_release')
rules=d['body']['sourceRules'];check('原标准一条要求明确强制且不排序',len(rules)==1 and rules[0]['groupKey']=='QG-S1' and rules[0]['sourceLineKey']=='THICKNESS' and rules[0]['mandatory'] is True and rules[0]['priority'] is None and rules[0]['decision']=='include' and bool(rules[0]['reason']))
check('交接仍原质量正文和原回执',h['qualityBody']==q['revision']['payload'] and h['originalQualityReceipt']==q['response']['receipt'])
check('一项适用选择明确且未发布',len(h['applicability']['selections'])==1 and h['publicationCreated'] is False and h['qualityReleased'] is False and h['enterpriseIssued'] is False)
record=v['issued'];canon=lambda v:json.dumps(v,sort_keys=True,ensure_ascii=False,separators=(',',':'))
check('原请求摘要独立重算',hashlib.sha256(canon(record['request']).encode()).hexdigest()==record['requestDigest'])
check('规则正文摘要独立重算',hashlib.sha256(canon(d['body']).encode()).hexdigest()==d['contentDigest'])
(b/'177适用规则独立核对.json').write_text(json.dumps({'passed':True,'checks':checks,'policyRevisionId':d['revisionId'],'qualityRevisionId':v['scope']['qualityRevisionId'],'originalKey':record['key'],'scope':'原177本版完整标准的实际适用规则；非整包发布/真实企业生效'},ensure_ascii=False,indent=2)+'\n')
