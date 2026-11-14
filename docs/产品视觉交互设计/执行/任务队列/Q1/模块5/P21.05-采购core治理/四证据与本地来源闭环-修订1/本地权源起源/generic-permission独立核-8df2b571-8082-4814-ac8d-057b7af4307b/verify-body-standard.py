import json,uuid,copy,hashlib
from pathlib import Path
from jsonschema import Draft202012Validator,FormatChecker
p=Path(__file__).parent
original=p/'independent-3aa543c0-87e9-4f39-b22d-26d8ad98cd20.json'
x=json.loads(original.read_text());schema=x['artifacts']['schema'];body=x['artifacts']['normal']['current']['body']
Draft202012Validator.check_schema(schema);v=Draft202012Validator(schema,format_checker=FormatChecker());checks=[]
def test(name,value,want):
 errors=[e.message for e in v.iter_errors(value)];checks.append({'name':name,'expected':want,'valid':not errors,'pass':(not errors)==want,'errors':errors[:3]})
test('actual_permission_body',body,True)
for name,mutate in [('missing_joint',lambda b:b.pop('jointObservationDigest')),('extra',lambda b:b.update(extra=True)),('report_true',lambda b:b.update(checkerReportAuthorized=True)),('scope_caps_missing',lambda b:b.update(scopeBindingDigests=b['scopeBindingDigests'][:2]))]:
 b=copy.deepcopy(body);mutate(b);test(name,b,False)
o={'engine':'jsonschema Draft202012Validator+FormatChecker isolated approved interpreter','schemaChecked':True,'checks':checks,'actualInputSHA256':hashlib.sha256(original.read_bytes()).hexdigest(),'scope':'结构引擎仅实际normal body与4阴性；不替代原B0/L/ref/实际来源/发行权语义'}
f=p/('standard-'+str(uuid.uuid4())+'.json')
with f.open('x')as out:json.dump(o,out,ensure_ascii=False,indent=2);out.write('\n')
print(str(f));print('passed',sum(c['pass']for c in checks),'/',len(checks))
