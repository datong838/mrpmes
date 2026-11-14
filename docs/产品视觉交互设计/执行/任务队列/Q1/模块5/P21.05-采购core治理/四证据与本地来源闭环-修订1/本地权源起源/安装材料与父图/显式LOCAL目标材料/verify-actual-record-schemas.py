import json,pathlib,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
b=pathlib.Path(__file__).resolve().parent
p=b.parents[1]/'actual-route-targets-eef0bb63-4106-425b-809f-730462582110.json'
d=json.loads(p.read_text());resources=json.loads((b.parent/'exact-material-sources.json').read_text())['schemas'];checks=[]
for f in [*b.glob('record-*.schema.json'),b/'local-target-decision.schema.json']:
 s=json.loads(f.read_text());Draft202012Validator.check_schema(s);resources[s['$id']]=s
for s in d['actualInputObjects']['schemaRegistrations']:
 body=json.loads(s['schemaDocumentBytes']);Draft202012Validator.check_schema(body);resources[body['$id']]=body
reg=Registry().with_resources((u,Resource.from_contents(s)) for u,s in resources.items())
for row in d['targetPublication']['records']:
 s=resources['urn:mrpmes:local:authority-target-record:'+row['carrierKind']+':1'];v=Draft202012Validator(s,registry=reg,format_checker=FormatChecker());v.validate(row);assert list(v.iter_errors(dict(row,unexpected=True)));checks.append({'kind':row['carrierKind'],'id':row['id'],'valid':True,'extraRejected':True})
for doc in d['actualInputObjects']['documents']:
 s=resources[doc['schemaUri']];Draft202012Validator(s,registry=reg,format_checker=FormatChecker()).validate(json.loads(doc['bytes']))
output={'scope':'actual parent run closed record/input document shape only; no reissuance/enterprise/full current IAM acceptance','actualRunSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'actualRows':len(checks),'shapePositiveAndNegative':len(checks)*2,'inputDocumentsValidated':len(d['actualInputObjects']['documents']),'checks':checks,'actualArtifactModified':False}
(b/'实际接合标准Schema记录核.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:v for k,v in output.items() if k not in ['checks','scope']}))
