from pathlib import Path
import json,sys,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
p=Path(__file__).resolve().parent;root=Path('/Users/ddt/work/projects/aiagent/mrpmes');a=p/sys.argv[1];e=json.loads(a.read_text());defs=json.loads((p/'schema-definitions-current.json').read_text());resources={}
def add(uri,schema):
 if uri in resources:assert resources[uri]==schema,uri
 else:resources[uri]=schema
for group in ['records','materials']:
 for sc in defs[group].values():add(sc['$id'],sc)
for group in ['decision','scopeBindings']:add(defs[group]['$id'],defs[group])
for row in e['inputObjects']['schemaRegistrations']:add(row['schemaUri'],json.loads(row['schemaDocumentBytes']))
for row in e['committed']['records']:
 if row['carrierKind']=='schema_registration':add(row['body']['schemaUri'],json.loads(row['body']['schemaDocumentBytes']))
for sc in resources.values():Draft202012Validator.check_schema(sc)
reg=Registry().with_resources((uri,Resource.from_contents(sc,default_specification=DRAFT202012)) for uri,sc in resources.items());checker=FormatChecker();results=[]
def check(name,uri,value):
 issues=list(Draft202012Validator(resources[uri],registry=reg,format_checker=checker).iter_errors(value));results.append({'name':name,'schemaUri':uri,'valid':not issues,'issues':[x.message[:400] for x in issues][:5]})
for r in e['committed']['records']:
 check('actual '+r['carrierKind']+' '+r['id'],defs['records'][r['carrierKind']]['$id'],r)
 if r['carrierKind']=='document':check('actual target document '+r['id'],r['body']['schemaUri'],json.loads(r['body']['bytes']))
for r in e['inputObjects']['documents']:check('actual input original '+r['revisionId'],r['schemaUri'],json.loads(r['bytes']))
check('actual full ScopeBindings',defs['scopeBindings']['$id'],e['committed']['scopeBindings'])
check('actual root bootstrap request','urn:mrpmes:auth416:bootstrap.request',e['request'])
check('actual full original plan','urn:mrpmes:auth416:bootstrap.plan',e['plan'])
check('actual committed receipt','urn:mrpmes:auth416:bootstrap.response',e['committed']['original'])
check('actual original key receipt','urn:mrpmes:auth416:bootstrap.response',e['original']['original'])
out={'scope':'actual LOCAL target/input originals,not full runtime validator equivalence or IAM allow','proof':a.name,'proofSHA256':hashlib.sha256(a.read_bytes()).hexdigest(),'productSHA256':e['sourceSHA256'],'fixtureSHA256':e['fixtureSHA256'],'registeredDefinitionsChecked':len(resources),'checks':len(results),'failed':[x for x in results if not x['valid']],'rows':results};dest=p/('standard-'+a.stem+'.json');dest.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in out.items() if k!='rows'}));assert not out['failed']
