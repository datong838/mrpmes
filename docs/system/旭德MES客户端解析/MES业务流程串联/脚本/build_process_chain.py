# -*- coding: utf-8 -*-
"""
MES 业务流程串联 · 生成器（只读）
================================================
把前几轮"数据库层 / 客户端层 / 服务层"的静态解析结果，按【业务实例·业务流程】重新
串联成"全链路"：客户接单 → 排产 → 采购备料 → 生产报工 → 质检 → 入库 → 发货 →
结算 → 应收/应付 → 资金回笼 → 月末结账，并输出可视化 HTML（业务流程图）+ Markdown。

数据来源（全部为既有静态解析产物，本脚本【不连库、不连网、不写 生产环境】）：
  MES数据库解析/数据导出/*.csv          （表/过程/视图目录）
  MES客户端解析/对齐分析/domain_objects.csv（域→对象）
  MES客户端解析/报告文档/MES_窗体功能全解.md （窗体标题/动作/关联表）
  MES客户端解析/功能地图/MES_全模块功能项表.csv

用法：
  python build_process_chain.py
产物：
  ../MES_业务全链路.html
  ../文档/*.md
  ../数据/流程链路矩阵.csv
"""

import os
import csv
import html

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # 交付根：MES业务流程串联

# ---------------------------------------------------------------- 域配色（浅色主题）
DOMAIN_COLOR = {
    "① 客户订单": "#2563eb",
    "② 生产与排产": "#059669",
    "③ 模具管理": "#7c3aed",
    "④ 委外加工": "#0891b2",
    "⑤ 销售发货": "#ea580c",
    "⑥ 销售结算与应收": "#dc2626",
    "⑦ 采购与应付资金": "#ca8a04",
    "⑧ 材料出入库与库存": "#0d9488",
    "⑨ 仓库与物料": "#65a30d",
    "⑩ 基础资料": "#64748b",
    "⑪ 质检化验": "#db2777",
    "⑫ 设备与能源": "#9333ea",
    "⑬ 薪资管理": "#78716c",
    "⑭ 文档审批": "#0ea5e9",
    "⑮ 业务费结算": "#f59e0b",
    "⑯ 系统与权限": "#475569",
    "⑰ 报表查询": "#6b7280",
    "⑱ 结帐与计算": "#b91c1c",
    "⑲ 长江铝价/期货": "#a16207",
    "⑳ 通用选择器": "#94a3b8",
    "㉑ 系统内置": "#a1a1aa",
}


def dc(d):
    return DOMAIN_COLOR.get(d, "#475569")


# ---------------------------------------------------------------- 流程数据
# 每步：s=阶段, w=关键窗体, p=存储过程, t=数据表, n=说明
PROCESSES = [
    {
        "id": "P1",
        "name": "客户订单（接单 → 订单确认）",
        "domain": "① 客户订单",
        "trigger": "客户下达订单；或以「预示订单 / 授权库存」方式预先导入",
        "goal": "把客户需求变成可排产的订单，并绑定工艺路线与交期",
        "steps": [
            {"s": "订单录入 / 导入", "w": "Tfrmddlr 订单录入、Tfrmkhdd 订单管理、TfrmImportPreOrder 导入预示订单",
             "p": "edit_khddml、edit_khddnr", "t": "khddml（订单主）、khddnr（订单明细）、temp_order",
             "n": "支持手工录入与模板导入；导入预示订单/授权库存属「人工 Excel 桥接」环节"},
            {"s": "订单要素调整", "w": "TfrmAdjustOrderDate 调整交货期、TfrmAdjustOrderQauntity 调整数量、TfrmChangeOrderClcz 更改材质、TfrmSetOrderDeliveryDets 批次交付计划",
             "p": "edit_khddnr、edit_khddColor", "t": "khddnr、khddnrColor、khddnrPrjDeliveryDets",
             "n": "交期/数量/材质/批次交付计划决定后续排产口径"},
            {"s": "工艺路线指定", "w": "TfrmEditOrderGy 编辑订单工序、TfrmOrderDoSettle 订单生产工序设置、TfrmOrderPmDetails 订单日历",
             "p": "edit_khddcpzpgx、edit_cpzpgx、change_cpzpgx", "t": "khddcpzpgxb（订单产品工序）、wlxhPmPrjCata、pmPackage、pubgyxx",
             "n": "订单工序 = 排产与计件的依据"},
            {"s": "订单确认 / 财务审核", "w": "Tfrmkhdd 订单管理（整张确认 / 全部确认 / 财务审核）",
             "p": "edit_khddml、cacu_khddPmDetails", "t": "khddml、khddnr、khddPmDetails",
             "n": "确认后订单进入排产池；作废/挂起由权限项控制"},
            {"s": "订单排产明细形成", "w": "TfrmPlanOrder 订单PO计划、TfrmDOforOrder 订单生产流转、TfrmViewOrderFlow 订单流转浏览",
             "p": "cacu_khddPmDetails、edit_outDoRkd、edit_outDoCkd", "t": "khddPmDetails、khddcpzpgxb、wlxhPmPrjCata、yearInitStoreForMegerPh",
             "n": "订单明细 → 排产明细的累计，是主干链的一环"},
        ],
        "outputs": ["已确认订单 khddml/khddnr", "订单工序 khddcpzpgxb", "排产明细 khddPmDetails"],
        "risks": [
            "订单确认/作废/工艺路线指定均为独立权限位，权限错配会导致「能录不能确认」",
            "∅ 库内无菜单表，订单菜单硬编码在客户端，改造需同时动客户端与库",
        ],
    },
    {
        "id": "P2",
        "name": "生产与排产（欠料 → 排产 → 作业令 → 报工）",
        "domain": "② 生产与排产",
        "trigger": "订单确认后，计划员按交期、产能、模具与物料齐套情况排产",
        "goal": "把订单拆成工序级作业，落到机台/班组，回收实际产出",
        "steps": [
            {"s": "物料需求 / 欠料分析", "w": "Tfrmwlxq 物料需求分析、TfrmNeedPmCata 车间欠料表、TfrmNoDoQuantity 未产订单型材与棒量",
             "p": "edit_MaterilNeed / edit_new_MaterilNeed / edit_2025MaterilNeed、edit_wlxhTotalFinished",
             "t": "materialNeedCata、materialNeedDetails、materialNeedBindScsb、materialNeedBindKhdd、wlxhFinishedQuan",
             "n": "欠料结果是采购申请的直接输入 → 与 P3 采购链衔接"},
            {"s": "排产 / 工序排产", "w": "TfrmNewPm 排产明细、Tfrm2025GyPmDet 工序排产、TfrmPmDetails1 生产计划日历、TfrmPmOrder 调整作业次序",
             "p": "edit_SchedulDetails、close_schedul、edit_order_job", "t": "orderSchedulDetails、scheduleTotalInfo、khddPmDetails、wlxhPmPrjCata",
             "n": "产能日历 / 交期 / 模具可用性共同约束"},
            {"s": "作业令下发", "w": "TfrmDoAllDetails 作业令汇总、TfrmSetDoPrintCol 设置作业令打印列",
             "p": "edit_order_job", "t": "khddPmDetails、khddcpzpgxb、produceFinishDetails",
             "n": "作业令 = 机台执行凭证，支持打印流转卡"},
            {"s": "生产流转 / 报工", "w": "TfrmOtherGySccl 工序报工、TfrmDOforOrder 订单生产流转、TfrmViewInnerDoDetaisl 内部库存明细帐、扫码报工",
             "p": "edit_FinishDetails、edit_2024FinishDetails、edit_2026FinishDetails、edit_sclzfk",
             "t": "produceFinishDetails（完工明细）、produceFinishCata、produceDutyBm、produceWorkers、produceRoadMap",
             "n": "★ 完工上报 = 业务主干起点，级联触发库存结转与订单累计"},
            {"s": "计件工资", "w": "TfrmWagesRpt 生产工资报表（生产工资 / 计算工人工资 / 生成工资报表）",
             "p": "edit_FinishDetails（写 produceWorkers）", "t": "produceWorkers、view_wages_standard、salaryData/salaryCatalog",
             "n": "按完工明细 + 定额计算；薪资模块无对应权限项"},
            {"s": "流转平衡 / 成品率", "w": "TfrmWlPmFlowRpt 产品流转平衡表、Tfrmprate 异常成品率、Tfrmscclfx 产能分析",
             "p": "edit_prate、view_produce_workerCount", "t": "productionrate、produceFinishDetails、wlmz",
             "n": "成品率异常会影响结算计量口径"},
        ],
        "outputs": ["工序排产 orderSchedulDetails", "完工明细 produceFinishDetails", "型号完工量 wlxhFinishedQuan", "库存台账 wlmz / wlGyStore"],
        "risks": [
            "★ 结转全靠存储过程内部 EXEC，库内 0 触发器 —— 过程改错会静默破坏一致性",
            "部分过程按年硬编码（edit_2024/2026FinishDetails、look_2027innerStore），年度切换是手工强耦合环节",
            "原辅料库存/能源等 50 张表为客户端直连，无存储过程兜底，审计易漏",
        ],
    },
    {
        "id": "P3",
        "name": "物料需求 → 采购 → 原料入库（供应链）",
        "domain": "⑦ 采购与应付资金 / ⑧ 材料出入库与库存",
        "trigger": "生产欠料或安全库存触发；车间提物料申请",
        "goal": "保障原料（铝棒/辅料）供应，形成应付账款",
        "steps": [
            {"s": "物料申请", "w": "Tfrmclcgsj 申请物料明细、Tfrmclcgsjlr 申请物料单编辑、TfrmChooseMaterialNeed",
             "p": "edit_MaterilNeed 系列", "t": "materialNeedCata、materialNeedDetails、materialNeedBindScsb、pubclxx",
             "n": "物料申领链；权限项「物料申领/物料申领核准/采购核准」"},
            {"s": "采购计划 / 询价", "w": "Tfrmclcgjh 物料采购计划、Tfrmclcgjhlr、Tfrmcgxj 采购询价、Tfrmeditcgxj 讯价编辑、TfrmBuyPrice 材料采购价格对比",
             "p": "edit_clcgdml、edit_clcgdnr、edit_cgsqdnr、look_clxq、look_clxhtj", "t": "cljhcgdml、cljhcgdnr、clcgsqdml、clcgsqdnr",
             "n": "供应商询价与交易价确认；权限项「采购询价/交易价确认」"},
            {"s": "核准采购", "w": "TfrmSetBuyQauantityAndGys 核准采购", "p": "audit_clcgdnr、edit_clcgdnr", "t": "cljhcgdnr、cljhcgdml",
             "n": "核准后才允许收货"},
            {"s": "收货 / 原料入库", "w": "TFrmrkd 入库单登记表、TFrmclrkxx 入库单、TfrmChooseClrkdml 选择材料采购入库单、TFrmmyclpdb 物料盘点表",
             "p": "edit_clrkd / edit_new_clrkd、edit_rkdgj、edit_rkdpldh、edit_rkclcx、edit_shd、edit_wlfl",
             "t": "clrkdml、clrkdnr、clshdml、clshdnr、clpdbml、clpdbnr、clzj",
             "n": "入库单与采购单对账（对账状态在 clrkdml）"},
            {"s": "废铝换棒 / 委外返厂", "w": "TfrmWasteAlCata 废铝换棒出库、TfrmWasteAlRkCata 废铝换棒返厂、TfrmWastAlDetails、TfrmWastAlRkDetails",
             "p": "edit_wastOut、edit_wastAlRk", "t": "wasteOutCata/Details、wasteAlRkCata/Details",
             "n": "挤压行业的铝棒循环补给环节"},
            {"s": "应付账款形成", "w": "Tfrmyfkbook 应付款台账、Tfrmyfkmxz 应付账款明细帐、Tfrmyfzktz 应付往来账款调整一览",
             "p": "edit_yfkqcye、edit_yfwlztz、look_yfkye、look_yfzkmxz", "t": "yfkqcye（期初应付）、yfwlztz、wlkqcye",
             "n": "入库 → 应付挂账，与 P9 资金链衔接"},
        ],
        "outputs": ["采购计划 cljhcgdml/nr", "入库单 clrkdml/nr", "应付台账 yfkqcye/yfwlztz"],
        "risks": [
            "38 张堆表无主键无索引（最大 clcgsqdml），采购/入库量级增长后查询会退化",
            "材料入库明细 clrkdnr 被 20 个对象引用，是采购↔库存↔成本的关键交汇点",
        ],
    },
    {
        "id": "P4",
        "name": "委外加工（外协出库 → 加工 → 入库 → 结算）",
        "domain": "④ 委外加工",
        "trigger": "本厂产能不足或需特殊表面处理，工序外发",
        "goal": "外协在制品与费用的闭环管理",
        "steps": [
            {"s": "委外出库", "w": "Tfrmwljg 委外加工出库目录、Tfrmwljgdlr 委外加工出库单编辑",
             "p": "edit_outDoCkd、edit_outDoBill", "t": "outDoCkdCata、outDoCkDetails、outDoBillCata/Det", "n": "外发在制品出门"},
            {"s": "委外加工", "w": "TfrmOutDoPriceSettle 外协价格与产能、TfrmEditOutDoPriceSettle",
             "p": "edit_outDoCapactiyPrice", "t": "outDoCapacityPrice", "n": "外协单价与产能维护，需审核"},
            {"s": "委外入库", "w": "Tfrmwjgrkml2 委外加工入库单目录、Tfrmwjgrknr2 委外加工入库单编辑",
             "p": "edit_outDoRkd", "t": "outDoRkdCata、outDoRkDetails", "n": "★ 与生产完工共用结转引擎"},
            {"s": "外协明细 / 台账", "w": "TfrmViewOutDoDetaisl 外协加工明细、TfrmWjgBook 外协加工台帐",
             "p": "look_yfkye、look_yfzkmxz", "t": "outDoRkDetails、outDoCkDetails、yfkqcye", "n": "外协库存与应付联动"},
            {"s": "委外结算", "w": "TfrmBatchOutDoJS 委外批量结算", "p": "edit_outDoBill", "t": "outDoBillCata/Det、outDoRkdCata",
             "n": "结算进入采购发票 / 应付链"},
        ],
        "outputs": ["委外出库 outDoCkdCata/Details", "委外入库 outDoRkdCata/Details", "委外结算 outDoBillCata/Det"],
        "risks": ["委外出库/入库编辑过程 edit_outDoCkd / edit_outDoRkd 直接进入主干结转链，改动需评估库存影响"],
    },
    {
        "id": "P5",
        "name": "模具管理（入库 → 使用 → 返修报废 → 费用结算）",
        "domain": "③ 模具管理",
        "trigger": "新模到货 / 生产需上模 / 模具磨损需返修",
        "goal": "模具全生命周期台账与挤压力平衡",
        "steps": [
            {"s": "模具工装入库", "w": "TFrmshdbrowes 模具工装入库清单、Tfrmshtzd 模具工装入库单、TfrmVerifyIntoStock 模具核准入库",
             "p": "edit_mjshd、edit_shd", "t": "clshdml、clshdnr、mjqcxx、clrkdnr", "n": "走材料审核单/入库单体系"},
            {"s": "模具台账 / 库位", "w": "Tfrmmjgl 模具管理、TfrmChangeModalPosition 修改库位", "p": "look_all_mjxx/3/4",
             "t": "mjqcxx（模具清册）、mjOtherWlxhs、modelInOut", "n": "模具启用 / 报废 / 核准报废"},
            {"s": "模具使用记录", "w": "Tfrmmjsyjlml 模具使用记录目录、Tfrmmjysjldj 模具使用原始记录表、Tfrmmjgzk 模具跟踪卡",
             "p": "edit_mjsyjl、edit_modelInOut", "t": "mjsyjl、modelInOut、wlztz", "n": "跟踪卡是挤压工位的核心凭证（423 人授权）"},
            {"s": "日常维护 / 返修", "w": "TfrmModelDay 模具日常维护、TfrmModelDayEdt、TfrmModInOut 模具返修出入厂、TfrmEdtModInOut 模具送/返修单",
             "p": "edit_modelWhjl、edit_modelInOut", "t": "modelWhjl、modelInOut", "n": "维护记录 + 出入厂记录"},
            {"s": "报废", "w": "Tfrmmjbfsj 模具报废", "p": "del_modal", "t": "mjqcxx、mjqcxx（历史）", "n": "报废需核准（权限项「核准报废」）"},
            {"s": "费用结算 / 统计", "w": "Tfrmmjfyjs 模具费用结算、TfrmModelStat 模具日常统计", "p": "look_mjfyjs、look_overMjfyjs",
             "t": "mjqcxx、cljhcgdnr、clshdnr", "n": "模具费进入产品成本口径"},
        ],
        "outputs": ["模具清册 mjqcxx", "使用记录 mjsyjl", "维护记录 modelWhjl", "模具费用结算 look_mjfyjs"],
        "risks": ["模具费用与成本/结算口径耦合，且 view_moudle_pm_Weight / view_okModalCount / view_selfMoudle_pmRate 三个视图供客户端直读"],
    },
    {
        "id": "P6",
        "name": "质检化验（铝棒化验 → 质检记录 → 报告）",
        "domain": "⑪ 质检化验",
        "trigger": "原料到货 / 生产过程中 / 成品出厂前",
        "goal": "原材料成分与产品质量数据留痕，支撑质量追溯",
        "steps": [
            {"s": "铝棒化验", "w": "Tfrmhysjml 铝棒化验数据目录、Tfrmhysjlr 铝棒化验数据录入", "p": "edit_hysj", "t": "rllhysj",
             "n": "铝棒成分化验（投入量/成分）"},
            {"s": "质检项目维护", "w": "TfrmQaItems 通用质检项目、TfrmChooseQaItem / TfrmChooseQaItemType", "p": "edit_zjd、DB_AddZJD / DB_DelZJD",
             "t": "qaItem、qaItemType、jcyzl、zjlcd", "n": "质检标准 / 项目 / 项目类别"},
            {"s": "质检记录", "w": "TfrmQaDataCata 质检记录、TfrmEditQaRecorder 编辑质检记录", "p": "DB_AddZJXX / DB_CancelZJXX / DB_EditCpzjd / DB_DelCpzjd",
             "t": "qaItemRecorder、qaItem", "n": "按订单/批号记录检验结果"},
            {"s": "质检报告", "w": "TfrmQaLblSet 质检报告模板、TfrmSetQaRptPmPara 设置质检报告工艺参数、TfrmVieQaItemPdf 质检指示图",
             "p": "—（模板与 PDF 走本地/服务层）", "t": "lblSetDetails、qaItemRecorder", "n": "报告模板 + 指示图 PDF"},
            {"s": "物料质量备忘", "w": "TfrmWlQuInfo 物料质量备忘、TfrmEditWlQuInfo 编辑客户投诉", "p": "edit_quInfo", "t": "wlQuInfo",
             "n": "★ wlQuInfo.ftpFileName 是全库唯一与服务层文件接口相关的字段"},
        ],
        "outputs": ["铝棒化验 rllhysj", "质检记录 qaItemRecorder", "物料质量备忘 wlQuInfo"],
        "risks": ["质检模块在权限目录里只有 4 个模块 9 项，但 qaItem*/wlQuInfo 全部为客户端直连（无存储过程），审计盲区"],
    },
    {
        "id": "P7",
        "name": "销售发货（发货通知 → 配车 → 出库对账）",
        "domain": "⑤ 销售发货",
        "trigger": "订单完工并检验合格，客户催货",
        "goal": "按订单/批次组织发运，形成发货与运费凭证",
        "steps": [
            {"s": "发货通知", "w": "Tfrmfh 发货通知一览、Tfrmfhdlr 发货单通知录入、TfrmSimpleFhjh 计划发货单、TfrmSetDate 更改发货日期",
             "p": "edit_jhfhdnr、edit_fjhjh_xsfhdnr、chang_fhzt、del_fhdml", "t": "fhdml、fhdnr、khddnr、sailprice",
             "n": "按订单生成发货通知，可批量关闭"},
            {"s": "配车发货", "w": "Tfrmxsfh 配车发货一览、Tfrmxsfhlr 配车发货单录入、TfrmSailDetails 发货明细、TfrmChoseFhdForCar",
             "p": "edit_xsfhdnr、edit_2025xsfhdnr", "t": "xsfhdml、xsfhdnr、xsfhdFlow", "n": "发货码单 / 物流单据"},
            {"s": "出库与库存扣减", "w": "TfrmChoosePh 选择产品批号、TfrmBusiFlowData 期初发货/产量",
             "p": "edit_xsfhdnr、edit_clckdnr", "t": "xsfhdnr、xsfhdFlow、clckdnr、wlmz", "n": "发货即出库，影响成品库存"},
            {"s": "运费管理", "w": "TfrmCarManageCata 车辆运费管理、TfrmCarManageDet、Tfrmxsyftzml 销售运费、TFrmxsyfdnr 销售运费单",
             "p": "edit_carriage、edit_CarManage、edit_call", "t": "carManageCata/Det、carriage_details", "n": "运费进入业务费结算"},
            {"s": "发货对账", "w": "Tfrmxsfh（确认对账 / 取消对账）", "p": "edit_xsfhdnr", "t": "xsfhdml、xsfhdnr", "n": "对账 → 结算前置条件"},
        ],
        "outputs": ["发货通知 fhdml/nr", "配车发货 xsfhdml/nr", "运费凭证 carManageCata/Det"],
        "risks": ["xsfhdnr 被 23 个对象引用，是销售↔库存↔结算的枢纽"],
    },
    {
        "id": "P8",
        "name": "销售结算与应收（定价 → 结算 → 开票 → 回款）",
        "domain": "⑥ 销售结算与应收",
        "trigger": "发货对账完成，进入结算周期",
        "goal": "把发货变成应收，把回款核销到订单",
        "steps": [
            {"s": "销售定价", "w": "Tfrmsailprice 销售定价、TfrmSailPriceAudit 报价审核、TfrmBatchAdjustSalePrice 批量调整定价",
             "p": "edit_bjxx、edit_prate", "t": "sailprice、khddnr、wlmz", "n": "定价方式 + 批量调整 + 送审/审核"},
            {"s": "销售结算单", "w": "Tfrmjsdml 销售结算单登记目录、Tfrmjsdlr 销售结算单、TfrmChooseJsdnr 选择结算单和应收调整",
             "p": "edit_xsjsdnr、edit_2025xsjsdnr", "t": "xsjsdml、xsjsdnr、khddnr、clrkdnr", "n": "结算单 = 应收账款的来源凭证"},
            {"s": "销售发票", "w": "TfrmBillCatalog 销售发票、TfrmEdtBill 销售发票编辑、Tfrmyskwkpmx 未开票明细、TfrmHtAccBook 黄田对账",
             "p": "edit_sailBill", "t": "sailBillCat、sailBillDet、xsjsdnr、accBookDetails", "n": "开票 → 应收与税务口径"},
            {"s": "应收账款管理", "w": "Tfrmyszkml 应收账款管理、Tfrmyskmxz 应收账款明细帐、Tfrmyszk 期初应收账款余额",
             "p": "look_yszk_mx、look_yszk_zz、look_yszk_acc_mx、look_yszk_2025mx、look_percoustomer_income",
             "t": "pubkhxx、yfkqcye、wlkqcye、xsjsdml/nr", "n": "总账 / 明细账 / 账龄"},
            {"s": "货款回笼 / 核销", "w": "Tfrmyszkrjz 资金日记账、Tfrmhkhl 资金日记账、TfrmChooseHkhl 选择承兑汇票",
             "p": "edit_wlztz、edit_yfwlztz、look_interest", "t": "hkhl、hkhlHonourDet、wlztz、yfwlztz", "n": "回款核销到订单 ↔ 应收减少"},
            {"s": "应收款调整 / 退货", "w": "Tfrmyszktz 应收款调整一览、Tfrmtzwlznr 应收往来账调整、Tfrmxsthml 销售退回、Tfrmxsthnr 销售退回录入",
             "p": "edit_thjl、edit_wlztz、edit_sailBill", "t": "thjlml、thjlnr、wlztz", "n": "退货与调整冲减应收"},
            {"s": "销售汇总 / 业务费", "w": "TfrmTotalSale 销售汇总表、Tfrmywfjs 业务费用结算、Tfrmxtxsfyml 其它销售费用",
             "p": "edit_other_sellfee、look_percoustomer_income", "t": "other_sellfee_catalog/details、productionrate", "n": "业务费/运费汇总"},
        ],
        "outputs": ["销售结算单 xsjsdml/nr", "销售发票 sailBillCat/Det", "回款核销 hkhl", "应收余额"],
        "risks": ["财务/应收由业务员在 MES 内直接操作（机名「总账/行销」），与外部财务系统无自动对接，靠人工"],
    },
    {
        "id": "P9",
        "name": "资金与应付（资金台账 → 应付 → 付款 → 反记账）",
        "domain": "⑦ 采购与应付资金",
        "trigger": "日常资金收付、采购挂账、月度资金计划",
        "goal": "资金收付与应付账款的登记、审核与核销",
        "steps": [
            {"s": "资金账号 / 账户", "w": "TfrmCapitalAccount 资金帐号、TfrmChooseAccNumber 选择资金帐号、TfrmChooseCompany 选择结算公司",
             "p": "—", "t": "pubBankAccount、pubBankAccUser、pubAccset", "n": "银行账户与账套"},
            {"s": "资金日记账", "w": "TfrmCapitalMain 资金台帐、Tfrmyszkrjz 资金日记账、TFrmfjz 反记账",
             "p": "edit_fkrjz、db_fjz、DB_cljz", "t": "fkrjz（付款日记账）、hkhl、accBookDetails", "n": "日常收付登记 + 审核"},
            {"s": "应付账款", "w": "Tfrmyfkbook 应付款台账、Tfrmyfkmxz 应付账款明细帐、Tfrmyfzktz 应付往来账款调整一览、TfrmOutDoBillCata 采购发票",
             "p": "edit_yfkqcye、edit_yfwlztz、edit_outDoBill、edit_fkrjz", "t": "yfkqcye、yfwlztz、outDoBillCata/Det、fkrjz", "n": "采购发票 → 应付 → 付款"},
            {"s": "付款 / 核销", "w": "Tfrmyfkmxz（批量对账）、TfrmCapitalMain", "p": "edit_fkrjz、edit_wlztz", "t": "fkrjz、wlztz、hkhl", "n": "核销应付款（权限项「核销应付款」）"},
            {"s": "资金预算 / 计划", "w": "TfrmCapProject 资金计划", "p": "—", "t": "—", "n": "资金计划编制"},
            {"s": "进口数据 / 期初", "w": "TfrmImportReciData 导入应付款明细数据、Tfrmyfzk 客户期初应付账款余额",
             "p": "edit_yfkqcye", "t": "yfkqcye、wlkqcye", "n": "期初结转与外部数据导入"},
        ],
        "outputs": ["资金日记账 fkrjz", "应付台账 yfkqcye/yfwlztz", "银行账户 pubBankAccount"],
        "risks": ["资金/应付模块权限项密集（采购与应付资金域 17 表 13 过程），是高权限敏感区"],
    },
    {
        "id": "P10",
        "name": "月末结账（材料结账 → 财务结账 → 会计期间）",
        "domain": "⑱ 结帐与计算",
        "trigger": "月末，物料与财务需要封账",
        "goal": "结转期间、锁定单据、生成期间报表",
        "steps": [
            {"s": "物料月末结账", "w": "物料 → 物料月末结帐、Tfrmwlpdtz 物料盘点调整、Tfrmwlpdtzedit",
             "p": "DB_cljz（材料结账）、edit_wlpd、DB_CLPDBXX", "t": "wlpdjl、clpdbml/nr、myclkcpdbml、wlmz", "n": "盘点差异 → 结账前调整"},
            {"s": "会计期间设置", "w": "TFrmkjqj 会计期间", "p": "DB_kjqj", "t": "kjqj（会计期间，14 个过程引用）", "n": "★ 结账总开关"},
            {"s": "单据锁定 / 反记账", "w": "TfrmLockBusiDoc 单据锁定/解锁、TFrmfjz 反记账、月度反记账",
             "p": "db_fjz、DB_cljz", "t": "kjqj、fkrjz、accBookDetails", "n": "封账后禁止改动；反记账用于纠错"},
            {"s": "期间报表", "w": "Tfrmtjxzs 统计小助手、客户化报表（Tfrmsheet）",
             "p": "look_* 系列报表过程（40 个）", "t": "各业务表 + view_* 视图", "n": "报表为 look_* 过程 + view_* 视图"},
        ],
        "outputs": ["会计期间 kjqj", "结账后期间报告", "盘点调整 wlpdjl"],
        "risks": ["DB_cljz / db_fjz / DB_kjqj 是全局影响最大的过程，结账口径错误会波及全部模块"],
    },
    {
        "id": "P11",
        "name": "辅助流程（退货 / 废铝换棒 / 盘点调整）",
        "domain": "⑧ 材料出入库与库存 / ⑨ 仓库与物料",
        "trigger": "客户退货；铝棒回炉；期末盘点差异",
        "goal": "处理主干之外的例外与调整",
        "steps": [
            {"s": "销售退回", "w": "Tfrmxsthml 销售退回、Tfrmxsthnr 销售退回录入", "p": "edit_thjl", "t": "thjlml、thjlnr", "n": "退货入库 + 应收冲减"},
            {"s": "废铝换棒出库/返厂", "w": "TfrmWasteAlCata、TfrmWasteAlRkCata、TfrmWastAlDetails、TfrmWastAlRkDetails",
             "p": "edit_wastOut、edit_wastAlRk", "t": "wasteOutCata/Details、wasteAlRkCata/Details", "n": "挤压废铝循环"},
            {"s": "料盘点 / 期初", "w": "TFrmmyclpdb 物料盘点表、Tfrmclpdb 期初物料盘点表、Tfrmclqclr 期初物料库存明细",
             "p": "edit_clqcpdb、edit_clqcpdbnr、DB_CLPDBXX、edit_wlkqcye", "t": "clpdbml/nr、clpdblr、myclkcpdbml、wlkqcye", "n": "盘点 → 差异 → 调整结账"},
            {"s": "物料差异分配", "w": "Tfrmclcyfl 材料差异分类明细", "p": "edit_clqcpdbnr、now_clkc", "t": "clpdbnr、myclkcpdbml", "n": "差异按类别分摊"},
        ],
        "outputs": ["退货单 thjlml/nr", "废铝换棒单 waste*", "盘点表 clpdbml/nr"],
        "risks": ["盘点调整直接影响库存与结账，权限极窄（部分功能项 0 人授权）"],
    },
    {
        "id": "P12",
        "name": "期货套保与铝价（价格风险管理）",
        "domain": "⑲ 长江铝价/期货",
        "trigger": "铝价波动，需对原材料成本做套期保值",
        "goal": "跟踪现货/期货铝价，做采销价差与套保台账",
        "steps": [
            {"s": "铝锭价格", "w": "TfrmCJalPriceCata 长江/上海铝锭价格", "p": "—", "t": "cjAlPrice", "n": "价格基准录入"},
            {"s": "期货交易", "w": "TFrmFutureCata 期货交易目录、TfrmfutureEdit 期货交易流水、TfrmFutureReport 套期保值当日收盘整理",
             "p": "—", "t": "futureReport、futureDetails、futureSpotBalance", "n": "期货持仓与现货平衡表"},
            {"s": "采销对比", "w": "TfrmAlBalance 铝价采销对比", "p": "—", "t": "xsjsdnr、cjAlPrice", "n": "采购价 vs 销售价差分析"},
        ],
        "outputs": ["铝价 cjAlPrice", "期货台账 futureReport/Details", "现货平衡 futureSpotBalance"],
        "risks": ["该域全部为客户端直连（无存储过程）、权限仅 2 项，属「半停用/窄用」功能"],
    },
]

SUPPORT_SECTIONS = [
    {
        "title": "S1 基础资料与主数据（支撑全部流程）",
        "domain": "⑩ 基础资料",
        "desc": "主数据是整个 MES 的底座：客户、员工/部门、工艺工序、物料、设备、库位、材质、单位、产品工程。"
                "该域表最多（24 张），且大量为客户端直连维护（过程仅 7 个）。",
        "forms": "Tfrmkhxx 往来企业信息、Tfrmygxx 部门与员工信息、TfrmJobStation 职务体系、Tfrmdwxx 单位信息、"
                 "Tfrmzzwlmz 产品工程、Tfrmclxx 物料基础信息、Tfrmscsb 设备信息、TfrmClcz 材料材质、"
                 "TfrmStorePos 库位设置、TfrmEmployeeTrans 员工调动、Tfrmsheet 客户定制报表",
        "procs": "edit_khxx、edit_ygxx、edit_bmxx、edit_dwxx、edit_new_gyxx、edit_clxx、edit_cllb、edit_sbxx、edit_czsm、edit_sheet",
        "tables": "pubkhxx（36 过程引用·全局最热）、pubgyxx（26）、pubclxx（21）、pubygxx、pubbmxx、pubsbxx、pubcpzpgxb、pubStoreCata/Position、pubdmxx、pubdqxx",
    },
    {
        "title": "S2 系统与权限（支撑全部流程）",
        "domain": "⑯ 系统与权限",
        "desc": "权限模型决定性：sys_power 214 功能项/54 模块，sys_czy.useqx 为位掩码，第 i 位 ↔ dataOrder=i。"
                "登录为「下拉选人」，sys_czy 无密码列。",
        "forms": "Tfrmczqy 操作与权限、Tfrmczrz 操作日志、Tfrmdatatools 数据修改工具（★ 按表名直改数据的后门）、TfrmLockBusiDoc 单据锁定、TFrmkjqj 会计期间",
        "procs": "edit_czqx、edit_czsm、clear_czrz、edit_czhs、get_serverdate、fun_getPY",
        "tables": "sys_power、sys_czy、sys_czy_bm、sys_option、gyPcPower、czrz（操作日志 17,438 条，仅 9 模块/16 人）、inforcall",
    },
    {
        "title": "S3 设备/能源/薪资/文档/报表（旁路模块）",
        "domain": "⑫⑬⑭⑰",
        "desc": "这几个模块在权限目录中缺失或错配（薪资/能源无权限模块），且多为客户端直连。",
        "forms": "Tfrmscsb 设备信息、TfrmSbRepairCata 设备保修与维修、TfrmEnergyMeterSet 能耗计量表设置、TfrmMeterRecorderCata 抄表目录、TfrmWagesRpt 生产工资报表、TfrmDocCata 文档管理、Tfrmsheet 客户定制报表",
        "procs": "edit_sbxx、look_*（报表过程 15 个）",
        "tables": "pubsbxx、sbRepairCata/Details、energyMeterCata/Depart/Device/Recorder、salaryCatalog、salaryData、view_wages_standard、docCata/FileDetails/AuditDetails、lblSetDetails",
    },
]


# ---------------------------------------------------------------- SVG 总图
def master_svg():
    W, boxW, boxH, gap = 1320, 216, 92, 30
    rows = [
        [("① 客户订单", "khddml / khddnr", "#2563eb"),
         ("② 排产 / 计划", "khddPmDetails", "#059669"),
         ("⑧ 物料需求", "materialNeed*", "#0d9488"),
         ("⑦ 采购计划 / 询价", "cljhcgdml / nr", "#ca8a04"),
         ("⑧ 原料入库", "clrkdml / clrkdnr", "#0d9488")],
        [("② 生产流转 / 报工", "produceFinishDetails", "#059669"),
         ("⑪ 质检化验", "qaItemRecorder", "#db2777"),
         ("⑨ 成品库存", "wlmz / wlGyStore", "#65a30d"),
         ("⑤ 销售发货", "xsfhdml / xsfhdnr", "#ea580c"),
         ("⑥ 结算 / 开票", "xsjsdnr / sailBillCat", "#dc2626")],
        [("⑦ 资金 / 应付", "fkrjz / yfkqcye", "#ca8a04"),
         ("⑥ 应收 / 回笼", "hkhl / wlztz", "#dc2626"),
         ("⑱ 月末结账", "kjqj", "#b91c1c")],
    ]
    support = [
        ("④ 委外加工", "outDoCkd / Rkd", "#0891b2"),
        ("③ 模具管理", "mjqcxx / mjsyjl", "#7c3aed"),
        ("⑫ 设备与能源", "pubsbxx / energyMeter*", "#9333ea"),
        ("⑩ 基础资料", "pubkhxx / pubclxx", "#64748b"),
        ("⑯ 系统与权限", "sys_power / sys_czy", "#475569"),
        ("⑲ 期货 / 铝价", "futureReport / cjAlPrice", "#a16207"),
    ]
    rowh = boxH + 76
    ys = [96, 96 + rowh, 96 + 2 * rowh]
    p = []
    p.append('<svg viewBox="0 0 1320 760" xmlns="http://www.w3.org/2000/svg" '
             'font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="MES 全链路业务主干图">')
    p.append('<defs><marker id="ah" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">'
             '<path d="M0,0 L8,3 L0,6 z" fill="#94a3b8"/></marker>'
             '<marker id="ah2" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">'
             '<path d="M0,0 L8,3 L0,6 z" fill="#cbd5e1"/></marker></defs>')
    p.append('<rect x="0" y="0" width="1320" height="760" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="46" font-size="20" font-weight="700" fill="#0f172a">'
             'MES 全链路业务主干：订单 → 排产 → 采购 → 生产 → 质检 → 库存 → 发货 → 结算 → 回款 → 结账</text>')
    p.append('<text x="30" y="70" font-size="13" fill="#64748b">'
             '主线（实线）＝业务单据流；下方（虚线）＝横向支撑模块。方框下方小字为该环节的枢纽数据表。</text>')

    coords = []
    for ri, row in enumerate(rows):
        y = ys[ri]
        xs = [60, 60 + boxW + gap, 60 + 2 * (boxW + gap), 60 + 3 * (boxW + gap), 60 + 4 * (boxW + gap)]
        rc = []
        for ci, (title, sub, col) in enumerate(row):
            x = xs[ci] if len(row) == 5 else xs[ci]
            rc.append((x, y))
            p.append(f'<rect x="{x}" y="{y}" width="{boxW}" height="{boxH}" rx="10" fill="#ffffff" '
                     f'stroke="{col}" stroke-width="2"/>')
            p.append(f'<rect x="{x}" y="{y}" width="6" height="{boxH}" rx="3" fill="{col}"/>')
            p.append(f'<text x="{x+18}" y="{y+38}" font-size="16" font-weight="700" fill="#0f172a">{esc(title)}</text>')
            p.append(f'<text x="{x+18}" y="{y+64}" font-size="12" fill="#64748b">{esc(sub)}</text>')
        coords.append(rc)
        # 行内箭头
        for ci in range(len(row) - 1):
            x1 = rc[ci][0] + boxW
            x2 = rc[ci + 1][0]
            ym = y + boxH / 2
            p.append(f'<line x1="{x1+4}" y1="{ym}" x2="{x2-4}" y2="{ym}" stroke="#94a3b8" stroke-width="2" marker-end="url(#ah)"/>')
    # 行间连接：row1 末 → row2 首
    for ri in range(2):
        last = coords[ri][-1]
        first = coords[ri + 1][0]
        x1 = last[0] + boxW / 2
        y1 = last[1] + boxH
        x2 = first[0] + boxW / 2
        y2 = first[1]
        ym = (y1 + y2) / 2
        p.append(f'<path d="M{x1},{y1+3} L{x1},{ym} L{x2},{ym} L{x2},{y2-3}" fill="none" '
                 f'stroke="#94a3b8" stroke-width="2" marker-end="url(#ah)"/>')
    # 支撑行
    sy = 96 + 3 * rowh + 30
    p.append(f'<line x1="30" y1="{sy-24}" x2="1290" y2="{sy-24}" stroke="#e2e8f0" stroke-width="1"/>')
    p.append(f'<text x="30" y="{sy-4}" font-size="14" font-weight="700" fill="#475569">横向支撑模块（为所有流程提供主数据 / 资源 / 风控）</text>')
    sw, sgap = 190, 20
    for i, (title, sub, col) in enumerate(support):
        x = 60 + i * (sw + sgap)
        y = sy + 12
        p.append(f'<rect x="{x}" y="{y}" width="{sw}" height="78" rx="9" fill="#ffffff" stroke="{col}" '
                 f'stroke-width="1.6" stroke-dasharray="5 4"/>')
        p.append(f'<text x="{x+14}" y="{y+32}" font-size="14" font-weight="700" fill="#0f172a">{esc(title)}</text>')
        p.append(f'<text x="{x+14}" y="{y+56}" font-size="11" fill="#64748b">{esc(sub)}</text>')
    p.append('</svg>')
    return "\n".join(p)


def pathway_svg():
    """两条数据通路 + 主干调用链"""
    p = []
    p.append('<svg viewBox="0 0 1320 420" xmlns="http://www.w3.org/2000/svg" '
             'font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="数据通路与主干调用链">')
    p.append('<defs><marker id="a3" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">'
             '<path d="M0,0 L8,3 L0,6 z" fill="#64748b"/></marker></defs>')
    p.append('<rect x="0" y="0" width="1320" height="420" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">客户端 ↔ 数据库 的两条通路（关键结构事实）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">'
             'MES 不是"全部走存储过程"：有 50 张表完全绕开存储过程，由客户端直连读写。审计/改造必须两条都看。</text>')
    # 通路 A
    p.append('<rect x="40" y="96" width="1240" height="120" rx="12" fill="#ffffff" stroke="#059669" stroke-width="1.6"/>')
    p.append('<text x="60" y="126" font-size="15" font-weight="700" fill="#059669">通路 A · 存储过程通路（99 + 10 张表）</text>')
    p.append('<rect x="80" y="142" width="230" height="52" rx="8" fill="#ecfdf5" stroke="#059669"/>'
             '<text x="195" y="166" font-size="13" text-anchor="middle" fill="#065f46">Delphi 客户端</text>'
             '<text x="195" y="184" font-size="11" text-anchor="middle" fill="#64748b">XDAPP.exe</text>')
    p.append('<rect x="420" y="142" width="330" height="52" rx="8" fill="#ecfdf5" stroke="#059669"/>'
             '<text x="585" y="166" font-size="13" text-anchor="middle" fill="#065f46">存储过程（153 个）</text>'
             '<text x="585" y="184" font-size="11" text-anchor="middle" fill="#64748b">edit_* / cacu_* / DB_* / look_*</text>')
    p.append('<rect x="860" y="142" width="300" height="52" rx="8" fill="#ecfdf5" stroke="#059669"/>'
             '<text x="1010" y="166" font-size="13" text-anchor="middle" fill="#065f46">业务表 / 视图</text>'
             '<text x="1010" y="184" font-size="11" text-anchor="middle" fill="#64748b">业务校验 + 结转一致性</text>')
    p.append('<line x1="314" y1="168" x2="416" y2="168" stroke="#64748b" stroke-width="2" marker-end="url(#a3)"/>')
    p.append('<line x1="754" y1="168" x2="856" y2="168" stroke="#64748b" stroke-width="2" marker-end="url(#a3)"/>')
    # 通路 B
    p.append('<rect x="40" y="232" width="1240" height="120" rx="12" fill="#ffffff" stroke="#dc2626" stroke-width="1.6"/>')
    p.append('<text x="60" y="262" font-size="15" font-weight="700" fill="#dc2626">通路 B · 客户端直连通路（50 张表 + 14 视图，无存储过程）</text>')
    p.append('<rect x="80" y="278" width="230" height="52" rx="8" fill="#fef2f2" stroke="#dc2626"/>'
             '<text x="195" y="302" font-size="13" text-anchor="middle" fill="#991b1b">Delphi 客户端</text>'
             '<text x="195" y="320" font-size="11" text-anchor="middle" fill="#64748b">ADODB 直连</text>')
    p.append('<rect x="860" y="278" width="300" height="52" rx="8" fill="#fef2f2" stroke="#dc2626"/>'
             '<text x="1010" y="302" font-size="13" text-anchor="middle" fill="#991b1b">权限 / 薪资 / 能源 / 文档 / 质检</text>'
             '<text x="1010" y="320" font-size="11" text-anchor="middle" fill="#64748b">sys_power·salary*·energyMeter*·doc*·qaItem*</text>')
    p.append('<line x1="314" y1="304" x2="856" y2="304" stroke="#dc2626" stroke-width="2" stroke-dasharray="7 5" marker-end="url(#a3)"/>')
    p.append('<text x="585" y="296" font-size="12" text-anchor="middle" fill="#991b1b">绕过存储过程（无服务端兜底）</text>')
    # 主干链
    p.append('<rect x="40" y="366" width="1240" height="40" rx="10" fill="#0f172a"/>')
    p.append('<text x="60" y="392" font-size="13" fill="#e2e8f0">'
             '业务主干（13 条过程间 EXEC 边）：edit_*FinishDetails / edit_outDoRkd / edit_outDoCkd  →  cacu_flow_wlGyStore  +  cacu_khddPmDetails  +  edit_wlxhTotalFinished</text>')
    p.append('</svg>')
    return "\n".join(p)


def esc(s):
    return html.escape(str(s), quote=True)


# ---------------------------------------------------------------- HTML 片段
def flow_html(proc):
    col = dc(proc["domain"].split(" / ")[0])
    out = ['<div class="flow">']
    for i, st in enumerate(proc["steps"], 1):
        out.append(f'<div class="node" style="--c:{col}">')
        out.append(f'<div class="idx">{i}</div>')
        out.append('<div class="body">')
        out.append(f'<div class="stage">{esc(st["s"])}</div>')
        for k, label in (("w", "窗体"), ("p", "存储过程"), ("t", "数据表")):
            v = st.get(k, "")
            if v and v not in ("—",):
                out.append(f'<div class="meta"><span class="k">{label}</span>{esc(v)}</div>')
        if st.get("n"):
            out.append(f'<div class="note">{esc(st["n"])}</div>')
        out.append('</div></div>')
        if i < len(proc["steps"]):
            out.append('<div class="arrow"></div>')
    out.append('</div>')
    return "\n".join(out)


def process_section(proc):
    col = dc(proc["domain"].split(" / ")[0])
    h = []
    h.append(f'<section class="proc" id="{proc["id"]}">')
    h.append(f'<div class="phead" style="--c:{col}">'
             f'<span class="pid">{proc["id"]}</span>'
             f'<h2>{esc(proc["name"])}</h2>'
             f'<span class="chip">{esc(proc["domain"])}</span></div>')
    h.append(f'<div class="pgrid"><div class="pcard"><b>触发</b><p>{esc(proc["trigger"])}</p></div>'
             f'<div class="pcard"><b>目标</b><p>{esc(proc["goal"])}</p></div></div>')
    h.append('<h3 class="sub">① 业务流程图（阶段 → 窗体 → 存储过程 → 数据表）</h3>')
    h.append(flow_html(proc))
    h.append('<div class="two">')
    h.append('<div class="box ok"><b>关键产物</b><ul>' +
             "".join(f'<li>{esc(x)}</li>' for x in proc["outputs"]) + '</ul></div>')
    h.append('<div class="box warn"><b>风险与注意</b><ul>' +
             "".join(f'<li>{esc(x)}</li>' for x in proc["risks"]) + '</ul></div>')
    h.append('</div></section>')
    return "\n".join(h)


HTML_CSS = """
:root{
  --bg:#f5f7fa; --panel:#ffffff; --ink:#0f172a; --muted:#64748b; --line:#e2e8f0;
  --blue:#2563eb; --shadow:0 1px 2px rgba(15,23,42,.06),0 8px 24px rgba(15,23,42,.06);
}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);
  font-family:"Segoe UI","Microsoft YaHei",system-ui,-apple-system,sans-serif;line-height:1.66;font-size:15px}
a{color:var(--blue)}
.layout{display:grid;grid-template-columns:288px 1fr;gap:0;min-height:100vh}
aside{position:sticky;top:0;align-self:start;height:100vh;overflow:auto;background:#0f172a;color:#cbd5e1;padding:22px 0}
aside .brand{padding:0 20px 16px;border-bottom:1px solid #1e293b;margin-bottom:12px}
aside .brand b{display:block;color:#fff;font-size:16px;letter-spacing:.3px}
aside .brand span{font-size:12px;color:#94a3b8}
aside a{display:block;padding:9px 20px;color:#cbd5e1;text-decoration:none;font-size:13.5px;border-left:3px solid transparent}
aside a:hover{background:#1e293b;color:#fff}
aside a.sec{border-left-color:#334155;color:#94a3b8;font-size:12px;text-transform:uppercase;letter-spacing:.6px;margin-top:10px;pointer-events:none}
aside a.hi{border-left-color:#38bdf8;background:#1e293b;color:#fff;font-weight:600}
main{padding:34px 44px 80px;max-width:1200px}
h1{font-size:27px;margin:0 0 6px}
.lead{color:var(--muted);margin:0 0 26px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px 22px;box-shadow:var(--shadow);margin:0 0 22px}
.card h2{margin:0 0 12px;font-size:20px}
.card h3{font-size:15px;margin:16px 0 8px;color:#334155}
.diagram{overflow:auto;border-radius:12px}
.diagram svg{width:100%;height:auto;display:block}
.meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:6px 0 0}
.stat{background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.stat b{display:block;font-size:22px;color:#0f172a}
.stat span{font-size:12px;color:var(--muted)}
table{border-collapse:collapse;width:100%;font-size:13.5px}
th,td{border:1px solid var(--line);padding:8px 10px;text-align:left;vertical-align:top}
th{background:#f1f5f9;font-weight:600;position:sticky;top:0}
tbody tr:nth-child(even){background:#fafbfc}
.phead{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-left:6px solid var(--c);padding:6px 0 6px 14px;margin:2px 0 14px}
.phead h2{margin:0;font-size:22px}
.pid{background:var(--c);color:#fff;font-weight:700;border-radius:8px;padding:3px 10px;font-size:14px}
.chip{background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;border-radius:999px;padding:2px 12px;font-size:12.5px}
.proc{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:22px 24px;box-shadow:var(--shadow);margin:0 0 26px;scroll-margin-top:20px}
.sub{margin:18px 0 10px;font-size:15px;color:#334155}
.pgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:8px}
.pcard{background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:10px 14px}
.pcard b{color:#0f172a;font-size:13px}
.pcard p{margin:4px 0 0;font-size:13.5px;color:#475569}
.flow{margin:6px 0 6px}
.node{position:relative;display:flex;gap:14px;background:#fff;border:1px solid var(--line);border-left:5px solid var(--c);border-radius:12px;padding:13px 16px;box-shadow:0 1px 2px rgba(15,23,42,.05)}
.idx{flex:0 0 30px;height:30px;border-radius:50%;background:var(--c);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:700;font-size:14px}
.node .body{flex:1;min-width:0}
.stage{font-weight:700;font-size:15.5px;color:#0f172a}
.meta{font-size:12.8px;color:#475569;margin-top:5px;word-break:break-word}
.meta .k{display:inline-block;min-width:62px;color:#fff;background:#64748b;border-radius:5px;padding:1px 7px;font-size:11px;margin-right:8px;text-align:center}
.note{margin-top:6px;font-size:12.5px;color:#7c3aed;background:#f5f3ff;border-left:3px solid #a78bfa;padding:5px 10px;border-radius:0 6px 6px 0}
.arrow{height:24px;width:0;margin-left:34px;border-left:3px solid #cbd5e1;position:relative}
.arrow::after{content:"";position:absolute;left:-8px;bottom:-2px;border:7px solid transparent;border-top-color:#cbd5e1}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
.box{border-radius:10px;padding:12px 16px;font-size:13.5px}
.box b{display:block;margin-bottom:6px;font-size:13px}
.box ul{margin:0;padding-left:18px}
.box.ok{background:#f0fdf4;border:1px solid #bbf7d0}
.box.ok b{color:#166534}
.box.warn{background:#fffbeb;border:1px solid #fde68a}
.box.warn b{color:#92400e}
.legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.legend span{font-size:12.5px;background:#f1f5f9;border:1px solid var(--line);border-radius:999px;padding:3px 11px}
.toc{columns:2;column-gap:26px}
.toc a{display:block;padding:4px 0;font-size:13.5px;text-decoration:none}
footer{color:var(--muted);font-size:12.5px;border-top:1px solid var(--line);padding-top:16px;margin-top:30px}
code{background:#f1f5f9;border:1px solid var(--line);border-radius:5px;padding:1px 6px;font-size:12.5px}
@media(max-width:900px){.layout{grid-template-columns:1fr}aside{position:static;height:auto}.pgrid,.two{grid-template-columns:1fr}main{padding:20px}}
"""


def build_html():
    n_forms = 292
    proc_count = len(PROCESSES)
    parts = []
    parts.append('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">')
    parts.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    parts.append('<title>MES 业务全链路 · 流程串联与可视化</title>')
    parts.append(f'<style>{HTML_CSS}</style></head><body><div class="layout">')

    # 侧栏
    parts.append('<aside><div class="brand"><b>MES 业务全链路</b><span>AnyiMRP / fandMrp · 铝型材挤压</span></div>')
    parts.append('<a class="sec">总览</a>')
    parts.append('<a href="#s0">读图说明</a><a href="#master">全链路主干图</a><a href="#pathway">两条数据通路</a>')
    parts.append('<a class="sec">业务流程</a>')
    for pr in PROCESSES:
        parts.append(f'<a href="#{pr["id"]}">{pr["id"]} · {esc(pr["name"].split("（")[0])}</a>')
    parts.append('<a class="sec">支撑与附录</a>')
    parts.append('<a href="#support">支撑模块</a><a href="#matrix">流程链路矩阵</a><a href="#evidence">证据与边界</a>')
    parts.append('</aside><main>')

    # 头部
    parts.append('<h1>MES 业务全链路 · 流程串联与可视化</h1>')
    parts.append('<p class="lead">按<b>业务实例 / 业务流程</b>把拆散解析出来的模块、窗体、存储过程与数据表重新串联成'
                 '「订单 → 排产 → 采购 → 生产 → 质检 → 库存 → 发货 → 结算 → 收付款 → 结账」的完整链路。'
                 '本页由静态解析产物生成，<b>全程只读，未连库、未运行客户端、未触碰生产系统</b>。</p>')

    parts.append('<div class="card"><h2>读图说明与口径</h2>'
                 '<div class="meta-grid">'
                 f'<div class="stat"><b>{proc_count}</b><span>串联的业务流程</span></div>'
                 '<div class="stat"><b>21</b><span>业务域（19 业务 + 2 非业务）</span></div>'
                 '<div class="stat"><b>54 / 214</b><span>权限模块 / 功能项</span></div>'
                 f'<div class="stat"><b>{n_forms}</b><span>有标题的窗体</span></div>'
                 '<div class="stat"><b>153</b><span>存储过程</span></div>'
                 '<div class="stat"><b>183 / 24</b><span>表 / 视图</span></div>'
                 '</div>'
                 '<h3>三条"线"如何对齐</h3>'
                 '<p>权限模块线（谁能做）↔ 业务域线（做什么）↔ 数据库对象线（落在哪）。'
                 '注意：库内<b>没有任何表记录「哪个功能项调用哪个存储过程」</b>（菜单硬编码在客户端），'
                 '因此本页的粒度是<b>域级 / 窗体级</b>，而非功能项到过程的点对点映射。</p>'
                 '<div class="legend">'
                 + "".join(f'<span style="border-color:{dc(k)};background:{dc(k)}14">{esc(k)}</span>'
                           for k in list(DOMAIN_COLOR.keys())[:12])
                 + '</div></div>')

    # 主干图
    parts.append('<div class="card" id="master"><h2>全链路业务主干图</h2>'
                 '<p>横向串联主干单据流；下方虚线框为横向支撑模块。'
                 '可横向滚动查看。</p><div class="diagram">' + master_svg() + '</div></div>')

    # 通路图
    parts.append('<div class="card" id="pathway"><h2>两条数据通路与主干调用链</h2>'
                 + pathway_svg() + '</div>')

    # 目录
    parts.append('<div class="card"><h2>业务流程目录</h2><div class="toc">')
    for pr in PROCESSES:
        parts.append(f'<a href="#{pr["id"]}">{pr["id"]} · {esc(pr["name"])}</a>')
    parts.append('</div></div>')

    # 各流程
    for pr in PROCESSES:
        parts.append(process_section(pr))

    # 支撑模块
    parts.append('<section class="proc" id="support">')
    parts.append('<div class="phead" style="--c:#475569"><span class="pid">S</span><h2>支撑模块</h2>'
                 '<span class="chip">⑩⑫⑬⑭⑯⑰</span></div>')
    for s in SUPPORT_SECTIONS:
        parts.append(f'<h3 class="sub">{esc(s["title"])}</h3>')
        parts.append(f'<p style="font-size:13.5px;color:#475569;margin:4px 0 10px">{esc(s["desc"])}</p>')
        parts.append('<div class="pgrid">'
                     f'<div class="pcard"><b>关键窗体</b><p>{esc(s["forms"])}</p></div>'
                     f'<div class="pcard"><b>关键过程 / 表</b><p>{esc(s["procs"])}</p><p>{esc(s["tables"])}</p></div>'
                     '</div>')
    parts.append('</section>')

    # 矩阵
    parts.append('<div class="card" id="matrix"><h2>流程链路矩阵（可复制到 Excel）</h2>'
                 '<p>每一行＝一个业务阶段；列＝该阶段的窗体 / 存储过程 / 数据表。同表见 <code>数据/流程链路矩阵.csv</code>。</p>'
                 '<div style="max-height:520px;overflow:auto"><table><thead><tr>'
                 '<th>流程</th><th>职能域</th><th>阶段</th><th>关键窗体</th><th>存储过程</th><th>数据表</th><th>说明</th>'
                 '</tr></thead><tbody>')
    for pr in PROCESSES:
        for i, st in enumerate(pr["steps"], 1):
            parts.append('<tr>'
                         f'<td>{pr["id"]}</td><td>{esc(pr["domain"])}</td><td>{i}. {esc(st["s"])}</td>'
                         f'<td>{esc(st.get("w",""))}</td><td>{esc(st.get("p",""))}</td>'
                         f'<td>{esc(st.get("t",""))}</td><td>{esc(st.get("n",""))}</td></tr>')
    parts.append('</tbody></table></div></div>')

    # 证据与边界
    parts.append('<div class="card" id="evidence"><h2>证据来源与边界（诚实说明）</h2><ul>'
                 '<li><b>表 ↔ 存储过程</b>：源码 FROM/JOIN/INTO/UPDATE/DELETE 解析（166/179 对象触及已知表）——硬证据。</li>'
                 '<li><b>过程 ↔ 过程</b>：源码 EXEC 解析，13 条调用边——硬证据。</li>'
                 '<li><b>对象 ↔ 客户端</b>：对 XDAPP.exe 做 ASCII + UTF-16LE 双通道整标识符扫描——硬证据。</li>'
                 '<li><b>模块 ↔ 域 ↔ 对象</b>：按命名前缀 + 词典归类——<b>推断</b>。</li>'
                 '<li><b>功能项 ↔ 存储过程</b>：库中不存在该映射（架构事实），本页粒度止于域级 / 窗体级。</li>'
                 '<li><b>本页未做</b>：运行态跟踪、DMV 抓取、客户端行为观测。所有内容均为静态解析的再组织。</li>'
                 '</ul>'
                 '<footer>生成：2026-10-10 ｜ 归属：MES业务流程串联/ ｜ '
                 '来源：MES数据库解析 + MES客户端解析（两份既有成果）｜ 只读声明：未连库、未运行客户端、未写 生产环境。</footer>'
                 '</div>')

    parts.append('</main></div></body></html>')
    return "\n".join(parts)


# ---------------------------------------------------------------- Markdown
def build_markdown_files():
    docs = {}
    # 总纲
    g = []
    g.append("# MES 业务全链路总纲（订单 → 回款 → 结账）\n")
    g.append("> 归属：`MES业务流程串联/`｜生成：2026-10-10｜**只读**：全部由既有静态解析产物再组织，未连库、未运行客户端。\n")
    g.append("## 1. 为什么做这份串联\n")
    g.append("前几轮把 MES 拆成了「数据库层 / 客户端层 / 服务层」三份解析，颗粒度是**对象级**；"
             "但理解与对标一个系统，真正需要的是**业务怎么流**。本目录把散落的表、过程、窗体按**业务流程**重新缝合成端到端链路。\n")
    g.append("## 2. 全链路主干（一句话）\n")
    g.append("```\n客户订单(①) → 排产计划(②) → 物料需求/采购(⑧⑦) → 原料入库(⑧)\n"
             "   → 生产流转·报工(②) → 质检化验(⑪) → 成品库存(⑨)\n"
             "   → 销售发货(⑤) → 销售结算·开票(⑥) → 应收/回笼(⑥) 、应付/付款(⑦)\n"
             "   → 月末结账(⑱，总开关 kjqj)\n"
             "   └ 横向支撑：委外加工(④)、模具管理(③)、设备能源(⑫)、基础资料(⑩)、系统权限(⑯)、期货铝价(⑲)\n```\n")
    g.append("## 3. 关键结构事实（必须记住的三点）\n")
    g.append("1. **两条数据通路**：99+10 张表走存储过程；**50 张表完全绕开存储过程**（客户端直连），"
             "含权限 `sys_power`、薪资 `salary*`、能源 `energyMeter*`、文档 `doc*`、质检 `qaItem*`。\n")
    g.append("2. **主干靠 13 条过程间 EXEC 边**：完工上报 / 委外出入库 → `cacu_flow_wlGyStore` + `cacu_khddPmDetails` + `edit_wlxhTotalFinished`。"
             "库内 **0 触发器**，一致性全由过程手工保证。\n")
    g.append("3. **结账总开关 `kjqj`（会计期间）** 被 14 个过程引用；月末结账（`DB_cljz` / `db_fjz` / `DB_kjqj`）影响全局。\n")
    g.append("## 4. 流程清单\n")
    g.append("| ID | 流程 | 职能域 | 阶段数 |\n|---|---|---|--:|\n")
    for pr in PROCESSES:
        g.append(f"| {pr['id']} | {pr['name']} | {pr['domain']} | {len(pr['steps'])} |\n")
    g.append("\n> 每个流程的详细链路见同目录 `P*.md`；可视化请看上级目录 `MES_业务全链路.html`。\n")
    docs["00_全链路总纲.md"] = "".join(g)

    # 各流程
    for pr in PROCESSES:
        m = []
        m.append(f"# {pr['id']} · {pr['name']}\n")
        m.append(f"> 职能域：{pr['domain']}｜归属：`MES业务流程串联/文档/`｜**只读**\n")
        m.append(f"- **触发**：{pr['trigger']}\n- **目标**：{pr['goal']}\n")
        m.append("## 链路步骤\n")
        m.append("| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |\n|--:|---|---|---|---|---|\n")
        for i, st in enumerate(pr["steps"], 1):
            m.append(f"| {i} | {st['s']} | {st.get('w','—')} | {st.get('p','—')} | {st.get('t','—')} | {st.get('n','')} |\n")
        m.append("\n## 关键产物\n")
        for x in pr["outputs"]:
            m.append(f"- {x}\n")
        m.append("\n## 风险与注意\n")
        for x in pr["risks"]:
            m.append(f"- {x}\n")
        m.append("\n---\n*可视化流程图见 `../MES_业务全链路.html` 的对应章节。*\n")
        docs[f"{pr['id']}_{pr['name'].split('（')[0]}.md"] = "".join(m)
    return docs


def build_csv():
    rows = []
    for pr in PROCESSES:
        for i, st in enumerate(pr["steps"], 1):
            rows.append([pr["id"], pr["name"], pr["domain"], i, st["s"],
                         st.get("w", ""), st.get("p", ""), st.get("t", ""), st.get("n", "")])
    return rows


# ---------------------------------------------------------------- 显示路径规范化（Mac 友好）
_BS = chr(92)  # 反斜杠


def norm(text):
    """交付文本路径规范化：去掉 Windows 盘符前缀，并把路径分隔符统一为 /（Mac 友好）。"""
    if not isinstance(text, str):
        text = str(text)
    text = text.replace("E:" + _BS + "MES", "生产环境")
    text = text.replace("本地 D:" + _BS + "MES", "本地目录")
    text = text.replace("D:" + _BS + "MES" + _BS, "")
    text = text.replace("D:" + _BS + "MES", "本工程目录")
    return text.replace(_BS, "/")


# ---------------------------------------------------------------- 主流程
def main():
    html_path = os.path.join(BASE, "MES_业务全链路.html")
    with open(html_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(norm(build_html()))
    print("HTML ->", html_path)

    docdir = os.path.join(BASE, "文档")
    for name, content in build_markdown_files().items():
        p = os.path.join(docdir, name)
        with open(p, "w", encoding="utf-8", newline="\n") as f:
            f.write(norm(content))
    print("MD   ->", docdir, "(%d files)" % len(os.listdir(docdir)))

    csv_path = os.path.join(BASE, "数据", "流程链路矩阵.csv")
    with open(csv_path, "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["流程ID", "流程名称", "职能域", "步骤", "阶段", "关键窗体", "存储过程", "数据表", "说明"])
        w.writerows([[norm(c) for c in row] for row in build_csv()])
    print("CSV  ->", csv_path)


if __name__ == "__main__":
    main()
