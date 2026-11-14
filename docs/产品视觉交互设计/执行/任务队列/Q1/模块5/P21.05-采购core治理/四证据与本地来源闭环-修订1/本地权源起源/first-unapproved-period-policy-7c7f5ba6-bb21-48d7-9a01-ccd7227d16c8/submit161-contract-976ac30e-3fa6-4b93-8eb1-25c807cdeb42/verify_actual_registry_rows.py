import json,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');S=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';N=Path(__file__).parent
a=json.loads((N/'submit161-registry-actual-last-fences.json').read_text());assert a['error'] is None and a['stable']
rows=a['all31SchemaRows'];h=a['originals']['history'];command=h['command'];assert len(rows)==31
row_schema=json.loads((S/'corePurchaseSubmit161Rows.schema.json').read_text());pack=json.loads((S/'corePurchaseSubmit161ContractCatalog.json').read_text());reg=Registry().with_resources([(row_schema['$id'],Resource.from_contents(row_schema))]+[(r['uri'],Resource.from_contents(r['schema'],default_specification=DRAFT202012)) for r in pack['resources']]);canon=lambda x:json.dumps(x,sort_keys=True,ensure_ascii=False,separators=(',',':'));digest=lambda x:hashlib.sha256(canon(x).encode()).hexdigest()
checks=[]
for row in rows:
 Draft202012Validator({'$ref':row_schema['$id']+'#/$defs/contract_schema_revision'},registry=reg,format_checker=Draft202012Validator.FORMAT_CHECKER).validate(row)
 Draft202012Validator.check_schema(row['schema_document']);assert row['schema_digest']==digest(row['schema_document']);assert row['dialect']=='json-schema-2020-12' and row['validation_status']=='validated' and row['lifecycle_version']=='1';assert row['publisher_manifest_digest']==h['command']['manifest_digest'];assert row['created_by']==h['publication']['statement']['principalId'];assert row['tenant_id']==command['tenant_id'];checks.append({'schemaCode':row['schema_code'],'schemaDigest':row['schema_digest'],'nativeShape':True,'schemaMetaValid':True})
assert len({r['id'] for r in rows})==31 and len({(r['tenant_id'],r['schema_code'],r['schema_digest']) for r in rows})==31
Draft202012Validator({'$ref':row_schema['$id']+'#/$defs/contract_command_revision'},registry=reg,format_checker=Draft202012Validator.FORMAT_CHECKER).validate(command)
for column,role in [('request_schema_id','logicalRequest'),('response_schema_id','response'),('event_schema_id','event'),('transport_schema_id','transport'),('execution_schema_id','execution')]:
 row=next(r for r in rows if r['id']==command[column]);assert row['schema_code']==pack['roles'][role];assert row['schema_digest']==pack['roleDigests'][role]
assert command['request_digest']==pack['roleDigests']['logicalRequest']
assert command['status']=='active' and command['lifecycle_version']=='1'
assert digest(h['manifest'])==command['manifest_digest']
assert h['publication']['statement']['manifestDigest']==h['adoption']['statement']['manifestDigest']==command['manifest_digest']
assert h['publication']['statement']['identitySubject']!=h['adoption']['statement']['identitySubject']
print(json.dumps({'source':'actual-last-fences','actualPortChecks':len(a['checks']),'schemaRows':checks,'commandNativeShape':True,'nativeFiveRoleFKInternalSet':True,'LRequestSchemaDigest':command['request_digest'],'BRemainsSeparate':True,'manifestAndIndependentDecisionDigestMatch':True,'uniqueIdentityAndTenantCodeDigest':True,'externalAccountAndTenantParents':'actual source checked at runtime, not independently recreated by this shape script','SQLCheckExecution':False,'fullSubmit':False},ensure_ascii=False,indent=2))
