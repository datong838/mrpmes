from pathlib import Path
import json,copy,hashlib
from jsonschema import Draft202012Validator,FormatChecker
r=Path.cwd();b=r/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001';old=b/'完整候选';new=b/'完整候选-修订2';o=Path(__file__).resolve().parent;checks=[]
def load(p):return json.loads(p.read_text())
def test(n,f):
 try:assert f();checks.append(dict(name=n,status='pass'))
 except Exception as e:checks.append(dict(name=n,status='fail',error=str(e)))
files=list(old.glob('*.schema.json'));changes=[p.name for p in files if p.read_bytes()!=(new/p.name).read_bytes()];test('only source schema among fourteen differs',lambda:len(files)==14 and changes==['source.schema.json'])
s1,s2=load(old/'source.schema.json'),load(new/'source.schema.json');changedProps=[k for k in s1['properties'] if s1['properties'][k]!=s2['properties'].get(k)]
test('only specOriginal old property narrowed',lambda:changedProps==['specOriginal'])
test('three new DTO properties exactly declared',lambda:set(s2['properties'])-set(s1['properties'])=={'candidateAmendment','frameId','specObservation'})
test('existing source allOf and original required retained',lambda:s1['allOf']==s2['allOf'] and set(s1['required'])<=set(s2['required']))
f1,f2=load(old/'出生逐列赋值接口.json'),load(new/'出生逐列赋值接口.json');diff=[]
for t,x in f1['tables'].items():
 for k,v in x.get('fieldAssignments',{}).items():
  if f2['tables'][t]['fieldAssignments'][k]!=v:diff.append([t,k])
test('only physical assignment changed among67',lambda:diff==[['engineering_bundle_revision','observed_spec_version']])
orig=s2['properties']['specOriginal'];obs=s2['properties']['specObservation'];Draft202012Validator.check_schema(orig);Draft202012Validator.check_schema(obs)
v1=Draft202012Validator(orig,format_checker=FormatChecker());v2=Draft202012Validator(obs,format_checker=FormatChecker());x={'table':'product_spec','modelPointer':'/tables/17','canonicalRowBytes':'{}','rowDigest':'a'*64};uuid='c5320000-0000-4000-8000-000000000001';y={'kind':'product_spec.physical-observation.local.2','table':'product_spec','modelPointer':'/tables/17','physicalVersionColumn':'row_version','projection':{'id':uuid,'tenant_id':uuid,'row_version':'9007199254740993'},'frameId':'independent','capturedAt':'2026-10-27T17:00:00.000001Z'}
test('standard fragment exact original envelope shape positive only',lambda:v1.is_valid(x))
for field,val in [('table','wrong_table'),('modelPointer','/wrong')]:
 z=copy.deepcopy(x);z[field]=val;test('new narrowed original rejects '+field,lambda z=z:not v1.is_valid(z))
test('standard projected physical observation shape positive only',lambda:v2.is_valid(y))
for label,edit in [('version_alias',lambda z:z['projection'].update(version='1')),('numeric_CAS',lambda z:z['projection'].update(row_version=1)),('overflow',lambda z:z['projection'].update(row_version='9223372036854775808')),('physical_version_wrong',lambda z:z.update(physicalVersionColumn='version')),('invalid_capture_date',lambda z:z.update(capturedAt='not-a-date'))]:
 z=copy.deepcopy(y);edit(z);test('standard field rejects '+label,lambda z=z:not v2.is_valid(z))
z=copy.deepcopy(y);z['frameId']='OLD';test('schema old frame literal itself can pass: resolver cross-compare required',lambda:v2.is_valid(z))
res=dict(scope='independent Draft202012Validator on two changed field fragments only plus exact amendment byte/structure delta; not full14 standard compile or business/IAM proof',total=len(checks),passed=sum(x['status']=='pass' for x in checks),failed=sum(x['status']=='fail' for x in checks),checks=checks,changedSchemas=changes,changedOriginalProperties=changedProps,changedAssignments=diff,original33Difference='old generic envelope accept probe is no longer expected due explicit narrowed table/pointer; old original expectation/result preserved, new reject probes separate')
(o/'独立修订差异与字段Schema结果.json').write_text(json.dumps(res,ensure_ascii=False,indent=2)+'\n');print(json.dumps({k:res[k] for k in ['total','passed','failed','changedSchemas']},ensure_ascii=False))
