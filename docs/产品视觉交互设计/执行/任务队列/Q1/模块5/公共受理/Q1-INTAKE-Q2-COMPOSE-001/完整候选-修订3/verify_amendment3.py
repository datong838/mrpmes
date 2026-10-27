"""Offline amendment3 only; generate/check evidence, never modify old inputs."""
from pathlib import Path
from copy import deepcopy
import hashlib,json,runpy,sys,contextlib,io
HERE=Path(__file__).resolve().parent
ROOT=next(p for p in HERE.parents if (p/'HANDOFF.md').exists())
load=lambda p:json.loads(p.read_text())
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
freeze=load(HERE/'修订3输入保全.json');old=ROOT/freeze['amendment2Directory'];r1=ROOT/freeze['oldDirectory'];checks=[]
def test(name,ok):
 assert ok,name
 checks.append({'name':name,'passed':True})
for x in freeze['new53']:test('R2 preserved '+x['file'],sha(old/x['file'])==x['sha256'])
for x in freeze['old36']:test('R1 preserved '+x['file'],sha(r1/x['file'])==x['sha256'])
for p,h in freeze['source104'].items():test('original source preserved '+p,sha(ROOT/p)==h)
for p,h in freeze['rootReviewPins'].items():test('root review preserved '+p,sha(ROOT/p)==h)
# Execute generator in check mode, then examine live objects rather than JSON's lost alias graph.
args=sys.argv[:];sys.argv=[str(HERE/'build_candidate.py'),'--check']
with contextlib.redirect_stdout(io.StringIO()):ns=runpy.run_path(str(HERE/'build_candidate.py'))
sys.argv=args
source=ns['CANDIDATES'][ns['PREFIX']+'source'];seen=set()
def unique(n):
 if isinstance(n,(dict,list)):
  assert id(n) not in seen,'mutable alias'
  seen.add(id(n))
  for v in n.values() if isinstance(n,dict) else n:unique(v)
unique(source);test('entire live source schema contains no repeated mutable object identity',True)
def ptr(n,p):
 for k in p.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');n=n[int(k)] if isinstance(n,list) else n[k]
 return n
plan=load(HERE/'非spec原件槽教学计划.json')['cases'];spec='/properties/specOriginal';pointers=[spec]+[c['sourcePointer']for c in plan]
for at in pointers:
 probe=deepcopy(source);before={p:deepcopy(ptr(probe,p))for p in pointers};ptr(probe,at)['properties']['table']={'const':'MUTATION-ONLY-THIS-SLOT'}
 test('isolated mutation '+at,all(ptr(probe,p)==before[p]for p in pointers if p!=at))
original=load(r1/'source.schema.json')
for c in plan:test('nonSpec exact R1 responsibilities restored '+c['sourcePointer'],ptr(source,c['sourcePointer'])==ptr(original,c['sourcePointer']))
test('spec original stays product_spec /tables/17',ptr(source,spec)['properties']['table']=={'const':'product_spec'} and ptr(source,spec)['properties']['modelPointer']=={'const':'/tables/17'})
test('physical observation remains row_version projection',source['properties']['specObservation']==load(old/'source.schema.json')['properties']['specObservation'])
test('amendment3 isolated',source['properties']['candidateAmendment']=={'const':3})
schema_changes=[]
for p in sorted(HERE.glob('*.schema.json')):
 changed=sha(p)!=sha(old/p.name)
 if changed:schema_changes.append(p.name)
 test('13 schemas unchanged '+p.name,changed==(p.name=='source.schema.json'))
test('only source changed',schema_changes==['source.schema.json'])
test('67 field map unchanged from R2',sha(HERE/'出生逐列赋值接口.json')==sha(old/'出生逐列赋值接口.json'))
test('161 full definitions unchanged from R2',sha(HERE/'161出生字段与约束.json')==sha(old/'161出生字段与约束.json'))
# Exact JSON diff includes script/doc/manifest changes separately from schema delta.
def diff(a,b,p=''):
 if type(a)!=type(b):return [{'pointer':p,'old':a,'new':b}]
 if isinstance(a,dict):
  out=[]
  for k in sorted(set(a)|set(b)):
   q=p+'/'+k.replace('~','~0').replace('/','~1')
   if k not in a:out.append({'pointer':q,'change':'added','new':b[k]})
   elif k not in b:out.append({'pointer':q,'change':'removed','old':a[k]})
   else:out+=diff(a[k],b[k],q)
  return out
 if isinstance(a,list):return [] if a==b else [{'pointer':p,'old':a,'new':b}]
 return [] if a==b else [{'pointer':p,'old':a,'new':b}]
delta=diff(load(old/'source.schema.json'),source)
allowed=[c['sourcePointer']+'/properties/'+k for c in plan for k in ['table','modelPointer']]+['/properties/candidateAmendment/const']
test('all source changes are 14 repaired envelope metadata schemas plus amendment',all(any(d['pointer']==p or d['pointer'].startswith(p+'/')for p in allowed)for d in delta))
for p in allowed:test('expected source delta '+p,any(d['pointer']==p or d['pointer'].startswith(p+'/')for d in delta))
artifacts=[]
for p in sorted(HERE.rglob('*')):
 if p.is_file() and '__pycache__' not in p.parts and p.name not in ['修订2至3逐字段差异.json','修订3有限核结果.json','修订3全部文件SHA.json']:
  prior=old/p.relative_to(HERE);record={'file':str(p.relative_to(HERE)),'newSHA256':sha(p),'status':'added'}
  if prior.exists():record.update(oldSHA256=sha(prior),status='unchanged' if sha(prior)==sha(p)else'changed')
  artifacts.append(record)
report={'scope':'isolated amendment3 source alias/byte-diff/frozen inputs finite checks only','candidateAmendment':3,'checks':checks,'passed':len(checks),'sourceSchemaChanges':len(delta),'sourceComplete':False,'issuerAuthorized':False,'reportAuthorized':False,'writerImplemented':False,'codecCompatibilityProven':False,'programQualified':False}
outputs={'修订3有限核结果.json':report,'修订2至3逐字段差异.json':{'amendment':3,'sourceSchemaDelta':delta,'changedSchemas':schema_changes,'artifacts':artifacts,'old53StillPreserved':True,'original104StillPreserved':True,'noRemovalOfOldFiles':True,'sameURIDifferentBytesMustUseIsolatedRegistry':True}}
for name,obj in outputs.items():
 text=json.dumps(obj,ensure_ascii=False,indent=2)+'\n';p=HERE/name
 if '--check'in sys.argv:assert p.read_text()==text,('evidence drift',name)
 else:p.write_text(text)
print(json.dumps({'passed':len(checks),'schemaDeltaLeaves':len(delta),'schemaChanges':schema_changes,'preserved':[53,36,104],'runtimeAdopted':False},ensure_ascii=False))
