#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""来源与排版完整性核查，不能替代旧业务运行验证。"""
from pathlib import Path
from html.parser import HTMLParser
import re,json,hashlib
D=Path(__file__).resolve().parent;R=D.parents[2];md=(D/'旧旭德MES全面评估.md').read_text();page=(D/'旧旭德MES全面评估.html').read_text();manifest=json.loads((D/'评估取证与阅读范围.json').read_text());proof=json.loads((D/'阅读版一致性核查.json').read_text())
class Reader(HTMLParser):
 def __init__(self):super().__init__();self.ids=[];self.refs=[];self.text=[]
 def handle_starttag(self,t,attrs):
  a=dict(attrs)
  if a.get('id'):self.ids.append(a['id'])
  if t=='a' and a.get('href','').startswith('#'):self.refs.append(a['href'][1:])
 def handle_data(self,d):self.text.append(d)
p=Reader();p.feed(page)
assert len(p.ids)==len(set(p.ids));assert all(k in p.ids for k in p.refs)
assert all(hashlib.sha256((R/x['path']).read_bytes()).hexdigest()==x['sha256'] for x in manifest['sources'])
assert proof['sourceSha256']==hashlib.sha256((D/'旧旭德MES全面评估.md').read_bytes()).hexdigest()
assert proof['htmlSha256']==hashlib.sha256(page.encode()).hexdigest()
items=set(re.findall(r'(?:^\|\s*|^###\s+)([A-Z]+-\d{2})(?=[\s｜\[])',md,re.M));assert len(items)>100
assert not re.search(r'https?://(?:\d{1,3}\.){3}\d',md)
assert 'validCode=' not in md and not re.search(r'(?:password|pwd)\s*=',md,re.I)
assert all(x in ''.join(p.text) for x in ['SAL-06','QLT-06','STO-05','MOLD-05','FIN-06','HEDGE-01','OPS-06','AI-03','MST-03'])
result={'revision':'OLD-REVIEW-0001','passed':True,'numberedReviewItems':len(items),'chapters':page.count('class="report-section"'),'sources':len(manifest['sources']),'internalAnchors':len(p.refs),'sourceFingerprintMatches':True,'sensitiveValuePatternsCopied':False,'completeContent':True,'scope':'来源指纹、全章节/编号、内部引用及敏感值模式；不把待核事项计作已证缺陷，非产品或SQL运行'}
(D/'文档结构核查.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False))
