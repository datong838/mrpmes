from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import DRAFT202012
p=Path(__file__).parent;base=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查');resources={}
for directory in ['supply467/contracts','integration462/contracts']:
 for f in(base/directory).glob('*.json'):
  d=json.loads(f.read_text())
  if '$id'in d:resources[d['$id']]=d
f=Path('docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json');d=json.loads(f.read_text());resources[d['$id']]=d
reg=Registry().with_resources((k,Resource.from_contents(v,default_specification=DRAFT202012))for k,v in resources.items());actual=json.loads((p/'actual-results.json').read_text());checks=[]
def check(label,schema,value):
 errors=[{'path':'/'.join(map(str,e.absolute_path)),'validator':e.validator,'message':e.message}for e in Draft202012Validator(schema,registry=reg,format_checker=FormatChecker()).iter_errors(value)];checks.append({'label':label,'errors':errors});return errors
av='AV467-4febea59e761aae295f9'
for i,x in enumerate(actual['originals']):
 assert not check('actual B '+str(i),resources['urn:mrpmes:supply467:business.'+av],x['B']['body']['business'])
 assert not check('actual19core '+str(i),resources['urn:mrpmes:supply467:core.consumption'],x['core']['body'])
 errors=check('native R sourceUsed expected missing '+str(i),resources['urn:mrpmes:supply467:result.'+av],x['R']['body']['nativeResultCandidate']);assert len(errors)==1 and errors[0]['path']=='sourceUsed' and errors[0]['validator']=='type'
field=json.loads((p/'exact-source/161-three-table-fields.json').read_text())['rows'];observed=[]
for i,x in enumerate(actual['originals']):
 for r in x['R']['body']['actualLocalMutation']['rows']:
  cols=[f for f in field if f['table']==r['objectType']];expected={f['field']for f in cols};assert set(r['row'])==expected;assert all(f['nullable']=='True'or r['row'][f['field']]is not None for f in cols);observed.append({'result':i,'table':r['objectType'],'columns':len(cols),'exactColumnsAndNotNull':True})
(p/'02-standard-and-current161.json').write_text(json.dumps({'actualOriginalSchemaChecks':checks,'current161Rows':observed,'nativeSourceGapKept':True,'shapeNotSQLOrNativeAdmission':True},ensure_ascii=False,indent=2));print(json.dumps({'BcorePass':6,'nativeRExpectedSourceGap':3,'current161ActualRows':len(observed)}))
