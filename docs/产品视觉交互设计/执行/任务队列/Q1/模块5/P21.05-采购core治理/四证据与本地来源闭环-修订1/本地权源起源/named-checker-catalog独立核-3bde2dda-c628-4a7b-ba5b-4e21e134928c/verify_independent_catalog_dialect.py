import json,hashlib,uuid
from pathlib import Path
from urllib.parse import urldefrag
from jsonschema import Draft202012Validator
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
ROOT=Path("/Users/ddt/work/projects/aiagent/mrpmes");S=Path("/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4ea7\u54c1\u89c6\u89c9\u4ea4\u4e92\u8bbe\u8ba1/\u4ea4\u4e92\u539f\u578b/src/domains/configurationGovernance");OUT=Path("/Users/ddt/work/projects/aiagent/mrpmes/docs/\u4ea7\u54c1\u89c6\u89c9\u4ea4\u4e92\u8bbe\u8ba1/\u6267\u884c/\u4efb\u52a1\u961f\u5217/Q1/\u6a21\u57575/P21.05-\u91c7\u8d2dcore\u6cbb\u7406/\u56db\u8bc1\u636e\u4e0e\u672c\u5730\u6765\u6e90\u95ed\u73af-\u4fee\u8ba21/\u672c\u5730\u6743\u6e90\u8d77\u6e90/named-checker-catalog\u72ec\u7acb\u6838-3bde2dda-c628-4a7b-ba5b-4e21e134928c")
raw=(S/'corePurchaseNamedCheckerCatalog.json').read_bytes();c=json.loads(raw);checks=[]
def verify(name,condition,detail=None):
 assert condition,name
 checks.append({'name':name,'pass':True,'detail':detail})
def sha(raw):return hashlib.sha256(raw).hexdigest()
def canon(v):return json.dumps(v,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()
verify('every_catalog_pin_matches_actual_bytes',all(sha((ROOT/p['path']).read_bytes())==p['sha256']for p in c['sourcePins']),len(c['sourcePins']))
model=json.loads((ROOT/c['model']['path']).read_bytes());manifest=c['sourceManifest'];table_rows=manifest['tables'];verify('all_911_original_full_definitions_columns_and_pointers',len(model['tables'])==len(table_rows)==911 and all(row=={'name':t['name'],'pointer':f'/tables/{i}','definitionDigest':sha(canon(t)),'columns':[z['name']for z in t['columns']]}for i,(row,t)in enumerate(zip(table_rows,model['tables']))))
original_manifest=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/161全表来源注册manifest.json').read_bytes());verify('manifest_entire_original_value_58_capture',manifest==original_manifest and len(set(manifest['capturePlanTableNames']))==58)
alg=json.loads((ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/P21.05-采购core治理/政策与checker候选/候选登记与算法IO.json').read_bytes());verify('algorithmIO_complete_unchanged_and_not_implemented',c['checker']['algorithmIO']==alg and alg['algorithm']['implemented']is False and alg['algorithm']['implementationDigest']is None)
generic=json.loads((S/'coreGenericDraftRoleCatalog.json').read_bytes());contract=json.loads((S/'corePurchaseContractCatalog.json').read_bytes());verify('source_and_target_full_original_entries',c['sourceAction']==next(e for e in generic['commands']if e['identity']['command']=='draft.validateCurrent') and c['targetAction']==next(e for e in contract['entries']if e['identity']['commandCode']=='purchase.submitRequestDraft'))
verify('target_resource_closure_preserved_entirely',c['targetSchemaResources']==contract['schemaResources'])
groups={'checker':[x['schema']for x in c['checker']['schemas'].values()],'target':[x['schema']for x in c['targetSchemaResources']],'generic':[x['schema']for x in generic['resources'].values()]}
for name,schemas in groups.items():
 for schema in schemas:Draft202012Validator.check_schema(schema)
 registry=Registry().with_resources((s['$id'],Resource.from_contents(s,default_specification=DRAFT202012))for s in schemas).crawl();refs=[]
 def scan(node,base):
  if isinstance(node,dict):
   base=node.get('$id',base)
   if '$ref'in node:
    registry.resolver(base).lookup(node['$ref']);refs.append((base,node['$ref']))
   for v in node.values():scan(v,base)
  elif isinstance(node,list):
   for v in node:scan(v,base)
 for s in schemas:scan(s,s['$id'])
 verify(name+'_Draft202012_check_schema_and_real_resolver_all_refs',True,{'resources':len(schemas),'resolvedRefs':len(refs)})
verify('required_checks_exact_original_8',c['checker']['requiredChecks']==alg['requiredChecks'] and len(alg['requiredChecks'])==8)
result={'namespace':c['namespace'],'catalogSHA256':sha(raw),'checks':checks,'scope':'independent byte/pointer/standard Schema closure only; not collector or runner/report authority','authoringErrorsPreservedAsFacts':['Initial generator attempted json.loads on 7 pinned JS/Python sources; fixed to SHA-check and retain text for nonJSON.','Original referenceClosure.unresolved is empty array, not numeric zero; assertion corrected before any catalog produced.','macOS system Python3.9 direct file launch produced encoding diagnostic while compile(bytes) succeeded; approved isolated Python3.12 run/check used.']}
f=OUT/('independent-'+str(uuid.uuid4())+'.json')
with f.open('x')as h:json.dump(result,h,ensure_ascii=False,indent=2);h.write('\n')
print(json.dumps({'path':str(f),'sha256':sha(f.read_bytes()),'checks':len(checks)}))
