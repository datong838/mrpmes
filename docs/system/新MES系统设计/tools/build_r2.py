# -*- coding: utf-8 -*-
"""R2证据加工：人工能力分组，自动仅登记候选别名/交互分类，不证明行为。"""
from pathlib import Path
import csv,json,hashlib,collections
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'R2证据与台账';OUT.mkdir(exist_ok=True)
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def write(name,rows):
 with (OUT/name).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0]));w.writeheader();w.writerows(rows)
def ids(spec):
 a=[]
 for t in spec.split(','):
  if '-' in t:
   lo,hi=map(int,t.split('-'));a.extend(range(lo,hi+1))
  else:a.append(int(t))
 return a
# 分组以业务对象为主；组内逐项保留原权限，组ID不等于动作权限。
GROUPS=[
('平台','企业单位资料','1-2'),('人事薪资','组织部门班组人员','3-6'),('人事薪资','职务与基本工资','7-9'),('销售订单','客户地区身份与名称可见','10-13'),('设备能源','生产设备与能力参数','14-15'),('产品工程','工序主定义','16-17'),('产品工程','产品规格版本与技术附件','18-24'),('产品工程','设备工艺产能','25-26'),('质量客诉','质量标准','27-28'),('库存物流','期初物料库存','29-30'),('产品工程','物料身份与分类','31-32'),('采购委外','采购询价与交易价格批准','33-35'),('库存物流','领用申请与部门核准','36-38,40,195'),('采购委外','申领转采购核准','39'),('采购委外','采购计划','41-43'),('采购委外','采购暂收与无计划例外','44-46'),('财务经营','应付余额与调整','47-49'),('产品工程','BOM与主物料清单','50-51'),('计划生产','生产排程工序确认与作业令','52-59,205'),('计划生产','生产报工流转与调拨','60-63'),('人事薪资','生产来源工资计算与报表','64-66,212'),('库存物流','物料入库与对账','67-69,207'),('库存物流','物料领用与原辅料库存','70-72'),('财务经营','月末关账与受控恢复','73-74,118'),('成本待辨','物料差异分配','75-76'),('模具','启用验收报废库位与使用','77-80,82-85'),('模具','模具成本费用结算','81,174'),('销售订单','采销报价与成交价确认','86-88'),('销售订单','订单创建确认变更关闭重开与范围','89-96,206'),('销售订单','预测订单与授权备货导入','97-98'),('库存物流','发货通知与核准','99-101'),('库存物流','配车实际发货与对账','102-104'),('财务经营','销售结算','105-106'),('财务经营','应收余额回款期初与账龄','107-112'),('质量客诉','物料检验记录及标准项目','113-114,151,154'),('平台','客户定制报表与对账适配','115,213'),('平台','角色操作权限','116-117'),('财务经营','增值税发票登记与未开票','119-120'),('财务经营','应收调整','121-122'),('库存物流','物料盘点与差异调整','123-124'),('库存物流','废铝发出','125-126'),('采购委外','废铝换棒回收','127-128'),('采购委外','委外工序发出与回收','129-132'),('财务经营','委外出入结算','133-134'),('库存物流','客户退货及后续处置','135-136'),('财务经营','应付发票与付款事实','137-140'),('财务经营','资金预算与计划','141-142,166'),('财务经营','市场铝价与采销比较','143-144,208'),('财务经营','业务费及其他销售费用','145-147'),('财务经营','运费费用与结算','148-149,196-198'),('平台','跨人修改及删除的受控纠正','150,214'),('采购委外','采购单价字段可见','152'),('财务经营','销售经营汇总','153'),('财务经营','资金账号日记审核与核销','155,158-163,167-169'),('质量客诉','铝棒炉次化验','156-157'),('待辨占位','资金保留项','164'),('平台','业务锁与解除','165'),('平台','厂内终端绑定','170'),('采购委外','外协协议价格与产能','171-173'),('质量客诉','客户投诉与处理','175-177'),('设备能源','设备报修处理与驳回','178-181'),('设备能源','能源表计绑定读数与统计','182-186'),('产品工程','工艺成本与价格政策','187-188'),('采购委外','原辅料备案价合同','189-191'),('平台','文档版本提交审批归档与阅读','192-194'),('财务经营','套保交易持仓收盘审核','199,201-203'),('财务经营','现货敞口平衡','200'),('平台','手机端访问','204'),('库存物流','库位字典与权限','209-210'),('平台','影像资料读取与接入','211')]
powers=read(ROOT/'旧214权限项与新产品对照.csv');index={x['追溯ID']:x for x in powers};mapped={};caps=[]
for i,(domain,title,spec) in enumerate(GROUPS,1):
 cid=f'CAP-{i:03}';members=ids(spec)
 for n in members:
  pid=f'LP-{n:03}'
  if pid in mapped:raise ValueError('duplicate '+pid)
  mapped[pid]=cid
 caps.append({'能力组ID':cid,'主域':domain,'能力意图':title,'来源权限ID':','.join(f'LP-{n:03}' for n in members),'权限差异':'查询/编辑/批准/字段/跨人范围逐项保留，不能以组ID授予整组','设计状态':'归组待评审' if domain not in ['成本待辨','待辨占位'] else '业务含义待补证，禁止删除','合同入口':'22-R2核心业务动作详细合同.md','行为证据':'权限存在；具体动作及旧调用待补证','业务验收':'未执行'})
assert set(mapped)==set(index)
write('业务能力组目录.csv',caps)
capindex={x['能力组ID']:x for x in caps}
perm=[]
for x in powers:
 c=capindex[mapped[x['追溯ID']]]
 perm.append({'权限追溯ID':x['追溯ID'],'旧权限ID':x['旧权限ID'],'旧子序号':x['旧子序号'],'旧模块':x['旧模块'],'原权限功能项':x['旧功能项'],'能力组ID':c['能力组ID'],'R1候选域':x['新候选域'],'R2主域':c['主域'],'归域变化':'是' if x['新候选域']!=c['主域'] else '否','承接要求':c['权限差异'],'设计状态':c['设计状态'],'验收':'未执行'})
write('214权限逐项承接.csv',perm)
# 显式审阅的核心窗体候选关系，不按表字段或窗体标题自动宣称全部匹配。
FM={
'Tfrmddlr':'CAP-029,CAP-030,CAP-048','Tfrmkhdd':'CAP-029,CAP-030','TfrmAdjustOrderDate':'CAP-029','TfrmAdjustOrderQauntity':'CAP-029','TfrmChangeOrderClcz':'CAP-029','TfrmSetOrderDeliveryDets':'CAP-029','TfrmImportPreOrder':'CAP-030',
'Tfrm2025GyPmDet':'CAP-019','TorderPmDetailsForm':'CAP-019','TfrmOrderDoSettle':'CAP-019','TfrmEditOrderGy':'CAP-019','TfrmOtherGySccl':'CAP-020,CAP-021','TfrmNormalFlow':'CAP-020',
'TfrmQaItems':'CAP-009,CAP-035','TfrmQaDataCata':'CAP-035','TfrmEditQaRecorder':'CAP-035','Tfrmhysjlr':'CAP-056','Tfrmhysjml':'CAP-056','TfrmEditWlQuInfo':'CAP-061','TfrmWlQuInfo':'CAP-061',
'Tfrmkhxx':'CAP-004','Tfrmkhxg':'CAP-004','Tfrmygxx':'CAP-002','Tfrmxgyg':'CAP-002','TfrmEmployeeTrans':'CAP-002','TfrmJobStation':'CAP-003','Tfrmzzwlmz':'CAP-007','Tfrmzzwlmzxg':'CAP-007','TfrmRoadMapBom':'CAP-018','TfrmOneProduceBom':'CAP-018','TfrmBomQuanRelation':'CAP-018','Tfrmsheet':'CAP-036','TfrmStorePos':'CAP-070','TfrmStorePositionEdt':'CAP-070'}
# 编号取人工分组本身，显式核对标题防止目录扩展时编号漂移。
TITLE_FIX={'TfrmQaDataCata':'物料检验记录及标准项目','TfrmEditQaRecorder':'物料检验记录及标准项目','Tfrmhysjlr':'铝棒炉次化验','Tfrmhysjml':'铝棒炉次化验','TfrmEditWlQuInfo':'客户投诉与处理','TfrmWlQuInfo':'客户投诉与处理','TfrmStorePos':'库位字典与权限','TfrmStorePositionEdt':'库位字典与权限'}
bytitle={x['能力意图']:x['能力组ID'] for x in caps}
for f,title in TITLE_FIX.items():FM[f]=bytitle[title]
forms=read(ROOT/'旧293窗体与新产品对照.csv');fr=[]
for x in forms:
 match=FM.get(x['窗体'],'')
 fr.append({'窗体追溯ID':x['追溯ID'],'窗体':x['窗体'],'原标题':x['标题'],'R1候选域':x['候选新域'],'能力组候选':match,'承接状态':'显式候选对应，待动作复核' if match else '保留原域入口，待逐窗体语义对应','详细控件来源':x['控件来源'],'验收':'未执行'})
write('293窗体承接状态.csv',fr)
actions=read(ROOT/'详细控件动作证据台账.csv');events=collections.defaultdict(list)
for x in actions:
 if x['事件名']:events[(x['窗体'],x['事件名'])].append(x['候选ID'])
ar=[]
for x in actions:
 text=x['界面动作'].strip();hint=x['提示'];kind='业务动作待拆解'
 if text=='-' and x['控件类']=='TMenuItem':kind='分隔符残留，不计独立能力'
 elif text in ['刷新','退出','关闭窗口','取消','返回','全选','反选'] or '退出' in hint:kind='通用交互候选，仍须确认取消是否回滚'
 elif any(t in text+hint for t in ['打印','导出','报表','图纸','查询','查看']):kind='查询/输出动作候选，权限与结果待验证'
 elif not text and not hint:kind='无文案动作待补证'
 ev=x['事件名'];group=events.get((x['窗体'],ev),[]) if ev else []
 ar.append({'动作候选ID':x['候选ID'],'窗体':x['窗体'],'控件':x['控件'],'文案':text,'提示':hint,'事件名':ev,'分类候选':kind,'同窗体同事件候选数':len(group),'候选别名组':x['窗体']+'::'+ev if len(group)>1 else '', '能力组候选':FM.get(x['窗体'],''),'状态':'静态分类待审阅；行为未验证','来源':x['来源'],'来源行':x['来源行']})
write('2872动作分类与候选别名.csv',ar)
state={'permission_rows':len(perm),'capability_groups':len(caps),'changed_domain_rows':sum(x['归域变化']=='是' for x in perm),'form_rows':len(fr),'explicit_candidate_forms':sum(bool(x['能力组候选']) for x in fr),'pending_form_mapping':sum(not x['能力组候选'] for x in fr),'action_rows':len(ar),'action_categories':dict(collections.Counter(x['分类候选'] for x in ar)),'candidate_alias_groups':sum(len(v)>1 for v in events.values()),'runtime_accepted':0,'status':'R2设计细化，非运行验收'}
(OUT/'R2统计.json').write_text(json.dumps(state,ensure_ascii=False,indent=2)+'\n');print(json.dumps(state,ensure_ascii=False))
