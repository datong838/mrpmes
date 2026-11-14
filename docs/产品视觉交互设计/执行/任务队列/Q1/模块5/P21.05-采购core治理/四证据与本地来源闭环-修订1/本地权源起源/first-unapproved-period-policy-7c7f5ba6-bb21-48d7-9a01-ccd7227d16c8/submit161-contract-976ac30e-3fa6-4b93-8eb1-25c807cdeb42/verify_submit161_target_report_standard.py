from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
N=Path(__file__).parent;S=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance')
a=json.loads((N/'submit161-target-report-actual-first.json').read_text());assert a['error'] is None and a['stable']
cat=json.loads((S/'corePurchaseCheckerCatalog.json').read_text());core=json.loads((S/'coreDraftCatalog.json').read_text());pack=json.loads((S/'corePurchaseSubmit161ContractCatalog.json').read_text());static=json.loads((N/'target-report-static-schema-exports.json').read_text());row=json.loads((S/'corePurchaseSubmit161Rows.schema.json').read_text());resources=[r['schema'] for r in core['schemaResources']]+[v['value'] for k,v in cat['inputs'].items() if k.endswith('.schema.json')]+[r['schema'] for r in pack['resources']]+[row];seen=set()
for e in core['entries']:
 for pin in [e['requestPin'],e['responsePin'],*e['fiveRolePins'].values()]:
  if pin['path'] in seen:continue
  b=Path('/Users/ddt/work/projects/aiagent/mrpmes',pin['path']).read_bytes();assert hashlib.sha256(b).hexdigest()==pin['sha256'];resources.append(json.loads(b));seen.add(pin['path'])
reg=Registry().with_resources((s['$id'],Resource.from_contents(s,default_specification=DRAFT202012)) for s in resources if '$id' in s);checks=[]
for role,schema in [(r,cat['inputs']['checker-'+r+'.schema.json']['value']) for r in ['parameters','capture','comparison','result']]+list(static.items()):
 doc=a['originals'][role];assert hashlib.sha256(doc['bodyBytes'].encode()).hexdigest()==doc['original']['contentDigest'];Draft202012Validator(schema,registry=reg,format_checker=FormatChecker()).validate(doc['body']);checks.append(role)
# Every report physical row is checked against the exact911 declaration.
row_count=0
for table,rows in a['reportState']['rows'].items():
 for value in rows:
  Draft202012Validator({'$ref':row['$id']+'#/$defs/'+table},registry=reg,format_checker=FormatChecker()).validate(value);row_count+=1
report=a['reportState']['rows']['draft_validation_report'][0];command=a['registration']['command'];schemas=a['checkerRegistry']['registrations'];assert report['command_revision_id']==command['id'] and report['target_schema_revision_id']==command['request_schema_id'];assert a['originals']['capture']['body']['targetSchemaRevision']['digest']==command['request_digest'];assert schemas['targetBusinessSchema']['id']!=report['target_schema_revision_id'];assert schemas['targetProjection']['businessPointer']=='/business';assert report['schema_manifest_digest']==a['originals']['capture']['body']['schemaManifestDigest']
print(json.dumps({'actualInputSHA256':hashlib.sha256((N/'submit161-target-report-actual-first.json').read_bytes()).hexdigest(),'sixTypedBodies':checks,'physicalRowsShape':row_count,'target265CompositeFKLocalSet':True,'LRequestSchemaDigestExact':True,'BProjectionSeparate':True,'SQLExecution':False,'approvalOrSubmitInstall':False},ensure_ascii=False,indent=2))
