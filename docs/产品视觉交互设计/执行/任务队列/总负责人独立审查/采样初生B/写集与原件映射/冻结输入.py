from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q1/模块5/公共受理/MGT-008-采样集合初生B候选';O=Path(__file__).parent;load=lambda p:json.loads(p.read_bytes());sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();assert sha(P/'静态候选交审SHA.json')=='22b74216c21afb82f5adbb263d5c2ed7e9108af570c7d4ea2e7d93c425c69acf';paths=[P/'静态候选交审SHA.json'];diff=[]
for x in load(P/'静态候选交审SHA.json')['files']:
 p=P/x['path'];assert sha(p)==x['sha256'];paths.append(p)
for x in load(P/'写集与原R映射/准确来源与原节点.json')['pins']:
 p=R/x['path'];paths.append(p)
 if sha(p)!=x['sha256']:diff.append({'path':x['path'],'sealed':x['sha256'],'current':sha(p)})
paths+=[R/'docs/产品视觉交互设计/执行/任务队列/总负责人独立审查/Q1采样集合初生决议/04-根候选方向裁定.md'];paths=sorted(set(paths));rows=[{'path':str(p),'sha256':sha(p)}for p in paths];(O/'起点指纹.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');snap=O/'原字节';snap.mkdir(exist_ok=True)
for i,p in enumerate(paths):(snap/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
(O/'封包源差异仅观察.json').write_text(json.dumps({'differences':diff,'note':'management append delegated to other reviewer; current technical inputs frozen here, do not regenerate candidate'},ensure_ascii=False,indent=2)+'\n');print({'inputs':len(rows),'sealedCandidate47Match':True,'oldSourcePinDifferences':diff})
