from pathlib import Path
import json,gzip,hashlib,datetime
from jsonschema import Draft202012Validator,FormatChecker
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');p=root/'docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/Quality真实writer与七路径接续/真实工序根候选';out=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q2/P08.02/具名LOCAL工程整包闭环/Quality真实writer与七路径接续/真实工序根候选/独立有限复核/实际最小动态-20261029T021018Z');out.mkdir(exist_ok=True)
def sha(b):return hashlib.sha256(b).hexdigest()
def canon(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def dig(x):return sha(canon(x).encode())
checks=[]
def ck(n,v):
 if not v:raise AssertionError(n)
 checks.append(n)
src=next((p/'独立开发源码').rglob('localEngineeringOperationRoots.js'));cat=src.with_name('localEngineeringOperationRootCatalog.json');c=json.loads(cat.read_text());mb=(root/c['source']).read_bytes();m=json.loads(mb);ck('actual161_SHA',sha(mb)==c['sourceSHA256'])
for n,t in c['tables'].items():
 idx=int(t['modelPointer'].split('/')[-1]);tt=dict(t);tt.pop('modelPointer');ck('catalog_exact_actual161_'+n,tt==m['tables'][idx])
transport=[];nr=0
for run in [out]:
 runsha=sha(next((run/'完整运行依赖').rglob(src.name)).read_bytes()); checks.append(run.name+':sourceSHA256:'+runsha)
 if runsha!=sha(src.read_bytes()):continue
 ck(run.name+':catalog_exact',next((run/'完整运行依赖').rglob(cat.name)).read_bytes()==cat.read_bytes())
 for archive in run.glob('*originals.json.gz'):
  raw=gzip.decompress(archive.read_bytes());j=json.loads(raw);transport.append({'path':str(archive.relative_to(root)),'gzipSHA256':sha(archive.read_bytes()),'rawSHA256':sha(raw),'rawBytes':len(raw)})
  accounts={v['row']['id'] for v in j['identity']['rows'] if v['table']=='user_account'}
  records=j['records'];schema_unique={};command_unique={};key_unique={};native=[]
  for i,r in enumerate(records):
   nr+=1;tag=run.name+':record'+str(i);reg=r['registry'];schemas={s['id']:s for s in reg['schemas']};cmd=next(x for x in reg['commands'].values() if x['command_code']==r['command'])
   for part,fk in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
    Draft202012Validator(schemas[cmd[fk]]['schema_document'],format_checker=FormatChecker()).validate(r[part])
   ck(tag+':registered_BRE',True);ck(tag+':request_digest',dig(r['request'])==r['requestDigest']==r['receiptRow']['payload_digest']);ck(tag+':actual_actor',r['request']['actorId'] in accounts and r['receiptRow']['actor_id']==r['request']['actorId'])
   ck(tag+':snapshot',r['originalSnapshot']['receiptId']==r['response']['receipt']['id'] and r['originalSnapshot']['id']==r['response']['receipt']['snapshotId'] and r['originalSnapshot']['requestDigest']==dig(r['request']) and r['originalSnapshot']['responseDigest']==dig(r['response']))
   for s in reg['schemas']:
    k=(s['tenant_id'],s['schema_code'],s['schema_digest']);ck(tag+':264unique:'+s['id'],k not in schema_unique or schema_unique[k]==s['id']);schema_unique[k]=s['id'];ck(tag+':264digest:'+s['id'],dig(s['schema_document'])==s['schema_digest'])
   for v in reg['commands'].values():
    k=(v['tenant_id'],v['command_code'],v['manifest_digest']);ck(tag+':265unique:'+v['id'],k not in command_unique or command_unique[k]==v['id']);command_unique[k]=v['id']
   v=r['receiptRow'];k=(v['tenant_id'],v['command_code'],v['idempotency_key']);ck(tag+':221unique',k not in key_unique or key_unique[k]==v['id']);key_unique[k]=v['id']
   for e in r['encodedRows']:
    v=json.loads(e['canonicalRowBytes']);ck(tag+':encodedDigest:'+e['table'],dig(v)==e['rowDigest'])
    if e['table'] in c['tables']:ck(tag+':allcols:'+e['table'],set(v)=={x['name'] for x in c['tables'][e['table']]['columns']})
   if r['row']:
    row=r['row'];native.append(row);ck(tag+':native21',len(row)==10 and row['row_version']=='1' and 'created_by' not in row and row['status']=='active')
  roots={v['id']:v for v in native}
  for row in native:
   ref=row['inventory_operation_type_id'];ck(run.name+':actual_inventory_fk:'+row['id'],ref is None or ref in roots and roots[ref]['tenant_id']==row['tenant_id'] and roots[ref]['category']==row['category'])
(out/'归档原件独立核查.json').write_text(json.dumps({'scope':'independent archived artifact audit only; not fresh dynamic execution or enterprise qualification','checked':len(checks),'records':nr,'sourceSHA256':sha(src.read_bytes()),'catalogSHA256':sha(cat.read_bytes()),'checks':checks,'transports':transport},ensure_ascii=False,indent=2))
print(json.dumps({'checks':len(checks),'records':nr,'allPass':True}))
