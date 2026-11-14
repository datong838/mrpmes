import gzip,json,hashlib,re
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
O=Path(__file__).resolve().parent;R=Path('/Users/ddt/work/projects/aiagent/mrpmes');run=O/'修后同owner读取-20261029T005353Z';x=json.loads(gzip.decompress((run/'actual-independent-originals.json.gz').read_bytes()));checks=[]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
def canonical(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
def digest(x):return hashlib.sha256(canonical(x).encode()).hexdigest()
for i,r in enumerate(x['records']):
 rows={row['id']:row for row in r['registry']['schemas']};command=r['registry']['commands'][r['command'].split('.')[-1]]
 for role,key in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
  schema=rows[command[key]]['schema_document'];Draft202012Validator.check_schema(schema);Draft202012Validator(schema,format_checker=FormatChecker()).validate(r[role]);ck(f'{i}.{role}.full_registered_schema',True)
 ck(f'{i}.request_digest',digest(r['request'])==r['requestDigest']==r['receiptRow']['payload_digest'])
 ck(f'{i}.receipt_event_identity',r['response']['receipt']['id']==r['receiptRow']['id']==r['event']['receiptId'])
 ck(f'{i}.exact_actor_account',r['request']['actorId'] in [v['row']['id'] for v in x['identity']['rows'] if v['table']=='user_account'])
 head=r['head'];schema=rows[head['revision']['schema_revision_id']]['schema_document'];Draft202012Validator(schema,format_checker=FormatChecker()).validate(head['revision']['payload']);ck(f'{i}.full_body_schema',True);ck(f'{i}.body_digest',digest(head['revision']['payload'])==head['revision']['content_digest'])
 if head['approval']:
  ck(f'{i}.approval_actual_scope',head['approval']['subject_id']==head['subject']['id'] and head['approval']['command_code']=='local.engineering.quality.document.adopt')
 if head['step']:ck(f'{i}.assigned_independent_actual_reviewer',head['step']['instance_id']==head['approval']['id'] and head['step']['assignee_id']!=head['approval']['requester_id'])
formal=x['records'][-1]['formal'];model=json.loads((R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text())
for idx,k in [(104,'document'),(105,'revision')]:
 t=model['tables'][idx];row=formal[k];ck(k+'.exact_native_columns',set(row)=={c['name'] for c in t['columns']})
 for col in t['columns']:
  v=row[col['name']];ck(k+'.'+col['name']+'.nullability',v is not None or col['nullable'])
  m=re.fullmatch(r'varchar\((\d+)\)',col['type'])
  if m and v is not None:ck(k+'.'+col['name']+'.length',isinstance(v,str) and len(v)<=int(m[1]))
ck('105.actual104.parent',formal['revision']['document_id']==formal['document']['id'] and formal['revision']['tenant_id']==formal['document']['tenant_id'])
ck('105.actual_utf8_sha_size',hashlib.sha256(formal['object']['utf8Bytes'].encode()).hexdigest()==formal['revision']['sha256'] and len(formal['object']['utf8Bytes'].encode())==int(formal['revision']['byte_size']))
ck('registered_artifact_schema',not list(Draft202012Validator(x['records'][-1]['registry']['artifactSchema']['schema_document'],format_checker=FormatChecker()).iter_errors(formal['artifact'])))
ck('artifact_original_bytes',canonical(formal['artifact'])==formal['object']['utf8Bytes'])
ck('proof_original_adoption_same',x['proof']['record']==x['records'][-1])
transport=[]
for run in [run,O/'修后跨issuer键-20261029T005353Z']:
 lock=json.loads((run/'启动前完整依赖锁.json').read_text());changes=[v['path'] for v in lock['files'] if hashlib.sha256((run/'完整运行依赖'/v['path']).read_bytes()).hexdigest()!=v['sha256']];ck(run.name+'.fixed59_unchanged',not changes)
 for p in run.glob('*.gz'):
  b=p.read_bytes();raw=gzip.decompress(b);json.loads(raw);transport.append({'path':str(p),'compressedBytes':len(b),'compressedSHA256':hashlib.sha256(b).hexdigest(),'rawBytes':len(raw),'rawSHA256':hashlib.sha256(raw).hexdigest()})
(O/'修后独立标准与运输结果.json').write_text(json.dumps({'python':__import__('sys').executable,'count':len(checks),'checks':checks,'allPass':True,'transport':transport,'scope':'one actual new draft-policy document and two concrete reds; not four-kind or Quality writer acceptance'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'gzip':len(transport),'allPass':True}))
