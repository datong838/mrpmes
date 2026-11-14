import json,hashlib
from pathlib import Path
root=Path('/Users/ddt/work/projects/aiagent/mrpmes');out=Path(__file__).parent;d=json.loads((out/'02-七入口完整B_R_event与五角色节点.json').read_text());index={};cache={}
def walk(n,path,ptr):
 if isinstance(n,dict):
  if '$id'in n:index[n['$id']]=(path,ptr,n)
  for k,v in n.items():walk(v,path,ptr+'/'+k.replace('~','~0').replace('/','~1'))
 elif isinstance(n,list):
  for i,v in enumerate(n):walk(v,path,ptr+'/'+str(i))
paths={v['path'] for e in d['entries'] for v in e['nodes'].values()};committed='docs/system/新MES系统设计/全波次设计附件/U25整轮审查/bind464/contracts/committed.objects.schema.json';paths.add(committed)
for path in paths:
 raw=(root/path).read_bytes();cache[path]=json.loads(raw);walk(cache[path],path,'')
def get(uri):
 if uri in index:return index[uri]
 base,frag=uri.split('#',1);path,_,n=index[base]
 for k in frag.strip('/').split('/'):n=n[int(k)] if isinstance(n,list) else n[k]
 return path,frag,n
requests=[]
for e in d['entries']:
 av=e['entry']['actionVariantKey'];requests.append('urn:mrpmes:envelope428:domain-response-'+av)
 if e['index'] in [33,36,37]:
  for role in ['effect','result']:requests.append('urn:mrpmes:event502:adopted-design#/$defs/'+role+'-'+av)
nodes={u:{'path':get(u)[0],'pointer':get(u)[1],'node':get(u)[2]} for u in requests}
(out/'06-结果及事件effect完整引用节点.json').write_text(json.dumps(nodes,ensure_ascii=False,indent=2))
for u,n in nodes.items():print(u,json.dumps(n['node'],ensure_ascii=False,separators=(',',':')))
# Root union is an index only, not a claim to read all847 row codecs.
comm=cache[committed];selected={k:comm['$defs'][k] for k in ['domain_draft','domain_draft_revision','draft_conversion','report_dataset_revision','report_definition_revision']}
(out/'07-bind464相关五表原codec节点.json').write_text(json.dumps({'sourcePath':committed,'sourceSHA':hashlib.sha256((root/committed).read_bytes()).hexdigest(),'rootUnionIndexOnly':True,'nodes':selected},ensure_ascii=False,indent=2))
