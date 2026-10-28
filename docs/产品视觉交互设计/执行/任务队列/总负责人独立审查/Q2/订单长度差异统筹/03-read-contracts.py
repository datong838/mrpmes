from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');O=Path(__file__).parent;pins={};out=[]
def load(p):
 p=Path(p);p=p if p.is_absolute()else R/p;raw=p.read_bytes();pins[str(p.relative_to(R))]=hashlib.sha256(raw).hexdigest();return json.loads(raw)
mem=load('docs/project-memory/10-当前设计状态.json');pin=mem['candidate_product_read517'];s=load(pin['path']);assert pins[pin['path']]==pin['sha256'];i,page=next((i,p)for i,p in enumerate(s['pages'])if p['pageId']=='SAL-03');out.append({'source':{'path':pin['path'],'pointer':'/pages/'+str(i),'sha256':pins[pin['path']]},'node':page})
p='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/岗位583字段377外键一步自然粒度与全部使用表139比较.json';f=load(p);selected=[{'pointer':'/fields/'+str(i),'node':x}for i,x in enumerate(f['fields'])if x['pageId']=='SAL-03'];out.append({'source':{'path':p,'sha256':pins[p]},'fieldNodes':selected})
p='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json';d=load(p);reg={}
def scan(v,ptr=''):
 if isinstance(v,dict):
  if '$id'in v:reg.setdefault(v['$id'],ptr)
  for k,c in v.items():scan(c,ptr+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(v,list):
  for i,c in enumerate(v):scan(c,ptr+'/'+str(i))
scan(d)
def at(ptr):
 v=d
 for k in ptr.split('/')[1:]if ptr else[]:v=v[int(k)]if isinstance(v,list)else v[k.replace('~1','/').replace('~0','~')]
 return v
for role,uri in page['reads'].items():
 u,_,frag=uri.partition('#');ptr=reg[u]+frag;out.append({'role':role,'source':{'path':p,'pointer':ptr,'uri':uri,'sha256':pins[p]},'node':at(ptr)})
(O/'准确读取合同节点.json').open('x').write(json.dumps({'nodes':out,'pins':pins,'scope':'SAL03 selected read and 16 actual field bindings; read existence is not physical writer implementation'},ensure_ascii=False,indent=2));print(json.dumps({'sources':len(pins),'SAL03actualFields':len(selected),'customerOrderNoField':selected[0]},ensure_ascii=False))
