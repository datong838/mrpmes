from pathlib import Path
import json,re,datetime,hashlib,sys
from jsonschema import Draft202012Validator,FormatChecker
p=Path(__file__).resolve().parent;root=Path('/Users/ddt/work/projects/aiagent/mrpmes');sc=json.loads((p/'route-schemas.json').read_text());f=p/sys.argv[1];proof=json.loads(f.read_text());checker=FormatChecker()
@checker.checks('utc6')
def utc6(v):
 if not isinstance(v,str):return True
 if not re.fullmatch(r'\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{6}Z',v):return False
 try:datetime.datetime.strptime(v,'%Y-%m-%dT%H:%M:%S.%fZ');return True
 except ValueError:return False
for schema in [*sc['schemas'].values(),sc['assessment']]:Draft202012Validator.check_schema(schema)
rows=[]
def check(label,uri,value):
 errors=list(Draft202012Validator(sc['schemas'][uri],format_checker=checker).iter_errors(value));rows.append({'name':label,'valid':not errors,'errors':[e.message for e in errors]})
check('actual signed route body','urn:mrpmes:local:generic-draft-genesis-route:body:1',proof['publication']['route']['body'])
for e in proof['publication']['evaluations']:
 check(e['kind']+' actual registered input','urn:mrpmes:local:generic-draft-genesis-route:evaluation-input:1',json.loads(e['inputBytes']))
 check(e['kind']+' actual registered output','urn:mrpmes:local:generic-draft-genesis-route:evaluation-output:1',json.loads(e['outputBytes']))
assert len(rows)==7 and all(r['valid'] for r in rows)
pins=json.loads((p/'current-source-pins.json').read_text());assert all(hashlib.sha256((root/n).read_bytes()).hexdigest()==h for n,h in pins.items())
s=root/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';c=json.loads(proof['publication']['configurationBytes'])['configuration'];assert c['implementationSHA256']==hashlib.sha256((s/'coreGenericDraftAuthorityGenesisRoute.js').read_bytes()).hexdigest();assert c['supportImplementationPins']['profile']==hashlib.sha256((s/'coreGenericDraftAuthorityProfile.js').read_bytes()).hexdigest()
out={'scope':'four LOCAL schemas checked,seven actual route/evaluation payloads; scope assessment has no actual full-target instance yet','proof':f.name,'proofSHA256':hashlib.sha256(f.read_bytes()).hexdigest(),'schemaCount':4,'rows':rows,'actualSourcePinsChecked':pins};dest=p/('route-standard-'+f.stem+'.json');dest.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'path':str(dest),'schemaCount':4,'actualPayloadCount':7,'sourcePinsVerified':len(pins)}))
