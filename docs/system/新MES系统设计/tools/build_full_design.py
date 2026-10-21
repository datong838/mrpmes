# -*- coding: utf-8 -*-
"""全波次本地设计附件：来源全量登记；候选方案不等于旧行为证明。"""
from pathlib import Path
import csv,json,re,collections
ROOT=Path(__file__).resolve().parents[1];OUT=ROOT/'全波次设计附件';OUT.mkdir(exist_ok=True)
SOURCE=ROOT.parent/'旭德MES客户端解析/MES客户端解析'
def read(p):
 with p.open(encoding='utf-8-sig',newline='') as f:return list(csv.DictReader(f))
def write(n,a):
 with (OUT/n).open('w',encoding='utf-8-sig',newline='') as f:
  w=csv.DictWriter(f,fieldnames=list(a[0]));w.writeheader();w.writerows(a)
caps=read(ROOT/'R2证据与台账/业务能力组目录.csv');bytitle={x['能力意图']:x['能力组ID'] for x in caps}
EXTRA=[('CAP-071','平台','上下文对象选择与条件查询'),('CAP-072','平台','通知消息及阅读'),('CAP-073','平台','报表标签打印与显示模板'),('CAP-074','平台','审计日志与查询'),('CAP-075','人事薪资','作业时间与历史任职'),('CAP-076','平台','身份登录与共享终端保护'),('CAP-077','平台','导入交换与初始化'),('CAP-078','平台','帮助Wiki与业务导航'),('CAP-079','平台','受控公式表达与数据集'),('CAP-080','知识AI','Wiki知识与AI证据/草案')]
for cid,d,t in EXTRA:caps.append({'能力组ID':cid,'主域':d,'能力意图':t,'来源权限ID':'客户端共享资源或本轮新增知识能力','权限差异':'按具体动作/字段/范围授权','设计状态':'首轮全波次设计待评审','合同入口':'28-全域补充动作合同与政策细化.md','行为证据':'UI意图及新产品设计，不是调用证明','业务验收':'未执行'})
for x in caps:
 if x['能力组ID']=='CAP-025':x['主域']='财务经营';x['设计状态']='材料价格差异归集/分配候选，算法待评审'
 if x['能力组ID']=='CAP-056':x['设计状态']='保留目录预留位；不臆造业务动作'
capmap={x['能力组ID']:x for x in caps}
# 所有窗体按已审阅标题/用途配置候选归属；不能据此宣称源码调用等价。
SPECIAL={
'Tfrmclcyfl':'CAP-025','TfrmEditStoreBalance':'CAP-067','TFrmkjqj':'CAP-024','Tfrmdat atools'.replace(' ',''):'CAP-051','TwokererBusiTime':'CAP-075','TfrmGyPcPower':'CAP-037','TfrmSetScbzSchedule':'CAP-002','TfrmScbzSchedule':'CAP-002','TFrmygde':'CAP-021','TfrmYgxxFile':'CAP-002','TfrmSetCostAndPrice':'CAP-063','TfrmImportData':'CAP-077','TfrmImportReciData':'CAP-077','TfrmBusiFlowData':'CAP-077','TfrmHtAccBook':'CAP-036','TfrmSetDataField':'CAP-079','TfrmSetDbGridDisplayCol':'CAP-073','TfrmSetTips':'CAP-078','TfrmInfoWnd':'CAP-078','TfrmShowInfo':'CAP-078','TfrmWaitForm':'CAP-078','TDataModule3':'CAP-077','Tsysreport':'CAP-073','TfrmNormalFlow':'CAP-020','TfrmOrderStore':'CAP-019','TfrmViewInnerDoDetaisl':'CAP-022'}
RULES=[('通知栏|发布消息','CAP-072'),('操作日志','CAP-074'),('桌面保护|Database Login|password|^确认$','CAP-076'),('每天知道|业务导航|关于|welcome|^提示$|工具','CAP-078'),('打印|模板|QuickReport|Report Settings|Preview|Printing|Text Settings','CAP-073'),('Expression|Functions|Wizard|StringGrid','CAP-079'),('单据锁','CAP-057'),('操作与权限','CAP-037'),('定额|工资','CAP-021'),('员工|部门|班组设置|班组工作','CAP-002'),('职务','CAP-003'),('现货平衡','CAP-067'),('期货|套期','CAP-066'),('铝价|铝锭价格','CAP-048'),('化验','CAP-055'),('投诉|质量备忘','CAP-060'),('质检|检验|检查','CAP-035'),('能耗|抄表','CAP-062'),('报修|维修|保修','CAP-061'),('挤压机型|设备信息|生产线状态','CAP-005'),('模具.*费用','CAP-027'),('模具|工装','CAP-026'),('外协.*价格|外协.*产能','CAP-059'),('委外.*结算','CAP-044'),('委外|外协','CAP-043'),('废铝.*返|废铝.*入','CAP-042'),('废铝','CAP-041'),('采购.*价格对比|询价|讯价','CAP-012'),('核准采购','CAP-014'),('采购计划','CAP-015'),('申请物料','CAP-013'),('采购发票','CAP-046'),('反记账|会计期间','CAP-024'),('资金计划','CAP-047'),('资金|应付运费','CAP-054'),('应付','CAP-017'),('应收.*调整|应收往来','CAP-039'),('未开票|销售发票','CAP-038'),('应收','CAP-034'),('销售退','CAP-045'),('销售结算','CAP-033'),('定价|报价','CAP-028'),('销售汇总','CAP-053'),('业务费|销售费用','CAP-049'),('运费|车辆运费','CAP-050'),('通知.*发|发货通知|计划发货','CAP-031'),('发货|配车','CAP-032'),('期初物料','CAP-010'),('盘点','CAP-040'),('库位','CAP-069'),('入库','CAP-022'),('领用|出库','CAP-023'),('库存|进出存|物料序时|物料消耗','CAP-022'),('BOM|物料清单','CAP-018'),('材质|材料备注|物料基础|物料信息|包装方式','CAP-011'),('产品工程|图纸|加工图','CAP-007'),('工序信息|工艺路线|工艺工序','CAP-006'),('产能分析','CAP-008'),('流转|报工|生产产量','CAP-020'),('排产|生产计划|作业令|日历|未产|欠料|成品率|物料需求|间隔|作业次序|超计划','CAP-019'),('订单|PO计划','CAP-029'),('往来企业','CAP-004'),('单位信息','CAP-001'),('文档','CAP-065')]
def route(f):
 if f['domain'].startswith('⑳'):return 'CAP-071'
 if f['form_class'] in SPECIAL:return SPECIAL[f['form_class']]
 if f['domain'].startswith('③'):return 'CAP-027' if '费用' in f['caption'] else 'CAP-026'
 if f['domain'].startswith('②'):
  if re.search('BOM|物料清单',f['caption']):return 'CAP-018'
  if re.search('图纸|加工图',f['caption']):return 'CAP-007'
  if re.search('工序信息|工艺工序|工艺路线',f['caption']):return 'CAP-006'
  if re.search('设备.*状态',f['caption']):return 'CAP-005'
  if re.search('报工|流转|产量',f['caption']):return 'CAP-020'
  if '产能分析' in f['caption']:return 'CAP-008'
  return 'CAP-019'
 if f['form_class']=='TfrmOrderDoSettle' or f['form_class']=='TfrmEditOrderGy':return 'CAP-019'
 for pat,c in RULES:
  if re.search(pat,f['caption'],re.I):return c
 # 已审阅系统组件统一承接为受控导航/工具，不开启旧裸数据库功能。
 if f['domain'].startswith('㉑'):return 'CAP-078'
 return {'①':'CAP-029','②':'CAP-019','③':'CAP-026','④':'CAP-043','⑤':'CAP-032','⑥':'CAP-034','⑦':'CAP-017','⑧':'CAP-022','⑨':'CAP-011','⑩':'CAP-011','⑪':'CAP-035','⑫':'CAP-005','⑬':'CAP-021','⑭':'CAP-065','⑮':'CAP-049','⑯':'CAP-073','⑰':'CAP-022','⑲':'CAP-066'}[f['domain'][:1]]
forms=read(SOURCE/'窗体解析/form_catalogue.csv');details=json.loads((SOURCE/'窗体解析/form_detail.json').read_text());oldforms=read(ROOT/'旧293窗体与新产品对照.csv');ids={x['窗体']:x['追溯ID'] for x in oldforms};actions=read(ROOT/'详细控件动作证据台账.csv');am=collections.defaultdict(list)
for x in actions:am[x['窗体']].append(x)
fr=[]
for f in forms:
 cid=route(f);c=capmap[cid];d=details.get(f['form_class'],{})
 intent='上下文选择器：按调用任务过滤对象，返回稳定ID和版本；确认时再验证可用性，不授予写权限' if cid=='CAP-071' else '承接“'+f['caption']+'”的业务意图，整合到'+c['能力意图']+'工作区；保留查询/动作/附件/输出范围'
 if f['form_class']=='Tfrmdatatools':intent='合法数据纠错由领域纠正单/影响预览/批准承接；不提供任意SQL或裸表编辑'
 fr.append({'来源ID':ids[f['form_class']],'旧窗体':f['form_class'],'原标题':f['caption'],'能力组':cid,'新主域':c['主域'],'新工作区':c['能力意图'],'新承接方案':intent,'字段线索':d.get('grid_cols',''),'动作候选数':len(am[f['form_class']]),'页面合同':'31-全域页面组件与交互合同.md','领域合同':'28-全域补充动作合同与政策细化.md','证据说明':'标题/控件业务意图已登记；新归属为候选设计，非旧调用证明','评审条件':'特殊公式、动态事件及第三方内部行为按40集中评审','运行验收':'未执行'})
write('293窗体全量新产品承接.csv',fr)
fm={x['旧窗体']:x for x in fr};ar=[]
for x in actions:
 f=fm[x['窗体']];caption=x['界面动作'].strip();kind='领域上下文动作';adopt='通过该领域的语义命令、范围/状态/版本校验执行；不得绑定裸表写入'
 if caption=='-' and x['控件类']=='TMenuItem':kind='菜单分隔符';adopt='新版导航/工具栏布局承接；非业务能力，不创建API'
 elif f['能力组']=='CAP-071':kind='上下文选择/过滤';adopt='查询和返回稳定对象ID/版本；按任务过滤，无写入副作用'
 elif caption in ['退出','取消','刷新','返回','关闭窗口','全选','反选']:kind='通用交互';adopt='取消只丢弃未提交草稿；有已提交事实则显示纠正入口；全选明确分页/筛选范围'
 elif any(t in caption+x['提示'] for t in ['打印','导出','报表','图纸','查看','查询']):kind='查询或输出';adopt='受控数据集+字段权限+参数/数据截止+模板版本；输出重试不重做业务交易'
 elif not caption and not x['提示']:kind='无文案上下文扩展';adopt='保留原窗体/控件/事件追溯；新按钮必须绑定该工作区已定义语义动作并命名。无事件/语义不明者仅注册禁用扩展位，评审后启用，不推断其旧行为'
 ar.append({'候选ID':x['候选ID'],'旧窗体':x['窗体'],'旧控件':x['控件'],'文案':caption,'提示':x['提示'],'事件':x['事件名'],'能力组':f['能力组'],'新主域':f['新主域'],'交互类型':kind,'新行为合同':adopt,'来源':x['来源'],'来源行':x['来源行'],'证据状态':'设计承接候选；动态旧行为未证明','评审状态':'集中评审，不是运行通过'})
write('2872控件全量交互承接.csv',ar);write('80能力组全域目录.csv',caps)
perm=read(ROOT/'R2证据与台账/214权限逐项承接.csv')
for x in perm:
 if x['能力组ID']=='CAP-025':x['R2主域']='财务经营';x['设计状态']='材料价格差异归集/分配设计；UI列为静态依据，算法待评审'
 if x['能力组ID']=='CAP-056':x['设计状态']='保留无授权预留位，不定义臆造业务；新增动作由版本化权限目录批准'
 x['全波次合同']='28-全域补充动作合同与政策细化.md'
write('214权限全量承接.csv',perm)
stat={'forms':len(fr),'actions':len(ar),'permissions':len(perm),'capability_groups':len(caps),'unassigned_forms':sum(not x['能力组'] for x in fr),'unassigned_actions':sum(not x['新行为合同'] for x in ar),'forms_by_domain':dict(collections.Counter(x['新主域'] for x in fr)),'controls_by_type':dict(collections.Counter(x['交互类型'] for x in ar)),'coverage_type':'来源设计登记完整；不是100%实际业务等价验收','runtime_verified':0}
(OUT/'全量承接统计.json').write_text(json.dumps(stat,ensure_ascii=False,indent=2)+'\n');print(json.dumps(stat,ensure_ascii=False))
