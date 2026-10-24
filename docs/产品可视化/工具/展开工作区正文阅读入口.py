#!/usr/bin/env python3
"""Link existing prose to workspaces; folder association is navigation, not semantic adoption."""
from pathlib import Path
import csv,json,hashlib
r=Path(__file__).resolve().parents[3];v=r/'docs/产品可视化'
product=json.loads((v/'原型/public/data/product.json').read_text())
coverage=json.loads((v/'数据/细粒度覆盖台账.json').read_text())
with (r/'docs/project-memory/04-文档注册表.csv').open(encoding='utf-8-sig',newline='') as f:
 ids={x['项目相对路径']:x['doc_id'] for x in csv.DictReader(f)}
def ref(path,kind,scope):
 p=r/path
 assert p.is_file() and path in ids,path
 return {'path':path,'docId':ids[path],'title':p.stem,'kind':kind,'scope':scope,
 'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
rows={}
for page in product['pages']:
 w=next(x for x in coverage['workspaces'] if x['id']==page['pageId'])
 ownPaths=[p for p in w.get('prototypeEvidence',[]) if p.endswith('.md')]
 explicit=w.get('objectDetailReview',{}).get('document')
 if explicit:ownPaths.append(explicit)
 ownPaths=[p for p in dict.fromkeys(ownPaths) if Path(p).name!='业务阅读路径审查与正文入口说明.md']
 assert ownPaths,page['pageId']
 links=[ref(p,'本页已登记可视化说明','本页或所属域已制作范围、实际读源及未决；完整对象仍待核') for p in ownPaths]
 parents=sorted({str(Path(x['source']['path']).parent) for x in page['selectedActions']})
 for parent in parents:
  for p in sorted((r/parent).glob('*.md')):
   path=p.relative_to(r).as_posix()
   links.append(ref(path,'准确采用目录的同目录正文','机器定位的同目录说明；不是本页全部条目已读或已实现证明'))
 rows[page['pageId']]={'title':page['name'],'referencePath':page['pageSource']['path'],
 'referencePointer':page['pageSource'].get('pointer'),'links':links}
result={'revision':'VIS-0001','kind':'正文阅读导航，不改变现行采用选择或阅读状态','pages':rows}
text=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
(v/'数据/工作区正文阅读入口.json').write_text(text)
(v/'原型/src/workspace-reading-index.json').write_text(text)
print('workspaces',len(rows),'readingLinks',sum(len(x['links']) for x in rows.values()))
