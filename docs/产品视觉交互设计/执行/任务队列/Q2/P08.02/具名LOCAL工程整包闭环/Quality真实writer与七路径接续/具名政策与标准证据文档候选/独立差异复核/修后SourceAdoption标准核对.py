import json,gzip,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
O=Path(__file__).resolve().parent;r=O/'修后SourceAdoption跨issuer-20261029T005416Z';x=json.loads(gzip.decompress((r/'actual-source-adoption-two-issuer-originals.json.gz').read_bytes()));a=x['a']['record'];b=x['b'];checks=[]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
rows={s['id']:s for s in a['registry']['schemas']};cmd=a['registry']['commands']['draft']
for role,k in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:Draft202012Validator(rows[cmd[k]]['schema_document'],format_checker=FormatChecker()).validate(a[role]);ck(role+'.actual_registered_schema',True)
ck('second_owner_rejected_no_R',b.get('ok') is False and b['state']=='key_conflict' and 'record' not in b)
ck('first_actual221_identity',a['receiptRow']['command_code']==a['request']['command'] and a['receiptRow']['idempotency_key']==a['request']['key'])
lock=json.loads((r/'启动前完整依赖锁.json').read_text());changes=[v['path'] for v in lock['files'] if hashlib.sha256((r/'完整运行依赖'/v['path']).read_bytes()).hexdigest()!=v['sha256']];ck('all59_fixed_copy_no_drift',not changes);transport=[]
for p in r.glob('*.gz'):
 q=p.read_bytes();raw=gzip.decompress(q);json.loads(raw);transport.append({'path':str(p),'gzipSHA256':hashlib.sha256(q).hexdigest(),'rawSHA256':hashlib.sha256(raw).hexdigest(),'rawBytes':len(raw)})
(O/'修后SourceAdoption标准与末锁.json').write_text(json.dumps({'checks':checks,'count':len(checks),'allPass':True,'transport':transport,'sourceCount':len(lock['files']),'changed':changes,'sessionId':11839,'exitCode':0,'scope':'two actual SOP source draft owners; no SOP birth'},ensure_ascii=False,indent=2)+'\n');print(len(checks))
