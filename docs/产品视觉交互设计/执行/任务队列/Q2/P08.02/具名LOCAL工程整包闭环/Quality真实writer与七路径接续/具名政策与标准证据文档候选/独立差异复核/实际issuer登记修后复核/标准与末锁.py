import json,gzip,hashlib,re
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
O=Path(__file__).resolve().parent;R=Path('/Users/ddt/work/projects/aiagent/mrpmes');r=Path((O/'本轮运行目录.txt').read_text().strip());x=json.loads(gzip.decompress((r/'actual-two-issuer-registries.json.gz').read_bytes()));model=json.loads((R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());table=model['tables'][264];budget=int(re.search(r'\d+',next(v for v in table['columns'] if v['name']=='schema_code')['type']).group());checks=[]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
def digest(x):return hashlib.sha256(json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
allrows=[]
for name in ['da','db','sa','sb']:
 record=x[name]['record'];schemas=record['registry']['schemas'];byid={s['id']:s for s in schemas};command=record['registry']['commands']['draft'];issuer=x['A' if name.endswith('a') else 'B']['view']['issuer']['id']
 for row in schemas:
  Draft202012Validator.check_schema(row['schema_document']);ck(name+'.'+row['id']+'.valid_schema_and_exact_digest',digest(row['schema_document'])==row['schema_digest']);ck(name+'.'+row['id']+'.native_code_budget',len(row['schema_code'])<=budget);ck(name+'.'+row['id']+'.actual_issuer_scope',row['schema_code'].endswith('@issuer:'+issuer) and row['created_by']==x['identity']['roleAccountMap']['issuer'] if 'roleAccountMap'in x['identity'] else row['schema_code'].endswith('@issuer:'+issuer));allrows.append(row)
 for role,col in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:Draft202012Validator(byid[command[col]]['schema_document'],format_checker=FormatChecker()).validate(record[role]);ck(name+'.'+role+'.registered_schema',True)
 ck(name+'.actual_request_actor',record['request']['actorId']==x['A']['view']['issuer']['roles']['author'])
 ck(name+'.actual_registered_creator',all(s['created_by']==x['A']['view']['issuer']['roles']['issuer'] for s in schemas))
ck('full54_actual_native264_unique',len(allrows)==54 and len({tuple(s[k] for k in table['unique'][1]) for s in allrows})==54)
ck('B_reused_keys_no_R',all(not x[k]['ok'] and x[k]['state']=='key_conflict' and 'record'not in x[k] for k in ['dbSame','sbSame']))
ck('same_accounts_distinct_issuer_ids',x['A']['view']['issuer']['id']!=x['B']['view']['issuer']['id'] and x['A']['view']['issuer']['roles']==x['B']['view']['issuer']['roles'])
runs=[];transport=[]
for run in [r,Path((O/'同namespace构造运行目录.txt').read_text().strip())]:
 lock=json.loads((run/'启动前完整依赖锁.json').read_text());changed=[v['path'] for v in lock['files'] if hashlib.sha256((run/'完整运行依赖'/v['path']).read_bytes()).hexdigest()!=v['sha256']];runs.append({'directory':str(run),'files':lock['count'],'changed':changed});ck(run.name+'.fixed59_unchanged',not changed)
 for p in run.glob('*.gz'):
  raw=gzip.decompress(p.read_bytes());json.loads(raw);transport.append({'path':str(p),'compressedSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'rawSHA256':hashlib.sha256(raw).hexdigest(),'rawBytes':len(raw)})
ns=json.loads((Path((O/'同namespace构造运行目录.txt').read_text().strip())/'同namespace末观察构造实际首证.json').read_text());
(O/'标准与末锁结果.json').write_text(json.dumps({'python':__import__('sys').executable,'count':len(checks),'checks':checks,'codeBudget':budget,'observedCodeMax':max(len(s['schema_code']) for s in allrows),'allScopedChecksPass':True,'separateActualConstructorRed':{'duplicateNative264Pairs':ns['duplicate264Pairs'],'outerOK':ns['outerOK'],'innerOK':ns['innerOK'],'hookHit':ns['hookHit']},'runs':runs,'transport':transport,'qualification':'only cross-issuer namespace fix; constructor race remains red'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'codeBudget':budget,'maxCode':max(len(s['schema_code']) for s in allrows),'constructorDuplicatePairs':ns['duplicate264Pairs'],'gzip':len(transport)}))
