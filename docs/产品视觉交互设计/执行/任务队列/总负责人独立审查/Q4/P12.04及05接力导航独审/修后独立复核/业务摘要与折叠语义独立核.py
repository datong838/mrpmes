from pathlib import Path
from html.parser import HTMLParser
import json,hashlib
ROOT=Path.cwd();OUT=Path(__file__).resolve().parent
pins=json.loads((OUT/'源码审前指纹.json').read_text())['files']
for p in pins:assert hashlib.sha256((ROOT/p['path']).read_bytes()).hexdigest()==p['sha256'],'源码变化停止'
class Parse(HTMLParser):
 def __init__(self):super().__init__();self.stack=[];self.visible=[];self.pres=[];self.cards=0
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if tag in ['meta','link','br','hr','input','img','source','wbr','area','base','embed','param','track','col']:return
  node=(tag,a)
  in_card=any('buy-guide-card' in n[1].get('class','').split() for n in self.stack)
  if 'buy-guide-card' in a.get('class','').split():self.cards+=1
  if tag=='pre' and in_card:self.pres.append({'closedDetailsAncestor':any(t=='details' and 'open' not in d for t,d in self.stack)})
  self.stack.append(node)
 def handle_endtag(self,tag):
  for i in range(len(self.stack)-1,-1,-1):
   if self.stack[i][0]==tag:self.stack=self.stack[:i];break
 def handle_data(self,data):
  if any('buy-guide-card' in a.get('class','').split() for t,a in self.stack) and not any(t=='details' and 'open' not in a for t,a in self.stack):self.visible.append(data)
html=(OUT/'P12.05缺价真实Provider首证.html').read_text();p=Parse();p.feed(html);text=' '.join(p.visible)
assert p.cards==1
for key in ['本次任务','下一责任','尚差什么','完成须取得','本次截点','办理入口','尚未发出 / 尚未接收 / 无业务效力']:assert key in text,key
assert len(p.pres)==1 and all(x['closedDetailsAncestor'] for x in p.pres)
assert 'issued' not in text and 'businessEffect' not in text and 'accepted' not in text
assert 'href="#warehouse"' in html
result={'scope':'实际同bundle Provider SSR产物的HTML语义；JSON仍存在DOM源码但在默认未open的details内，不是浏览器CSS/焦点/可见性实点。','businessVisibleText':text,'technicalPre':p.pres,'exactlyOneHandoffCard':p.cards,'warehouseNavigation':'#warehouse','receiptPriceIntentImplemented':False,'passed':True}
(OUT/'业务摘要与折叠语义独立结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print('summary fields / closed technical details: PASS; warehouse intent still not implemented')
