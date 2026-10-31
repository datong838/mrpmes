from pathlib import Path
import gzip,json,hashlib
p=Path(__file__).resolve().parent
canon=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
rows=[]
for file,target in [('157-特性采用实际原件.json.gz','characteristic_revision'),('157-SOP采用实际原件.json.gz','sop_document')]:
 b=gzip.decompress((p/file).read_bytes());r=json.loads(b);h=r['head'];assert r['requestDigest']==hashlib.sha256(canon(r['request']).encode()).hexdigest();assert h['target']==target
 assert r['response']['result']==r['event']['result'];assert r['response']['receipt']['id']==r['event']['receiptId'];assert h['step']['decision']=='approved';assert h['approval']['status']=='approved';assert h['formal']['row' if target=='characteristic_revision' else 'revision']['id']==r['response']['result']['formalId'];assert h['revision']['content_digest']==hashlib.sha256(canon(h['revision']['payload']).encode()).hexdigest()
 assert len({h['draft']['created_by'],h['step']['assignee_id'],r['request']['actorId']})==3
 assert h['revision']['payload']['businessDate']=='2026-10-31';assert r['request']['businessDate']=='2026-10-31';assert r['response']['result']['state']=='source_adopted';assert r['request']['tenantId']=='eaa37e66-c868-4ac0-a7f0-860d118b7761'
 rows.append({'file':file,'target':target,'receiptId':r['response']['receipt']['id'],'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest(),'checks':['original request digest','response/event/receipt same','actual independent author/reviewer/issuer','same target and fixed revision content digest','same business date and browser157 tenant','actual formal-source row matches adopted result']})
(p/'157-采用原件独立核对.json').write_text(json.dumps({'passed':True,'records':rows,'scope':'two browser157 LOCAL adoption originals; not whole method or bundle browser acceptance'},ensure_ascii=False,indent=2)+'\n');print('PASS browser157 two actual independent adoption originals')
