"""Independent selected original expansion/finite branch equality, no author generators.
Run only after author stable to bind contracts.json snapshot. Does not assess semantics.
"""
from pathlib import Path
import json,hashlib,sys
ROOT=Path('/Users/ddt/work/projects/aiagent/mrpmes');OUT=Path(__file__).resolve().parent
cache={};resources={};hashes={};uses=set()
def load(p):
 if p not in cache:
  b=(ROOT/p).read_bytes();cache[p]=json.loads(b);hashes[p]=hashlib.sha256(b).hexdigest()
  def index(v):
   if isinstance(v,dict):
    if '$id' in v:resources[v['$id']]=(v,p)
    for x in v.values():index(x)
   elif isinstance(v,list):
    for x in v:index(x)
  index(cache[p])
 return cache[p]
def at(v,q):
 for k in q.strip('/').split('/') if q else []:
  k=k.replace('~1','/').replace('~0','~');v=v[int(k)] if isinstance(v,list) else v[k]
 return v
def expand(v,context,path,stack=()):
 if isinstance(v,list):return [expand(x,context,path,stack) for x in v]
 if not isinstance(v,dict):return v
 if '$id' in v:context=v
 if '$ref' in v:
  ref=v['$ref'];assert ref not in stack,('cycle',ref)
  uri,_,fragment=ref.partition('#')
  if uri:
   assert uri in resources,('unresolved',ref)
   base,p=resources[uri]
  else:base,p=context,path
  uses.add(p);target=at(base,fragment)
  n=expand(target,base,p,stack+(ref,))
  return {**n,**{k:expand(x,context,path,stack) for k,x in v.items() if k!='$ref'}}
 return {k:expand(x,context,path,stack) for k,x in v.items() if k not in ['$defs','definitions']}
source=load(str((OUT/'26-ADM02准确42原B-R与当前职责.json').relative_to(ROOT)))
cp='docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance/contracts.json';catalog=load(cp)
record=load('docs/产品视觉交互设计/领域/平台治理/ADM02治理接续视觉实现/合同资源实际展开记录.json')
for r in record['sources']:load(r['path'])
for row in source['rows']:
 for role in ['B','R']:load(row[role]['source']['path'])
assert len(catalog)==42 and {(x['unit'],x['av']) for x in catalog}=={(x['unit'],x['av']) for x in source['rows']}
proof=[]
for row in source['rows']:
 c=next(x for x in catalog if (x['unit'],x['av'])==(row['unit'],row['av']))
 assert (c['code'],c['caller'])==(row['command'],row['caller'])
 roles={}
 for role in ['B','R']:
  ref=row[role]['source'];assert c[role+'pin']==ref
  root=load(ref['path']);assert hashes[ref['path']]==ref['sha256'];raw=at(root,ref['pointer'])
  if 'oneOf' in raw:
   candidates=[(ref['pointer']+f'/oneOf/{i}',n) for i,n in enumerate(raw['oneOf'])]
  else:candidates=[(ref['pointer'],raw)]
  matches=[]
  for q,n in candidates:
   expected=c[role].get('properties',{}).get('schemaVersion',{}).get('const')
   offered=n.get('properties',{}).get('schemaVersion',{}).get('const')
   if expected is not None and expected!=offered:continue
   expected_type=c[role].get('properties',{}).get('result',{}).get('properties',{}).get('draftType',{}).get('const')
   offered_type=n.get('properties',{}).get('result',{}).get('properties',{}).get('draftType',{}).get('const')
   if expected_type is not None and expected_type!=offered_type:continue
   if expand(n,root,ref['path'])==c[role]:matches.append(q)
  assert len(matches)==1,(row['command'],row['av'],role,matches)
  roles[role]=dict(path=ref['path'],pointer=matches[0],sourceSha256=hashes[ref['path']],deepEqualToExactOriginal=True,originalAlternativeCount=len(candidates),
   representativeScope='one exact union branch, other branches not claimed implemented' if len(candidates)>1 else 'exact selected node')
 proof.append(dict(unit=row['unit'],av=row['av'],command=row['command'],caller=row['caller'],dependencyGroup=row['dependencyGroup'],roles=roles))
result=dict(status='FINITE_EXACT_ORIGINAL_BRANCH_EQUALITY_NOT_SEMANTIC_ACCEPTANCE',identities=42,entries=proof,resourceFingerprints={p:hashes[p] for p in sorted(uses|{cp})},scope='Original local refs expanded independently, definitions omitted only as resolution scaffolding; no opaque refs accepted. Union representatives do not cover all original branches. No implementation/source/signature/IAM acceptance.')
target=OUT/'26-ADM02原B-R分支独立逐值证据.json'
if '--check' in sys.argv:assert json.loads(target.read_text())==result
else:target.write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n')
print(json.dumps(dict(ok=True,identities=42,semanticAcceptance=False),ensure_ascii=False))
