# coding: utf-8
import json,sys,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
run=Path(sys.argv[1]);e=json.loads((run/'完整原件.json').read_text());r=e['published'];h=r['head'];f=h['formal'];v=h['validation'];catalog=json.loads((run/'完整运行依赖/docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle/localEngineeringMethodRowCatalog.json').read_text());checks=[]
def check(label,ok):
 checks.append({'label':label,'passed':bool(ok)})
 if not ok:raise AssertionError(label)
def canon(x):return json.dumps(x,ensure_ascii=False,separators=(',',':'),sort_keys=True)
def digest(x):return hashlib.sha256(canon(x).encode()).hexdigest()
def decode_archive(a):
 nodes={n['id']:n['node'] for n in a['nodes']};cache={}
 check('archive unique nodes',len(nodes)==len(a['nodes']))
 for key,node in nodes.items():
  if digest(node)!=key:raise AssertionError('actual archive node bytes digest')
 def read(key):
  if key in cache:return cache[key]
  node=nodes[key]
  if node['kind']=='scalar':out=node['value']
  elif node['kind']=='array':out=[read(k) for k in node['items']]
  else:
   out={}
   for k,val in node['entries']:
    if k in out:raise AssertionError('archive duplicate object key')
    out[k]=read(val)
  cache[key]=out;return out
 out=read(a['root']);check('actual archive full value bytes',digest(out)==a['valueDigest']);return out
source=decode_archive(r['publication']['sourceArchive']);check('fresh publication source digest',r['publication']['sourceConsumptionDigest']==source['consumptionDigest']==v['sourceConsumptionDigest'] and digest(source['consumption'])==source['consumptionDigest'])
reg=r['registry'];schemas={x['id']:x['schema_document'] for x in reg['schemas']};cmd=reg['commands']['publish']
for part in ['request','response','event']:
 Draft202012Validator(schemas[cmd[part+'_schema_id']],format_checker=FormatChecker()).validate(r[part]);check('publish complete registered '+part+' schema',True)
check('original B and receipt',digest(r['request'])==r['requestDigest']==r['receiptRow']['payload_digest'] and r['response']['receipt']['id']==r['event']['receiptId']==r['receiptRow']['id'])
check('actual publish issuer',r['request']['actorId']==r['receiptRow']['actor_id']==reg['manifest']['roles']['issuer'])
business={k:val for k,val in r['request'].items() if k not in ['key','approval','binding']};check('whole approved business intent',business==h['publishIntent']['business'] and digest(h['publishIntent'])==h['approval']['payload_digest'])
check('formal Schema actual issuer/digest',r['formalRegistry']['row']['created_by']==reg['manifest']['roles']['issuer'] and r['formalRegistry']['row']['publisher_manifest_digest']==digest(r['formalRegistry']['manifest']) and r['formalRegistry']['row']['schema_digest']==digest(r['formalRegistry']['row']['schema_document']))
Draft202012Validator(r['formalRegistry']['row']['schema_document'],format_checker=FormatChecker()).validate(f['formalSource']);check('whole formal source registered Schema',True)
rows={}
def add(table,row):rows.setdefault(table,{})[row['id']]=row
for record in [e['approved'],r]:
 for image in record['encodedRows']+record['head']['validation']['encodedRows']:
  row=json.loads(image['canonicalRowBytes']);check('typed image own SHA',digest(row)==image['rowDigest']);add(image['table'],row)
for x in v['capture']['capture_body']['sources']:add(x['table'],x['row'])
for x in reg['schemas']:add('contract_schema_revision',x)
for x in reg['commands'].values():add('contract_command_revision',x)
for table,row in [('approval_instance',h['approval']),('approval_step',h['step']),('domain_draft_revision',h['revision']),('domain_draft',h['draft'])]:add(table,row)
# Resolve exact native compound tuples from the actual row graph, not only ids.
for table in ['quality_sampling_method_revision','quality_sampling_method_instrument','quality_sampling_method_control','draft_conversion','draft_materialization_claim','approval_command_binding','domain_draft_line']:
 for row in rows[table].values():
  check(table+':exact complete columns',set(row)=={c['name'] for c in catalog['tables'][table]['columns']})
  for index,fk in enumerate(catalog['tables'][table]['foreign_keys']):
   if fk['target'] in ['tenant','user_account']:continue
   value=[row[k] for k in fk['columns']]
   if any(x is None for x in value):continue
   check(table+':full native FK '+str(index),any(value==[parent[k] for k in fk['target_columns']] for parent in rows.get(fk['target'],{}).values()))
  for unique in catalog['tables'][table]['unique']:
   tuples=[tuple(x[k] for k in unique) for x in rows[table].values()]
   # Native ordinary UNIQUE treats NULL as distinct; no target NULLS NOT DISTINCT here.
   nonnull=[x for x in tuples if None not in x];check(table+':unique '+','.join(unique),len(nonnull)==len(set(nonnull)))
m=f['method'];members=f['instruments'];control=f['control'];conv=f['conversion'];claim=f['claim'];binding=h['approvalBinding']
semanticKeys=['id','tenant_id','method_code','revision_no','method_name','destructive','sharing_allowed','sample_piece_uom_id','applicable_value_kinds','window_policy_code','requires_instrument','sop_document_revision_id','source_schema_revision_id','previous_revision_id'];expectedContent={'profile':'engineering.method.fixed-content.local.1','method':{k:m[k] for k in semanticKeys},'instruments':[{k:x[k] for k in ['id','tenant_id','method_revision_id','instrument_id','sort_no']} for x in sorted(members,key=lambda x:x['instrument_id'])],'sopRef':{'documentRevisionId':source['data']['sop']['record']['formal']['revision']['id'],'sha256':source['data']['sop']['record']['formal']['revision']['sha256']}}
check('251 exact semantic fields and full relation set',f['fixedContent']==expectedContent and m['content_digest']==digest(expectedContent))
check('raw source full method/member/SOP',f['formalSource']['method']==m and f['formalSource']['instruments']==members and f['formalSource']['sopRef']==expectedContent['sopRef'])
check('SOP original UTF8 SHA',hashlib.sha256(source['data']['sop']['record']['formal']['object']['utf8Bytes'].encode()).hexdigest()==expectedContent['sopRef']['sha256'])
check('count UOM actual source',source['data']['unit']['row']['id']==m['sample_piece_uom_id'] and source['data']['unit']['row']['dimension']=='count')
check('actual whole allowed instrument set',[x['instrument_id'] for x in members]==sorted(x['id'] for x in source['input']['instruments']) and all(x['sort_no']==next(i['sortNo'] for i in source['input']['instruments'] if i['id']==x['instrument_id']) for x in members))
check('numeric obligation not empty','numeric' not in m['applicable_value_kinds'] or m['requires_instrument'] and len(members)>0)
check('destructive share invariant',not m['destructive'] or not m['sharing_allowed'])
check('explicit nullable previous and first actual revision',m['previous_revision_id'] is None and m['revision_no']==1)
check('active birth control is no physical calibration claim',control['status']=='active' and control['lifecycle_version']=='1' and control['current_resolution_id'] is None)
check('binding report-body digest plus consumed CAS',binding['content_digest']==v['report']['content_digest']==h['revision']['content_digest'] and binding['scope_digest']==v['report']['scope_digest'] and binding['state']=='consumed' and binding['lifecycle_version']=='2')
check('ordinary claim explicit NULL branch',claim['conversion_kind']=='ordinary' and claim['ordinary_conversion_id']==conv['id'] and all(claim[k] is None for k in ['bundle_conversion_id','bundle_revision_id','bundle_member_id']))
check('receipt and real completed draft',m['receipt_id']==conv['receipt_id']==claim['receipt_id']==h['draft']['converted_receipt_id']==r['receiptRow']['id'] and h['draft']['state']=='converted' and h['draft']['version']=='4')
check('one observed formal method',e['read']['formalMethodCount']==1)
check('unknown and actual replay same root',e['unknown']['state']=='unknown' and e['replay']['head']['formal']['method']['id']==m['id'] and e['replay']['receiptRow']['id']==r['receiptRow']['id'])
check('late event no half commit',not e['latePublish']['ok'] and e['latePublish']['state']=='method_publication_window_expired')
lineRows=h['instrumentSources'];mappings=r['response']['result']['instrumentMappings'];check('instrument source full mapping count',len(lineRows)==len(mappings)==len(members));check('source maps separate from future formal mappings',e['draft']['response']['result']['instrumentMappings']==[])
for line in lineRows:
 check('actual immutable flat source row',line['draft_revision_id']==h['revision']['id'] and line['line_kind']=='flat' and line['parent_line_id'] is None and line['parent_line_kind'] is None and line['line_digest']==digest(line['line_payload']))
 Draft202012Validator(reg['lineSchema']['schema_document'],format_checker=FormatChecker()).validate(line['line_payload']);check('actual issued dedicated flat row Schema',True)
 mapping=next(x for x in mappings if x['draftLineId']==line['id']);member=next(x for x in members if x['id']==mapping['instrumentMemberId']);check('exact client/source/member identity and order',mapping['clientLineKey']==line['client_line_key'] and mapping['instrumentId']==member['instrument_id']==line['line_payload']['instrumentId'] and mapping['sortNo']==member['sort_no']==line['line_payload']['sortNo'])
check('full member bijection',len({x['draftLineId'] for x in mappings})==len(lineRows) and len({x['instrumentMemberId'] for x in mappings})==len(members))
(run/'器具源行原生全父链与251内容父核.json').write_text(json.dumps({'scope':'parent exact native row graph+selected CHECKs+JSONSchema, not independent or SQL/enterprise qualification','count':len(checks),'actualFKTables':['582','583','584','283','517','282'],'checks':checks},ensure_ascii=False,indent=2));print(json.dumps({'checks':len(checks),'run':str(run)}))
