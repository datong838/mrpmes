"""本地只读整理客户端证据；只写新设计目录，不运行旧脚本或SQL。"""
from pathlib import Path
import csv, json, hashlib, re, collections
csv.field_size_limit(20_000_000)
ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT.parent/'旭德MES客户端解析'/'MES客户端解析'
DB=ROOT.parents[1]/'dbmodule'/'新MES数据库模型方案'
DOCS={
 '销售订单':'04-销售客户报价订单与交付承诺.md',
 '产品工程':'05-产品工程工艺BOM与技术岗位.md',
 '计划生产':'06-计划排程生产执行与车间岗位.md',
 '质量客诉':'07-质量化验追溯与客诉岗位.md',
 '模具':'08-模具工装与模具岗位.md',
 '采购委外':'09-采购供应委外与岗位.md',
 '库存物流':'10-库存仓储发货运输与岗位.md',
 '财务经营':'11-财务资金成本业务费与套保岗位.md',
 '人事薪资':'12-人事组织工时薪资与岗位.md',
 '设备能源':'13-设备维修能源与岗位.md',
 '平台':'14-文档审批报表权限与平台岗位.md'}
def readcsv(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def writecsv(name,rows,fields):
 with (ROOT/name).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=fields);w.writeheader();w.writerows(rows)
def route(domain,module='',action='',form=''):
 overrides={
 'TfrmCapitalAccount':'财务经营','TfrmCapitalMain':'财务经营','TfrmCapProject':'财务经营','TFrmfjz':'财务经营','TfrmImportReciData':'财务经营','TfrmOutDoBillCata':'财务经营','TfrmOutDoBillDet':'财务经营','Tfrmyfkbook':'财务经营','Tfrmyfkmxz':'财务经营','Tfrmyftzwlznr':'财务经营','Tfrmyfzk':'财务经营','Tfrmyfzktz':'财务经营',
 'TfrmStorePos':'库存物流','TfrmStorePositionEdt':'库存物流','TfrmChangeModalPosition':'模具','TfrmCpJxc':'库存物流','Tfrmkhxx':'销售订单','Tfrmkhxg':'销售订单','Tfrmsheet':'平台','TfrmBatchAdjustSalePrice':'财务经营','Tfrmeditprice':'财务经营'}
 if form in overrides:return overrides[form]
 txt=module+' '+action
 if re.search('投诉|质检|化验|检测',txt) or form in ['TfrmEditWlQuInfo','TfrmWlQuInfo']:return '质量客诉'
 if re.search('员工|班组编辑|职务|工资|薪资',txt) or form in ['Tfrmygxx','Tfrmxgyg','TfrmEmployeeTrans','TfrmJobStation','TfrmYgxxFile','TFrmygde','TfrmWagesRpt']:return '人事薪资'
 if re.search('维修|报修|能耗|能源',txt) or domain.startswith('⑫'):return '设备能源'
 if re.search('外协价格|外协.*产能|原辅料备案|采购',txt):return '采购委外'
 if re.search('模具',txt) or domain.startswith('③'):return '模具'
 if re.search('运费|资金|应收|应付|结帐|反记|结算|铝价|期货|业务费',txt):return '财务经营'
 if re.search('工艺成本|工艺.*价格|产品工程|主物料|产能',txt):return '产品工程'
 if re.search('库位|盘点|库存|废铝|入库单对帐|发货|领用',txt):return '库存物流'
 if domain.startswith('①') or re.search('订单管理|客户资料|报价',txt):return '销售订单'
 if domain.startswith('②') or re.search('排产|生产计划|生成流转',txt):return '计划生产'
 if domain.startswith('④') or domain.startswith('⑦'):return '采购委外'
 if domain.startswith('⑤') or domain.startswith('⑧'):return '库存物流'
 if domain.startswith('⑥') or domain.startswith('⑮') or domain.startswith('⑲'):return '财务经营'
 if domain.startswith('⑨') or domain.startswith('⑩'):return '产品工程'
 if domain.startswith('⑪'):return '质量客诉'
 if domain.startswith('⑬'):return '人事薪资'
 return '平台'
manifest=[]
for p in sorted(SOURCE.rglob('*')):
 if p.is_file():
  b=p.read_bytes(); entry={'path':p.relative_to(SOURCE).as_posix(),'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()}
  if p.suffix=='.csv':
   try:entry['rows']=len(readcsv(p))
   except Exception as e:entry['parse_error']=type(e).__name__
  manifest.append(entry)
(ROOT/'来源文件指纹清单.json').write_text(json.dumps({'date':'2026-10-10','source_root':str(SOURCE),'note':'文件登记/结构读取不等于逐字语义审阅或运行行为验收；无原始敏感值复制','files':manifest},ensure_ascii=False,indent=2)+'\n')
power=readcsv(SOURCE/'功能地图'/'MES_全模块功能项表.csv')
rawpower=readcsv(SOURCE/'数据导出'/'sys_power.csv')
accounts=readcsv(SOURCE/'数据导出'/'sys_czy.csv')
key={(p['ID'],p['HC']):p for p in rawpower}
rows=[]
for i,p in enumerate(power,1):
 raw=key[(p['权限ID'],p['子序号'])];pos=int(raw['dataOrder']);count=sum(len(x['useqx'])>=pos and x['useqx'][pos-1]=='1' for x in accounts)
 d=route(p['职能域'],p['模块'],p['功能项'])
 rows.append({'追溯ID':f'LP-{i:03}','旧权限ID':p['权限ID'],'旧子序号':p['子序号'],'旧权限位':pos,'旧域':p['职能域'],'旧模块':p['模块'],'旧功能项':p['功能项'],'重新统计授权行数':count,'新候选域':d,'目标方案':DOCS[d],'承接方式':'保留业务意图，动作契约待逐项冻结' if p['功能项']!='保留' else '占位项，业务意图待确认，禁止静默删除','证据强度':'权限目录事实；领域承接为设计判断','验收状态':'未验收','来源':'功能地图/MES_全模块功能项表.csv'})
writecsv('旧214权限项与新产品对照.csv',rows,list(rows[0]))
forms=readcsv(SOURCE/'窗体解析'/'form_catalogue.csv'); detail=json.loads((SOURCE/'窗体解析'/'form_controls.json').read_text(encoding='utf-8-sig'))
formrows=[]; actionrows=[]; actions=collections.Counter(); formdomains={}
for i,f in enumerate(forms,1):
 d=route(f['domain'],form=f['form_class']);formdomains[f['form_class']]=d
 p=SOURCE/'控件清单'/'按窗体'/(f['form_class']+'.txt')
 formrows.append({'追溯ID':f'LF-{i:03}','窗体':f['form_class'],'标题':f['caption'],'旧域':f['domain'],'候选新域':d,'目标方案':DOCS[d],'目录列数':f['n_fields'],'详细控件树':'已解析' if f['form_class'] in detail else '未完整解析；保留业务待补证','旧候选表':f['candidate_tables'],'表关联强度':'字段重合推断，不是调用证明','控件来源':str(p.relative_to(SOURCE)) if p.exists() else '窗体解析/form_detail.json','运行行为':'未验证','验收状态':'未验收'})
 if not p.exists():continue
 for ln,s in enumerate(p.read_text(encoding='utf-8-sig').splitlines(),1):
  mt=re.match(r'\[([^\]]+)\]\s+(T\w+)\s+(\S+)',s)
  if not mt or mt[2] not in ['TButton','TBitBtn','TToolButton','TSpeedButton','TMenuItem']:continue
  if '分隔符' in s:continue
  caption=re.search(r'"([^"]*)"',s);hint=re.search(r'提示=(.*?)(?= 事件=| 布局=| \[|$)',s);ev=re.search(r'事件=(\S+)',s)
  actionrows.append({'候选ID':f'LC-{len(actionrows)+1:05}','窗体':f['form_class'],'层级':mt[1],'控件类':mt[2],'控件':mt[3],'界面动作':caption[1] if caption else '', '提示':hint[1] if hint else '', '事件名':ev[1] if ev else '', '隐藏':'是' if '[隐藏]' in s else '否','禁用':'是' if '[禁用]' in s else '否','候选新域':d,'目标方案':DOCS[d],'来源':p.relative_to(SOURCE).as_posix(),'来源行':ln,'含义状态':'静态动作候选；不可按按钮数认定独立业务能力','行为验收':'未验证'})
  actions[d]+=1
writecsv('旧293窗体与新产品对照.csv',formrows,list(formrows[0]));writecsv('详细控件动作证据台账.csv',actionrows,list(actionrows[0]))
summary={'date':'2026-10-10','source_files':len(manifest),'reports_md':len(list((SOURCE/'报告文档').glob('*.md'))),'permission_items':len(rows),'modules':len(set(x['旧模块'] for x in rows)),'forms':len(forms),'control_trees':len(detail),'raw_controls':sum(len(f['controls']) for f in detail.values()),'control_action_candidates':len(actionrows),'unique_workerids':len(set(x['workerid'] for x in accounts)),'raw_permission_strings':len(set(x['useqx'] for x in accounts)), 'permission_templates':len(set(tuple(int(p['dataOrder']) for p in rawpower if len(x['useqx'])>=int(p['dataOrder']) and x['useqx'][int(p['dataOrder'])-1]=='1') for x in accounts)),'ungranted_items':sum(x['重新统计授权行数']==0 for x in rows),'by_target_forms':dict(collections.Counter(x['候选新域'] for x in formrows)),'by_target_actions':dict(actions),'runtime_verified_actions':0,'coverage_accepted':False,'source_mutated':False}
(ROOT/'阅读结构核对统计.json').write_text(json.dumps(summary,ensure_ascii=False,indent=2)+'\n');print(json.dumps(summary,ensure_ascii=False))
