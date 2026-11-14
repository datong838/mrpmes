# coding: utf-8
import json,sys,hashlib
from pathlib import Path
run=Path(sys.argv[1]);e=json.loads((run/'完整原件.json').read_text());checks=[]
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
def check(label,ok):
 checks.append({'label':label,'passed':bool(ok)})
 if not ok:raise AssertionError(label)
m=e['published']['head']['formal']['method'];receipt=e['published']['receiptRow']['id']
for name in ['proof','expiredProof','writerDenied','recoveredRead']:
 p=e[name];c=p['consumption'];check(name+':actual fixed method',p['methodId']==p['row']['id']==m['id'] and p['row']==m)
 check(name+':birth actual full receipt',p['birth']['receiptRow']['id']==receipt and p['birth']['head']['formal']['method']['id']==m['id'])
 check(name+':no owner restored or writer capability',p['ownerRestored'] is False and p['writeCapabilityIncluded'] is False)
 check(name+':observation and availability',p['current'] and p['available'] and p['control']['status']=='active' and p['control']['lifecycle_version']=='1')
 check(name+':actual content/full member set',p['fixedContent']==e['published']['head']['formal']['fixedContent'] and p['instruments']==e['published']['head']['formal']['instruments'])
 check(name+':hashes refer full raw data',c['methodRowDigest']==digest(p['row']) and c['memberSetDigest']==digest(p['instruments']) and c['controlDigest']==digest(p['control']) and c['fixedContentDigest']==m['content_digest'])
 check(name+':consumption self digest',c['digest']==digest({k:v for k,v in c.items() if k!='digest'}))
 check(name+':current code metadata',p['latestForCode'] and c['latestCode']['methodId']==m['id'] and c['latestCode']['revisionNo']==1)
check('legal role changes preserve consumption',len(set(e['roleDigests']))==1)
check('report expiry not formal fact expiry',not e['expiredRead']['values'][0]['validationCurrent'] and e['expiredProof']['current'] and e['expiredProof']['available'])
check('write loss changes grant digest but not body',e['writerDenied']['consumption']['digest']!=e['proof']['consumption']['digest'] and e['writerDenied']['row']['content_digest']==m['content_digest'])
check('read regrant changes grant digest',e['recoveredRead']['consumption']['digest']!=e['writerDenied']['consumption']['digest'])
(run/'方法固定来源读取父核.json').write_text(json.dumps({'scope':'parent actual source/consumption associations; neither current authority from JSON nor independent acceptance','count':len(checks),'checks':checks},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(checks),'run':str(run)}))
