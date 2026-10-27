from pathlib import Path
import re,json,hashlib
P=Path('/Users/ddt/work/projects/aiagent/mrpmes/docs/产品视觉交互设计/执行/任务队列/Q5/P16.01/08-接受报价首次来源确认/实际浏览器');O=Path(__file__).parent;report=[]
for raw,existing,dom in [('07-首批只读原结果AX.txt','19-首批只读AX原文提取.json',None),('09-同价两批完成AX.txt','20-同价两批AX原文提取.json','17-同价两批DOM原文无损.json'),('11-异价二批notfound保未知AX.txt','21-异价未知AX原文提取.json','18-异价二批DOM原文无损.json')]:
 text=(P/raw).read_text();blocks=[]
 for m in re.finditer(r'^\s*\d+ text (?=[\{\[])',text,re.M):
  value,end=json.JSONDecoder().raw_decode(text[m.end():]);blocks.append(value)
 attempts=[x for x in blocks if isinstance(x,dict)and'key'in x and'business'in x];current=[x for x in blocks if isinstance(x,dict)and'kind'in x and'sources'in x];assert len(current)==1;obj={'attempts':attempts,'current':current[0]};assert obj==json.loads((P/existing).read_bytes());assert '[MaxDepth]'not in json.dumps(obj)
 if dom:assert obj==json.loads((P/dom).read_bytes())
 (O/('独立提取-'+existing)).write_text(json.dumps(obj,ensure_ascii=False,indent=2)+'\n');report.append({'rawAX':raw,'rawSha256':hashlib.sha256((P/raw).read_bytes()).hexdigest(),'completeJsonBlocks':len(blocks),'matchesSavedExtract':True,'matchesDOM':bool(dom),'attempts':len(attempts)})
(O/'独立AX无损提取结果.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n');print({'rawAXExtracts':len(report),'allMatch':True})
