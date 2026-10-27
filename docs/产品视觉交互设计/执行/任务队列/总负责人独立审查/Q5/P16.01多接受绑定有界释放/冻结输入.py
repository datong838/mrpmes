from pathlib import Path
import json,hashlib
R=Path('/Users/ddt/work/projects/aiagent/mrpmes');P=R/'docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/06-多接受绑定与有界释放';O=Path(__file__).parent;D=R/'docs/产品视觉交互设计/交互原型/src/domains/salesSettlement';sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
paths=[p for p in P.rglob('*')if p.is_file()and p.suffix!='.png'];paths+=[D/n for n in ['acceptanceCase.mjs','serviceCase.mjs','AcceptanceCasePanel.jsx','sourcePreparation.mjs','sourceEligibility.mjs']]
paths += [R/'docs/system/新MES系统设计/114-U21订单商业条款与客户报价采纳部分撤销详细设计.md',R/'docs/system/新MES系统设计/115-U21结算价税与客户采纳分量来源分配及释放详细设计.md',R/'docs/dbmodule/新MES数据库模型方案/模型整合工作稿/对象目录商品161联合精简候选516/model-proposal.json']
for p in P.glob('*.json'):
 d=json.loads(p.read_bytes())
 if isinstance(d,dict):
  for x in d.get('sources',[]):
   if isinstance(x,dict)and'path'in x and(R/x['path']).is_file():paths.append(R/x['path'])
paths=sorted(set(paths));rows=[{'path':str(p),'sha256':sha(p)}for p in paths];(O/'起点指纹.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2)+'\n');s=O/'截点原字节';s.mkdir(exist_ok=True)
for i,p in enumerate(paths):(s/f'{i:03}-{p.name}').write_bytes(p.read_bytes())
manifest={}
for branch,mf in [('order4','候选最终SHA.json'),('service1','接活前离线最终SHA.json')]:
 d=json.loads((P/'离线候选'/branch/mf).read_bytes());manifest[branch]=[{'file':n,'matches':sha(P/'离线候选'/branch/n)==h}for n,h in d.items()];assert all(x['matches']for x in manifest[branch])
(O/'离线manifest实核.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n');print({'inputs':len(rows),'live':{n:sha(D/n)for n in ['acceptanceCase.mjs','serviceCase.mjs','AcceptanceCasePanel.jsx']},'offlineManifestsMatch':True})
