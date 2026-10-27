from pathlib import Path
import json,hashlib
ROOT=Path(__file__).resolve().parents[5];HERE=Path(__file__).resolve().parent;CODE=ROOT/'docs/产品视觉交互设计/交互原型/src/domains/configurationGovernance';fixtures=json.loads((CODE/'lifecycleFixtures.json').read_text());packed=json.loads((CODE/'lifecycleSchemaPool.json').read_text());registry={};cache={}
def index(v):
 if isinstance(v,dict):
  if '$id'in v:registry[v['$id']]=v
  for x in v.values():index(x)
 elif isinstance(v,list):
  for x in v:index(x)
def load(path):
 if path not in cache:cache[path]=json.loads((ROOT/path).read_text());index(cache[path])
 return cache[path]
def at(v,ptr):
 for p in ptr.split('/')[1:]:p=p.replace('~1','/').replace('~0','~');v=v[int(p)] if isinstance(v,list) else v[p]
 return v
load('docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/committed.objects.schema.json')
def expand(v,root=None):
 if isinstance(v,list):return[expand(x,root)for x in v]
 if not isinstance(v,dict):return v
 if '$id'in v:root=v
 if '$ref'in v:
  base,_,ptr=v['$ref'].partition('#');context=registry[base]if base else root;return{**expand(at(context,ptr),context),**{k:expand(x,root)for k,x in v.items()if k!='$ref'}}
 return{k:expand(x,root)for k,x in v.items()if k!='$defs'}
memo={}
def decode(v):
 if not isinstance(v,dict):return v
 assert list(v)==['$node'];n=v['$node']
 if n in memo:return memo[n]
 s=packed['pool'][n];o=[decode(x)for x in s] if isinstance(s,list) else {k:decode(x)for k,x in s.items()};memo[n]=o;return o
rows=[]
for f in fixtures.values():
 roots=packed['contractRoots'][f['lifecycle']['contractKey']];row={'key':f['key'],'branch':f['branch'],'av':f['baseKey'],'matches':{}}
 for role in ['B','R']:
  pin=f['lifecycle'][role+'pin'];assert hashlib.sha256((ROOT/pin['path']).read_bytes()).hexdigest()==pin['sha256'];raw=at(load(pin['path']),pin['pointer'])
  if 'branchIndex'in pin and pin['branchIndex'] is not None:raw=raw['oneOf'][pin['branchIndex']]
  original=expand(raw);runtime=decode(roots[role]);assert original==runtime,(f['key'],role);row['matches'][role]={'path':pin['path'],'pointer':pin['pointer'],'branchIndex':pin.get('branchIndex'),'originalFullExpandedEqualsRuntime':True}
 rows.append(row)
report={'scope':'从真实只读原B/R独立展开，逐值对runtime节点池；未以作者expanded副本代原源','caseCount':len(rows),'matchedSchemas':len(rows)*2,'rows':rows,'fingerprints':{str(x.relative_to(ROOT)):hashlib.sha256(x.read_bytes()).hexdigest()for x in [CODE/'lifecycleSchemaPool.json',CODE/'lifecycleFixtures.json']}}
(HERE/'27-ADM02最终原分支无损独立证据.json').write_text(json.dumps(report,ensure_ascii=False,indent=2));print('accurate source matches',len(rows),'cases',len(rows)*2,'B/R nodes')
