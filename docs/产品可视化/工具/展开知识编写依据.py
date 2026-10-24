"""将11域已读编写清单逐条保真展开；草稿目录不充企业文章。"""
import json,hashlib,re
from pathlib import Path
ROOT=Path(__file__).resolve().parents[3];V=ROOT/'docs/产品可视化';folder=ROOT/'docs/system/新MES系统设计/Wiki知识设计'
rows=[]
for p in sorted(folder.glob('KB-D*.md')):
 text=p.read_text();identity=re.search(r'KB-D\d+',p.name)[0]
 sections=[{'title':line[2:].split('：',1)[0],'content':line[2:].split('：',1)[1]} for line in text.splitlines() if line.startswith('- ') and '：' in line]
 rows.append({'libraryId':identity,'status':'结构设计，内容待编辑/企业批准','responsibility':next(x for x in text.splitlines() if x.startswith('责任：')),'sections':sections,'source':{'path':p.relative_to(ROOT).as_posix(),'sha256':hashlib.sha256(p.read_bytes()).hexdigest()},'lastParagraph':text.strip().split('\n')[-1]})
assert len(rows)==11 and all(len(x['sections'])==6 for x in rows)
out={'revision':'VIS-0001','kind':'原编写清单逐条保真，不是已批准企业文章','domains':rows}
for p in [V/'数据/知识编写依据.json',V/'原型/src/knowledge-sources.json']:p.write_text(json.dumps(out,ensure_ascii=False,indent=2)+'\n')
print('domain outlines',len(rows),'source sections',sum(len(x['sections']) for x in rows))
