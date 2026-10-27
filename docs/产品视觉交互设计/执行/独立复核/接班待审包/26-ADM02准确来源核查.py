"""42 selected raw B/R snapshot, independent of mutable author implementation.
Only own prefix JSON is written; --check reads and compares current selected sources.
"""
from pathlib import Path
import json,hashlib,sys
from collections import Counter
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};hashes={}
def load(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);hashes[p]=hashlib.sha256(b).hexdigest()
 return cache[p]
def at(v,q):
 for k in q.strip('/').split('/') if q else []:
  k=k.replace('~1','/').replace('~0','~');v=v[int(k)] if isinstance(v,list) else v[k]
 return v
def pin(p,q=''):
 at(load(p),q);return dict(path=p,pointer=q,sha256=hashes[p])
def group(d):
 f=d['family'];c=d['commandCode']
 if f=='DRAFT':return 'draft10'
 if f=='QUALITY_STAGE':return 'qualityInternal4'
 if f=='SIMULATION':return 'simulation9'
 if c.startswith(('rule.publisherKey.','rule.capabilityProfile.')):return 'trustFormal4'
 if c.startswith('rule.profileAdoption.'):return 'profileAdoption3'
 if c.startswith('rule.scenarioSuite.'):return 'scenarioSuite3'
 return 'nativeLifecycle9'
m=load('docs/project-memory/10-当前设计状态.json');pp=m[m['current_candidate_product_read_unification_key']]['path'];p=load(pp)
sp=m[m['current_candidate_submission_selection_key']]['path'];selection=load(sp)
page=next(x for x in p['pages'] if x['pageId']=='ADM-02');assert len(page['actualActions'])==115
files={'ruleDrafts':'docs/产品视觉交互设计/领域/平台治理/ADM02规则编制视觉实现/56准确来源定位.json','masterImports':'docs/产品视觉交互设计/交互原型/src/domains/masterImports/actions.json','terminalGovernance':'docs/产品视觉交互设计/交互原型/src/domains/terminalGovernance/actions.json'}
completed=set()
for name,path in files.items():
 rows=load(path);rows=rows['entries'] if isinstance(rows,dict) else rows
 assert len(rows)=={'ruleDrafts':56,'masterImports':12,'terminalGovernance':5}[name]
 for r in rows:
  k=(r['unit'],r['av']);assert k not in completed;completed.add(k)
remaining=[a for a in page['actualActions'] if (a['unit'],a['av']) not in completed];assert len(remaining)==42
rows=[];docRefs=[]
for a in remaining:
 i,e=next((i,e) for i,e in enumerate(selection['entries']) if (e['unitKey'],e['actionVariantKey'])==(a['unit'],a['av']))
 assert (e['commandCode'],e['futureMode'])==(a['command'],a['caller']) and e['runtimePermissionIssued'] is False
 ref=at(selection,e['localOverridePointer'])['detailedDesign'];d=at(load(ref['path']),ref['pointer']);assert hashes[ref['path']]==ref['sha256']
 assert (d['unitKey'],d['actionVariantKey'],d['commandCode'])==(a['unit'],a['av'],a['command'])
 roles={}
 for role,key in [('B','businessOriginal'),('R','responseOriginal')]:
  rp=d[key];n=at(load(rp['path']),rp['pointer']);assert hashes[rp['path']]==rp['sha256'];refs=[]
  def walk(v,q=''):
   if isinstance(v,dict):
    if '$ref' in v:refs.append(dict(at=q,ref=v['$ref']))
    for k,x in v.items():walk(x,q+'/'+k)
   elif isinstance(v,list):
    for j,x in enumerate(v):walk(x,q+'/'+str(j))
  walk(n);roles[role]=dict(source=pin(rp['path'],rp['pointer']),raw=n,externalReferenceDeclarations=refs)
 rows.append(dict(**a,selection=pin(sp,f'/entries/{i}'),currentDetailed=pin(ref['path'],ref['pointer']),dependencyGroup=group(d),variantBoundary=d.get('variantBoundary'),B=roles['B'],R=roles['R'],currentObligations=d['currentObligations'],actualEffect=d['actualEffect'],sourceSelection=d['sourceSelection'],semanticSource=d['semanticSource']))
assert Counter(r['dependencyGroup'] for r in rows)=={'draft10':10,'nativeLifecycle9':9,'trustFormal4':4,'profileAdoption3':3,'scenarioSuite3':3,'qualityInternal4':4,'simulation9':9}
assert Counter(r['caller'] for r in rows)=={'interactive_subtask':38,'composed_internal_stage':4}
result=dict(status='PRE_REVIEW_SELECTED_SOURCE_SNAPSHOT_NOT_IMPLEMENTATION_ACCEPTANCE',count=42,groups=dict(Counter(r['dependencyGroup'] for r in rows)),callers=dict(Counter(r['caller'] for r in rows)),subtraction='115 - 56 - 12 - 5 = 42 by Unit/AV, disjoint',selectedPage=pin(pp,'/pages/50'),rows=rows,sourceSha256=hashes,scope='Current exact selected raw B/R and duties read; external ref declarations retained, author runtime/source signatures not verified by this snapshot.')
target=OUT/'26-ADM02准确42原B-R与当前职责.json'
if '--check' in sys.argv:
 old=json.loads(target.read_text())
 for x in [old,result]:x['sourceSha256'].pop('docs/project-memory/10-当前设计状态.json',None)
 assert old==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(ok=True,identities=42,groups=result['groups'],callers=result['callers'],implementationAcceptance=False),ensure_ascii=False))
