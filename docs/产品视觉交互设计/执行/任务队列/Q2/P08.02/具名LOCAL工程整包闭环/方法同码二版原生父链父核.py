# coding: utf-8
import json,sys,hashlib,importlib.util
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
run=Path(sys.argv[1]);spec=importlib.util.spec_from_file_location('large_reader',Path(__file__).with_name('大型证据选择读取.py'));reader=importlib.util.module_from_spec(spec);spec.loader.exec_module(reader)
e=reader.selected_fields(run/'完整原件.json.gz',{'published','secondPublished'})
r=e['secondPublished'];p=e['published'];h=r['head'];f=h['formal'];v=h['validation'];catalog=json.loads((run/'完整运行依赖/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodRowCatalog.json').read_text());checks=[]
def check(label,ok):
 checks.append({'label':label,'passed':bool(ok)})
 if not ok:raise AssertionError(label)
def canon(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def digest(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def decode(a):
 nodes={n['id']:n['node'] for n in a['nodes']};cache={};check('archive unique nodes',len(nodes)==len(a['nodes']))
 for key,node in nodes.items():
  if digest(node)!=key:raise AssertionError('archive node digest')
 def read(key):
  if key in cache:return cache[key]
  node=nodes[key]
  if node['kind']=='scalar':out=node['value']
  elif node['kind']=='array':out=[read(k) for k in node['items']]
  else:out={k:read(val) for k,val in node['entries']}
  cache[key]=out;return out
 out=read(a['root']);check('archive complete value digest',digest(out)==a['valueDigest']);return out
source=decode(r['publication']['sourceArchive']);previous=source['data']['previousMethod'];reg=r['registry'];schemas={x['id']:x['schema_document'] for x in reg['schemas']};cmd=reg['commands']['publish']
for part in ['request','response','event']:
 Draft202012Validator(schemas[cmd[part+'_schema_id']],format_checker=FormatChecker()).validate(r[part]);check('full publish '+part+' Schema',True)
check('source consumption bound',digest(source['consumption'])==source['consumptionDigest']==r['publication']['sourceConsumptionDigest']==v['sourceConsumptionDigest'])
check('actual previous received root exact',previous['row']==p['head']['formal']['method'] and previous['instruments']==p['head']['formal']['instruments'] and previous['birth']['receiptRow']==p['receiptRow'])
check('previous private capture current latest',previous['current'] and previous['latestForCode'] and previous['methodId']==f['method']['previous_revision_id'])
check('previous consumption distinct observation time',source['consumption']['previousMethod']==previous['consumption']['digest'] and isinstance(previous['observedAt'],str))
check('actual same code revision chain',f['method']['method_code']==previous['row']['method_code'] and f['method']['revision_no']==2 and previous['row']['revision_no']==1 and previous['row']['previous_revision_id'] is None)
rows={}
def add(table,row):rows.setdefault(table,{})[row['id']]=row
for rr in [p,r]:
 for image in rr['encodedRows']+rr['head']['validation']['encodedRows']:
  row=json.loads(image['canonicalRowBytes']);check('image full typed digest',digest(row)==image['rowDigest']);add(image['table'],row)
 for row in rr['registry']['schemas']+rr['checker']['schemas']:add('contract_schema_revision',row)
 for row in rr['registry']['commands'].values():add('contract_command_revision',row)
 add('product_algorithm_revision',rr['checker']['algorithm']);add('draft_validation_checker_revision',rr['checker']['checker'])
 for x in rr['head']['validation']['capture']['capture_body']['sources']:add(x['table'],x['row'])
for table,row in [('approval_instance',h['approval']),('approval_step',h['step']),('domain_draft',h['draft']),('domain_draft_revision',h['revision'])]:add(table,row)
for table in ['quality_sampling_method_revision','quality_sampling_method_instrument','quality_sampling_method_control','draft_conversion','draft_materialization_claim','approval_command_binding']:
 for row in rows[table].values():
  check(table+':complete columns',set(row)=={c['name'] for c in catalog['tables'][table]['columns']})
  for index,fk in enumerate(catalog['tables'][table]['foreign_keys']):
   if fk['target'] in ['tenant','user_account']:continue
   value=[row[k] for k in fk['columns']]
   if any(x is None for x in value):continue
   check(table+':compound FK '+str(index),any(value==[parent[k] for k in fk['target_columns']] for parent in rows.get(fk['target'],{}).values()))
  for unique in catalog['tables'][table]['unique']:
   values=[tuple(x[k] for k in unique) for x in rows[table].values()];values=[x for x in values if None not in x];check(table+':UNIQUE '+','.join(unique),len(values)==len(set(values)))
m=f['method'];members=f['instruments'];keys=['id','tenant_id','method_code','revision_no','method_name','destructive','sharing_allowed','sample_piece_uom_id','applicable_value_kinds','window_policy_code','requires_instrument','sop_document_revision_id','source_schema_revision_id','previous_revision_id'];expected={'profile':'engineering.method.fixed-content.local.1','method':{k:m[k] for k in keys},'instruments':[{k:x[k] for k in ['id','tenant_id','method_revision_id','instrument_id','sort_no']} for x in sorted(members,key=lambda x:x['instrument_id'])],'sopRef':{'documentRevisionId':source['data']['sop']['record']['formal']['revision']['id'],'sha256':source['data']['sop']['record']['formal']['revision']['sha256']}}
check('251 exact fixed-content fields',f['fixedContent']==expected and digest(expected)==m['content_digest'])
Draft202012Validator(r['formalRegistry']['row']['schema_document'],format_checker=FormatChecker()).validate(f['formalSource']);check('full formal source Schema',True)
check('native predecessor source in report',any(x['table']=='quality_sampling_method_revision' and x['row']==previous['row'] for x in v['capture']['capture_body']['sources']))
check('receipt and permanent claim',m['receipt_id']==r['receiptRow']['id']==f['claim']['receipt_id']==f['conversion']['receipt_id'] and f['claim']['ordinary_conversion_id']==f['conversion']['id'] and f['conversion']['materialization_claim_id']==f['claim']['id'])
check('converted draft and consumed binding',h['draft']['state']=='converted' and h['approvalBinding']['state']=='consumed' and h['approvalBinding']['content_digest']==v['report']['content_digest'])
lock=json.loads((run/'完整运行依赖锁.json').read_text())
for x in lock['files']:check('before-import original bytes '+x['path'],hashlib.sha256((run/'完整运行依赖'/x['path']).read_bytes()).hexdigest()==x['sha256'])
(run/'同码二版原生父链与251父核.json').write_text(json.dumps({'scope':'parent actual two native method revisions, exact non-tenant/user FK graph, selected UNIQUE and Schema; no SQL or enterprise qualification or engineering release acceptance','count':len(checks),'checks':checks},ensure_ascii=False,indent=2));print(json.dumps({'run':run.name,'checks':len(checks)}))
