# coding: utf-8
import json,hashlib,sys
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
E=Path(__file__).parent;run=E/sys.argv[1];d=json.loads((run/'完整原件.json').read_text());lock=json.loads((run/'完整运行依赖锁.json').read_text());base=run/'完整运行依赖';catalogPath=next(x['path'] for x in lock['files'] if x['path'].endswith('localEngineeringInstrumentSourceRowCatalog.json'));cat=json.loads((base/catalogPath).read_text())['tables'];checks=[]
def canon(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def sha(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def check(label,ok):
 assert ok,label
 checks.append(label)
for f in lock['files']:check('frozen dependency '+f['path'],hashlib.sha256((base/f['path']).read_bytes()).hexdigest()==f['sha256'])
for stage in ['draft','review','publish','blocked','resumed']:
 r=d[stage];reg=r['registry'];op=r['command'].rsplit('.',1)[1];cmd=reg['commands'][op];schemas={x['id']:x for x in reg['schemas']}
 for prop,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
  row=schemas[cmd[key]];schema=row['schema_document'];Draft202012Validator.check_schema(schema);check(stage+' full '+prop,not list(Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(r[prop])));check(stage+' schema digest '+prop,sha(schema)==row['schema_digest'])
 check(stage+' request receipt payload',sha(r['request'])==r['requestDigest']==r['receiptRow']['payload_digest'])
 check(stage+' command and role',r['command']==cmd['command_code']==r['receiptRow']['command_code'] and r['request']['actorId']==reg['manifest']['roles'][{'draft':'author','review':'reviewer','publish':'issuer','changeState':'issuer'}[op]])
 check(stage+' manifest digest',sha(reg['manifest'])==cmd['manifest_digest'])
 check(stage+' receipt event',r['response']['receipt']['id']==r['receiptRow']['id']==r['event']['receiptId'] and r['response']['result']==r['event']['result'])
 check(stage+' no invented calibration/measurement',r['calibration'] is None and r['measurementFacts'] is None and r['enterpriseIssued'] is False and r['sqlExecuted'] is False)
 for i,en in enumerate(r['encodedRows']):
  row=json.loads(en['canonicalRowBytes']);definition=cat[en['table']];check(stage+' exact columns '+str(i),set(row)=={c['name'] for c in definition['columns']});check(stage+' model pointer '+str(i),en['modelPointer']==definition['modelPointer']);check(stage+' raw canonical digest '+str(i),hashlib.sha256(en['canonicalRowBytes'].encode()).hexdigest()==en['rowDigest'])
birth=d['publish'];site=birth['effect']['sites'][0];instruments=birth['effect']['instruments'];check('real site and instrument nine columns',len(site)==9 and len(instruments)==2 and all(len(x)==9 for x in instruments));check('same tenant actual site FK',all(x['site_id']==site['id'] and x['tenant_id']==site['tenant_id'] for x in instruments));check('exact published native site fields',site['code']==birth['head']['body']['site']['code'] and site['name']==birth['head']['body']['site']['name'] and site['timezone']==birth['head']['body']['site']['timezone'] and site['status']=='active' and site['row_version']=='1');check('exact native instrument fields',all(row['instrument_code']==inp['code'] and row['instrument_name']==inp['name'] and row['status']=='active' and row['lifecycle_version']=='1' for row,inp in zip(instruments,birth['head']['body']['instruments'])));check('Unicode256 no truncation',len(instruments[1]['instrument_name'])==256)
check('real independent review content and source',birth['head']['review']['authorId']!=birth['head']['review']['reviewerId']==d['review']['request']['actorId'] and birth['head']['contentDigest']==sha(birth['head']['body'])==birth['head']['review']['contentDigest'] and birth['head']['sourceSignature']==birth['head']['review']['sourceSignature'])
check('actual root transitions preserve identity',d['blocked']['effect']['instruments'][0]['id']==d['resumed']['effect']['instruments'][0]['id']==instruments[0]['id'] and d['blocked']['effect']['instruments'][0]['status']=='blocked' and d['blocked']['effect']['instruments'][0]['lifecycle_version']=='2' and d['resumed']['effect']['instruments'][0]['status']=='active' and d['resumed']['effect']['instruments'][0]['lifecycle_version']=='3')
check('read-only proof actual current and historical',d['proof']['birth']==birth and len(d['proof']['history'])==3 and d['proof']['currentRow']['lifecycle_version']=='3' and d['proof']['siteRow']==site and d['proof']['writeCapabilityIncluded'] is False)
check('late actual own-world block persisted',next(x for x in d['finalView']['instruments'] if x['row']['id']==instruments[0]['id'])['row']['lifecycle_version']=='4')
result={'run':run.name,'passed':len(checks),'checks':checks,'scope':'actual LOCAL site/instrument roots and control only; no calibration/582/method or enterprise SQL acceptance'};(run/'标准核对.json').write_text(json.dumps(result,ensure_ascii=False,indent=2));print(json.dumps({'run':run.name,'passed':len(checks),'dependencies':len(lock['files'])},ensure_ascii=False))
