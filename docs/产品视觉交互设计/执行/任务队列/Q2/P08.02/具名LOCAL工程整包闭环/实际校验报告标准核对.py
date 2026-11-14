# coding:utf-8
from pathlib import Path
import json,hashlib,gzip
from jsonschema import Draft202012Validator,FormatChecker
q=Path(__file__).resolve().parent;root=q.parents[6];src=root/'docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle'
canonical=lambda x:json.dumps(x,ensure_ascii=False,sort_keys=True,separators=(',',':'))
sha=lambda x:hashlib.sha256(canonical(x).encode()).hexdigest()
def unpack(a):
 assert a['codec']=='engineering.lossless-json-dag.1'
 n={x['id']:x['node'] for x in a['nodes']};assert len(n)==len(a['nodes']);memo={}
 for k,v in n.items():assert sha(v)==k
 def read(k):
  if k in memo:return memo[k]
  node=n[k]
  if node['kind']=='scalar':v=node['value']
  elif node['kind']=='array':v=[read(x) for x in node['items']]
  else:v={key:read(x) for key,x in node['entries']}
  memo[k]=v;return v
 value=read(a['root']);assert sha(value)==a['valueDigest'];return value
payload=json.loads((q/('实际校验发布目标修后.json' if (q/'实际校验发布目标修后.json').exists() else '实际LOCAL校验报告首跑.json')).read_text());
if payload.get('transport')=='engineering.lossless-gzip-file.1':
 raw=gzip.decompress((q/payload['file']).read_bytes());assert len(raw)==payload['uncompressedBytes'] and hashlib.sha256(raw).hexdigest()==payload['uncompressedSha256'];payload=json.loads(raw)
d=unpack(payload) if 'codec' in payload else payload;r=d['validationRecord'];arch=unpack(r['sourceArchive']);cat=json.loads((src/'localEngineeringBundleCatalog.json').read_text());m=json.loads((root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());tables={t['name']:t for t in m['tables']};schemas={x['id']:x for x in r['registryRows']};count=0
for mode,field in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
 sch=schemas[r['commandRows']['validate'][field]];Draft202012Validator(sch['schema_document'],format_checker=FormatChecker()).validate(r[mode]);count+=1
Draft202012Validator(cat['businessSchemas']['validate'],format_checker=FormatChecker()).validate(r['request']['business']);Draft202012Validator(cat['validateResultSchema'],format_checker=FormatChecker()).validate(r['response']['result'])
assert r['requestDigest']==sha(r['request']);assert 1<=len(r['request']['business']['reason'])<=2000;assert r['report']['input_digest']==sha(r['input']);assert r['input']['sourceArchiveDigest']==r['sourceArchive']['valueDigest'];assert r['input']['checkerSetDigest']==sha(r['checkerSet']);assert r['report']['command_revision_id']==arch['bundle']['bundleRow']['command_revision_id']==arch['bundle']['commandRows']['publish']['id'];assert all(x['row']['command_revision_id']==arch['bundle']['commandRows']['publish']['id']for x in r['checkerSet']['checkers']);assert all(x['command_revision_id']==arch['bundle']['commandRows']['publish']['id']for x in r['dependencySets']);assert r['report']['bundle_revision_id']==arch['bundle']['bundleRow']['id'];assert r['report']['bundle_digest']==sha(arch['bundle']['content'])
for env in r['encodedRows']:
 row=json.loads(env['canonicalRowBytes']);assert set(row)=={c['name']for c in tables[env['table']]['columns']};assert sha(row)==env['rowDigest'];assert canonical(row)==env['canonicalRowBytes']
 for c in tables[env['table']]['columns']:
  v=row[c['name']]
  if v is None:assert c['nullable'];continue
  if c['type']=='bigint':assert isinstance(v,str) and str(int(v))==v and -9223372036854775808<=int(v)<=9223372036854775807
  if c['type'].startswith('varchar'):assert isinstance(v,str) and len(v)<=int(c['type'][8:-1])
  if c['type']=='text':assert isinstance(v,str)
for x in schemas.values():assert sha(x['schema_document'])==x['schema_digest']
for f in r['checkerSet']['implementation']['sourceFiles']:assert hashlib.sha256((src/f['path']).read_bytes()).hexdigest()==f['sha256'] and (src/f['path']).read_text()==f['completeText']
assert arch['checkerSet']==r['checkerSet'];assert len(r['dependencySets'])==len(r['diagnostics']['checks'])==5;projections=arch['projections'];assert len(projections)==41;subjects={x['id']:x for x in [*arch['source']['subjects'],*r['subjectRows']]};members=r['dependencyMembers'];algorithms={x['row']['id']:x for x in r['checkerSet']['algorithms']}
for registered,checked,dep in zip(r['checkerSet']['checkers'],r['diagnostics']['checks'],r['dependencySets']):
 c=registered['row'];a=algorithms[c['algorithm_revision_id']];assert a['row']['manifest_digest']==sha(a['manifest']);assert a['row']['implementation_digest']==sha(r['checkerSet']['implementation']);assert a['row']['input_schema_id']==c['capture_schema_id'] and a['row']['output_schema_id']==c['result_schema_id'];assert c['command_revision_id']==dep['command_revision_id']==r['report']['command_revision_id'];assert dep['report_id']==r['report']['id'];assert dep['parameter_schema_id']==c['parameter_schema_id'];assert sha(dep['parameters'])==dep['parameter_digest'];assert dep['parameters']['checkerCode']==checked['code']==registered['code']
 for schema,value in [(registered['parameters'],dep['parameters']),(registered['capture'],{'parameters':dep['parameters'],'sourceArchiveDigest':r['sourceArchive']['valueDigest'],'sourceCount':41}),(registered['result'],checked)]:Draft202012Validator(schema,format_checker=FormatChecker()).validate(value)
 selected=[x for x in members if x['dependency_set_id']==dep['id']];assert len(selected)==int(dep['member_count'])==41;assert len({x['subject_id']for x in selected})==41
 captured=[]
 for member,projection in zip(selected,projections):
  assert member['report_id']==r['report']['id'];assert member['subject_id']==projection['subjectId'];subject=subjects[member['subject_id']];assert subject['object_id']==projection['objectId'] and subject['subject_kind']==projection['kind'];assert member['source_schema_id']==projection['sourceSchemaId'];assert member['observed_digest']==sha(projection['projection']);assert member['observed_version']==projection['version'];assert member['version_mode']==('immutable' if projection['version'] is None else 'mutable');Draft202012Validator(schemas[member['source_schema_id']]['schema_document']).validate(projection['projection']);captured.append({'subjectId':member['subject_id'],'sourceSchemaId':member['source_schema_id'],'version':member['observed_version'],'digest':member['observed_digest']})
 assert sha(captured)==dep['set_digest'];assert dep['scope_digest']==r['report']['scope_digest'] and dep['completeness']=='complete'
assert r['report']['outcome']=='passed' and not r['issues'];assert r['control']['latest_validation_report_id']==r['report']['id'];assert r['control']['version']=='2' and r['control']['state']=='prepared';assert r['report']['receipt_id']==r['response']['receipt']['id']==r['event']['receiptId'];assert r['actualApprovalBinding'] is None and r['formalConversion'] is None;assert r['enterpriseIssued'] is False
checks={'fullBRE':count,'executedCheckers':5,'parameterCaptureResultSchemas':15,'fullColumns':len(r['encodedRows']),'dependencySets':5,'actualUniqueSourcesEach':41,'dependencyMembers':len(members),'allSourceSchemasAndDigests':True,'actualIssuerAlgorithmCheckerBinding':True,'exactActualPublishTarget':True,'implementationSourcePins':True,'controlCAS1to2Prepared':True,'approvalAndFormalStillNull':True,'scope':'author independent-library check; not independent reviewer, browser, native issuer, SQL or full 57 waves'}
(q/'实际校验报告标准核对.json').write_text(json.dumps(checks,ensure_ascii=False,indent=2)+'\n');print(json.dumps(checks,ensure_ascii=False))
