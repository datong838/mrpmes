"""校验本轮文档/来源登记一致性；不验证旧运行行为或新业务实现。"""
from pathlib import Path
import csv,json,hashlib,re,datetime
ROOT=Path(__file__).resolve().parents[1]
def readcsv(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
errors=[];checks=[]
def check(name,ok,detail):
 checks.append({'check':name,'pass':bool(ok),'detail':detail})
 if not ok:errors.append(name)
manifest=json.loads((ROOT/'来源文件指纹清单.json').read_text());source=Path(manifest['source_root'])
current={p.relative_to(source).as_posix():p for p in source.rglob('*') if p.is_file()}
check('来源文件集合与指纹',set(current)=={x['path'] for x in manifest['files']} and all(x['path'] in current and hashlib.sha256(current[x['path']].read_bytes()).hexdigest()==x['sha256'] for x in manifest['files']),f'{len(current)}文件，核对登记后没有变化')
st=json.loads((ROOT/'阅读结构核对统计.json').read_text())
powers=readcsv(ROOT/'旧214权限项与新产品对照.csv');forms=readcsv(ROOT/'旧293窗体与新产品对照.csv');actions=readcsv(ROOT/'详细控件动作证据台账.csv')
rawpowers=readcsv(source/'功能地图'/'MES_全模块功能项表.csv');rawforms=readcsv(source/'窗体解析'/'form_catalogue.csv')
check('214权限键集与状态',len(powers)==214 and {(x['旧权限ID'],x['旧子序号']) for x in powers}=={(x['权限ID'],x['子序号']) for x in rawpowers} and all(x['验收状态']=='未验收' for x in powers),'目录完整不代表业务验收')
check('293窗体键集与状态',len(forms)==293 and {x['窗体'] for x in forms}=={x['form_class'] for x in rawforms} and all(x['验收状态']=='未验收' for x in forms),'包括详细树失败窗体')
check('2872静态动作来源',len(actions)==2872 and len({x['候选ID'] for x in actions})==2872 and all((source/x['来源']).exists() and x['窗体'] in {f['窗体'] for f in forms} and x['行为验收']=='未验证' for x in actions),'候选按钮未按业务语义去重，未做运行验收')
check('统计口径',st['permission_items']==len(powers) and st['forms']==len(forms) and st['control_action_candidates']==len(actions) and st['permission_templates']==32 and st['raw_permission_strings']==35 and not st['coverage_accepted'],'32解码集合，35原始字符串，覆盖未验收')
check('候选领域指向',all((ROOT/x['目标方案']).is_file() for x in powers+forms+actions),'所有台账有设计承接入口；归域为候选')
files=list(ROOT.glob('*.md'));broken=[]
for p in files:
 for target in re.findall(r'\]\(([^)]+)\)',p.read_text()):
  target=target.strip('<>')
  if target.startswith(('https://','http://','#')):continue
  target=target.split('#')[0]
  if target and not (p.parent/target).exists():broken.append((p.name,target))
check('Markdown本地链接',not broken,broken or f'{len(files)}份Markdown本地链接可达；未执行网络探测')
b=json.loads((ROOT/'数据库候选基线.json').read_text());db=Path(b['path']);model=json.loads(db.read_text());names={x['name'] for x in model['tables']}
check('数据库候选只读基线',hashlib.sha256(db.read_bytes()).hexdigest()==b['sha256'] and len(names)==164 and sum(len(t['columns']) for t in model['tables'])==2030,'model.json SHA256、164表、2030字段未改变')
gaps=readcsv(ROOT/'产品数据库修订待办.csv');text=(ROOT/'18-产品需求与数据库模型对齐及修订清单.md').read_text()
check('20缺口任务一致',len(gaps)==20 and len({x['缺口ID'] for x in gaps})==20 and all('### '+x['缺口ID']+' ' in text and x['状态']=='待评审，未改模型' for x in gaps),'CSV与18文档任务ID一致，未宣称模型修订完成')
unknown=sorted({t for x in gaps for t in x['现有候选表'].split(',') if t not in names})
check('缺口引用现有表',not unknown,unknown or '现有候选表引用全部可在model.json中找到')
for p in ROOT.glob('*.md'):
 if p.name[:2] in {str(i).zfill(2) for i in range(4,15)}:
  unknown += [f'{p.name}: {n}' for n in re.findall(r'`([a-z][a-z_]+)`',p.read_text()) if n not in names and n not in {'position_code','ready','in_use','repair','retired'}]
check('各域表名核对',not unknown,unknown or '各域引用候选表存在；不证明字段或合同已完备')
result={'date':datetime.datetime.now(datetime.timezone.utc).isoformat(),'status':'PASS_DOCUMENT_STATIC_ONLY' if not errors else 'FAIL','checks':checks,'errors':errors,'runtime_verification':False,'business_coverage_acceptance':False,'source_modification':False,'database_model_modification':False}
(ROOT/'文档静态核查结果.json').write_text(json.dumps(result,ensure_ascii=False,indent=2)+'\n');print(json.dumps(result,ensure_ascii=False,indent=2))
raise SystemExit(bool(errors))
