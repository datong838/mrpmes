import json,pathlib,datetime,re,uuid,sys,hashlib
from jsonschema import Draft202012Validator,FormatChecker
b=pathlib.Path(__file__).resolve().parent
p=b/(sys.argv[1] if len(sys.argv)>1 else 'Scope顺序实际回归-77baf7ee-e834-4098-af90-2b0aec935d03.json')
r=json.loads(p.read_text());run=p.stem.removeprefix('Scope顺序实际回归-');checks=[];fc=FormatChecker()
@fc.checks('utc6')
def utc6(x):
 if not isinstance(x,str) or not re.fullmatch(r'[0-9]{4}-[0-9]{2}-[0-9]{2}T[0-9]{2}:[0-9]{2}:[0-9]{2}\.[0-9]{6}Z',x):return False
 try:datetime.datetime.strptime(x,'%Y-%m-%dT%H:%M:%S.%fZ');return True
 except ValueError:return False
s=json.loads((b/('target-scope-bindings-v1-'+run+'.schema.json')).read_text());Draft202012Validator.check_schema(s);validator=Draft202012Validator(s,format_checker=fc)
validator.validate(r['scopeBindings']);checks.append({'name':'all4 real Scope bindings standard2020-12 with strict UTC6','passed':True})
for name,change in [('missing carrier required field',lambda x:x.pop('consumerMustEnforceAllApplicableBindings')),('unknown carrier key',lambda x:x.update(unexpected=True)),('missing perRuleCaps field',lambda x:x['bindings'][1]['assessment'].pop('perRuleCaps')),('bad Scope exact microseconds',lambda x:x['bindings'][0]['assessment']['effectiveCaps'].update(validUntil='2026-10-28T05:10:00Z'))]:
 x=json.loads(json.dumps(r['scopeBindings']));change(x);assert list(validator.iter_errors(x));checks.append({'name':name+' rejected','passed':True})
s=json.loads((b/('target-decision-v2-'+run+'.schema.json')).read_text());Draft202012Validator.check_schema(s);v=Draft202012Validator(s,format_checker=fc)
for record in r['actualPublication']['records']:
 if record['carrierKind']!='document' or record['body']['schemaUri']!='urn:mrpmes:local:authority-target-decision:2':continue
 x=json.loads(record['body']['bytes']);v.validate(x)
 for key in ['scopeAssessmentDigest','scopeAssessmentValidFrom','scopeAssessmentValidUntil']:
  y=json.loads(json.dumps(x));y['challenge'].pop(key);assert list(v.iter_errors(y))
 checks.append({'name':'v2 actual signature document'+record['id']+' has all3 mandatory fields','passed':True})
out={'scope':'standard closed v2 signature and Scope carrier shapes; not full current IAM or enterprise acceptance','input':p.name,'inputSHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'sourceSHA256':r['sourceSHA256'],'checks':checks,'count':len(checks),'privateKeysRead':False};q=b/('Scope-v2标准Schema核-'+str(uuid.uuid4())+'.json');q.open('x').write(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'checks':len(checks),'output':q.name}))
