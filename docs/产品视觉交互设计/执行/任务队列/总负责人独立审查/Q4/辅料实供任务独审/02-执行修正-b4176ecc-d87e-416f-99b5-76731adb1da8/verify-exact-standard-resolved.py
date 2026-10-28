from pathlib import Path
import json,hashlib
from jsonschema import Draft202012Validator,FormatChecker
from referencing import Registry,Resource
out=Path(__file__).parent;base=Path('docs/system/新MES系统设计/全波次设计附件/U25整轮审查');resources={};pins=[]
for directory in ['supply467/contracts','integration462/contracts','integration447/contracts']:
 for f in (base/directory).glob('*.json'):
  d=json.loads(f.read_text());pins.append({'path':str(f),'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
  def walk(x):
   if isinstance(x,dict):
    if '$id' in x:resources[x['$id']]=x
    for v in x.values():walk(v)
   elif isinstance(x,list):
    for v in x:walk(v)
  walk(d)
extra=Path('docs/system/新MES系统设计/全波次设计附件/U21完整契约/equivalence447/contracts/document.ref.schema.json');doc=json.loads(extra.read_text());resources[doc['$id']]=doc;pins.append({'path':str(extra),'sha256':hashlib.sha256(extra.read_bytes()).hexdigest()})
reg=Registry().with_resources((k,Resource.from_contents(v,default_specification=__import__('referencing.jsonschema',fromlist=['DRAFT202012']).DRAFT202012)) for k,v in resources.items());result=json.loads((out/'actual-results.json').read_text());records=[]
def verify(label,schema,value):
 errors=[{'path':'/'.join(map(str,e.absolute_path)),'validator':e.validator,'message':e.message} for e in Draft202012Validator(schema,registry=reg,format_checker=FormatChecker()).iter_errors(value)];records.append({'label':label,'valid':not errors,'errors':errors});return errors
av='AV460-ca0a2a85dba412eb9afb';b=resources['urn:mrpmes:supply467:business.'+av];r=resources['urn:mrpmes:supply467:result.'+av];raw=resources['urn:mrpmes:layout462:source.rows']
for i,x in enumerate(result['originals']):
 assert not verify('actual B '+str(i),b,x['B']['body']['business'])
 for row in x['R']['body']['actualLocalMutation']['rows']:
  verify('actual raw '+str(i)+' '+row['objectType'],raw['$defs'][row['objectType']],row['row'])
 verify('actual fixed core '+str(i),resources['urn:mrpmes:supply467:core.supply'],x['core']['body'])
 err=verify('native full R expected sourceUsed gap '+str(i),r,x['R']['body']['nativeResultCandidate']);assert any(e['path']=='sourceUsed' for e in err),err
 # An independent legal B negative control, not rewriting actual input or making a fake source.
 bad=json.loads(json.dumps(x['B']['body']['business']));bad['payload']['ownershipPartnerId']='ffffffff-ffff-4fff-8fff-ffffffffffff';assert verify('self branch contradictory owner rejected '+str(i),b,bad)
 bad=json.loads(json.dumps(x['B']['body']['business']));bad['payload']['stockSelection']={'kind':'native_only'};assert verify('selection evidence omission rejected '+str(i),b,bad)
(out/'standard-current-observations.json').write_text(json.dumps({'records':records,'schemaSourcePins':pins,'scope':'actual two B twelve raw two core; native R gap deliberately not patched; two real schema negative controls each'},ensure_ascii=False,indent=2));print(json.dumps(records,ensure_ascii=False))
