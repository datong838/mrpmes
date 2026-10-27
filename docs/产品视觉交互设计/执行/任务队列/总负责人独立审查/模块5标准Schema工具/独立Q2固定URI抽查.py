from pathlib import Path
import hashlib,json
from jsonschema import validators,FormatChecker
from referencing import Registry,Resource
from referencing.jsonschema import specification_with
ROOT=Path.cwd();OUT=Path(__file__).resolve().parent;C=ROOT/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/Q1-INTAKE-Q2-COMPOSE-001/完整候选';j=json.loads((C/'完整ref注册与边.json').read_text());sourcepins=json.loads((C/'冻结原源.json').read_text())['pins'];cache={};formats=FormatChecker(formats=['uuid','date','date-time']);attempts=[]
def deny(uri):attempts.append(uri);raise RuntimeError('implicit retrieval denied')
def ptr(n,p):
 for k in p.split('/')[1:]:k=k.replace('~1','/').replace('~0','~');n=n[int(k)]if isinstance(n,list)else n[k]
 return n

def doc(path):
 if path not in cache:
  p=C/path[len('@candidate/'):]if path.startswith('@candidate/')else ROOT/path;raw=p.read_bytes();h=hashlib.sha256(raw).hexdigest()
  if not path.startswith('@candidate/'):assert h==sourcepins[path]
  cache[path]=(p,h,json.loads(raw))
 return cache[path][2]
reg=Registry(retrieve=deny);dialects={};ids=[]
for row in j['resources']:
 pin=row['pin'];d=doc(pin['path']);assert cache[pin['path']][1]==pin['sha256'];node=ptr(d,pin['pointer']);assert node['$id']==row['uri'];part=d;uri=part.get('$schema');
 for k in pin['pointer'].split('/')[1:]:k=k.replace('~1','/').replace('~0','~');part=part[int(k)]if isinstance(part,list)else part[k];uri=part.get('$schema',uri)if isinstance(part,dict)else uri
 assert uri and validators.validator_for({'$schema':uri},default=None);dialects[row['uri']]=uri;reg=reg.with_resource(row['uri'],Resource(node,specification_with(uri)));ids.append(row['uri'])
# Independently pick spread-out original edges, not just copy author fixture counts.
positions=sorted(set([0,1,2,len(j['edges'])-1]+[i*len(j['edges'])//15 for i in range(15)]));edges=[]
for i in positions:
 edge=j['edges'][i];assert ptr(doc(edge['from']['path']),edge['from']['pointer'])==edge['ref'];actual=reg.resolver(edge['baseResourceId']).lookup(edge['ref']).contents;expected=ptr(doc(edge['to']['path']),edge['to']['pointer']);assert json.dumps(actual,sort_keys=True)==json.dumps(expected,sort_keys=True);edges.append({'index':i,'ref':edge['ref'],'baseResourceId':edge['baseResourceId'],'to':edge['to']})
# Explicit registry omission and wrong-resource non-empty pointer are hard failures, never retrieval fallback.
failed=False
try:Registry(retrieve=deny).resolver().lookup(j['edges'][0]['ref'])
except Exception:failed=True
assert failed
stable=all(hashlib.sha256(p.read_bytes()).hexdigest()==h for p,h,d in cache.values());assert stable
out={'scope':'Q2 frozen URI/resource/original pin finite independent audit, not 12 author examples or business compose validation.','resourceIdsVerified':len(ids),'sampledActualEdges':len(edges),'edges':edges,'dialects':sorted(set(dialects.values())),'implicitRetrievalDenied':failed,'lookupWithoutImplicitRetrieve':not any(x for x in attempts[:-1]),'readFiles':len(cache),'stable':stable,'sourcePins':[{'path':path,'sha256':h}for path,(p,h,d)in cache.items()]};(OUT/'独立Q2固定URI结果.json').write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n');print(json.dumps({'resources':len(ids),'actualSampledEdges':len(edges),'stable':stable}))
