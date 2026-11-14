import json,gzip,hashlib,re
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
O=Path(__file__).resolve().parent;R=Path('/Users/ddt/work/projects/aiagent/mrpmes');modelPath=R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json';model=json.loads(modelPath.read_text());old=Path((O/'同namespace构造运行目录.txt').read_text().strip());ox=json.loads(gzip.decompress((old/'actual-same-namespace-ctor-originals.json.gz').read_bytes()));pairs=[]
for a in ox['a']['record']['registry']['commands'].values():
 for b in ox['b']['record']['registry']['commands'].values():
  if a['id']!=b['id'] and tuple(a[k] for k in model['tables'][265]['unique'][1])==tuple(b[k] for k in model['tables'][265]['unique'][1]):pairs.append({'first':a,'second':b})
(O/'第三图同namespace原265追加首证.json').write_text(json.dumps({'scope':'same original actual two-R artifacts, no new execution','modelSHA256':hashlib.sha256(modelPath.read_bytes()).hexdigest(),'pointer':'/tables/265/unique/1','unique':model['tables'][265]['unique'][1],'duplicatePairs':len(pairs),'pairs':pairs},ensure_ascii=False,indent=2)+'\n')
r=Path((O/'第四图运行目录.txt').read_text().strip());x=json.loads(gzip.decompress((r/'actual-final-map-repaired-originals.json.gz').read_bytes()));checks=[]
def ck(n,v):
 assert v,n
 checks.append({'name':n,'pass':True})
def digest(v):return hashlib.sha256(json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest()
for idx,key in [(264,'schemas'),(265,'commands')]:
 t=model['tables'][idx];a=x['a']['record']['registry'][key];b=x['b']['record']['registry'][key];a=list(a.values()) if isinstance(a,dict)else a;b=list(b.values())if isinstance(b,dict)else b;byid={v['id']:v for v in a+b};ck(t['name']+'.exact_actual_registration_reused',a==b and len(byid)==(14 if idx==264 else 4));ck(t['name']+'.complete_native_unique',len({tuple(v[k] for k in t['unique'][1])for v in byid.values()})==len(byid));
 for v in byid.values():
  ck(t['name']+'.'+v['id']+'.exact_native_columns',set(v)=={c['name']for c in t['columns']})
  code='schema_code'if idx==264 else'command_code';budget=int(re.search(r'\d+',next(c for c in t['columns']if c['name']==code)['type']).group());ck(t['name']+'.'+v['id']+'.code_budget',len(v[code])<=budget);ck(t['name']+'.'+v['id']+'.real_issuer_account',v['created_by']==x['a']['record']['registry']['manifest']['issuerActorId'])
  if idx==264:Draft202012Validator.check_schema(v['schema_document']);ck('schema.'+v['id']+'.exact_bytes_digest',digest(v['schema_document'])==v['schema_digest'])
for name in ['a','b']:
 record=x[name]['record'];rows={s['id']:s for s in record['registry']['schemas']};command=record['registry']['commands']['draft']
 for role,k in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:Draft202012Validator(rows[command[k]]['schema_document'],format_checker=FormatChecker()).validate(record[role]);ck(name+'.'+role+'.actual_registered_schema',True)
ck('outer_rejected_no_owner',not x['outer']['ok'] and x['outer']['state']=='concurrent_registry_changed_at_final_identity' and 'owner'not in x['outer']);ck('only_inner_and_stable_reuse_return_owners',x['nested']['ok'] and x['repeated']['ok'])
lock=json.loads((r/'启动前完整依赖锁.json').read_text());changed=[v['path']for v in lock['files']if hashlib.sha256((r/'完整运行依赖'/v['path']).read_bytes()).hexdigest()!=v['sha256']];ck('all59_fixed_dependencies_unchanged',not changed)
transport=[]
for p in r.glob('*.gz'):
 b=p.read_bytes();raw=gzip.decompress(b);json.loads(raw);transport.append({'path':str(p),'compressedSHA256':hashlib.sha256(b).hexdigest(),'rawSHA256':hashlib.sha256(raw).hexdigest(),'rawBytes':len(raw)})
(O/'第四图标准与末锁结果.json').write_text(json.dumps({'python':__import__('sys').executable,'checks':checks,'count':len(checks),'allScopedChecksPass':True,'native264UniqueRows':14,'native265UniqueRows':4,'sourceCount':lock['count'],'changed':changed,'transport':transport,'oldThirdGraphExtra265Pairs':len(pairs),'scope':'one same-namespace constructor seam; no four-document or Method rerun'},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'old265Pairs':len(pairs),'native264Rows':14,'native265Rows':4,'gzip':len(transport)}))
