import json,pathlib,hashlib
from jsonschema import Draft202012Validator,FormatChecker
O=pathlib.Path(__file__).resolve().parent;j=json.loads((O/'02-independent-authority.json').read_bytes());a=j['artifacts'];checks=[]
for name,s in a['schemas'].items():
 try:Draft202012Validator.check_schema(s['schema']);errors=[]
 except Exception as e:errors=[str(e)]
 checks.append({'name':'meta '+name,'pass':not errors,'errors':errors})
for name,body,schema in [('actual policy',a['inspect']['policy']['body'],a['schemas']['policy']['schema'])]+[(name,v['body'],a['schemas']['permission']['schema'])for name,v in a['grants'].items()]:
 errors=[{'path':list(e.absolute_path),'message':e.message}for e in Draft202012Validator(schema,format_checker=FormatChecker()).iter_errors(body)];checks.append({'name':name,'pass':not errors,'errors':errors})
(O/'03-standard.json').write_text(json.dumps({'scope':'actual signed policy and actual source-only permission body shape; not business approval/report currentness/execution','checks':checks},ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'failed':[x for x in checks if not x['pass']]},ensure_ascii=False))
