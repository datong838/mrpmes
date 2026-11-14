from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
q=Path(__file__).resolve().parent;root=q.parents[6];src=root/'docs/产品视觉交互设计/交互原型/src/domains/engineeringBundle';d=json.loads((q/'实际LOCAL组包首跑.json').read_text());r=d['bundleRecord'];cat=json.loads((src/'localEngineeringBundleCatalog.json').read_text());model=json.loads((root/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json').read_text());columns={t['name']:{c['name']for c in t['columns']}for t in model['tables']};canonical=lambda x:json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'));sha=lambda x:hashlib.sha256(canonical(x).encode()).hexdigest();checks={}
for name,schema,value in [('business',cat['businessSchemas']['compose'],r['request']['business']),('content',cat['contentSchema'],r['content']),('result',cat['composeResultSchema'],r['response']['result'])]:
 errors=[str(e)for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(value)];assert not errors,(name,errors);checks[name]=True
assert sha(r['content'])==r['bundleRow']['bundle_digest'];assert sha(r['request'])==r['requestDigest'];assert r['bundleRow']['observed_spec_version']=='1';assert r['bundleRow']['effective_at'].endswith('123456789+08:00');assert len(r['request']['business']['reason'])==2000
for e in r['encodedRows']:
 row=json.loads(e['canonicalRowBytes']);assert set(row)==columns[e['table']];assert canonical(row)==e['canonicalRowBytes'];assert sha(row)==e['rowDigest']
for name,v in r['policies']['revisions'].items():
 assert v['state']=='issued' and v['contentDigest']==sha(v['body']);schema=next(x for x in r['registryRows']if x['id']==v['schemaRevisionId']);assert schema['schema_digest']==sha(schema['schema_document']);Draft202012Validator(schema['schema_document']).validate(v['body']);assert v['body']['rules']==r['policies']['body'][name]
assert r['policies']['review']['authorId']!=r['policies']['review']['reviewerId'];assert r['policies']['body']['workflow']['targetPublishCommandRevisionId']==r['commandRows']['publish']['id'];assert r['actualValidationReport'] is None and r['actualApprovalBinding'] is None and r['formalConversion']is None
checks.update(canonicalDigests=True,fullColumnRows=len(r['encodedRows']),actualIssuedPolicyDocs=3,independentPolicySeats=True,exactNanoEffectiveAndUnicode=True,downstreamStillNull=True)
(q/'实际组包标准核对.json').write_text(json.dumps({'checks':checks,'scope':'author standard-library typed/complete-column/canonical checks; not independent runtime review or native global execution qualification'},ensure_ascii=False,indent=2));print(json.dumps(checks))
for mode,field in [('request','request_schema_id'),('response','response_schema_id'),('event','event_schema_id')]:
 schema=next(x['schema_document'] for x in r['registryRows'] if x['id']==r['commandRows']['compose'][field]);Draft202012Validator(schema,format_checker=FormatChecker()).validate(r[mode])
def unpack(archive):
 nodes={x['id']:x['node']for x in archive['nodes']};memo={}
 for entry in archive['nodes']:assert sha(entry['node'])==entry['id']
 def visit(key):
  if key in memo:return memo[key]
  n=nodes[key]
  if n['kind']=='scalar':v=n['value']
  elif n['kind']=='array':v=[visit(x)for x in n['items']]
  else:v={k:visit(x)for k,x in n['entries']}
  memo[key]=v;return v
 value=visit(archive['root']);assert sha(value)==archive['valueDigest'];return value
cohort=unpack(r['sourceArchive'])['source'];count=0
for command in cohort['commandRows']:
 receipt=next(x for x in cohort['memberReceipts']if x['command']==command['command_code']);event=next(x for x in cohort['events']if x['receiptId']==receipt['id'])
 for field,message in [('request_schema_id',receipt['request']),('response_schema_id',receipt['response']),('event_schema_id',event)]:
  schema=next(x['schema_document']for x in cohort['registryRows']if x['id']==command[field]);Draft202012Validator(schema,format_checker=FormatChecker()).validate(message);count+=1
checks.update(fullComposeBRERegistered=True,fullCohortInternalBRERegistered=count)
(q/'实际组包标准核对.json').write_text(json.dumps({'checks':checks,'scope':'author standard-library complete message/schema and canonical checks; independent new-risk review separately'},ensure_ascii=False,indent=2));print(json.dumps(checks))
