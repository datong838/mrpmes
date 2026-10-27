"""Independent selected source expansion; does not invoke author generators."""
from pathlib import Path
import json,hashlib,sys
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};resources={};fingerprints={}
def load(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);fingerprints[p]=hashlib.sha256(b).hexdigest()
  def index(v):
   if isinstance(v,dict):
    if '$id' in v:resources[v['$id']]=v
    for x in v.values():index(x)
   elif isinstance(v,list):
    for x in v:index(x)
  index(cache[p])
 return cache[p]
def at(v,q):
 for k in q.strip('/').split('/') if q else []:
  k=k.replace('~1','/').replace('~0','~');v=v[int(k)] if isinstance(v,list) else v[k]
 return v
def expand(v,stack=()):
 if isinstance(v,list):return [expand(x,stack) for x in v]
 if not isinstance(v,dict):return v
 if '$ref' in v:
  ref=v['$ref'];assert ref not in stack,ref
  uri,_,fragment=ref.partition('#');assert uri in resources,ref
  n=expand(at(resources[uri],fragment),stack+(ref,))
  return {**n,**{k:expand(x,stack) for k,x in v.items() if k!='$ref'}}
 return {k:expand(x,stack) for k,x in v.items()}
mp='docs/project-memory/10-当前设计状态.json';m=load(mp)
sp=m[m['current_candidate_submission_selection_key']]['path'];selection=load(sp)
pp=m[m['current_candidate_product_read_unification_key']]['path'];page=load(pp)['pages'][50]
cp='docs/产品视觉交互设计/交互原型/src/domains/ruleDrafts/schemaCatalog.json';catalog=load(cp)
lp='docs/产品视觉交互设计/领域/平台治理/ADM02规则编制视觉实现/56准确来源定位.json';locator=load(lp)
for ref in locator['sourcePins']:
 if '/contracts/' in ref['path'] or '/schemas/' in ref['path']:load(ref['path'])
for e in catalog['entries']:
 for key in ['requestPin','responsePin','businessPin']:load(e[key]['path'])
assert len(catalog['entries'])==56 and len({e['family'] for e in catalog['entries']})==28
proof=[]
for e in catalog['entries']:
 j,x=next((j,x) for j,x in enumerate(selection['entries']) if (x['unitKey'],x['actionVariantKey'])==(e['unit'],e['av']))
 assert x['commandCode']==e['command'] and x['futureMode']==e['caller']
 assert any((a['unit'],a['av'])==(e['unit'],e['av']) for a in page['actualActions'])
 detailref=at(selection,x['localOverridePointer'])['detailedDesign']
 assert e['detailPin']==detailref
 detail=at(load(detailref['path']),detailref['pointer'])
 assert fingerprints[detailref['path']]==detailref['sha256']
 if e['family']=='shipmentPolicy':
  assert e['requestPin']['path']==detail['originalFiveRoles']['logicalRequest']['path']
  assert e['responsePin']['path']==detail['originalFiveRoles']['response']['path']
  assert at(load(e['businessPin']['path']),e['businessPin']['pointer'])['$id']==detail['businessLeafSchemaId']
 else:
  assert e['requestPin']==detail['businessOriginal']
  assert e['responsePin']==detail['responseOriginal']
 results={}
 for field,pinkey in [('requestSchema','requestPin'),('responseSchema','responsePin')]:
  ref=e[pinkey];assert fingerprints[ref['path']]==ref['sha256']
  original=at(load(ref['path']),ref.get('pointer',''));expanded=expand(original)
  assert expanded==e[field],e['command']+' '+field+' content changed'
  results[field]=dict(pin=ref,expandedDeepEqual=True,expandedDigest=hashlib.sha256(json.dumps(expanded,ensure_ascii=False,sort_keys=True,separators=(',',':')).encode()).hexdigest())
 proof.append(dict(unit=e['unit'],av=e['av'],command=e['command'],caller=e['caller'],family=e['family'],phase=e['phase'],selectedPointer=f'/entries/{j}',**results))
result=dict(status='INDEPENDENT_56_SELECTED_RAW_CONTRACT_EXPANSION_EQUAL',identities=56,families=28,entries=proof,sourceFingerprints=fingerprints,scope='Local selected resource closure expansion for request/response equality; not full meta-schema, domain formulas or runtime validation.')
target=OUT/'24-ADM02完整B-R独立逐值证据.json'
if '--check' in sys.argv:
 old=json.loads(target.read_text())
 for z in [old,result]:z['sourceFingerprints'].pop(mp,None)
 assert old==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(ok=True,identities=56,families=28,requestResponsePairsDeepEqual=56),ensure_ascii=False))
