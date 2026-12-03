#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Refresh the local MES document navigation artifact. No product services or DB access."""
from pathlib import Path
import argparse,csv,hashlib,json,re,urllib.parse,collections,datetime,sys
P=Path(__file__).resolve().parents[2];D=P/'docs';E=Path(__file__).resolve().parent
R=D/'system/新MES系统设计';N=D/'dbmodule/新MES数据库模型方案';M=D/'project-memory'
OUTPUT=D/'新MES方案导航.html';REG=E/'稳定节点ID.json';DATA=E/'文档图谱数据.json';REPORT=E/'导航核查记录.json'
ORIGINS=E/'原文快照来源映射.json'
ARCHIVE_ORIGINS=json.loads(ORIGINS.read_text()).get('entries',{})if ORIGINS.exists()else{}
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def csvrows(p):
 with p.open(encoding='utf-8-sig')as f:return list(csv.DictReader(f))
def dump(p,v):p.write_text(json.dumps(v,ensure_ascii=False,indent=2)+'\n')
def slug(s):return hashlib.sha256(s.encode()).hexdigest()[:14]
GROUPS=[('product','产品原型与业务读图','先看端面、对象详情和业务链，再追溯准确方案','#168d96'),('overview','总体方案与阅读顺序','从产品范围、总架构和波次计划开始','#446be7'),('domains','各业务域与岗位','按业务职责找到领域首稿与详细方案','#009d85'),('platform','平台、AI与横向设计','端云、接口、规则、报表和知识能力','#9262d8'),('database','数据库模型与字段关系','新库总设计、域字段、约束及演进','#d49025'),('assurance','评审、验收与系统过渡','一致性、真实案例、并行和有序下线','#d46377'),('reference','原MES参考与理解资料','旧客户端、数据库和流程依据','#758795'),('memory','项目记忆与文档管理','当前状态、决定、关系与接续机制','#55758c'),('history','历史版本与派生资料','保留原时点，不自动当作现行入口','#8b8d99')]
TOPICS=[('sales','销售、客户与订单',r'订单|报价|客户实收|交付承诺|商业|信用|签收'),('engineering','工程、工艺与主数据',r'工程|工艺|BOM|规格|参数清单|路线|切料|等价|主数据'),('production','计划、排程与生产',r'生产|报工|排程|派工|现场|关单|重开|剩量|在制'),('quality','质量、检验与追溯',r'质量|检验|免检|采样|测量|判定|客诉|校准'),('mold','模具与工装',r'模具|工装|寿命'),('supply','采购、供应与委外',r'采购|委外|辅料|供应|收货|实退'),('inventory','库存、物流与实物',r'库存|仓储|发货|物流|盘点|耗用|材料|实物|退货|退料|群组'),('finance','财务、资金与经营',r'财务|资金|付款|收款|成本|核销|税票|票据|提成|利息|敞口|套保|现金|银行'),('people','人事、工时与薪资',r'工资|薪资|人事|员工|计薪|劳动|共享工时'),('equipment','设备、维修与能源',r'设备|维修|能源|表计'),('documents','文控、审批与输出',r'文控|文档审批|报表|标签|打印|模板|输出任务')]
HORIZONTAL=[('architecture','总体技术与端云',r'架构|桌面|端云|客户端|云服务|离线|设备能力|原生能力'),('contracts','接口、事务与回执',r'接口|契约|回执|事务|导入|查询|校验|身份|治理|主体|来源捕获|信任'),('rules','企业规则与审批治理',r'规则|政策|参数族|签发|采纳|场景套件|审批|模拟|套件|批准'),('ai','AI与多知识库Wiki',r'AI|Wiki|知识|智能|模型用量'),('scale','分区、扩展与非功能',r'分区|分片|扩展|跨节点|容量|安全|恢复|非功能|迁移|冷热')]
PIN={0:('overview','framework'),1:('reference','analysis'),2:('overview','framework'),3:('overview','framework'),4:('domains','sales'),5:('domains','engineering'),6:('domains','production'),7:('domains','quality'),8:('domains','mold'),9:('domains','supply'),10:('domains','inventory'),11:('domains','finance'),12:('domains','people'),13:('domains','equipment'),14:('domains','documents'),15:('platform','ai'),16:('platform','architecture'),17:('assurance','review'),27:('overview','framework'),29:('overview','journeys'),30:('overview','journeys'),31:('overview','journeys'),32:('platform','contracts'),34:('platform','ai'),35:('platform','ai'),36:('platform','architecture'),37:('platform','scale'),38:('assurance','transition'),39:('assurance','review'),40:('assurance','review'),41:('assurance','review'),42:('assurance','review'),43:('assurance','review'),44:('reference','analysis'),45:('reference','analysis'),46:('reference','analysis'),47:('assurance','cases'),48:('reference','analysis'),49:('reference','analysis'),50:('reference','analysis'),51:('overview','planning'),52:('overview','journeys'),53:('overview','journeys'),54:('assurance','cases'),55:('assurance','review'),56:('overview','planning'),57:('memory','mechanism'),58:('memory','mechanism'),59:('overview','planning'),60:('platform','contracts'),61:('domains','engineering'),62:('domains','production'),63:('domains','supply'),64:('domains','quality'),65:('domains','finance'),66:('domains','people'),67:('platform','ai'),68:('database','global'),69:('overview','journeys'),70:('platform','scale'),71:('assurance','transition'),72:('assurance','review'),73:('platform','architecture'),74:('platform','architecture'),75:('platform','architecture'),76:('platform','architecture'),77:('platform','architecture'),78:('overview','planning'),79:('database','global'),80:('platform','scale'),81:('platform','scale'),82:('platform','contracts'),83:('platform','contracts'),369:('memory','mechanism')}
SUBNAMES={'framework':'总体范围与业务链','planning':'波次与阅读计划','journeys':'岗位与页面总设计','analysis':'旧系统理解与证据评审','mechanism':'导航与记忆机制','records':'现行检查点与决定','review':'评审与完整替代验收','transition':'双系统过渡与恢复','cases':'真实案例与设计推演','global':'数据库总方案与规范','models':'模型版本、字典与工作稿','evolution':'跨域字段与模型演进','client':'旧客户端资料','legacydb':'旧数据库资料','flow':'旧业务流程','other':'其他依据'}
SUBNAMES.update({k:v for k,v,_ in TOPICS+HORIZONTAL})
SUBNAMES.update({'visualStart':'开始阅读与建设范围','visualObject':'对象详情与业务事实','visualWorkspace':'各域专业端面','visualShared':'岗位端面与共同交互','visualAI':'AI、知识与受控输出','visualEvidence':'方案差异与有限核查'})
RX=re.compile(r'\[[^\]]*\]\((<[^>]+>|[^)]+)\)')
def redact(s):
 s=re.sub(r'(?<![\w.])(?:\d{1,3}\.){3}\d{1,3}(?::\d{2,5})?', '[地址已隐藏]',s)
 s=re.sub(r'https?://\S*[?&](?:token|key|password|secret)=[^\s)]+','[带凭据链接已隐藏]',s,flags=re.I)
 s='\n'.join('[凭据行不进入导航预览，请查看原文]'if re.search(r'(?:password|passwd|密码|api[_-]?key|secret)\s*[:=]\s*[^\s]',line,re.I)else line for line in s.splitlines())
 return s

def topic(title):
 scores=[(len(re.findall(rx,title,re.I)),k)for k,_,rx in TOPICS];best=max(scores,key=lambda v:v[0]);return best[1]if best[0]else None

def classify(path,title):
 rel=path.relative_to(P).as_posix();parts=path.parts
 if rel in ARCHIVE_ORIGINS:return 'history','evolution','原文快照；相对引用沿已核原目录解析'
 if any(z in parts for z in ['历史快照','history','证据版本']) or re.search(r'(?:before\d|\.history\.|MEM\d.*before)',rel,re.I):return 'history','evolution','路径中的历史标记'
 if '旭德MES解析'in rel:return 'reference','legacydb','旧数据库资料路径'
 if '智能体群协作-MES适配' in rel:return 'platform','ai','AI 岗位群与群协作模块（腾讯云 IM 口径）专门方案'
 if '旭德MES客户端解析'in rel:return 'reference',('flow'if '业务流程'in rel else'client'),'旧客户端/流程资料路径'
 if rel.startswith('docs/产品可视化/'):
  if '方案差异/' in rel or '核查/' in rel:return 'product','visualEvidence','独立可视化目录中的方案差异/核查证据'
  if path.name in ['README.md','建设方案.md','index.html']:return 'product','visualStart','独立可视化开始入口与授权范围'
  if re.search(r'对象|原生|三基准',path.name):return 'product','visualObject','可视化对象事实与原生粒度阅读'
  if re.search(r'AI|知识|输出',path.name):return 'product','visualAI','可视化AI/知识/输出阅读'
  if re.search(r'专业|三页|两页|四页|七页|六页',path.name):return 'product','visualWorkspace','可视化业务域专业端面阅读'
  return 'product','visualShared','独立可视化共同交互及岗位端面'
 if path.is_relative_to(M):return 'memory','records','项目记忆职责'
 if path.is_relative_to(E):return 'memory','mechanism','导航资料职责'
 if path.is_relative_to(N):
  if path.name.startswith('01-'):return 'reference','analysis','旧库评审职责'
  if path.parent!=N:return ('history','models','保留旧模型版本')if re.search(r'统一候选模型-v0\.[67]',rel)else('database','models','模型工作稿/字典路径')
  n=int(path.name.split('-')[0])if path.name.split('-')[0].isdigit()else -1
  if n in [2,3,11,12,13,14,18,19,20,24,26,27,28,299]:return 'database','global','数据库总体/规范主入口'
  if n in [29,30,31]:return 'database','scale','分区/分片专门章节'
  return 'database',topic(title)or'evolution','数据库正文主题，含跨域修订'
 if path.is_relative_to(R):
  n=int(path.name.split('-')[0])if path.name.split('-')[0].isdigit()else -1
  if path.parent==R and n in PIN:return *PIN[n],'人工复核的主入口编排'
  if re.search(r'审查|核查|验收|对账验证|反例|过渡|回退',title):return 'assurance',('transition'if re.search(r'过渡|回退|并行|下线',title)else'review'),'评审/过渡主题'
  leading=re.sub(r'^U\d+\s*D?\d*\s*','',title)[:18]
  leading_topic=topic(leading)
  if leading_topic:return 'domains',leading_topic,'标题首要业务主题；规则/接口等作为交叉标签'
  if re.search(r'规则|政策|签发|采纳|套件|信任',title):return 'platform','rules','受控规则治理主题'
  if re.search(r'Wiki|知识|AI',title,re.I):return 'platform','ai','知识与AI主题'
  if re.search(r'端云|桌面|云服务|架构|离线',title):return 'platform','architecture','技术与端云主题'
  if re.search(r'分区|分片|跨节点|容量|非功能|恢复',title):return 'platform','scale','横向技术主题'
  t=topic(title)
  if t:return 'domains',t,'标题主题编排；跨域通过标签与显式关联'
  return 'platform','contracts','跨域契约/来源/事务细节'
 if 'Token'in path.name or 'token'in path.name:return 'memory','records','独立费用统计'
 return 'overview','planning','其他项目导航/规划入口'

def paths():
 ps=[]
 for p in D.rglob('*.md'):
  rel=p.relative_to(D).as_posix()
  if rel.startswith('project-memory/历史快照/'):continue
  # A frozen preview's dependency tree is a runtime, not project design prose.
  if 'node_modules' in p.parts:continue
  if rel.startswith('产品视觉交互设计/执行/任务队列/总负责人独立审查/Q4/辅料耗用与有据反向独审/岗位修订351固定预览/prototype/'):continue
  if rel.startswith(('产品可视化/原型/','产品视觉交互设计/交互原型/')) and any(x in p.parts for x in ['node_modules','dist','.vite','.git']):continue
  ps.append(p)
 state=json.loads((M/'10-当前设计状态.json').read_text())
 ps.append(P/state['working_model']['path'])
 return sorted(set(ps))

def build_data():
 for snapshot,origin in ARCHIVE_ORIGINS.items():
  frozen=(P/snapshot).resolve();original=(P/origin['originPath']).resolve()
  assert frozen.is_relative_to(P)and original.is_relative_to(P),'快照来源必须在本项目内'
  assert sha(frozen)==origin['sha256']==sha(original),'快照与具名原文版本不一致'
 state=json.loads((M/'10-当前设计状态.json').read_text());stable=json.loads(REG.read_text())if REG.exists()else{};register={r['项目相对路径']:r['doc_id']for r in csvrows(M/'04-文档注册表.csv')};nodes=[];sources=[];data_links=[];private_count=0
 currentpaths={state['working_model'].get('path','')}
 for k,v in state.items():
  if isinstance(v,dict)and v.get('revision')==state['revision']:currentpaths|={v.get('source',''),v.get('database_source','')}
 currentpaths|={'docs/project-memory/README.md','docs/project-memory/01-当前状态与下一步.md','docs/project-memory/03-跨轮次交接检查点.md'}
 for p in paths():
  rel=p.relative_to(P).as_posix();raw=p.read_bytes();text=raw.decode('utf-8',errors='replace');model=p.suffix=='.json'
  if model:
   modeldata=json.loads(text);title='现行候选模型 '+modeldata['design_version'];text='当前模型：'+modeldata['design_version']+'\n对象：'+str(len(modeldata['tables']))+'\n字段：'+str(sum(len(t['columns'])for t in modeldata['tables']))+'\n外键：'+str(sum(len(t['foreign_keys'])for t in modeldata['tables']))+'\n\n完整字段/约束请打开原文件。本导航不把模型登记当作实现或运行验收。'
  else:title=next((re.sub(r'^#\s+','',s).strip()for s in text.splitlines()if re.match(r'^#\s+',s)),p.stem)
  title=redact(title);g,sub,why=classify(p,title);id=stable.setdefault(rel,register.get(rel,'DOC-'+slug(rel)));heads=[re.sub(r'^#{1,4}\s+','',s).strip()for s in text.splitlines()if re.match(r'^#{1,4}\s+',s)]
  tags=[k for k,_,rx in TOPICS+HORIZONTAL if re.search(rx,title+' '+' '.join(heads[:12]),re.I)];preview=''if g=='reference'else redact(text[:50000]);private_count+=int(preview!=text[:50000]and g!='reference')
  summary=' '.join(s.strip()for s in preview.splitlines()if s.strip()and not s.startswith(('#','```','|')))[:230]
  nodes.append(dict(id=id,path=rel,title=title,group=g,sub=sub,tags=tags,reason=why,headings=[redact(h)for h in heads[:70]],summary=summary,body=preview,truncated=(g!='reference'and len(text)>50000),reference=(g=='reference'),current=rel in currentpaths,sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw),role='模型工作稿'if model else'参考资料'if g=='reference'else'项目记忆'if g=='memory'else'历史资料'if g=='history'else'设计文档'))
  sources.append(dict(path=rel,sha256=hashlib.sha256(raw).hexdigest(),bytes=len(raw),id=id,classification_basis=why,reading_scope='导航抽取标题/章节/链接；非本轮逐篇业务深读'))
  if not model:
   for target in RX.findall(text):data_links.append((rel,target.strip('<> '),'正文引用','Markdown显式链接'))
 bypath={n['path']:n for n in nodes};edges={};unresolved=[];assets=collections.defaultdict(dict)
 def target_path(src,target):
  target=urllib.parse.unquote(target.split('#',1)[0].split('?',1)[0]);target=target.strip()
  if not target or re.match(r'^[a-zA-Z]+:',target):return None
  origin=ARCHIVE_ORIGINS.get(src,{}).get('originPath',src)
  p=(P/origin).parent/target if not target.startswith('/')else Path(target)
  p=p.resolve()
  return p.relative_to(P).as_posix()if p.is_relative_to(P)else None
 def add(src,target,kind,evidence):
  if src not in bypath:return
  if target in bypath:
   a,b=bypath[src]['id'],bypath[target]['id']
   if a==b:return
   key=(a,b,kind);edges[key]=dict(id='REL-'+slug('|'.join(key)),source=a,target=b,kind=kind,evidence=evidence)
  elif (P/target).exists():
   assets[bypath[src]['id']][target]=dict(path=target,label=Path(target).name)
  else:unresolved.append(dict(source=src,target=target,kind=kind))
 for src,raw,kind,why in data_links:
  dst=target_path(src,raw)
  if dst:add(src,dst,kind,why)
 relation_rows=csvrows(M/'05-主题与关系索引.csv')
 for r in relation_rows:add(r['起点项目相对路径'],r['终点项目相对路径'],r['关系类型'],'项目05关系索引 '+r['relation_id'])
 for n in nodes:n['assets']=list(assets[n['id']].values())
 deps={str(p.relative_to(P)):sha(p)for p in [P/'AGENTS.md',M/'10-当前设计状态.json',M/'05-主题与关系索引.csv',Path(__file__),E/'导航模板.html']}
 if ORIGINS.exists():deps[str(ORIGINS.relative_to(P))]=sha(ORIGINS)
 stats=dict(documents=len(nodes),system=len(list(R.glob('*.md'))),database=len(list(N.glob('*.md'))),reference=sum(n['reference']for n in nodes),relations=len(edges),source_bytes=sum(n['bytes']for n in nodes),unresolved_original_links=len(unresolved))
 payload=dict(revision=state['revision'],phase=state.get('navigation_phase','方案设计中，未实施'),model=state['working_model']['version'],next=state['next'],groups=[dict(id=a,label=b,description=c,color=d)for a,b,c,d in GROUPS],subnames=SUBNAMES,nodes=nodes,edges=list(edges.values()),stats=stats,dependencies=deps,source_fingerprint=hashlib.sha256(json.dumps(sources,ensure_ascii=False,sort_keys=True).encode()).hexdigest())
 return payload,stable,sources,unresolved

def check():
 if not OUTPUT.exists()or not DATA.exists()or not REPORT.exists():raise RuntimeError('导航产物缺失，请先生成')
 current,_,sources,unresolved=build_data();saved=json.loads(DATA.read_text());report=json.loads(REPORT.read_text());checks=dict(source_fingerprint=current['source_fingerprint']==saved['source_fingerprint'],project_revision=current['revision']==saved['revision'],dependencies=current['dependencies']==saved['dependencies'],coverage_paths={n['path']for n in current['nodes']}=={n['path']for n in saved['nodes']},html_fingerprint=sha(OUTPUT)==report['html_sha256'],unique_ids=len({n['id']for n in saved['nodes']})==len(saved['nodes']),edge_endpoints=all(e['source']in{n['id']for n in saved['nodes']}and e['target']in{n['id']for n in saved['nodes']}for e in saved['edges']))
 print(json.dumps(dict(ok=all(checks.values()),checks=checks,revision=current['revision'],stats=current['stats']),ensure_ascii=False))
 return 0 if all(checks.values())else 1

def refresh_registered_fingerprints():
 # Refresh existing registry rows only; preserve stable IDs, classifications and reading claims.
 for name in ['04-文档注册表.csv','07-原始附件与资产总索引.csv']:
  p=M/name;rs=csvrows(p)
  for r in rs:
   target=P/r['项目相对路径']
   if target.exists()and target.is_file():
    r['sha256']=sha(target)
    if '字节数'in r:r['字节数']=str(target.stat().st_size)
  with p.open('w',encoding='utf-8-sig',newline='')as f:
   w=csv.DictWriter(f,fieldnames=rs[0].keys());w.writeheader();w.writerows(rs)

def main():
 ap=argparse.ArgumentParser();ap.add_argument('--check',action='store_true');args=ap.parse_args()
 if args.check:return check()
 data,stable,sources,unresolved=build_data();encoded=json.dumps(data,ensure_ascii=False,separators=(',',':')).replace('<','\\u003c').replace('>','\\u003e').replace('&','\\u0026')
 template=(E/'导航模板.html').read_text();assert template.count('__MES_DATA__')==1
 html=template.replace('__MES_DATA__',encoded);tmp=OUTPUT.with_suffix('.html.tmp');tmp.write_text(html);tmp.replace(OUTPUT);dump(REG,stable);dump(DATA,data)
 with (E/'来源阅读与分类台账.jsonl').open('w')as f:
  for r in sources:f.write(json.dumps(r,ensure_ascii=False)+'\n')
 dump(E/'原文引用待核列表.json',unresolved)
 report=dict(revision=data['revision'],generated_at=datetime.datetime.now().astimezone().isoformat(),stats=data['stats'],source_fingerprint=data['source_fingerprint'],html_sha256=sha(OUTPUT),document_tree_primary_memberships=len(data['nodes']),all_current_primary_markdown_included=True,classification='人工主入口+标题主题编排，非实体继承',source_reading='导航抽取，不冒充全部正文业务深读',legacy_sources_modified=False,git_state='导航不执行Git提交；实际工作树及未提交状态另以Git核对，不由导航推定',visual_review='pending')
 dump(REPORT,report);refresh_registered_fingerprints();print(json.dumps(dict(ok=True,revision=data['revision'],stats=data['stats'],output=str(OUTPUT)),ensure_ascii=False));return 0
if __name__=='__main__':sys.exit(main())
