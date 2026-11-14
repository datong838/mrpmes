import json,pathlib,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
b=pathlib.Path(__file__).resolve().parent
source=json.loads((b.parent/'exact-material-sources.json').read_text())
resources=dict(source['schemas'])
for p in b.glob('record-*.schema.json'):
 s=json.loads(p.read_text());Draft202012Validator.check_schema(s);resources[s['$id']]=s
s=json.loads((b/'local-target-decision.schema.json').read_text());Draft202012Validator.check_schema(s);resources[s['$id']]=s
reg=Registry().with_resources((u,Resource.from_contents(s)) for u,s in resources.items())
r=json.loads((b/'有限LOCAL目标材料结果.json').read_text());checks=[]
for row in r['result']['records']:
 uri='urn:mrpmes:local:authority-target-record:'+row['carrierKind']+':1';v=Draft202012Validator(resources[uri],registry=reg,format_checker=FormatChecker());v.validate(row)
 negative=dict(row,unexpected=True);assert list(v.iter_errors(negative))
 checks.append({'carrierKind':row['carrierKind'],'id':row['id'],'valid':True,'extraRejected':True})
result={'scope':'standard2020-12 closed record shape only; no adopted route/identity/issuer proof','checks':checks,'recordCount':len(checks),'resourceCount':len(resources)}
(b/'标准引擎LOCAL记录形状核.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps({'records':len(checks),'closedShapePositiveAndNegative':len(checks)*2,'actualPublishedRouteIntegrated':False}))
