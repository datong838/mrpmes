from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/08-接受报价首次来源确认';O=Path(__file__).parent;paths=[p for p in P.rglob('*')if p.is_file()and p.suffix!='.png'];sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for x in json.loads((P/'接活源码与证据截点.json').read_bytes())['sources']:
 p=R/x['path'];assert sha(p)==x['sha256'];paths.append(p);snap=P/'本阶段接活源码'/(p.name+'.snapshot.txt');assert snap.read_bytes()==p.read_bytes()
for p in P.glob('*.json'):
 d=json.loads(p.read_bytes())
 if isinstance(d,dict):
  if 'path'in d and(R/d['path']).is_file():paths.append(R/d['path'])
  for x in d.get('sources',[]):
   if isinstance(x,dict)and'path'in x and(R/x['path']).is_file():paths.append(R/x['path'])
paths=sorted(set(paths));rows=[{'path':str(p),'sha256':sha(p)}for p in paths];(O/'起点指纹.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');snap=O/'截点原字节';snap.mkdir(exist_ok=True)
for i,p in enumerate(paths):(snap/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
print({'inputs':len(rows),'sevenStageSourcesMatch':True})
