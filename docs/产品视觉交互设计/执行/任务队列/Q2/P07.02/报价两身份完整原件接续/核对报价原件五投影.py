"""Exact current selected inner projections + complete content/old-CAS digest cross-check.
Not a public writer, enterprise source/approval, full SQL or six-end acceptance.
"""
from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
H=Path(__file__).resolve().parent;R=next(p for p in H.parents if(p/'HANDOFF.md').is_file());cat=json.loads((R/'docs/产品视觉交互设计/交互原型/src/domains/quotation/quoteDraftContractCatalog.json').read_text());ref=cat['readingCatalog'];assert hashlib.sha256((R/ref['path']).read_bytes()).hexdigest()==ref['sha256']
def digest(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
fixtures=[('author88-'+str(i),r)for i,r in enumerate(json.loads((H/'作者88项最终模型核对.json').read_text())['records'])]
for p in sorted(H.glob('浏览器*.json')):
 r=json.loads(p.read_text())
 if isinstance(r,dict)and all(k in r for k in ['nativeRequest','nativeResponse','head','pureBusiness','currentLogical']):fixtures.append((p.name,r))
checks=[]
for name,rec in fixtures:
 m='revise'if rec['identity']['command'].endswith('reviseDraft')else'create';idn=cat['identities'][m]
 for role,value in [('nativeRequest',rec['nativeRequest']),('nativeResponse',rec['nativeResponse']),('nativeBusinessResult',rec['nativeResponse']['result']),('pureBusiness',rec['pureBusiness']),('logicalRequest',rec['currentLogical'])]:
  errors=list(Draft202012Validator(idn['roles'][role]['schema'],format_checker=FormatChecker()).iter_errors(value));assert not errors,[(name,e.json_path,e.message)for e in errors];checks.append({'fixture':name,'role':role,'passed':True})
 body=rec['head']['body'];assert digest(body)==rec['head']['contentDigest']==rec['nativeResponse']['result']['contentDigest'];payload=dict(rec['nativeRequest']['payload'])
 if m=='revise':
  assert payload.pop('contentDigest')==rec['priorHead']['contentDigest'];assert payload.pop('draft')=={'id':rec['priorHead']['id'],'expectedVersion':rec['priorHead']['version']};assert int(rec['head']['version'])==int(rec['priorHead']['version'])+1
 assert payload==body
 assert rec['sourceOriginals']['actualAuthor']['id']==body['actualAuthorEmployeeId']!=rec['pureBusiness']['actorId']
 assert all(v is False for v in rec['qualification'].values())
for a,b in [('浏览器最终修后组3第2版unknown失写核回.json','浏览器最终修后组3来源恢复原件.json'),('浏览器最终修后组3第2版unknown失写核回.json','浏览器最终修后组3导航回原件.json'),('浏览器最终修后组3第2版unknown失写核回.json','浏览器最终UI修复后仍组3第2版原件.json'),('浏览器组1六分支第3版unknown失写核原件.json','浏览器来源恢复失写仍读第3版.json'),('浏览器最终组2第2版unknown失写读回.json','浏览器最终来源恢复仍失写第2版.json'),('浏览器最终组2第2版unknown失写读回.json','浏览器最终返回原任务再入同第2版.json')]:assert(H/a).read_bytes()==(H/b).read_bytes()
out={'scope':__doc__,'recordsIncludingHistoricalAndRepeatedReads':len(fixtures),'projections':len(checks),'uniqueReceiptsIncludingHistorical':len({r['nativeResponse']['receipt']['receiptId']for _,r in fixtures}),'fullContentDigestRecomputed':True,'reviseUsesPriorDigest':True,'restoreNavigationOriginalBytesEqual':True,'checks':checks}
(H/'报价原件完整标准Schema与独立摘要核对.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print('PASS',len(fixtures),'records',len(checks),'projections')
