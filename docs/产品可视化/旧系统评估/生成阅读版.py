#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""本报告Markdown子集的完整静态阅读版；不截正文、不加载外部库。"""
from pathlib import Path
import re,html,csv,json,hashlib
D=Path(__file__).resolve().parent;R=D.parents[2];source=D/'旧旭德MES全面评估.md';text=source.read_text()
registry={}
with (R/'docs/project-memory/04-文档注册表.csv').open(encoding='utf-8-sig') as f:
 for row in csv.DictReader(f):registry[row['项目相对路径']]=row['doc_id']
def inline(s):
 tokens=[]
 def hold(t):tokens.append(t);return '\x00'+str(len(tokens)-1)+'\x00'
 s=re.sub(r'`([^`]+)`',lambda m:hold('<code>'+html.escape(m[1])+'</code>'),s)
 def link(m):
  label,url=m[1],m[2]
  if not url.startswith('#'):
   candidate=(D/url.split('#')[0]).resolve()
   try:key=str(candidate.relative_to(R))
   except ValueError:key=''
   if key in registry and candidate.suffix=='.md':url='../../新MES方案导航.html#doc='+registry[key]
  return hold('<a href="'+html.escape(url,quote=True)+'">'+html.escape(label)+'</a>')
 s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',link,s);s=html.escape(s)
 s=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s)
 s=re.sub(r'\x00(\d+)\x00',lambda m:tokens[int(m[1])],s)
 return s
seen={};toc=[]
def heading(level,title):
 base=re.sub(r'[^\w\u4e00-\u9fff]+','-',title).strip('-').lower();n=seen.get(base,0);seen[base]=n+1;key=base+('-'+str(n) if n else '')
 if level==2:toc.append((key,title))
 return f'<h{level} id="{key}">{inline(title)}</h{level}>',key
lines=text.splitlines();parts=[];i=0
while i<len(lines):
 line=lines[i]
 if not line.strip():i+=1;continue
 h=re.match(r'^(#{1,6}) (.+)',line)
 if h:
  level=len(h[1]);title=h[2];markup,key=heading(level,title)
  if level==2:
   if any(x.startswith('<details class="report-section') for x in parts):parts.append('</div></details>')
   opened='' if title in ['原始证据索引','分路实际阅读清单（本次范围）'] else ' open'
   parts.append(f'<details class="report-section"{opened}><summary>{markup}</summary><div class="section-body">')
  else:parts.append(markup)
  i+=1;continue
 if line.startswith('|'):
  rows=[]
  while i<len(lines) and lines[i].startswith('|'):
   cells=lines[i].strip().strip('|').split('|');i+=1
   if all(re.fullmatch(r'\s*:?-+:?\s*',c) for c in cells):continue
   rows.append(cells)
  parts.append('<div class="table-scroll" tabindex="0" aria-label="详细对照表，可横向滚动"><table>')
  for j,cells in enumerate(rows):
   tag='th' if j==0 else 'td';parts.append('<tr>'+''.join('<'+tag+'>'+inline(c.strip())+'</'+tag+'>' for c in cells)+'</tr>')
  parts.append('</table></div>');continue
 if re.match(r'^[-*] |^\d+\. ',line):
  ordered=bool(re.match(r'^\d+\. ',line));tag='ol' if ordered else 'ul';parts.append('<'+tag+'>')
  while i<len(lines) and re.match(r'^[-*] |^\d+\. ',lines[i]):parts.append('<li>'+inline(re.sub(r'^[-*] |^\d+\. ','',lines[i]))+'</li>');i+=1
  parts.append('</'+tag+'>');continue
 paragraph=[line];i+=1
 while i<len(lines) and lines[i].strip() and not re.match(r'^#{1,6} |^\||^[-*] |^\d+\. ',lines[i]):paragraph.append(lines[i]);i+=1
 parts.append('<p>'+inline(' '.join(paragraph))+'</p>')
parts.append('</div></details>')
css='''*{box-sizing:border-box}html{scroll-behavior:auto;scroll-padding-top:90px}body{margin:0;background:#f3f5f9;color:#26364c;font:15px/1.9 -apple-system,BlinkMacSystemFont,"PingFang SC","Microsoft YaHei",sans-serif}header{position:sticky;top:0;z-index:3;background:#17273f;color:white;padding:13px 24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap}header strong{font-size:17px}header small{color:#b9cce2}header input{padding:10px 13px;border-radius:7px;border:1px solid #8092aa;width:min(360px,80vw);font:inherit;margin-left:auto}header button{padding:9px 12px;border:1px solid #7287a4;background:transparent;color:white;border-radius:7px;cursor:pointer}.layout{display:grid;grid-template-columns:265px minmax(0,1fr);max-width:1560px;margin:auto}nav{position:sticky;top:90px;height:calc(100vh - 100px);overflow:auto;padding:24px 18px;font-size:12px}nav a{display:block;padding:7px 9px;border-left:2px solid #d8e1ec;color:#4a607f;line-height:1.6}a{color:#315faf;text-decoration:none}a:hover{text-decoration:underline}main{min-width:0;max-width:1120px;padding:30px 35px 80px}h1{font-size:30px;line-height:1.5;color:#182a42;margin:0 0 15px}h2{font-size:20px;margin:0;color:#1e3b5c;line-height:1.7}h3{font-size:16px;margin:28px 0 12px;color:#23456a;line-height:1.8;border-left:4px solid #86a5c7;padding-left:12px}p{margin:0 0 15px;overflow-wrap:anywhere}.report-section{background:white;border:1px solid #dce4ef;border-radius:11px;margin:23px 0;overflow:hidden}.report-section>summary{padding:18px 21px;cursor:pointer;background:#f8fafd;display:list-item;list-style-position:inside}.report-section>summary h2{display:inline}.section-body{padding:20px 23px 8px}.table-scroll{overflow:auto;max-width:100%;margin:18px 0 24px;border:1px solid #dce4ef;border-radius:8px}table{border-collapse:collapse;min-width:690px;width:100%;font-size:13px;text-align:left;line-height:1.9}th{background:#edf2f8;padding:11px 13px;color:#344f70}td{border-top:1px solid #e2e9f1;vertical-align:top;padding:12px 13px}td:first-child{min-width:105px}code{font-size:12px;background:#f1f5f9;border-radius:4px;padding:2px 5px;overflow-wrap:anywhere}li{padding:4px 0;overflow-wrap:anywhere}ul,ol{padding-left:24px}#search-state{font-size:11px;color:#bad0e8}.note{background:#e8eef7;padding:15px 18px;border-radius:9px;font-size:13px;margin:20px 0}[hidden]{display:none!important}@media(max-width:800px){html{scroll-padding-top:185px}.layout{display:block}nav{position:static;height:auto;max-height:240px;padding:15px 19px;border-bottom:1px solid #dce4ef}main{padding:25px 14px 60px}.section-body{padding:17px 14px 5px}header{padding:12px 16px;gap:9px}header input{width:100%;margin:0}h1{font-size:24px}h2{font-size:18px}table{font-size:13px}.report-section>summary{padding:15px}}@media print{header,nav{display:none}.layout{display:block}main{max-width:none;padding:0}.report-section{break-inside:auto;border:0}.section-body{padding:0}h2,h3{break-after:avoid}table{min-width:0;font-size:10px}body{background:white;font-size:11px}.table-scroll{overflow:visible}}'''
script='''const sections=[...document.querySelectorAll('.report-section')];document.querySelector('#search').addEventListener('input',e=>{const q=e.target.value.trim().toLowerCase();let count=0;for(const s of sections){const hit=!q||s.textContent.toLowerCase().includes(q);s.hidden=!hit;if(q&&hit)s.open=true;if(hit)count++}document.querySelector('#search-state').textContent=q?count+'个章节匹配':'完整正文 · 无截断'});document.querySelector('#expand').onclick=()=>{for(const s of sections)s.open=true};document.querySelector('#collapse').onclick=()=>{for(const s of sections)s.open=false};document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;const target=document.getElementById(decodeURIComponent(a.hash.slice(1)));if(target)for(let p=target.parentElement;p;p=p.parentElement)if(p.tagName==='DETAILS'){p.open=true;p.hidden=false}});window.addEventListener('beforeprint',()=>{for(const s of sections){s.open=true;s.hidden=false}});'''
nav=''.join(f'<a href="#{key}">{html.escape(title)}</a>' for key,title in toc)
page='<!doctype html><html lang="zh-CN"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>旧旭德MES全面评估 · 完整阅读版</title><style>'+css+'</style><header><strong>旧MES全面评估</strong><small>2026-10-25 · A事实 / B局限 / C待核</small><input id="search" aria-label="搜索评估章节" placeholder="搜索模块、问题或证据编号"><button id="expand">全部展开</button><button id="collapse">全部收起</button><span id="search-state">完整正文 · 无截断</span></header><div class="layout"><nav aria-label="评估目录">'+nav+'</nav><main><p class="note">完整阅读版与同目录Markdown正文同源。C项不属于已确认缺陷；源码事实不等于现网事故。表格可局部横滚，章节可折叠。</p>'+''.join(parts)+'</main></div><script>'+script+'</script></html>'
(D/'旧旭德MES全面评估.html').write_text(page)
proof={'revision':'OLD-REVIEW-0001','sourceSha256':hashlib.sha256(source.read_bytes()).hexdigest(),'htmlSha256':hashlib.sha256(page.encode()).hexdigest(),'markdownCharacters':len(text),'chapterCount':len(toc),'sourceTruncated':False,'renderer':'仅本报告使用的标题/段落/列表/表格/链接/粗体/行内代码子集；HTML正文先转义，无外部脚本','sourceManifest':'评估取证与阅读范围.json'}
(D/'阅读版一致性核查.json').write_text(json.dumps(proof,ensure_ascii=False,indent=2)+'\n');print(json.dumps(proof,ensure_ascii=False))
