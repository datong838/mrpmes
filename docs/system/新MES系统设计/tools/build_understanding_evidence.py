# -*- coding: utf-8 -*-
"""只读静态证据复核；词法扫描不是SQL AST或人工全分支理解。"""
from pathlib import Path
import csv,json,re,hashlib,collections
R=Path(__file__).resolve().parents[1];C=R.parent/'旭德MES客户端解析/MES客户端解析';S=R.parents[1]/'dbmodule/旭德MES解析/MES数据库解析/源码导出';O=R/'原系统理解证据';O.mkdir(exist_ok=True)
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def write(n,rows):
 with (O/n).open('w',encoding='utf-8-sig',newline='') as f:w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def lex(s,mask_strings=False):
 a=list(s);i=0;state='code';depth=0
 while i<len(s):
  if state=='code':
   if s[i:i+2]=='--':a[i:i+2]='  ';i+=2;state='line';continue
   if s[i:i+2]=='/*':a[i:i+2]='  ';i+=2;state='block';depth=1;continue
   if s[i]=="'":
    if mask_strings:a[i]=' '
    i+=1;state='str';continue
  elif state=='line':
   if s[i]=='\n':state='code'
   else:a[i]=' '
  elif state=='block':
   if s[i:i+2]=='/*':a[i:i+2]='  ';i+=2;depth+=1;continue
   if s[i:i+2]=='*/':a[i:i+2]='  ';i+=2;depth-=1;state='code' if depth==0 else 'block';continue
   if s[i]!='\n':a[i]=' '
  elif state=='str':
   if s[i:i+2]=="''":
    if mask_strings:a[i:i+2]='  '
    i+=2;continue
   if s[i]=="'":state='code'
   if mask_strings and s[i]!='\n':a[i]=' '
  i+=1
 return ''.join(a)
a=read(R/'全波次设计附件/2872控件全量交互承接.csv');u=[x for x in a if x['交互类型']=='无文案上下文扩展'];j=json.loads((C/'窗体解析/form_controls.json').read_text(encoding='utf-8-sig'));out=[]
for x in u:
 cs=j[x['旧窗体']]['controls'];c=next(y for y in cs if y['name']==x['旧控件']);name=x['旧控件'];event=x['事件'];title=j[x['旧窗体']]['caption']
 if name in ['OK','Cancel']:status='A-资源级通用意图可确认';intent='确认/取消的资源命名；提交副作用仍待事件体';reason='此前把通用语义一并归未知，是阅读归类不足'
 elif re.search(r'choose|del|icolorcp',name,re.I):status='B-已有名称上下文待深入验证';intent=name+' / '+event;reason='已有选择/删除/交互线索，目标/过滤/写入须事件体确认'
 else:status='C-缺少事件实现或运行绑定';intent='仅可确认存在于'+title+'，不凭BitBtn编号推断动作';reason='资源无业务文案，现有包未含Delphi事件方法体'
 raw=(C/x['来源']).read_text(encoding='utf-8-sig').splitlines();ln=int(x['来源行']);line=raw[ln-1]
 near=[y.get('caption') or y.get('hint') for y in cs if y['name']!=name and y.get('caption') and isinstance(y.get('top'),int) and isinstance(c.get('top'),int) and abs(y['top']-c['top'])<=25][:6]
 out.append({'候选ID':x['候选ID'],'窗体':x['旧窗体'],'标题':title,'控件':name,'类':c['class'],'事件':event,'原资源文案':c['caption'],'原提示':c['hint'],'源行':x['来源']+':'+str(ln),'当前证据':line,'同窗体邻近文案线索':' | '.join(near),'判定':status,'可解释部分':intent,'不足原因':reason,'补证方式':'优先已有事件源码/离线窗体截图与操作说明；关键副作用再用隔离测试调用记录','行为确认':'未确认'})
write('224无文案动作逐项复核.csv',out)
manual=json.loads((O/'人工深入阅读记录.json').read_text()) if (O/'人工深入阅读记录.json').exists() else {}
files=sorted([p for folder in ['存储过程','视图','函数'] for p in (S/folder).glob('*.sql')]);inventory=[];branches=[];calls=[];txn=[]
for p in files:
 raw=p.read_text(encoding='utf-8-sig');active=lex(raw);masked=lex(raw,True);lines=active.splitlines();obj=p.stem;kind=p.parent.name
 callcount=0
 for m in re.finditer(r'\bEXEC(?:UTE)?\s+(?:@\w+\s*=\s*)?((?:\[?\w+\]?\s*\.\s*){0,2}\[?\w+\]?|@\w+|\()',masked,re.I):
  target=re.sub(r'[\[\]\s]','',m.group(1))
  if target.lower()=='as':continue # EXECUTE AS是身份上下文，不是过程调用
  line=masked[:m.start()].count('\n')+1
  calls.append({'调用方':obj,'目标':target,'来源行':line,'性质':'动态调用待运行解析' if target.startswith(('@','(')) else '静态有效EXEC，条件/失败仍须人工理解','来源':str(p),'有效片段':lines[line-1].strip()});callcount+=1
 for i,line in enumerate(lines,1):
  if re.search(r'\bIF\b|\bELSE\b|\bCASE\b|\bWHEN\b',lex(line,True),re.I):branches.append({'对象':obj,'类别':kind,'来源行':i,'条件片段':line.strip(),'人工业务确认':'未逐项签认；静态定位不是完整控制流','来源':str(p)})
  if re.search(r'\bBEGIN\s+(?:DISTRIBUTED\s+)?TRAN(?:SACTION)?\b|\bCOMMIT\b|\bROLLBACK\b|@@TRANCOUNT|XACT_ABORT|XACT_STATE',lex(line,True),re.I):txn.append({'对象':obj,'来源行':i,'有效片段':line.strip(),'来源':str(p)})
 inventory.append({'对象':obj,'类型':kind,'行数':len(raw.splitlines()),'SHA256':hashlib.sha256(p.read_bytes()).hexdigest(),'静态调用处':callcount,'条件行数':sum(x['对象']==obj for x in branches),'显式事务线索行数':sum(x['对象']==obj for x in txn),'处理范围':'注释/字符串感知的全文件词法复核','人工理解状态':manual[str(p)]['阅读范围'] if str(p) in manual and manual[str(p)]['SHA256']==hashlib.sha256(p.read_bytes()).hexdigest() else '尚未登记完整正文人工理解；不能以词法扫描替代','源文件':str(p)})
write('179源码对象复核目录.csv',inventory);write('源码条件分支定位.csv',branches);write('有效EXEC调用位置.csv',calls)
if txn:write('显式事务线索.csv',txn)
else:write('显式事务线索.csv',[{'对象':'全量扫描','来源行':'','有效片段':'未发现上述显式事务关键字；不能证明不存在客户端外层事务','来源':str(S)}])
old=read(C/'对齐分析/object_calls_object.csv');newpairs={(x['调用方'].removeprefix('dbo.'),x['目标'].split('.')[-1]) for x in calls if not x['目标'].startswith(('@','('))};diff=[]
counts=collections.Counter((x['调用方'].removeprefix('dbo.'),x['目标'].split('.')[-1]) for x in calls)
for x in old:diff.append({'当前有效调用处':counts[(x['caller'],x['callee'])],'原caller':x['caller'],'原callee':x['callee'],'原hits':x['hits'],'去注释后保留':'是' if (x['caller'],x['callee']) in newpairs else '否，原行需核对注释/解析边界','说明':'不改变原CSV，仅复核有效调用存在；不是运行采用证明'})
write('原13调用边复核.csv',diff)
summary={'client_files':len([p for p in C.rglob('*') if p.is_file()]),'sql_objects':len(files),'sql_types':dict(collections.Counter(x['类型'] for x in inventory)),'source_lines':sum(x['行数'] for x in inventory),'unlabeled224_types':dict(collections.Counter(x['判定'] for x in out)),'forms_with_unlabeled':len({x['窗体'] for x in out}),'effective_exec_occurrences':len(calls),'effective_exec_edges':len(newpairs),'original_edges':len(old),'original_edges_removed':sum(x['去注释后保留']!='是' for x in diff),'condition_lines':len(branches),'explicit_transaction_lines':len(txn),'pas_dpr_cpp_files':len([p for p in C.rglob('*') if p.suffix.lower() in ['.pas','.dpr','.cpp']]),'manual_fulltext_objects':sum(str(p) in manual and manual[str(p)]['SHA256']==hashlib.sha256(p.read_bytes()).hexdigest() for p in files),'business_understanding_complete':False,'runtime_verified':False}
(O/'理解证据统计.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n');print(json.dumps(summary,ensure_ascii=False,indent=2))
