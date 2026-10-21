# -*- coding: utf-8 -*-
"""全波次方案/附件静态核查，不执行MES、SQL或AI。"""
from pathlib import Path
import csv,json,re,hashlib,datetime
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'全波次设计附件'
def rows(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def data(n):return json.loads((ROOT/n).read_text())
checks=[]
def check(n,ok,d):checks.append({'name':n,'pass':bool(ok),'detail':d})
def unique(a,k):return len(a)==len({x[k] for x in a})
check('26至41方案完整',all(len(list(ROOT.glob(f'{i:02}-*.md')))==1 for i in range(26,42)),'全部设计波次，非实施完成')
forms=rows(OUT/'293窗体全量新产品承接.csv');actions=rows(OUT/'2872控件全量交互承接.csv');perms=rows(OUT/'214权限全量承接.csv');caps=rows(OUT/'80能力组全域目录.csv');ids={x['能力组ID'] for x in caps}
check('能力组目录及历史保留',len(caps)==80 and unique(caps,'能力组ID') and {x['能力组ID'] for x in rows(ROOT/'R2证据与台账/业务能力组目录.csv')}<=ids,'80分组不是80功能')
check('窗体全量候选承接',len(forms)==293 and unique(forms,'来源ID') and {x['来源ID'] for x in forms}=={x['追溯ID'] for x in rows(ROOT/'旧293窗体与新产品对照.csv')} and all(x['能力组'] in ids and x['运行验收']=='未执行' for x in forms),'293键集/归组；动态行为未验收')
oldactions=rows(ROOT/'详细控件动作证据台账.csv');source=data('来源文件指纹清单.json');src=Path(source['source_root'])
check('动作池不丢失与引用',len(actions)==2872 and unique(actions,'候选ID') and {x['候选ID'] for x in actions}=={x['候选ID'] for x in oldactions} and all(x['能力组'] in ids and (src/x['来源']).is_file() and int(x['来源行'])>0 for x in actions),'2872原候选来源保留')
sep=sum(x['交互类型']=='菜单分隔符' for x in actions);opaque=sum(x['交互类型']=='无文案上下文扩展' for x in actions)
check('未明行为边界',sep==202 and opaque==224 and all('未证明' in x['证据状态'] for x in actions),'202分隔符；224无文案扩展，均不是运行通过')
check('权限键集与验收',len(perms)==214 and unique(perms,'权限追溯ID') and {x['权限追溯ID'] for x in perms}=={x['追溯ID'] for x in rows(ROOT/'旧214权限项与新产品对照.csv')} and all(x['能力组ID'] in ids and x['验收']=='未执行' for x in perms),'动作权限未因分组删除')
roles=rows(OUT/'25岗位工作台与知识入口.csv');libs=rows(OUT/'39知识库与25岗位视图蓝图.csv');params=json.loads((OUT/'岗位域设计参数.json').read_text())
check('各岗及知识蓝图',len(roles)==25 and unique(roles,'岗位ID') and unique(roles,'知识视图') and len(libs)==39 and unique(libs,'库ID') and sum(x['类型']=='域库' for x in libs)==11 and sum(x['类型']=='岗位库' for x in libs)==25,'11域库+25岗位库+3公共/隔离库；25入口不扩大ACL')
check('各域详细页与模板',len(list((ROOT/'岗位与域详细设计').glob('*.md')))==11 and len(list((ROOT/'Wiki知识设计').glob('*.md')))==12 and all(any((ROOT/'岗位与域详细设计').glob(d[1]+'-*.md')) for d in params['domains']),'11域岗位详细页+12知识模板/目录')
policies=rows(OUT/'原网格字段与新字段权限策略.csv')
check('字段线索策略',len(policies)==params['field_policy_rows'] and unique(policies,'字段线索ID') and all(x['原窗体'] in {f['旧窗体'] for f in forms} for x in policies),f'{len(policies)}展示字段线索，不冒充物理字段')
contracts=set(re.findall(r'^## ((?:CMD|EXT)-\d+) ', '\n'.join(next(ROOT.glob(f'{n}-*.md')).read_text() for n in ['22','28']),re.M));commands=rows(OUT/'独立语义命令API目录.csv')
check('语义命令与合同',len(commands)==94 and unique(commands,'commandCode') and unique(commands,'命令编号') and all(x['合同'] in contracts for x in commands),f'{len(commands)}独立候选命令，31合同包/家族')
base=data('数据库候选基线.json');basepath=Path(base['path']);model=json.loads(basepath.read_text());basenames={t['name'] for t in model['tables']};proposal=json.loads((OUT/'新增对象模型提案.json').read_text());tables=proposal['tables'];names={t['name'] for t in tables};cols=[(t,c) for t in tables for c in t['columns']]
check('新增对象及字段唯一',len(tables)==len(names)==51 and len(cols)==611 and not names&basenames and all(len(t['columns'])==len({c['name'] for c in t['columns']}) for t in tables) and proposal['not_applied'],'51对象/611字段独立增补，未合并DDL')
unknown=[(t['name'],c['name'],c['references']) for t,c in cols if c['references'] and c['references'] not in names|basenames]
check('提案引用及租户字段',not unknown and all({'id','tenant_id','created_at','created_by','version','status'}<={c['name'] for c in t['columns']} for t in tables),unknown or '外键对象全部可解析；复合键/归属约束仍需正式DDL验证')
dictionary=rows(OUT/'新增对象与字段设计字典.csv')
expected={(t['name'],c['name'],c['type'],c['meaning'],c['references'],c['nullability']) for t,c in cols};actual={(x['对象'],x['字段'],x['类型候选'],x['语义'],x['外键对象'],x['空值/必填']) for x in dictionary}
check('提案JSON与字段字典',len(dictionary)==611 and expected==actual,'611字段名称/类型/语义/引用/空值逐项一致')
check('S1创建主体与固定知识版本',all(next(c for c in t['columns'] if c['name']=='created_by')['nullability']=='NOT NULL' for t in tables) and 'CHECK(follow_current=false)' in next(t for t in tables if t['name']=='kb_membership')['constraints'],'禁止NULL执行主体；批准版不自动漂移')
check('S1字段约束字典同步',all(x['约束及生命周期']==next(t['constraints'] for t in tables if t['name']==x['对象']) for x in dictionary),'每字段对应对象的生命周期/约束一致')
review=rows(OUT/'24项集中评审决定.csv');check('集中评审清单',len(review)==24 and unique(review,'评审ID') and all('待评审' in x['状态'] for x in review),'24项，不写已批准')
paths={p.relative_to(src).as_posix() for p in src.rglob('*') if p.is_file()}
check('客户端来源集合与指纹',paths=={x['path'] for x in source['files']} and all(hashlib.sha256((src/x['path']).read_bytes()).hexdigest()==x['sha256'] for x in source['files']),f'{len(paths)}来源文件未修改')
sql=data('R2证据与台账/R2源码阅读指纹.json');check('SQL来源指纹',len(sql)==9 and all(hashlib.sha256(Path(x['path']).read_bytes()).hexdigest()==x['sha256'] for x in sql),'9过程未改、未执行')
check('原模型基线',len(basenames)==164 and sum(len(t['columns']) for t in model['tables'])==2030 and hashlib.sha256(basepath.read_bytes()).hexdigest()==base['sha256'],'164表/2030字段及SHA256不变')
broken=[];docs=list(ROOT.glob('*.md'))+list((ROOT/'岗位与域详细设计').glob('*.md'))+list((ROOT/'Wiki知识设计').glob('*.md'))+[ROOT/'tools/README.md']
for p in docs:
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  target=target.strip('<>').split('#')[0]
  if not target or target.startswith(('http://','https://')):continue
  path=p.parent/target
  if path==OUT/'全波次静态核查结果.json':continue
  if not path.exists():broken.append([str(p.relative_to(ROOT)),target])
check('全部正文本地链接',not broken,broken or f'{len(docs)}文档链接可达')
result={'date':datetime.datetime.now(datetime.timezone.utc).isoformat(),'status':'PASS_FULL_DESIGN_STATIC_ONLY' if all(x['pass'] for x in checks) else 'FAIL','checks':checks,'runtime_verification':False,'business_coverage_acceptance':False,'source_modification':False,'baseline_model_modification':False,'unlabeled_candidate_actions':opaque,'review_decisions':len(review),'field_policy_rows':len(policies)}
(OUT/'全波次静态核查结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2));raise SystemExit(not all(x['pass'] for x in checks))
