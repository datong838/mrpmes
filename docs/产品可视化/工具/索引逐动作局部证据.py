#!/usr/bin/env python3
"""Index explicitly selected review evidence by exact unit; never infer full completion."""
from pathlib import Path
import collections,csv,hashlib,json
ROOT=Path(__file__).resolve().parents[3];V=ROOT/'docs/产品可视化';M=ROOT/'docs/project-memory'
def read(p):return json.loads(p.read_text())
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def put(p,d):p.write_text(json.dumps(d,ensure_ascii=False,indent=2)+'\n')
product=read(V/'原型/public/data/product.json');ledger=read(V/'数据/细粒度覆盖台账.json')
actions={a['unit']:a for a in product['actions']};assert len(actions)==613
with (M/'04-文档注册表.csv').open(encoding='utf-8-sig',newline='') as f:docids={x['项目相对路径']:x['doc_id'] for x in csv.DictReader(f)}
registry=[
 ('labor','field_presentation','劳动标识及两种权源标签','劳动线长与两类权源标签来源核查.json','办理表单线长与两类权源语义分层说明.md','positions',{'production.submitReport','rule.engineeringSpec.createDraft'}),
 ('customer','field_presentation','工程客户六分组字段','工程客户六分组标签与原约束有限验证.json','工程客户确认六分组中文表单说明.md','positions',{'rule.engineeringSpec.createDraft'}),
 ('schedule','field_presentation','排程冻结输入字段','排程冻结输入七字段中文与字符串有限验证.json','AI按领域进入准确模拟准备说明.md','positions',{'schedule.simulate'}),
 ('names','navigation_labels','规则作者中文检索名称','准确办理任务分类检索与分页有限验证.json','准确办理任务分类检索与分页说明.md','ruleAuthorEntries',set()),
 ('ai','ai_handoff','AI本域模拟准备交接','AI本域模拟准备与准确动作有限验证.json','AI按领域进入准确模拟准备说明.md','exactPreparations',{'schedule.simulate','formula.simulateDraft','rule.simulateDraft'}),
 ('graph','terminal_presentation','链路与六端准备入口','链路193动作引用与六端展示逐项核对.json','链路节点与六端办理入口一致性说明.md','rows',{'schedule.simulate','production.submitReport'}),
 ('return_disposition','field_presentation','退货处置去向与受限客户条件','退货处置准确表单用途条件有限验证.json','一笔订单贯通教学与岗位交接说明.md','positions',{'return.dispose'}),
 ('row_object_branch','field_presentation','数组行内对象分支结构与逐行试填','数组对象分支逐行绑定有限验证.json','建设方案.md','positions',{'return.receiveIsolated'}),
 ('closed_branch_trial','field_presentation','封闭对象分支旧试填清单与撤销','封闭分支旧试填清单与可撤销采用有限验证.json','建设方案.md','positions',{'return.receiveIsolated'}),
 ('order_change_labels','field_presentation','订单变更中文字段与七分支','订单变更中文字段与七分支有限验证.json','建设方案.md','positions',{'order.requestChange'}),
 ('order_change_fixed_refs','field_presentation','订单固定引用三项及原行隔离','订单变更固定引用三项与原行隔离有限验证.json','建设方案.md','positions',{'order.requestChange'}),
 ('order_change_results','field_presentation','订单两响应效力及三类映射阅读','订单变更六截点与三映射有限验证.json','建设方案.md','positions',{'order.requestChange','order.applyApprovedChange'}),
 ('commodity_trade_owner','field_presentation','成交归属条件与明确空值','成交归属条件与明确空值有限验证.json','建设方案.md','positions',{'hedge.recordTrade'}),
 ('source_capture_journey','terminal_presentation','来源事件四层交接与三对象阅读','来源事件四层交接九场景有限验证.json','六端产品概览与实屏阅读说明.md','positions',set()),
 ('quality_measure_null','field_presentation','原措施计划明确空值与保留试填','原措施计划明确空值与保留试填有限验证.json','建设方案.md','positions',{'qualityCase.submitMeasure'}),
 ('quality_case_groups','field_presentation','客诉独立验证与关闭分组输入','客诉独立验证与关闭分组输入有限验证.json','建设方案.md','positions',{'qualityCase.verifyEffectiveness','qualityCase.close'}),
 ('purchase_quote_adoption','field_presentation','报价采用基数与未来范围三组输入','采购报价采用基数与未来范围分组有限验证.json','建设方案.md','positions',{'purchase.adoptSupplierQuotation'}),
 ('supplier_quote_input','field_presentation','来价登记追加四组与逐档三组','来价登记追加四组与逐档三组有限验证.json','建设方案.md','positions',{'supplier.registerQuotation','supplier.appendQuotationRevision'}),
 ('supplier_quote_decision','field_presentation','报价复核撤回目标与试填意图','报价复核撤回明确目标与意图有限验证.json','建设方案.md','positions',{'supplier.reviewQuotation','supplier.revokeQuotation'}),
 ('supplier_quote_reference','field_presentation','四报价身份与许可版本成对读取卡','四报价引用成对试填与保留原值有限验证.json','建设方案.md','positions',{'supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation','purchase.adoptSupplierQuotation'}),
 ('supplier_quote_target','field_presentation','报价追加审核撤回目标关联选择','报价三类目标关联选择有限验证.json','建设方案.md','positions',{'supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation'}),
 ('purchase_quote_scope_reference','field_presentation','报价价档批准成对关联与基数阅读','报价价档批准关联与数量边界有限验证.json','建设方案.md','positions',{'purchase.adoptSupplierQuotation'}),
 ('purchase_quote_result','result_presentation','五报价结果三组责任与准确字段','五报价结果三组责任与准确字段有限验证.json','建设方案.md','positions',{'supplier.registerQuotation','supplier.appendQuotationRevision','supplier.reviewQuotation','supplier.revokeQuotation','purchase.adoptSupplierQuotation'}),
 ('procurement_stage_result','result_presentation','采购五阶段三组结果与逐行映射','采购五阶段结果与逐行映射有限验证.json','建设方案.md','positions',{'purchase.submitRequestDraft','purchase.approveQuantity','purchase.issueInquiry','purchase.releaseOrder'}),
 ('procurement_draft_result','result_presentation','八草稿与工序委外发布结果','八草稿与委外发布结果有限验证.json','建设方案.md','positions',{'purchase.request.createDraft','purchase.request.reviseDraft','purchase.order.createDraft','purchase.order.reviseDraft','subcontract.order.createDraft','subcontract.order.reviseDraft','subcontract.releaseOrder'}),
 ('subcontract_pricing_result','result_presentation','委外两计价结果','委外未来变价与已收绝对计价结果有限验证.json','建设方案.md','positions',set()),
 ('quality_result','result_presentation','质量检验处置与客诉结果','质量检验处置与客诉结果集成有限验证.json','建设方案.md','positions',set()),
 ('quality_release_result','result_presentation','质量放行与免检生命周期结果','质量放行与免检生命周期结果集成有限验证.json','建设方案.md','positions',set()),
 ('warehouse_result','result_presentation','仓储盘点交付退货结果','仓储盘点交付退货结果集成有限验证.json','建设方案.md','positions',set()),
 ('finance_result','result_presentation','结算核销成本期间结果','结算核销成本期间结果集成有限验证.json','建设方案.md','positions',set()),
 ('finance_lifecycle_result','result_presentation','资金计划票据费用生命周期结果','资金计划票据费用生命周期结果集成有限验证.json','建设方案.md','positions',set()),
 ('people_result','result_presentation','人员工资申诉结果','人员工资申诉结果集成有限验证.json','建设方案.md','positions',set()),
 ('sales_order_result','result_presentation','销售订单结果','销售订单结果集成有限验证.json','建设方案.md','positions',set()),
 ('planning_production_result','result_presentation','计划生产结果','计划生产结果集成有限验证.json','建设方案.md','positions',set()),
 ('asset_energy_result','result_presentation','设备能源结果','设备能源结果集成有限验证.json','建设方案.md','positions',set()),
 ('engineering_result','result_presentation','工程确认结果','工程确认结果集成有限验证.json','建设方案.md','positions',set()),
 ('quality_remaining_result','result_presentation','质量剩余结果','质量剩余结果集成有限验证.json','建设方案.md','positions',set()),
 ('mold_result','result_presentation','模具结果','模具结果集成有限验证.json','建设方案.md','positions',set()),
 ('ai_extraction_handoff','ai_handoff','AI提取原位置与只读准确草稿交接','AI提取原位置单位与只读草稿交接有限验证.json','建设方案.md','exactPreparations',set()),
 ('content_output_result','result_presentation','文件知识输出结果','文件知识输出结果集成有限验证.json','建设方案.md','positions',set()),
 ('rule_governance_result','result_presentation','规则模拟结果','规则模拟结果集成有限验证.json','建设方案.md','positions',set()),
 ('platform_control_result','result_presentation','平台控制结果','平台控制结果集成有限验证.json','建设方案.md','positions',set()),
 ('supply_settlement_result','result_presentation','供应交付结算剩余结果','供应交付结算剩余结果集成有限验证.json','建设方案.md','positions',set()),
 ('management_capture_result','result_presentation','经营改进与后台来源结果','经营改进与后台来源结果集成有限验证.json','建设方案.md','positions',set()),
 ('improvement_business_journey','terminal_presentation','改进闭环责任链','改进闭环责任链集成有限验证.json','建设方案.md','rows',set()),
 ('content_business_journey','terminal_presentation','文件知识输出责任链','文件知识输出责任链集成有限验证.json','建设方案.md','rows',set()),
 ('quality_business_journey','terminal_presentation','质量真实物理与许可责任链','质量真实物理与许可责任链集成有限验证.json','建设方案.md','rows',set()),
 ('rule_business_journey','terminal_presentation','规则能力治理采用三层链','规则能力治理采用三层链集成有限验证.json','建设方案.md','rows',set()),
 ('engineering_business_journey','terminal_presentation','工程发布责任链','工程发布责任链集成有限验证.json','建设方案.md','rows',set()),
 ('planning_business_journey','terminal_presentation','计划派工责任链','计划派工责任链集成有限验证.json','建设方案.md','rows',set()),
 ('equipment_business_journey','terminal_presentation','设备维修恢复责任链','设备维修恢复责任链集成有限验证.json','建设方案.md','rows',set()),
 ('procurement_business_journey','terminal_presentation','采购实收责任链','采购实收责任链集成有限验证.json','建设方案.md','rows',set()),
 ('finance_business_journey','terminal_presentation','财务独立事实责任链','财务独立事实责任链集成有限验证.json','建设方案.md','rows',set()),
 ('people_business_journey','terminal_presentation','人员工资支付责任链','人员工资支付责任链集成有限验证.json','建设方案.md','rows',set()),
 ('mold_business_journey','terminal_presentation','模具保管资格责任链','模具保管资格责任链集成有限验证.json','建设方案.md','rows',set()),
 ('production_business_journey','terminal_presentation','生产多轴事实责任链','生产多轴事实责任链集成有限验证.json','建设方案.md','rows',set()),
 ('sales_business_journey','terminal_presentation','销售商业承诺责任链','销售商业承诺责任链集成有限验证.json','建设方案.md','rows',set()),
 ('energy_business_journey','terminal_presentation','能源独立事实责任链','能源独立事实责任链集成有限验证.json','建设方案.md','rows',set()),
 ('warehouse_business_journey','terminal_presentation','仓储完整职责责任链','仓储完整职责责任链集成有限验证.json','建设方案.md','rows',set()),
 ('correction_business_journey','terminal_presentation','受准纠正恢复责任链','受准纠正恢复责任链集成有限验证.json','建设方案.md','rows',set()),
 ('three_reference_input','field_presentation','准确引用输入关联','三个准确引用输入集成有限验证.json','建设方案.md','rows',set()),
 ('cost_renewal_reservation_input','field_presentation','成本续签测量准备引用输入','成本续签测量准备输入集成有限验证.json','建设方案.md','rows',set()),
 ('archive_assignment_sample_input','field_presentation','成本原档任职样件输入关联','成本原档任职样件生命周期输入集成有限验证.json','建设方案.md','rows',set()),
 ('direct_branch_trial_input','field_presentation','非明细分支明确差异采用','非明细分支试填公共接线有限验证.json','建设方案.md','rows',set()),
 ('external_branch_trial_input','field_presentation','显式外部引用分支有限采用','显式外部桥公共接线有限验证.json','建设方案.md','rows',set()),
 ('branch_business_labels','field_presentation','分支容器原字段与选项业务中文','分支业务标签公共接线有限验证.json','建设方案.md','rows',set()),
 ('bom_execution_receipt_input','field_presentation','BOM开工实收当前原行关联','BOM开工实收输入关联公共接线有限验证.json','建设方案.md','rows',set()),
 ('order_story_task_location','navigation_labels','教学截点准确任务定位返回','订单教学准确任务定位有限验证.json','建设方案.md','rows',set()),
 ('route_report_commercial_input','field_presentation','路线报工商业当前原行关联','路线报工商业输入关联公共接线有限验证.json','建设方案.md','rows',set()),
 ('order_story_upstream_task_location','navigation_labels','上游教学准确职责定位返回','订单教学上游准确任务定位有限验证.json','建设方案.md','rows',set()),
 ('shipment_depth_input','field_presentation','实际发运八深层原节点控件','发运深层原字段公共接线有限验证.json','建设方案.md','rows',set()),
 ('complete_task_lesson','field_presentation','工程组包与排程采纳完整独立教案','完整任务演练公共接线有限验证.json','建设方案.md','rows',set()),
 ('inspection_cost_touch_complete_task','field_presentation','检验成本触摸完整独立教案','检验成本触摸完整任务公共接线有限验证.json','建设方案.md','rows',set()),
 ('source_definition_summary','field_presentation','原定义易读摘要三准确代表','原定义速读公共有限验证.json','建设方案.md','rows',set()),
 ('wiki_submission_complete_task','field_presentation','Wiki完整送审独立教学','Wiki与字段外键公共接线有限验证.json','建设方案.md','rows',set()),
 ('payroll_mobile_import_views','terminal_presentation','同次草算移动维修与导入分支图','工资移动维修导入图公共接线有限验证.json','建设方案.md','rows',set()),
 ('engineering_import_authoring','terminal_presentation','工程结构与设备导入编制','工程结构与设备导入编制公共接线有限验证.json','建设方案.md','rows',set())]
scopes={
 'engineering_import_authoring':'仅ENG02四结构编制动作和ADM02单一设备草稿导入映射/完整unit/错误定位；56出处窗含1重复/4导航，不代全Schema、61目标、全链或正式运行验收。',
 'payroll_mobile_import_views':'仅HR02一次草算/移动EQ02三准确责任/平台两导入动作职责图，6+6+15截点/76源窗含重复/7跨页导航；不代全原B/61目标/全链路或正式业务验收。',
 'source_definition_summary':'仅3准确任务所选原Schema摘要/原始JSON及窄屏代表，不推全部字段深读或业务执行。',
 'wiki_submission_complete_task':'仅DOC02准确送审独立教学5情境/3错关联/8源窗/2导航，非真实送审发布/全动作验收；数据库结构证据单列。',
 'inspection_cost_touch_complete_task':'仅3准确任务固定教案的完整HTML路径/所列7-8-6情境/38出处窗/8导航；不代全原B、全部分支或正式业务/认证/设备/原unknown验收。',
 'complete_task_lesson':'仅2准确任务的完整独立教学路径/所列场景/24源窗/7导航；不代原完整业务、当前源/批准/原unknown或正式服务验收。',
 'order_story_upstream_task_location':'仅7教学截点20职责到14准确任务的100定位返回；不传业务/金额/批准，不代完整办理。',
 'shipment_depth_input':'仅准确发运8深层节点12原叶的有限控件及23出处窗；10可编辑/2const只定义，非全B、全发运或其它172占位完成。',
 'route_report_commercial_input':'仅三准确任务的当前原行/前序/三集合/范围关联及104出处窗、所记分页/窄屏；非法容器/索引反例有限核，不代真实原件、全条件或完整动作。',
 'bom_execution_receipt_input':'仅三准确任务当前试填原行的只读分层关联、79源窗和三窄屏；不代真实原件/完整校验/批准或完整动作。',
 'order_story_task_location':'仅五教学截点到三准确任务的定位和原情境返回；不传业务事实/金额/批准，不代业务办理或完整链验收。',
 'branch_business_labels':'仅9准确表单99来源位置中的中文呈现及十二局部实点/守卫；不是全部字段全中文、完整引用或完整动作。',
 'external_branch_trial_input':'仅4准确入口5分支的有限原const试填/旧值保留和九原件窗实核；非通用引用解析、真实批准/预算、完整动作或全端。',
 'direct_branch_trial_input':'仅5准确正向入口的有限const/enum试填、原件及局部浏览器；65结构候选不代语义覆盖，外部HR反例不计支持，非完整动作。',
 'archive_assignment_sample_input':'仅7准确输入关联、原档显式试填及任职/样件只读声明图、54源窗和所记局部；不是完整来源/全条件/全端或正式执行。',
 'cost_renewal_reservation_input':'仅成本两引用、续签只读关联及测量准备集合/条件的局部教学试填与33准确源窗；不代真实原件、完整动作或运行验收。',
 'three_reference_input':'仅三准确输入引用、只读工资关联、显式教学试填与所记17源窗/局部浏览器；不代完整动作/真实来源/正式执行。',
 'warehouse_business_journey':'仅45准确职责图、源窗和专项浏览器局部；非全部输入、端面或完整动作。',
 'correction_business_journey':'仅2准确职责图、源窗和专项浏览器局部；非全部输入、端面或完整动作。',

 'sales_business_journey':'仅25准确节点职责图解、源窗及局部浏览器；支持/guard和完整办理分开。',
 'energy_business_journey':'仅15准确节点职责图解、源窗及局部浏览器；支持/guard和完整办理分开。',

 'finance_business_journey':'仅27实际准确节点职责的图解、来源与局部浏览器，不混广义guard/支持或完整办理验收。',
 'people_business_journey':'仅14实际准确节点职责的图解、来源与局部浏览器，不混广义guard/支持或完整办理验收。',
 'mold_business_journey':'仅23实际准确节点职责的图解、来源与局部浏览器，不混广义guard/支持或完整办理验收。',
 'production_business_journey':'仅17实际准确节点职责的图解、来源与局部浏览器，不混广义guard/支持或完整办理验收。',

 'engineering_business_journey':'仅15准确图职责映射及所记局部浏览器，广义guard不全计；非完整动作、全分支或真实业务验收。',
 'planning_business_journey':'仅10准确图职责映射及所记局部浏览器，广义guard不全计；非完整动作、全分支或真实业务验收。',
 'equipment_business_journey':'仅28准确图职责映射及所记局部浏览器，广义guard不全计；非完整动作、全分支或真实业务验收。',
 'procurement_business_journey':'仅20准确图职责映射及所记局部浏览器，广义guard不全计；非完整动作、全分支或真实业务验收。',

 'improvement_business_journey':'仅15准确职责的链路映射/来源和局部浏览器；非全部guard、完整动作/全条件/全端或正式验收。',
 'content_business_journey':'仅31准确职责的链路映射/来源和局部浏览器；非全部guard、完整动作/全条件/全端或正式验收。',
 'quality_business_journey':'仅26准确职责的链路映射/来源和局部浏览器；非全部guard、完整动作/全条件/全端或正式验收。',
 'rule_business_journey':'仅72准确职责的链路映射/来源和局部浏览器；非全部guard、完整动作/全条件/全端或正式验收。',

 'content_output_result':'仅52准确结果定义/629所列位置与局部浏览器；人工预览/内部只读沿准确身份，非全输入/全条件/全端或完整动作验收。',
 'rule_governance_result':'仅88准确结果定义/1402所列位置与局部浏览器；人工预览/内部只读沿准确身份，非全输入/全条件/全端或完整动作验收。',
 'platform_control_result':'仅54准确结果定义/2002所列位置与局部浏览器；人工预览/内部只读沿准确身份，非全输入/全条件/全端或完整动作验收。',
 'supply_settlement_result':'仅67准确结果定义/1311所列位置与局部浏览器；人工预览/内部只读沿准确身份，非全输入/全条件/全端或完整动作验收。',
 'management_capture_result':'仅21准确结果定义/504所列位置与局部浏览器；人工预览/内部只读沿准确身份，非全输入/全条件/全端或完整动作验收。',

 'engineering_result':'仅47准确结果定义/563所列主及嵌套位置中文责任与局部预览；全部原递归/输入条件另核，真实响应未读，非完整动作验收。',
 'quality_remaining_result':'仅34准确结果定义/305所列主及嵌套位置中文责任与局部预览；全部原递归/输入条件另核，真实响应未读，非完整动作验收。',
 'mold_result':'仅23准确结果定义/615所列主及嵌套位置中文责任与局部预览；全部原递归/输入条件另核，真实响应未读，非完整动作验收。',
 'ai_extraction_handoff':'仅合成提取位置/单位/本次任务确认、只读准确草稿说明交接；不写正式字段、不授业务批准，不代真实文件解析或完整工程动作验收。',

 'sales_order_result':'仅28准确结果定义、216按入口归属的位置及局部浏览器阅读。人工预览与后台内部只读各沿证据，不增执行权、不代完整动作/全分支或真实验收。',
 'planning_production_result':'仅26准确结果定义、616按入口归属的位置及局部浏览器阅读。人工预览与后台内部只读各沿证据，不增执行权、不代完整动作/全分支或真实验收。',
 'asset_energy_result':'仅48准确结果定义、697按入口归属的位置及局部浏览器阅读。人工预览与后台内部只读各沿证据，不增执行权、不代完整动作/全分支或真实验收。',

 'subcontract_pricing_result':'仅本组2准确入口/31所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',
 'quality_result':'仅本组5准确入口/22所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',
 'quality_release_result':'仅本组10准确入口/198所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',
 'warehouse_result':'仅本组28准确入口/292所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',
 'finance_result':'仅本组15准确入口/235所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',
 'finance_lifecycle_result':'仅本组25准确入口/217所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',
 'people_result':'仅本组21准确入口/182所列结果位置的定义分组与局部浏览器预览；准确unit/AV不混，真实响应未读，不代完整动作、全部条件或业务验收。',

 'procurement_draft_result':'仅八准确草稿及工序委外发布54原结果位置中文/分组和四区九预览；不代真实保存、正式业务、库存/付款或全部输入结果验收，同code不合并身份。',
 'procurement_stage_result':'仅五准确响应30顶层/17逐行位置的定义中文和责任图、两岗位局部预览；非真实结果/完整集合或全部分支，不合并两个发布AV，不代完整动作验收。',
 'purchase_quote_result':'仅五准确结果42原位置的三组效力/中文与原指针、预览局部阅读；不等真实响应、全嵌套/所有分支、实际许可/采购采用或完整动作验收。',
 'purchase_quote_scope_reference':'仅准确采用的价档/批准两引用及基数只读三位置、合成关联与半开数值边界/局部原键；不是实际物料规格量纲时间政策准入、全价档或完整采用结果验收。',
 'supplier_quote_target':'仅三准确动作四原位置、合成报价/许可匹配后关联候选与显式试填、保旧目标和局部原键；非真实当前许可/原件准入、完整输入结果或全端验收。',
 'supplier_quote_reference':'仅四准确Observed报价引用12结构位置、合成卡成对试填/保旧值/清除和局部原键；不等真实供应商候选、当前许可、目标归属或完整动作通过。',
 'supplier_quote_decision':'仅两准确动作13原位置分组、决定中文/意图与局部原值预览，不代真实当前许可、独立批准/政策来源、stale或完整响应。',
 'supplier_quote_input':'仅94主/36分支原位置的中文分区、每档三组/性质意图与局部两行预览；不等全130浏览器、原件许可/NULL完整编码/区间冲突或实际报价批准。',
 'purchase_quote_adoption':'仅既有采购行报价采用19原位置三组中文/提示/基数与范围图示及局部预览，不等全部询报价、真实可比/许可/范围选择或实际商业变更验收。',
 'quality_case_groups':'仅两准确动作20原位置分组、中文枚举/提示及局部预览；真实独立资格/样本证据/关闭全集和全部结果未由此核完。',
 'quality_measure_null':'仅四个明确语义试填键和两原枚举的NULL/保值/准确来源及中文摘要；不是新Schema、真实原措施候选/证据集/实际完成或完整验证关闭验收。',
 'labor':'仅所列劳动线长/批准意图绑定/客户权源标签与结构位置；不等完整父契约阅读。',
 'customer':'仅工程客户参数子树标签、提示、枚举/const及原约束；不等全六组和所有caller验收。',
 'schedule':'仅准确原件的快照/摘要/字符串seed；释放变更其它字段与守卫未由此核完。',
 'names':'准确unit+AV匹配中文业务名；名称与导航核查，不证明参数/算法已审完。',
 'ai':'只核AI转原准确表单及评审说明，无模拟运行报告、预览或提交。',
 'graph':'只核引用及端面展示候选一致；不表示所有端面实点或领域语义复审。',
 'return_disposition':'仅现行479准确business叶的中文分组、三个去向/受限客户条件、切换清本次不适用客户/其它值保持及窄窗；不等完整原退货引用选择、影响结果或运行验收。',
 'row_object_branch':'仅此动作列出位置的数组对象分支结构可定位/每一级行上下文绑定，未逐动作复读全部业务；浏览器仅按proof明确局部，不等完整字段、条件清理或运行验收。',
 'closed_branch_trial':'仅明确封闭对象分支的结构判定、旧试填移除预览与受保护的本卡撤销；906变体/92单元为结构定位，浏览器仅退货接收局部，不等全部动作语义、完整编码或运行验收。',
 'order_change_labels':'仅准确订单申请原件的中文名称、七种分支、绝对量/关联键及四种条件填写提示；局部浏览器不等完整引用、输入编码、影响/结果或业务验收。',
 'order_change_fixed_refs':'仅两类固定引用的12结构位置、合成三项/正文对应、原行隔离和分层回看；不证明真实原系列/政策关系、完整字段或影响应用结果。',
 'order_change_results':'仅准确两响应效力与三类结果映射的34字段位置和独立合成六截点阅读；浏览器未执行实际命令/批准，也不等完整响应引擎或真实影响验收。',
 'commodity_trade_owner':'仅准确成交登记10位置中文/企业显式NULL与个人原身份切换保值及预览；不等真实员工合约候选、完整输入/来源防重/业务结果或全端验收。',
 'source_capture_journey':'仅捕获四结果与三源对象粒度/唯一及独立九场景阅读；浏览器只实点教学，不是后台准确动作试填/执行，不等完整采集或正式报工验收。'}
pending_units={a['unit'] for a in ledger['actions'] if a.get('sourceChangedNeedsReview')}
by_unit=collections.defaultdict(list);source_records=[]
for ident,kind,label,file,document,key,browser_codes in registry:
 path=V/'核查'/file;proof=read(path);groups=collections.defaultdict(list)
 for row in proof[key]:
  unit=row['unit']
  if unit in pending_units:continue
  assert unit in actions
  assert row['code']==actions[unit]['code']
  if row.get('av'):assert row['av']==actions[unit]['av']
  groups[unit].append(row)
 docpath='docs/产品可视化/'+document;assert docpath in docids and (ROOT/docpath).is_file()
 source_records.append({'id':ident,'evidence':'docs/产品可视化/核查/'+file,'sha256':sha(path),'document':docpath,'docId':docids[docpath]})
 for unit,rows in groups.items():
  fields=sorted({x.get('fieldPath') or x.get('field') or x.get('path') for x in rows if x.get('fieldPath') or x.get('field') or x.get('path')})
  browser=unit in proof['browserUnits'] if 'browserUnits' in proof else actions[unit]['code'] in browser_codes
  record_label=label;record_scope=scopes[ident]
  if ident=='labor':
   names={'labor_line_leader':'本条劳动线长标识','approval_intent_scope_binding':'批准意图与范围绑定','customer_confirmation_authority_policy':'客户权源与有效性配置'}
   kinds=sorted({x['kind'] for x in rows});record_label='、'.join(names[k] for k in kinds)
   record_scope='仅本动作所列'+record_label+'字段及结构位置；不等完整父契约阅读。'
  by_unit[unit].append({'indexOwner':'VIS-SCOPED-20261023','id':ident,'type':kind,'label':record_label,
   'evidence':'docs/产品可视化/核查/'+file,'evidenceSha256':sha(path),'document':docpath,'docId':docids[docpath],
   'scope':record_scope,'recordedPositions':len(rows),'fieldPaths':fields,
   'browserPartialRecorded':browser,'browserScope':'本动作在该专项有局部实点，准确范围仍读原证据。' if browser else '本专项未记录该动作逐项实点；机器/标签记录不冒浏览器验证。',
   'fullActionValidated':False})
for action in ledger['actions']:
 current=action.get('scopedReviews',[])
 action['scopedReviews']=[x for x in current if x.get('indexOwner')!='VIS-SCOPED-20261023']+by_unit.get(action['unit'],[])
ledger['scopedActionEvidenceIndex']={'version':'VIS-SCOPED-20261023','kind':'已选择局部专项证据的准确单元索引；不回填早期全历史或推定完整完成',
 'sources':source_records,'excludedPendingSourceUnits':sorted(pending_units),'indexedUnits':len(by_unit),'indexRecords':sum(map(len,by_unit.values())),
 'fullActionValidationInferred':False,'candidatesWithoutUnit':'账号安全/现金作者候选无准确unit/AV，不虚构动作行'}
put(V/'数据/细粒度覆盖台账.json',ledger)
print('indexedUnits',len(by_unit),'records',sum(map(len,by_unit.values())))
