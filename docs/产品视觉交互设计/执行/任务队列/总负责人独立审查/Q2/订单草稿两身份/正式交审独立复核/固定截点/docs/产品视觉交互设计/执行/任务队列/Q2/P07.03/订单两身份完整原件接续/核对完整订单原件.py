from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());cat=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/salesOrders/orderDraftContractCatalog.json').read_text());reading=cat['readingCatalog'];assert hashlib.sha256((R/reading['path']).read_bytes()).hexdigest()==reading['sha256']
def digest(x):return hashlib.sha256(json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':')).encode()).hexdigest()
records=[]
for p in sorted(H.glob('浏览器*.json')):
 d=json.loads(p.read_text())
 if isinstance(d,dict)and all(k in d for k in ['nativeRequest','nativeResponse','head','sourceOriginals']):records.append((p.name,d))
checks=[]
for name,r in records:
 mode='revise'if r['identity']['command'].endswith('reviseDraft')else'create';idn=cat['identities'][mode]
 for role,value in [('nativeRequest',r['nativeRequest']),('nativeResponse',r['nativeResponse']),('pureBusiness',r['pureBusiness']),('logicalRequest',r['currentLogical']),('nativeBusinessResult',r['nativeResponse']['result'])]:
  errs=list(Draft202012Validator(idn['roles'][role]['schema'],format_checker=FormatChecker()).iter_errors(value));assert not errs,[(name,e.json_path,e.message)for e in errs];checks.append({'file':name,'role':role,'passed':True})
 assert set(r['nativeResponse']['result'])=={'draftId','draftVersion','state'};body=r['head']['body'];assert digest(body)==r['head']['localContentDigest']
 if mode=='revise':assert r['nativeRequest']['payload']['contentDigest']==digest(body)!=r['priorHead']['localContentDigest'];assert r['nativeRequest']['payload']['draft']=={'id':r['priorHead']['id'],'expectedVersion':r['priorHead']['version']}
 for doc in r['sourceOriginals']['customerEvidence']:assert digest(doc['content'])==doc['contentDigest']
 assert all(v is False for v in r['qualification'].values())
a=json.loads((H/'浏览器组1事项1两计价原第1版.json').read_text());b=json.loads((H/'浏览器组1事项1第2版unknown失写核原件.json').read_text());assert a['sourceOriginals']==b['sourceOriginals'];assert a['head']['body']['currencyCode']=='CNY'and b['head']['body']['currencyCode']=='USD';assert b['sourceOriginals']['customerEvidence'][0]['content']['currencyCode']=='CNY'
for n in ['浏览器订单来源恢复失写第2版原件.json','浏览器返回订单原任务再入仍第2版.json']:assert(H/n).read_bytes()==(H/'浏览器组1事项1第2版unknown失写核原件.json').read_bytes()
long=json.loads((H/'浏览器组1事项6-long_keys-完整原件.json').read_text());assert len(long['head']['body']['customerOrderNo'])==2000 and len(long['head']['body']['lines'][0]['clientLineKey'])==2000
out={'scope':'actual local full native inner shapes and complete typed content/document SHA only, not full161 birth or materialization/confirmation','actualRecordsIncludingRepeatedReads':len(records),'uniqueLocalReceipts':len({r['nativeResponse']['receipt']['receiptId']for _,r in records}),'standardProjections':len(checks),'newBodyDigestNotOldVerified':True,'customerDocumentUnchangedAcrossCandidateRevision':True,'restoreNavigationOriginalBytesIdentical':True,'longNativeFields2000RetainedWithoutPhysicalMappingClaim':True,'checks':checks};(H/'实际订单原件完整标准Schema与独立摘要核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print('PASS',len(records),'actual records',len(checks),'projections')
