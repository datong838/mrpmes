# -*- coding: utf-8 -*-
"""
MES 案例业务流程 · 生成器（只读）
================================================
素材来源（均为既有文档，本脚本不连库、不连网、不写 生产环境）：
  47-真实企业案例与岗位报表资料准备清单.md   → REAL-01…20 案例、变体、疑点、原输出
  45-原系统理解欠缺与待补资料详细清单.md     → G-01…12 待补材料类、LC 命名线索、224 口径
  E6 归位发现（build_candidate_placement.py 产物）   → ⑩ 基础资料域缺案例 → 新增 REAL-21
  同目录 build_process_chain.py 的 PROCESSES          → 主干 P1…P12（沿用，不改）

产出：
  ../MES_案例业务流程.html
  ../文档/R0_案例流程总纲.md  +  REAL-01…21_*.md
  ../数据/案例流程链路矩阵.csv  +  流程案例材料映射.csv

说明：REAL-01…20 忠实转写 47；REAL-21 为按 E6 归位发现新增的基础资料案例包（对应主干 S1）。
      224 全量候选与 48/49 已在 E6 / E1–E5 层接入，本脚本生成的案例矩阵供候选归位复用。
"""

import os
import csv
import html

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))  # 交付根：MES业务流程串联

# ---------------------------------------------------------------- 变体类型配色（浅色主题）
KIND_COLOR = {
    "正常": "#059669",
    "边界": "#ca8a04",
    "纠正": "#2563eb",
    "失败": "#dc2626",
    "环节": "#0891b2",
}
KIND_ORDER = ["正常", "边界", "纠正", "失败", "环节"]


def kc(k):
    return KIND_COLOR.get(k, "#64748b")


# ---------------------------------------------------------------- 主干 ↔ 案例 ↔ 材料 映射基础
# 主干流程（沿用 build_process_chain.py 的 P1…P12，仅取名称用于映射）
MAIN_NAMES = {
    "P1": "客户订单",
    "P2": "生产与排产（含报工/计件工资）",
    "P3": "物料需求→采购→原料入库",
    "P4": "委外加工",
    "P5": "模具管理",
    "P6": "质检化验",
    "P7": "销售发货",
    "P8": "销售结算与应收",
    "P9": "资金与应付",
    "P10": "月末结账",
    "P11": "辅助流程（退货/废铝换棒/盘点调整）",
    "P12": "期货套保与铝价",
    "S1": "基础资料与主数据",
    "S2": "系统与权限",
    "S3": "设备/能源/薪资/文档/报表（旁路模块）",
}

# 45 §3：12 类待补材料（G-01…G-12）
G_DEFS = [
    ("G-01", "P0", "客户端事件实现与数据模块",
     "缺按钮处理体及运行参数来源。重点：订单、排产、报工、库存、委外、结算、工资、能源、文档。",
     "IT/原厂或系统维护岗"),
    ("G-02", "P0", "外层事务、错误与重试",
     "内部 9 个过程事务已理解；其余过程的原子性未证。需 BeginTrans/Commit/Rollback 或隔离会话跟踪。",
     "IT+业务岗"),
    ("G-03", "P0", "实际版本、年度库、对象与约束有效状态",
     "存在多年度/旧新过程；对象名 new、2027 不代表当前采用。需实际在用入口→库/过程/参数版本清单。",
     "IT/管理员"),
    ("G-04", "P0", "224 候选与隐藏/动态入口",
     "224 个无文案候选已细分 A2/B12/C210；需逐项补实际语义与证据。",
     "熟悉模块的岗位+IT"),
    ("G-05", "P0", "企业规则、单位、字典和适用范围",
     "支/标准支/根/米/mm/kg/吨、税/币种/时间、+80/+100/+3/+5/40 等硬编码分支需企业解释。",
     "工程/生产/财务/薪资"),
    ("G-06", "P0", "模板、打印、报表和口径",
     "PrintFormat 与 25 条内嵌 SQL 已有；缺具体模板正文与一份脱敏完整原输出+筛选参数。",
     "各报表责任岗"),
    ("G-07", "P0", "真实岗位、授权和交接",
     "214 权限/32 静态集合已有；共享账号/历史指纹不等于员工岗位。需岗位任务与授权矩阵。",
     "业务主管+管理员"),
    ("G-08", "P0", "企业真实案例与认可结果",
     "按 47 的 REAL-01…20 一次性准备；可复用一条完整历史链。合成算例不能替代真实输入。",
     "20 类各责任岗"),
    ("G-09", "P1", "动态/直接 SQL 与临时数据集提交",
     "工资、能源、人事、文档、质量、月结反记账/导入的查询构造与提交顺序需源码或隔离 SQL 记录。",
     "IT+模块责任岗"),
    ("G-10", "P1", "扫码、文件、HTTP 与外部交换",
     "已有 4 端点与服务/FTP 线索；需接口契约、文件/图纸/扫码流程、Excel/ERP/财务交换清单。",
     "IT/文控/车间"),
    ("G-11", "P1", "能力在用、历史与公司特有规则",
     "293 窗体/菜单与多版本对象已存在；需按能力清单标 在用/偶用/历史/停用/待确认。",
     "业务负责人"),
    ("G-12", "P1", "失败、并发、跨期与恢复",
     "需历史故障/补救记录或已批准隔离实例：双人改单、重复点击、子过程失败、关账重跑/反记账。",
     "IT+业务岗"),
]

# 45 §5：12 条已明确命名线索（LC），按窗体归位到主干
LC_DEFS = [
    ("LC-00031", "Tfrmddlr / choosePmnoBtn", "选择加工号（意图线索）", "P1"),
    ("LC-00091", "TfrmDOforOrder / chooseCpBtn", "选择产品（意图线索）", "P1"),
    ("LC-00101", "TfrmDOforOrder / chooseEmployeeBtn", "选择员工（意图线索）", "P1"),
    ("LC-00733", "TfrmEditOutDoPriceSettle / chooseWlxhBtn", "选择外协型号（意图线索）", "P4"),
    ("LC-01017", "TfrmHtAccBook / chooseKhBtn", "选择客户（意图线索）", "P8"),
    ("LC-01622", "Tfrmclxx / choosePersonBtn", "选择人员（意图线索）", "S1"),
    ("LC-01826", "Tfrmxgyg / delBtn", "删除（意图线索）", "P2"),
    ("LC-01827", "Tfrmxgyg / chooseGyBtn", "选择工序（意图线索）", "P2"),
    ("LC-01828", "Tfrmxgyg / delScbzBtn", "删除生产班组（意图线索）", "P2"),
    ("LC-01829", "Tfrmxgyg / chooseBzBtn", "选择班组（意图线索）", "P2"),
    ("LC-01913", "Tfrmzzwlmzxg / chooseSameWlxhBtn", "选择同义型材（意图线索）", "P2"),
    ("LC-02345", "TfrmSetCostAndPrice / chooseKhBtn", "选择客户（意图线索）", "P8"),
]


# ---------------------------------------------------------------- 20 类案例数据
# main：正常链阶段（s 阶段 / w 窗体 / p 过程 / t 表 / n 说明）
# variants：(文本, 类型)  类型 ∈ 正常/边界/纠正/失败/环节
CASES = [
    {
        "id": "REAL-01", "name": "订单与需求", "domain": "① 客户订单", "prio": "P0",
        "role": "销售 / 跟单 / 计划", "rel_p": "P1",
        "main": [
            ("需求录入 / 导入", "Tfrmddlr 订单录入 · Tfrmkhdd 订单管理 · TfrmImportPreOrder 导入预示订单",
             "edit_khddml · edit_khddnr", "khddml · khddnr · temp_order", "正式 / 预示 / 备货 / 样品 / 来料 多来源"),
            ("订单要素调整", "TfrmAdjustOrderDate · TfrmAdjustOrderQauntity · TfrmChangeOrderClcz · TfrmSetOrderDeliveryDets",
             "edit_khddnr · edit_khddColor", "khddnr · khddnrColor · khddnrPrjDeliveryDets", "交期 / 数量 / 材质 / 批次交付计划"),
            ("工艺路线指定", "TfrmEditOrderGy · TfrmOrderDoSettle · TfrmOrderPmDetails",
             "edit_khddcpzpgx · edit_cpzpgx · change_cpzpgx", "khddcpzpgxb · wlxhPmPrjCata · pmPackage", "订单工序 = 排产依据"),
            ("确认 / 财务审核", "Tfrmkhdd 订单管理（整张 / 全部确认、财务审核）",
             "edit_khddml · cacu_khddPmDetails", "khddml · khddnr · khddPmDetails", "确认后进入排产池"),
            ("排产明细形成", "TfrmPlanOrder · TfrmDOforOrder · TfrmViewOrderFlow",
             "cacu_khddPmDetails", "khddPmDetails · khddcpzpgxb", "订单明细 → 排产明细累计"),
        ],
        "variants": [("正式订单 → 确认 → 排产", "正常"), ("预示订单 / 授权库存导入", "正常"),
                     ("备货 / 样品 / 来料", "正常"), ("部分转正", "边界"),
                     ("改单：改量 / 改交期 / 改材质", "纠正"), ("已有执行量时 关闭 / 重开 / 拒绝", "边界")],
        "doubts": ["edit_khddnr 有 50 个参数；priceType 影响头汇总",
                   "2000-01-01 被转成空值 → 空日期的业务含义待确认",
                   "每保存记一次交期历史；dzt 不负责计划状态",
                   "界面如何驱动计划状态 需实证"],
        "outputs": ["订单完整原打印", "变更历史", "确认 / 财审提示", "变更后计划（下游受影响或保持不动）"],
        "gs": ["G-01", "G-05", "G-07", "G-08"], "lcs": ["LC-00031", "LC-00091", "LC-00101"],
    },
    {
        "id": "REAL-02", "name": "工艺/BOM/排产及需求", "domain": "② 生产与排产", "prio": "P0",
        "role": "计划 / 车间", "rel_p": "P2",
        "main": [
            ("产品工程 / 工艺路线", "Tfrmzzwlmz 产品工程 · TfrmEditOrderGy",
             "edit_new_gyxx · edit_khddcpzpgx", "wlmz · produceRoadMap · produceComGy", "路线 / BOM 主数据"),
            ("欠料 / 需求计算", "Tfrmwlxq · TfrmNeedPmCata · TfrmNoDoQuantity",
             "edit_MaterilNeed 系列 · look_clxq", "materialNeedCata/Details · wlxhFinishedQuan", "最多 7 级展开"),
            ("多机台排产", "TfrmNewPm · Tfrm2025GyPmDet · TfrmPmDetails1 · TfrmPmOrder",
             "edit_SchedulDetails · edit_order_job", "orderSchedulDetails · scheduleTotalInfo · khddPmDetails", "产能/交期/模具共同约束"),
            ("完成分配 / 末行超产", "TfrmDOforOrder · TfrmDoAllDetails",
             "cacu_khddPmDetails · edit_order_job", "khddPmDetails · khddcpzpgxb", "主 / 子计划累计与剩余量"),
        ],
        "variants": [("产品工程→路线/BOM→欠料→多机排产→完成分配", "正常"),
                     ("同义加工号 samePmno / normalPmno、组合工序、备货", "边界"),
                     ("末行超产分配（lastRow / beforeMinus）", "边界"),
                     ("冻结 / 暂停 / 关计划", "纠正"), ("BOM 第 7 级及超过 7 级", "边界")],
        "doubts": ["look_clxq 最多 7 级展开；超过 7 级如何处理",
                   "订单库存按 交期 → 单号 → 行号 先后分配",
                   "可发货是否加回；负需求如何在外层显示",
                   "TfrmNewPm 日期 / 产能来源与自比较关联 需实证"],
        "outputs": ["作业令 / 流转卡", "欠料 / 需求清单", "订单流转", "设备计划（含主/子累计、间隔日期、余量）"],
        "gs": ["G-01", "G-05", "G-06", "G-08"], "lcs": ["LC-01913"],
    },
    {
        "id": "REAL-03", "name": "生产长度与计量换算", "domain": "② 生产与排产 / ⑨ 库存", "prio": "P0",
        "role": "工程 / 生产 / 仓管", "rel_p": "P2 · P3 · P7",
        "main": [
            ("订单长度 / 单位录入", "Tfrmddlr · TfrmChangeOrderClcz", "edit_khddnr", "khddnr · pubdmxx", "明确 支/标准支/根/米/mm/kg/吨"),
            ("报工长度换算", "TfrmOtherGySccl 工序报工", "edit_FinishDetails 系列", "produceFinishDetails", "+80/+100 阈值、倍长、短料、精锯"),
            ("完工累计", "TfrmDoAllDetails", "edit_wlxhTotalFinished", "wlxhFinishedQuan", "型号完工量"),
            ("工序库存结转", "TfrmViewInnerDoDetaisl 内部库存明细帐", "cacu_flow_wlGyStore", "wlGyStore · wlmz", "按长度 / 数量入账"),
            ("销售计量", "Tfrmjsdml 销售结算单", "edit_xsjsdnr", "xsjsdnr", "实物支 / 标准支换算"),
        ],
        "variants": [("等长", "正常"), ("+80 附近 / +100 附近（阈值下/等/上）", "边界"),
                     ("倍长与不足两倍", "边界"), ("短料 / 精锯 / 坯料 / 组合件", "边界"),
                     ("原料截 40 与锯缝 +3 的适用分支", "边界"), ("零长度 / 空长度", "边界")],
        "doubts": ["FLOOR 与 ROUND、阈值和 NULL 在各过程处理不同",
                   "报告实物 / 标准支 / 完工累计 / 工序库存 / 销售计量 需逐列对账，不能一列代替",
                   "lenMulti（倍长）来源需确认"],
        "outputs": ["原录入与流转卡", "库存明细与汇总", "累计完工 / 已发 / 应结量（注明单位与舍入）"],
        "gs": ["G-05", "G-06", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-04", "name": "报工、纠正与人员", "domain": "② 生产与排产", "prio": "P0",
        "role": "车间 / 模具 / 薪资", "rel_p": "P2",
        "main": [
            ("报工新增 add", "TfrmOtherGySccl 工序报工 · 扫码报工", "edit_FinishDetails 系列",
             "produceFinishDetails · produceFinishCata", "完工上报＝业务主干起点"),
            ("报工更正 upe", "TfrmOtherGySccl", "edit_FinishDetails", "produceFinishDetails（旧行撤回 / 新行增加）", "有旧行 / 无旧行 两分支"),
            ("报工删除 del", "TfrmOtherGySccl", "edit_FinishDetails", "produceFinishDetails", ""),
            ("人员 / 责任部门", "Tfrmxgyg 员工工序资格", "edit_FinishDetails（写 produceWorkers）",
             "produceWorkers · view_produce_workerCount", "跨班多人 · 头 / 行关联"),
            ("模具 / 工资联动", "Tfrmmjsyjl · TfrmWagesRpt", "edit_mjsyjl · edit_FinishDetails", "mjsyjl · produceWorkers", "试模 / 生产，工价来源"),
        ],
        "variants": [("add 新增", "正常"), ("upe 有旧行", "纠正"), ("upe 无旧行", "纠正"), ("del 删除", "纠正"),
                     ("改产品 / 加工号 / 部门 / 质量 / 日期 / 人员", "纠正"),
                     ("跨班多人、试模 / 生产", "边界"), ("已发或已结后的纠正", "边界")],
        "doubts": ["撤旧加新的顺序；人员头 / 行关联关系",
                   "OUTPUT 返回值与提前 RETURN 的处理",
                   "入口是否存在外层 ADO 事务（无显式 BEGIN 不等于没有）",
                   "数量更正不能只验证报工行，需连带库存 / 计划 / 模具"],
        "outputs": ["原报工单", "工资 / 模具 / 计划 / 库存 前后对照", "失败提示与拒绝条件", "无旧行时的新行序"],
        "gs": ["G-01", "G-02", "G-08"], "lcs": ["LC-01826", "LC-01827", "LC-01828", "LC-01829"],
    },
    {
        "id": "REAL-05", "name": "库存流转 / 库位 / 质量", "domain": "⑧ 材料出入库与库存", "prio": "P0",
        "role": "仓管 / 生产", "rel_p": "P2 · P11",
        "main": [
            ("自产入库", "TfrmOtherGySccl · TfrmViewInnerDoDetaisl", "edit_FinishDetails · cacu_flow_wlGyStore",
             "produceFinishDetails · wlGyStore", "成型自产合格"),
            ("同部门移位 / 跨部门调拨", "TfrmBusiFlowData · 内部库存明细帐", "edit_clckdnr 系列",
             "wlGyStore · clpdbnr", "sourcePosition / storePosition"),
            ("外协侧库存", "TfrmViewOutDoDetaisl 外协加工明细", "edit_outDoCkd / edit_outDoRkd",
             "outDoCkDetails · outDoRkDetails", "外发在制品"),
            ("报废 / 返工恢复", "质检与库存联动", "DB_* 质量过程", "qaState · scrapFlag", "报废 0/1/2 ↔ qaState 0/2/1"),
            ("销售接收 / 退货", "Tfrmxsfhlr · Tfrmxsthml", "edit_xsfhdnr · edit_thjl", "xsfhdnr · thjlnr", ""),
        ],
        "variants": [("自产合格", "正常"), ("待返工", "边界"), ("报废 → 返工恢复", "纠正"),
                     ("同部门移位 / 跨部门调拨", "正常"), ("samePmno 合并 / 不合并", "边界"),
                     ("批号合并 / 不合并", "边界"), ("期初与历史切点", "边界"),
                     ("客户逾期 / 呆滞，需求 = 已发量边界", "边界")],
        "doubts": ["2024 库存含报废；2026 总量排报废；2027 历史从 2025-07-01",
                   "明细两 Memo 库位处理不同，一版移出列用 storePosition",
                   "look_2025khStore 逾期 / 呆滞在等量边界可能同时命中",
                   "需选用版本并解释原值，不能擅改原结果"],
        "outputs": ["同截止 内部明细 / 汇总", "流转平衡", "实物盘点与标准支对照", "零库存 / 报废 / 退货 / 供应商虚拟仓 逐项"],
        "gs": ["G-01", "G-08", "G-09"], "lcs": [],
    },
    {
        "id": "REAL-06", "name": "委外加工与加工费", "domain": "④ 委外加工", "prio": "P0",
        "role": "委外 / 采购 / 仓管", "rel_p": "P4",
        "main": [
            ("委外出库", "Tfrmwljgdlr 委外加工出库单编辑", "edit_outDoCkd · edit_outDoBill",
             "outDoCkdCata · outDoCkDetails", "外发在制品"),
            ("外协单价 / 产能维护", "TfrmEditOutDoPriceSettle 外协价格与产能", "edit_outDoCapactiyPrice",
             "outDoCapacityPrice", "需审核"),
            ("委外入库 / 部分返回", "Tfrmwjgrknr2 委外加工入库单编辑", "edit_outDoRkd",
             "outDoRkdCata · outDoRkDetails", "与生产完工共用结转引擎"),
            ("委外结算", "TfrmBatchOutDoJS 委外批量结算", "edit_outDoBill", "outDoBillCata/Det", "进采购发票 / 应付"),
        ],
        "variants": [("发出 → 部分返回 → 结算", "正常"),
                     ("无订单 / 辅料 / 倍长 / 待返工 / 报废 / 返工", "边界"),
                     ("改旧行 / 换供应商 / 删除", "纠正"), ("跨工序设备归属", "边界")],
        "doubts": ["新量 × lenMulti 与 旧量 FLOOR((len−40)/(orderLen+3)) 不对称",
                   "scrapFlag 0/1/2 映射 qaState 0/2/1",
                   "新旧返工采购累计不同；设备 TOP1 无排序关联 需确认",
                   "lenMulti 来源需确认"],
        "outputs": ["供应商在外账", "回厂库存", "采购到货 / 订单 / 计划完工", "加工结算与逆向恢复"],
        "gs": ["G-02", "G-05", "G-08"], "lcs": ["LC-00733"],
    },
    {
        "id": "REAL-07", "name": "质量、化验与投诉", "domain": "⑪ 质检化验", "prio": "P0",
        "role": "检验 / 质量", "rel_p": "P6",
        "main": [
            ("铝棒化验", "Tfrmhysjlr 铝棒化验数据录入", "edit_hysj", "rllhysj", "成分投入"),
            ("质检标准 / 项目", "TfrmQaItems · TfrmChooseQaItem", "edit_zjd · DB_AddZJD / DB_DelZJD",
             "qaItem · qaItemType · jcyzl · zjlcd", "数值 / 字符 / 图片 标准"),
            ("质检记录", "TfrmQaDataCata · TfrmEditQaRecorder", "DB_AddZJXX · DB_CancelZJXX · DB_EditCpzjd",
             "qaItemRecorder · qaItem", "多样本 / 边界值"),
            ("放行 / 待返工 / 报废", "质检与库存联动", "DB_* 质量过程", "qaState · scrapFlag", ""),
            ("投诉关联 / 报告", "TfrmEditWlQuInfo · TfrmQaLblSet · TfrmVieQaItemPdf", "edit_quInfo",
             "wlQuInfo · lblSetDetails", "wlQuInfo.ftpFileName 关联服务层"),
        ],
        "variants": [("数值 / 字符 / 图片 标准", "正常"), ("多个样本", "正常"),
                     ("边界值 / 空结果 / 超限", "边界"), ("放行 / 待返工 / 报废", "边界"),
                     ("收料质检撤销", "纠正"), ("客户投诉关联整改、铝棒化验", "正常")],
        "doubts": ["判定发生在 事件 / 过程 / 人工 哪一层",
                   "空结果是否算合格；qaState 与 scrapFlag 不能直接同码复用",
                   "标准变更是否追溯改写历史报告"],
        "outputs": ["完整质检报告 / 化验输出", "审核角色", "库存与返工归属", "图片 / 参数模板、未通过及撤检提示"],
        "gs": ["G-09", "G-01", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-08", "name": "发货、配车、退货与运费", "domain": "⑤ 销售发货", "prio": "P0",
        "role": "发货 / 仓管 / 结算", "rel_p": "P7",
        "main": [
            ("发货通知", "Tfrmfhdlr 发货单通知录入 · TfrmSimpleFhjh 计划发货单", "edit_jhfhdnr · chang_fhzt",
             "fhdml · fhdnr", "按订单生成，可批量关闭"),
            ("配车发货 / 多批多库位出库", "Tfrmxsfhlr · TfrmChoseFhdForCar · TfrmChoosePh", "edit_xsfhdnr · edit_2025xsfhdnr",
             "xsfhdml · xsfhdnr · xsfhdFlow", "发货码单"),
            ("出库与库存扣减", "TfrmBusiFlowData", "edit_clckdnr", "clckdnr · wlmz", "影响成品库存"),
            ("运费管理", "TfrmCarManageCata · Tfrmxsyftzml", "edit_carriage · edit_CarManage",
             "carManageCata/Det · carriage_details", "业务费结算"),
            ("发货对账 / 签收", "Tfrmxsfh（确认 / 取消对账）", "edit_xsfhdnr", "xsfhdml · xsfhdnr", "结算前置"),
        ],
        "variants": [("通知→配车→多批/多库位出库→签收对账", "正常"),
                     ("无订单 / 车间直发 / 等量全发", "边界"),
                     ("退货原单", "纠正"), ("改单 / 删单", "纠正"), ("运输单与业务费", "正常")],
        "doubts": ["edit_xsfhdnr 与 2025 版在工序 / 部门及头修改上不同，2025 头修改已取消",
                   "谁负责更新头金额 / 已发量",
                   "期初退货与库位 Flow 缺失时的回退策略"],
        "outputs": ["发货通知 / 标签 / 码单 / 配车运输及签收 / 退货单", "订单、库存、车费、未结变化", "下游存在时拒绝"],
        "gs": ["G-01", "G-02", "G-06", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-09", "name": "销售结算、定价与开票", "domain": "⑥ 销售结算与应收", "prio": "P0",
        "role": "结算 / 财务", "rel_p": "P8",
        "main": [
            ("销售定价 / 报价审核", "Tfrmsailprice · TfrmSailPriceAudit · TfrmBatchAdjustSalePrice",
             "edit_bjxx · edit_prate", "sailprice · khddnr", "定价方式 + 批量调整 + 送审"),
            ("销售结算单", "Tfrmjsdlr · TfrmChooseJsdnr", "edit_xsjsdnr · edit_2025xsjsdnr",
             "xsjsdml · xsjsdnr", "多发货合并 / 部分结算"),
            ("销售发票", "TfrmBillCatalog · TfrmEdtBill", "edit_sailBill", "sailBillCat · sailBillDet", "含税 / 未税、币种"),
            ("未开票 / 对账", "Tfrmyskwkpmx · TfrmHtAccBook 黄田对账", "look_* 系列", "xsjsdnr · accBookDetails", ""),
        ],
        "variants": [("多发货合并 / 部分结算", "正常"), ("重量 / 支 / 米 计价", "正常"),
                     ("含税 / 未税、不同币种", "边界"), ("缺市场价 / 手工金额", "边界"),
                     ("折让 / 退货、作废发票", "纠正")],
        "doubts": ["edit_sailBill 的 zf 只撤来源累计；发票自身作废在哪个入口",
                   "ABS / 负量符号与提前 return",
                   "源码 result 为 char(2) 却装 4 位错误码，如何由客户端解释"],
        "outputs": ["报价审核", "原结算单", "发票完整输出（每行/小计/头税价/未开票及冲销前后）"],
        "gs": ["G-01", "G-05", "G-06", "G-08"], "lcs": ["LC-01017", "LC-02345"],
    },
    {
        "id": "REAL-10", "name": "应收应付、资金与票据", "domain": "⑥ 销售结算与应收 / ⑦ 采购与应付资金", "prio": "P0",
        "role": "会计 / 出纳", "rel_p": "P8 · P9",
        "main": [
            ("应收：预收 / 关联公司 / 铺底 / 未来票据", "Tfrmyszkml · Tfrmyszkrjz 资金日记账", "edit_wlztz · edit_yfwlztz",
             "wlkqcye · wlztz", ""),
            ("应付六来源（采购/模具/委外/运输/调整/期初）", "Tfrmyfkbook · TfrmOutDoBillCata 采购发票",
             "edit_yfkqcye · edit_outDoBill", "yfkqcye · yfwlztz", ""),
            ("收付 / 部分核销 / 多单", "TfrmCapitalMain 资金台帐 · TfrmChooseHkhl", "edit_fkrjz", "fkrjz · hkhl", "一款多单"),
            ("承兑背书 / 冻结 / 找零 / 拆分", "TfrmChooseHkhl · TfrmCapitalMain", "edit_fkrjz · hkhlHonourDet",
             "hkhlHonourDet", "票据台账"),
            ("跨期反核 / 关账限制", "TFrmfjz 反记账", "db_fjz", "kjqj · fkrjz", ""),
        ],
        "variants": [("应收含预收/关联公司/铺底/未来票据回还", "正常"),
                     ("应付采购/模具/委外/运输/调整/期初 六来源", "正常"),
                     ("收付部分核销 / 多单", "边界"), ("承兑背书 / 冻结 / 找零 / 拆分", "边界"),
                     ("跨期反核销", "纠正")],
        "doubts": ["look_yszk_zz 累计重算与当月头金额不同",
                   "look_yfkye 账面 / 总余额口径不同",
                   "new 应付明细更早且无运输支",
                   "发票修改来源 0 撤旧、到期 GETDATE、固定历史日期、同账户转入出"],
        "outputs": ["同截点 应收应付总账 / 明细 / 未开票", "资金流水 / 上期余额", "票据台账（注明运行日期）"],
        "gs": ["G-01", "G-02", "G-06", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-11", "name": "生产工资与薪资", "domain": "② 生产与排产 / ⑬ 薪资管理", "prio": "P0",
        "role": "薪资 / 主管", "rel_p": "P2 · S3",
        "main": [
            ("报工分摊 / 计件基础", "TfrmOtherGySccl · TfrmWagesRpt", "edit_FinishDetails",
             "produceFinishDetails · produceWorkers", "多人同一报告头多行"),
            ("工价 / 系数维护", "view_wages_standard · 路线工价", "edit_* 工价", "view_wages_standard · produceRoadMap", ""),
            ("计算工资", "TfrmWagesRpt（生产工资 / 计算工人工资）", "（客户端四套 SQL，直连）",
             "salaryData · salaryCatalog", "非存储过程，客户端直连"),
            ("保存 / 发布", "TfrmWagesRpt", "（客户端保存）", "salaryData", "发布 vs 支付区别"),
        ],
        "variants": [("单人计件 / 计重", "正常"), ("多人数等分", "正常"), ("权重分摊", "正常"),
                     ("特殊部门", "边界"), ("质量非合格 / 退货 / 跨月补录", "边界"), ("手工修改并保存", "纠正")],
        "doubts": ["TfrmWagesRpt 四套 SQL：已存 wages、数量或重量/1000×工价/人数 ROUND2、(addPrice×weight+quantity×price)×权重…",
                   "各页分别用哪一套计算式",
                   "连接倍增及「先分再舍入」的差额如何处理"],
        "outputs": ["匿名 每人每行 工资明细", "月汇总 / 原保存报表", "调整项（不得默认等于工资发放 / 社保全过程）"],
        "gs": ["G-01", "G-05", "G-09", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-12", "name": "模具与工装生命周期", "domain": "③ 模具管理", "prio": "P1",
        "role": "模具 / 采购", "rel_p": "P5",
        "main": [
            ("入库 / 验收（共模）", "TFrmshtzd · TfrmVerifyIntoStock 模具核准入库", "edit_mjshd · edit_shd",
             "clshdml · clshdnr · mjqcxx", "走材料审核单体系"),
            ("台账 / 库位", "Tfrmmjgl 模具管理 · TfrmChangeModalPosition", "look_all_mjxx",
             "mjqcxx · modelInOut", "启用 / 报废 / 核准报废"),
            ("试模 / 生产使用", "Tfrmmjsyjldj · Tfrmmjgzk 模具跟踪卡", "edit_mjsyjl · edit_modelInOut",
             "mjsyjl · modelInOut · wlztz", "跟踪卡 = 挤压工位核心凭证"),
            ("维护 / 借还 / 返修", "TfrmModelDay · TfrmModInOut 模具返修出入厂", "edit_modelWhjl · edit_modelInOut",
             "modelWhjl · modelInOut", ""),
            ("报废 / 费用结算", "Tfrmmjbfsj 模具报废 · Tfrmmjfyjs 模具费用结算", "del_modal · look_mjfyjs",
             "mjqcxx · cljhcgdnr", "核准报废（权限项）"),
        ],
        "variants": [("采购/共模/验收入库 → 试模 → 维护/借还 → 报废", "正常"),
                     ("收费保证 / 减免", "边界"), ("同模号不同物料 / 换机", "边界"), ("重复收货", "纠正")],
        "doubts": ["look_order_store 实际为模具统计、与 look_all_mjxx 同体；双源使用是否重复",
                   "无 01 状态分支",
                   "1005.05 重复校验豁免、体积 2.7×0.7、入库前 3 天范围 需企业解释"],
        "outputs": ["模具台账 / 跟踪卡 / 日常统计 / 费用结算", "多源吨位、寿命、持有状态与报废恢复 前后"],
        "gs": ["G-01", "G-06", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-13", "name": "采购 / 材料收货质检 / 废铝换棒", "domain": "⑦ 采购与应付资金 / ⑧ 材料出入库", "prio": "P1",
        "role": "采购 / 收货 / 质检", "rel_p": "P3",
        "main": [
            ("申请 / 核准采购", "Tfrmclcgsj 申请物料明细 · TfrmSetBuyQauantityAndGys 核准采购",
             "edit_MaterilNeed · audit_clcgdnr", "materialNeedCata/Details · cljhcgdnr", ""),
            ("暂收 / 缺价", "TFrmclrkxx 入库单", "edit_newclrkd · edit_rkdpldh", "clrkdml · clrkdnr", "pmFee / 价精度"),
            ("入库 / 质检", "TFrmrkd 入库单登记表 · TFrmmyclpdb 物料盘点表", "edit_clrkd · edit_shd · edit_wlfl",
             "clrkdml · clrkdnr · clshdml · clzj", ""),
            ("退货", "（入口待确认）", "edit_shd（无 del 分支）", "clshdml · clshdnr", "整单删除入口不明"),
            ("废铝换棒", "TfrmWasteAlCata · TfrmWasteAlRkCata", "edit_wastOut · edit_wastAlRk",
             "wasteOutCata/Details · wasteAlRkCata/Details", "铝棒循环补给"),
        ],
        "variants": [("申请→核准采购→暂收/缺价→入库/质检→退货→票", "正常"),
                     ("多采购串关联", "边界"), ("改料 / 改量 / 改来源 / 删单", "纠正"),
                     ("废铝出 → 铝棒回厂及差额", "正常")],
        "doubts": ["采购关联串 <号#量=行> 格式与注释不一致",
                   "edit_clrkd / newclrkd 价精度 / pmFee 不同；upe 无旧行时 rkly 硬 01",
                   "edit_shd 没有 del 分支 → 哪个入口负责整单删除"],
        "outputs": ["申请 / 合同 / 收货 / 入库 / 退货", "材料质量与库存", "采购 已购 / 已收", "废铝换棒台账 前后"],
        "gs": ["G-01", "G-02", "G-05", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-14", "name": "期初 / 盘点 / 月结与反记账", "domain": "⑱ 结帐与计算", "prio": "P1",
        "role": "仓管 / 财务", "rel_p": "P10 · P11",
        "main": [
            ("期初 → 上月 → 本月结账", "TFrmmyclpdb 物料盘点表 · 月账窗体", "DB_cljz · DB_CLPDBXX",
             "clpdbml/nr · myclkcpdbml", "首次期初 / 月结"),
            ("盘盈盘亏 / 不同质量 / 部门", "Tfrmwlpdtz 物料盘点调整 · Tfrmclcyfl 材料差异分类",
             "edit_wlpd · edit_clqcpdbnr", "wlpdjl · clpdbnr", "差异按类分摊"),
            ("会计期间", "TFrmkjqj 会计期间", "DB_kjqj", "kjqj（14 过程引用）", "★ 结账总开关"),
            ("目标月账已存在 / 前期缺失", "—", "DB_cljz", "myclkcpdbml", "重复执行 / 拒绝"),
            ("单据锁定 / 反记账", "TfrmLockBusiDoc 单据锁定 · TFrmfjz 反记账", "db_fjz",
             "kjqj · fkrjz · accBookDetails", "跨期纠错"),
        ],
        "variants": [("首次期初 → 上月 → 本月结账", "正常"), ("盘盈亏 / 不同质量 / 部门", "边界"),
                     ("目标月账已存在 / 前期缺失", "边界"), ("跨期改单", "纠正"),
                     ("历史重复结账 / 反记账 / 故障恢复", "失败")],
        "doubts": ["DB_cljz 初始未限 period；插月账后标源已结且期间 +1；自身不删、重跑也无事务",
                   "edit_clqcpdbnr 旧数 int / 新数 float；qa2 与 NULL 处理不同",
                   "外层保护不能靠源码补想象"],
        "outputs": ["期初 / 收发 / 月末账及差异分配 完整输出", "月结提示 / 锁 / 反记账 前后", "仅历史故障或隔离证据"],
        "gs": ["G-01", "G-09", "G-12", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-15", "name": "成本、利息与业务提成", "domain": "⑥⑨ / 成本费用", "prio": "P1",
        "role": "成本会计 / 经营", "rel_p": "P2 · P8 · P9",
        "main": [
            ("材料价格差异分配", "成本 / 差异窗体", "look_* 成本过程", "productionrate · cjAlPrice", "材料加权价"),
            ("产品 / 部门成本", "成本报表", "look_* 系列", "productionrate", "成品率 / 包装 / 运费 / 年费"),
            ("业务费", "Tfrmywfjs 业务费用结算 · Tfrmxtxsfyml 其它销售费用", "edit_other_sellfee",
             "other_sellfee_catalog/details", "吨利 500 阈值、阶梯、120 保底"),
            ("利息", "资金 / 利息报表", "look_interest", "wlztz · fkrjz", "每日利息"),
        ],
        "variants": [("产品 / 部门 消耗及差异分配", "正常"), ("材料加权价 / 负库存 / 缺初价", "边界"),
                     ("正发 / 退货 / 冲价", "纠正"), ("不同成品率 / 包装 / 运费 / 年费", "边界"),
                     ("吨利 500 阈值、阶梯与 120 保底", "边界"), ("每日利息", "正常")],
        "doubts": ["原料价 +0.3；L80/B75；销额 4‰；个人 *.85 在保底之后；保底尾行可为退货",
                   "成品率只按年关联，可能多月倍增",
                   "利息 /100000 且每日显示 ROUND2，但 total 未逐日 round",
                   "总利息的外层来源需确认"],
        "outputs": ["责任岗逐行算式", "完整原成本 / 费用 / 收益 / 利息报表", "合计尾差解释、缺价结果、规则批准范围"],
        "gs": ["G-01", "G-06", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-16", "name": "铝价 / 期货 / 现货敞口", "domain": "⑲ 长江铝价/期货", "prio": "P1",
        "role": "授权记录岗 / 财务", "rel_p": "P12",
        "main": [
            ("铝锭价格", "TfrmCJalPriceCata 长江 / 上海铝锭价格", "—", "cjAlPrice", "价格基准"),
            ("期货交易 / 多腿平仓", "TFrmFutureCata 期货交易目录 · TfrmfutureEdit 期货交易流水", "—",
             "futureReport · futureDetails", "个人 / 企业范围"),
            ("日终整理 / 手续费", "TfrmFutureReport 套期保值当日收盘整理", "—", "futureReport · futureDetails", "审核 / 撤审"),
            ("现货敞口", "TfrmAlBalance 铝价采销对比", "—", "futureSpotBalance · xsjsdnr", "采销价差"),
        ],
        "variants": [("铝价采销对比", "正常"), ("个人 / 企业期货", "边界"),
                     ("买卖 / 多腿平仓 / 日终整理", "正常"), ("手续费", "正常"),
                     ("审核 / 撤审", "纠正"), ("现货平衡", "边界")],
        "doubts": ["确认当前哪些页 / 公式实际在用",
                   "浮盈 / 实盈 / 结算价 口径；敞口与个人可见性",
                   "没有 SQL 写过程不等于没有客户端计算"],
        "outputs": ["完整 原铝价对比 / 交易台账 / 日终 / 敞口报表、审核与更正前后（不需交易账户凭据）"],
        "gs": ["G-09", "G-11", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-17", "name": "组织人事与权限", "domain": "⑯ 系统与权限", "prio": "P1",
        "role": "人事 / 主管", "rel_p": "S2 · S1",
        "main": [
            ("入转离 / 兼岗", "Tfrmygxx 部门与员工信息 · TfrmEmployeeTrans 员工调动", "edit_ygxx · 员工调动过程",
             "pubygxx · employeeTrans · employeeStation", ""),
            ("班组 / 工序权限", "Tfrmczqy 操作与权限 · TfrmJobStation 职务体系", "edit_czqx · edit_czsm",
             "sys_power · sys_czy.useqx · pubJobStation", "位掩码：第 i 位 ↔ dataOrder=i"),
            ("历史岗位", "—", "—", "pubYgxxTips · employeeStation", ""),
            ("跨人 / 跨厂 / 跨账套访问", "—", "—", "sys_option · pubAccset", "拒绝 / 允许"),
        ],
        "variants": [("入转离 / 兼岗 / 班组工序权限 / 历史岗位", "正常"), ("实际合同社保字段（若用）", "边界"),
                     ("角色复制 / 代办", "正常"), ("跨人 / 跨厂 / 跨账套访问与拒绝", "边界")],
        "doubts": ["共享 userid 不是唯一自然人（一行 = 一名员工，123456 占 416 行）",
                   "静态模板不是实际岗；历史终端 / 机器授权不能当员工授权",
                   "栏目必填与薪资可见性 需实证"],
        "outputs": ["岗位交接 SOP", "匿名权限矩阵", "允许与拒绝截图 / 记录、岗位有效期对工资 / 审核的影响（无需完整人员名单）"],
        "gs": ["G-07", "G-11", "G-08"], "lcs": ["LC-01622"],
    },
    {
        "id": "REAL-18", "name": "设备维修与能源", "domain": "⑫ 设备与能源", "prio": "P1",
        "role": "设备 / 能源", "rel_p": "S3",
        "main": [
            ("报修 → 处理 → 验收 / 驳回", "TfrmSbRepairCata 设备保修与维修", "edit_sbxx",
             "pubsbxx · sbRepairCata/Details", "停机与排产关系"),
            ("抄表", "TfrmMeterRecorderCata 抄表目录", "（客户端直连）", "energyMeterRecorder", "表计绑定"),
            ("倍率 / 分摊", "TfrmEnergyMeterSet 能耗计量表设置", "（客户端直连）", "energyMeterCata/Depart/Device", ""),
            ("换表 / 回卷 / 缺读数补录", "—", "（客户端直连）", "energyMeterRecorder", "跨月 / 重复读数"),
        ],
        "variants": [("报修 → 处理 → 验收 / 驳回", "正常"), ("停机与排产关系", "边界"),
                     ("抄表 → 倍率 / 分摊", "正常"),
                     ("换表 / 回卷 / 缺读数补录 / 跨月 / 重复读数", "边界")],
        "doubts": ["SQL 过程未覆盖能源核心分摊，不能据窗体推比例",
                   "维修状态是否扣产能需实际规则",
                   "单位 / 倍率 / 基准与总分表差额"],
        "outputs": ["维修记录 / 验收", "实际能源读数和分摊输出（逐部门总量金额及差额解释）", "需附动态查询 / 保存逻辑"],
        "gs": ["G-09", "G-11", "G-01", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-19", "name": "文档、模板、导入与消息", "domain": "⑭ 文档审批 / ⑰ 报表查询", "prio": "P1",
        "role": "文控 / 报表 / 管理员", "rel_p": "S3 · P6",
        "main": [
            ("文档上传 / 审核 / 驳回 / 阅读范围", "TfrmDocCata 文档管理", "（客户端直连 + 服务层文件接口）",
             "docCata · docFileDetails · docAuditDetails", "文件与 DB 登记先后"),
            ("模板 / 客户定制报表", "TfrmQaLblSet · Tfrmsheet 客户定制报表 · PrintFormat", "edit_sheet",
             "lblSetDetails · 报表模板", "单元格表达式"),
            ("Excel 导入 / 初始化 / 数据修改工具", "Tfrmdatatools 数据修改工具 · 导入窗体", "（客户端）", "各业务表", "按表名直改"),
            ("消息 / 帮助", "inforcall", "—", "inforcall", ""),
        ],
        "variants": [("文档上传 / 指定审核人 / 驳回 / 作废 / 阅读范围", "正常"),
                     ("版本文件 / 图纸 / 扫码", "正常"), ("客户定制报表 / 列模板", "正常"),
                     ("Excel 导入映射 / 重复失败、初始化 / 数据修改工具", "失败")],
        "doubts": ["文件传输与 DB 登记先后 → 失败孤儿文件",
                   "模板单元格表达式、客户输出、数据修改工具授权",
                   "运行导入事务 / 格式；未授权阅读不是 DFM 可证明"],
        "outputs": ["完整模板与成品 / 脱敏标签条码", "原导入文件最小样本与结果 / 错误", "审批 / 读取 / 作废输出、消息确认"],
        "gs": ["G-09", "G-10", "G-06", "G-11", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-20", "name": "异常、并发、重试与恢复", "domain": "横向（全部链路）", "prio": "P1",
        "role": "IT + 业务责任岗", "rel_p": "全链路",
        "main": [
            ("双人改同单", "主干所有编辑窗体", "edit_* 各过程", "各业务表", ""),
            ("重复保存 / 重试同单", "—", "edit_*", "—", ""),
            ("子过程失败 / OUTPUT 未绑", "—", "cacu_* / DB_*", "—", ""),
            ("断网 / 超时", "客户端 ↔ 库", "—", "—", ""),
            ("月结重跑 / 关账争用", "TFrmkjqj · TfrmLockBusiDoc", "DB_cljz · db_fjz", "kjqj", ""),
            ("上传成功 DB 失败 / 扫码重试", "服务层 + 客户端", "—", "docCata", ""),
        ],
        "variants": [("双人改同单", "失败"), ("重复保存", "失败"), ("SQL 子调用失败 / OUTPUT 未绑", "失败"),
                     ("客户端断网 / 超时", "失败"), ("月结重跑与关账争用", "失败"),
                     ("上传成功 DB 失败 / 扫码重试", "失败")],
        "doubts": ["UPDLOCK 不能静态证明跨语句原子性",
                   "超时不代表未成功",
                   "需辨别 已提交 / 部分成功 / 回滚 / 重试重复，及真实人工修复"],
        "outputs": ["完整失败提示 / 日志", "数据影响和补救步骤与责任签认（不能为取样在生产双写 / 删单 / 故意失败）"],
        "gs": ["G-02", "G-12", "G-08"], "lcs": [],
    },
    {
        "id": "REAL-21", "name": "基础资料与主数据维护", "domain": "⑩ 基础资料与主数据", "prio": "P1",
        "role": "主数据责任岗（工程 / 采购 / 销售 / 设备 / 人事）", "rel_p": "S1",
        "main": [
            ("物料主数据（类别 / 物料 / 价格）", "Tfrmclxx 物料基础信息 · Tfrmclxxxg 物料信息编辑",
             "edit_wlxx · edit_wlfl · 作废价格", "pubclxx · khGoodsDetails · wlmz · sailprice",
             "新类别 / 修改物料 / 待审核物料 / 作废价格"),
            ("产品工程 / 型号规格与技术附件", "Tfrmzzwlmz 产品工程 · Tfrmzzwlmzxg 产品工程数据编辑",
             "edit_new_gyxx · edit_cpzpgx · edit_wlxx", "wlmz · wlPmNo · wlxhPmNoCapacity · outDokhDetails",
             "锁定 / 解锁产品 · 确认图纸 / 文件 · 同义型号（chooseSameWlxh）"),
            ("客户 / 供应商往来主数据", "Tfrmkhxg 往来企业信息编辑",
             "edit_khxx（入口待确认）", "khxx（客户 / 供应商身份与地区字段）",
             "保存 / 取消 · 名称可见性 / 地区 / 身份"),
            ("定价 / 报价主数据", "Tfrmeditprice 定价编辑 · Tfrmsailprice 销售定价",
             "edit_bjxx · edit_prate", "sailprice · khddnr", "新建 / 保存 / 删除一行 / 打印"),
            ("设备 / 工艺参数主数据", "Tfrmscsb 设备信息", "edit_sbxx",
             "pubsbxx · pubgyxx · temp_sbxx", "修改设备资料 / 删除设备 / 产能参数"),
            ("部门与人员主数据", "Tfrmygxx 部门与员工信息 · Tfrmxgyg 员工信息编辑",
             "edit_ygxx · edit_czqx", "pubygxx · pubYgxxTips · pubbmxx · employeeStation",
             "入转离 / 兼岗 / 班组工序资格"),
            ("主数据引用与对账（产品进出存）", "TfrmCpJxc 产品进出存报表", "look_* 系列",
             "yearInitStoreForMegerPh · clpdbnr · temp_store · xsfhdnr",
             "跨多表引用：主数据 → 库存 / 发货 / 结算"),
        ],
        "variants": [("新增 物料 / 产品 / 客户 / 设备 / 人员 主数据", "正常"),
                     ("修改 / 停用 / 作废（价格作废、物料作废）", "正常"),
                     ("物料类别 新增 / 修改 / 删除", "正常"),
                     ("待审核物料 → 审核通过 / 驳回", "边界"),
                     ("图纸 / 技术附件 / 文件确认、产品锁定 / 解锁", "边界"),
                     ("同义型号（选择同义型材）", "边界"),
                     ("客户 地区 / 身份 / 名称可见性 变更", "边界"),
                     ("重名 / 重复编码 / 被下游引用时停用", "失败")],
        "doubts": ["Tfrmeditprice 定价编辑 / Tfrmkhxg 往来企业信息编辑 / Tfrmxgyg 员工信息编辑 在《窗体功能全解》中关联表为空 → 其写入路径不在静态过程清单内，可能客户端直连或动态 SQL，须 G-09 补证",
                   "★ 基础资料是全部主干的共享上游：物料 / 产品 / 客户 / 人员 / 单位一处变更，P1 订单、P2 排产与报工、P3 采购、P6 质检、P7 发货 均受影响，变更影响面须由真实案例界定",
                   "物料 / 产品的停用、作废是否级联历史单据（khddnr / produceFinishDetails / clpdbnr）需实证",
                   "引用面很宽：Tfrmclxx→khGoodsDetails / pubclxx / sailprice；Tfrmygxx→pubygxx(24) / pubYgxxTips(23)；Tfrmscsb→pubsbxx(14)；Tfrmzzwlmz→wlmz(32) / wlPmNo(21)",
                   "同义型号（同义型材 wlxh）与产品锁定的业务含义须企业解释（G-05 / G-11）"],
        "outputs": ["物料 / 产品 / 客户 / 供应商 / 设备 / 人员 / 定价 的完整主数据清单（脱敏样本）",
                    "类别 / 停用 / 作废 的级联范围与历史单据影响",
                    "待审核物料、图纸 / 文件确认、产品锁定 的前后状态",
                    "主数据变更后被引用链路（P1 / P2 / P3 / P6 / P7）的下游前后对照"],
        "gs": ["G-01", "G-05", "G-07", "G-09", "G-11", "G-08"],
        "lcs": ["LC-01622", "LC-01826", "LC-01827", "LC-01828", "LC-01829", "LC-01913"],
    },
]


def esc(s):
    return html.escape(str(s), quote=True)


def wrap(s, n):
    s = str(s)
    res = []
    while len(s) > n:
        cut = n
        for i in range(n, max(n - 4, 1), -1):
            if s[i - 1] in " ·、/（）()":
                cut = i
                break
        res.append(s[:cut])
        s = s[cut:]
    if s:
        res.append(s)
    return res or [""]


# ---------------------------------------------------------------- SVG：案例流程图
def case_svg(c, uid):
    W, M = 1320, 40
    stages = c["main"]
    ncols = min(len(stages), 5)
    gap = 16
    boxW = (W - 2 * M - gap * (ncols - 1)) / ncols
    boxH = 72
    rowgap = 46
    rows = [stages[i:i + ncols] for i in range(0, len(stages), ncols)]
    y0 = 92

    p = []
    p.append(f'<svg viewBox="0 0 1320 900" xmlns="http://www.w3.org/2000/svg" '
             f'font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="{esc(c["name"])} 案例业务流程">')
    p.append(f'<defs><marker id="ca{uid}" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto">'
             f'<path d="M0,0 L8,3 L0,6 z" fill="#94a3b8"/></marker></defs>')
    p.append('<rect x="0" y="0" width="1320" height="900" fill="#f8fafc" rx="14"/>')

    # 标题区
    p.append(f'<text x="{M}" y="40" font-size="19" font-weight="700" fill="#0f172a">'
             f'{esc(c["id"])} · {esc(c["name"])}</text>')
    p.append(f'<text x="{M}" y="66" font-size="12.5" fill="#64748b">'
             f'域：{esc(c["domain"])}　|　优先级：{esc(c["prio"])}　|　确认岗：{esc(c["role"])}'
             f'　|　对应主干：{esc(c["rel_p"])}</text>')

    # 正常链
    p.append(f'<text x="{M}" y="{y0-16}" font-size="12" font-weight="700" fill="#059669">'
             f'正常链（主路径 · 阶段顺序）</text>')
    coords = []
    for ri, row in enumerate(rows):
        y = y0 + ri * (boxH + rowgap)
        rowW = len(row) * boxW + (len(row) - 1) * gap
        x0 = M + (W - 2 * M - rowW) / 2
        rc = []
        for ci, st in enumerate(row):
            x = x0 + ci * (boxW + gap)
            rc.append((x, y))
            p.append(f'<rect x="{x:.0f}" y="{y}" width="{boxW:.0f}" height="{boxH}" rx="10" '
                     f'fill="#ffffff" stroke="#059669" stroke-width="1.6"/>')
            p.append(f'<rect x="{x:.0f}" y="{y}" width="6" height="{boxH}" rx="3" fill="#059669"/>')
            p.append(f'<circle cx="{x+26:.0f}" cy="{y+22}" r="12" fill="#059669"/>')
            p.append(f'<text x="{x+26:.0f}" y="{y+27}" font-size="12.5" font-weight="700" '
                     f'fill="#ffffff" text-anchor="middle">{ri*ncols+ci+1}</text>')
            lines = wrap(st[0], int(boxW / 14))[:3]
            for li, ln in enumerate(lines):
                p.append(f'<text x="{x+46:.0f}" y="{y+26+li*17}" font-size="13" font-weight="600" fill="#0f172a">{esc(ln)}</text>')
        coords.append(rc)
        for ci in range(len(row) - 1):
            x1 = rc[ci][0] + boxW
            x2 = rc[ci + 1][0]
            ym = y + boxH / 2
            p.append(f'<line x1="{x1+3:.0f}" y1="{ym:.0f}" x2="{x2-3:.0f}" y2="{ym:.0f}" '
                     f'stroke="#94a3b8" stroke-width="2" marker-end="url(#ca{uid})"/>')
    for ri in range(len(rows) - 1):
        last = coords[ri][-1]
        first = coords[ri + 1][0]
        x1 = last[0] + boxW / 2
        y1 = last[1] + boxH
        x2 = first[0] + boxW / 2
        y2 = first[1]
        ym = (y1 + y2) / 2
        p.append(f'<path d="M{x1:.0f},{y1+3:.0f} L{x1:.0f},{ym:.0f} L{x2:.0f},{ym:.0f} L{x2:.0f},{y2-3:.0f}" '
                 f'fill="none" stroke="#94a3b8" stroke-width="2" marker-end="url(#ca{uid})"/>')

    # 变体 / 分支带
    chainBottom = y0 + (len(rows) - 1) * (boxH + rowgap) + boxH
    vy = chainBottom + 34
    p.append(f'<line x1="{M}" y1="{vy-14}" x2="{W-M}" y2="{vy-14}" stroke="#e2e8f0" stroke-width="1"/>')
    p.append(f'<text x="{M}" y="{vy+2}" font-size="12" font-weight="700" fill="#334155">'
             f'变体 / 分支（正常·边界·纠正·失败）</text>')
    px, py = M, vy + 14
    pillH = 34
    for text, kind in c["variants"]:
        w = len(text) * 13 + 40
        if px + w > W - M:
            px = M
            py += pillH + 12
        col = kc(kind)
        p.append(f'<rect x="{px:.0f}" y="{py}" width="{w:.0f}" height="{pillH}" rx="8" '
                 f'fill="#ffffff" stroke="{col}" stroke-width="1.4"/>')
        p.append(f'<rect x="{px:.0f}" y="{py}" width="5" height="{pillH}" rx="2.5" fill="{col}"/>')
        p.append(f'<circle cx="{px+20:.0f}" cy="{py+17}" r="5" fill="{col}"/>')
        p.append(f'<text x="{px+32:.0f}" y="{py+22}" font-size="12.5" fill="#0f172a">{esc(text)}</text>')
        px += w + 10
    lastY = py + pillH

    # 图例
    lx = M
    ly = lastY + 30
    p.append(f'<text x="{M}" y="{ly-8}" font-size="11.5" fill="#94a3b8">图例：</text>')
    lx += 44
    for k in KIND_ORDER:
        p.append(f'<circle cx="{lx}" cy="{ly-12}" r="5" fill="{kc(k)}"/>')
        p.append(f'<text x="{lx+10}" y="{ly-8}" font-size="11.5" fill="#64748b">{k}</text>')
        lx += 62
    p.append('</svg>')
    return "\n".join(p)


# ---------------------------------------------------------------- HTML 片段
def case_section(c, uid):
    col = "#0f172a"
    h = []
    h.append(f'<section class="proc" id="{c["id"]}">')
    h.append(f'<div class="phead" style="--c:{col}">'
             f'<span class="pid">{esc(c["id"])}</span>'
             f'<h2>{esc(c["name"])}</h2>'
             f'<span class="chip">{esc(c["domain"])}</span>'
             f'<span class="chip prio">{esc(c["prio"])}</span></div>')
    h.append('<div class="pgrid">'
             f'<div class="pcard"><b>确认岗</b><p>{esc(c["role"])}</p></div>'
             f'<div class="pcard"><b>对应主干流程</b><p>{esc(c["rel_p"])} '
             f'（{" / ".join(esc(x) for x in c["gs"])}）</p></div>'
             '</div>')
    h.append('<h3 class="sub">① 案例业务流程图（正常链 + 变体分支）</h3>')
    h.append(f'<div class="diagram">{case_svg(c, uid)}</div>')

    h.append('<h3 class="sub">② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）</h3>')
    h.append('<div style="overflow:auto"><table><thead><tr>'
             '<th>#</th><th>阶段</th><th>关键窗体</th><th>存储过程</th><th>数据表</th><th>说明</th>'
             '</tr></thead><tbody>')
    for i, st in enumerate(c["main"], 1):
        h.append('<tr>'
                 f'<td>{i}</td><td>{esc(st[0])}</td><td>{esc(st[1])}</td>'
                 f'<td>{esc(st[2])}</td><td>{esc(st[3])}</td><td>{esc(st[4])}</td></tr>')
    h.append('</tbody></table></div>')

    h.append('<div class="two">')
    h.append('<div class="box warn"><b>待证疑点（源码已读出但需真实案例确认）</b><ul>'
             + "".join(f'<li>{esc(x)}</li>' for x in c["doubts"]) + '</ul></div>')
    h.append('<div class="box ok"><b>原输出与关闭条件</b><ul>'
             + "".join(f'<li>{esc(x)}</li>' for x in c["outputs"]) + '</ul></div>')
    h.append('</div>')

    chips = []
    if c["gs"]:
        chips.append('<span class="tag g">需补材料 ' + " / ".join(esc(x) for x in c["gs"]) + '</span>')
    if c["lcs"]:
        chips.append('<span class="tag l">命名线索 ' + " / ".join(esc(x) for x in c["lcs"]) + '</span>')
    if chips:
        h.append('<div class="tagrow">' + "".join(chips) + '</div>')
    h.append('</section>')
    return "\n".join(h)


# ---------------------------------------------------------------- HTML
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
.layout{display:grid;grid-template-columns:290px 1fr;gap:0;min-height:100vh}
aside{position:sticky;top:0;align-self:start;height:100vh;overflow:auto;background:#0f172a;color:#cbd5e1;padding:22px 0}
aside .brand{padding:0 20px 16px;border-bottom:1px solid #1e293b;margin-bottom:12px}
aside .brand b{display:block;color:#fff;font-size:16px;letter-spacing:.3px}
aside .brand span{font-size:12px;color:#94a3b8}
aside a{display:block;padding:8px 20px;color:#cbd5e1;text-decoration:none;font-size:13px;border-left:3px solid transparent}
aside a:hover{background:#1e293b;color:#fff}
aside a.sec{border-left-color:#334155;color:#94a3b8;font-size:11.5px;text-transform:uppercase;letter-spacing:.6px;margin-top:10px;pointer-events:none}
main{padding:34px 44px 80px;max-width:1220px}
h1{font-size:26px;margin:0 0 6px}
.lead{color:var(--muted);margin:0 0 24px}
.card{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:20px 22px;box-shadow:var(--shadow);margin:0 0 22px}
.card h2{margin:0 0 12px;font-size:20px}
.card h3{font-size:15px;margin:16px 0 8px;color:#334155}
.diagram{overflow:auto;border-radius:12px}
.diagram svg{width:100%;height:auto;display:block}
.meta-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:12px;margin:6px 0 0}
.stat{background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.stat b{display:block;font-size:22px;color:#0f172a}
.stat span{font-size:12px;color:var(--muted)}
table{border-collapse:collapse;width:100%;font-size:13px}
th,td{border:1px solid var(--line);padding:7px 9px;text-align:left;vertical-align:top}
th{background:#f1f5f9;font-weight:600;position:sticky;top:0}
tbody tr:nth-child(even){background:#fafbfc}
.phead{display:flex;align-items:center;gap:12px;flex-wrap:wrap;border-left:6px solid var(--c);padding:6px 0 6px 14px;margin:2px 0 14px}
.phead h2{margin:0;font-size:21px}
.pid{background:var(--c);color:#fff;font-weight:700;border-radius:8px;padding:3px 10px;font-size:13.5px}
.chip{background:#eef2ff;color:#3730a3;border:1px solid #c7d2fe;border-radius:999px;padding:2px 12px;font-size:12.5px}
.chip.prio{background:#fef2f2;color:#991b1b;border-color:#fecaca}
.proc{background:var(--panel);border:1px solid var(--line);border-radius:14px;padding:22px 24px;box-shadow:var(--shadow);margin:0 0 26px;scroll-margin-top:20px}
.sub{margin:18px 0 10px;font-size:15px;color:#334155}
.pgrid{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-bottom:8px}
.pcard{background:#f8fafc;border:1px solid var(--line);border-radius:10px;padding:10px 14px}
.pcard b{color:#0f172a;font-size:13px}
.pcard p{margin:4px 0 0;font-size:13.5px;color:#475569}
.two{display:grid;grid-template-columns:1fr 1fr;gap:14px;margin-top:16px}
.box{border-radius:10px;padding:12px 16px;font-size:13.5px}
.box b{display:block;margin-bottom:6px;font-size:13px}
.box ul{margin:0;padding-left:18px}
.box.ok{background:#f0fdf4;border:1px solid #bbf7d0}
.box.ok b{color:#166534}
.box.warn{background:#fffbeb;border:1px solid #fde68a}
.box.warn b{color:#92400e}
.tagrow{margin-top:12px;display:flex;flex-wrap:wrap;gap:8px}
.tag{font-size:12px;border-radius:8px;padding:4px 10px}
.tag.g{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.tag.l{background:#f5f3ff;border:1px solid #ddd6fe;color:#5b21b6}
.toc{columns:2;column-gap:26px}
.toc a{display:block;padding:4px 0;font-size:13.5px;text-decoration:none}
.legend{display:flex;flex-wrap:wrap;gap:10px;margin-top:10px}
.legend span{font-size:12.5px;background:#f1f5f9;border:1px solid var(--line);border-radius:999px;padding:3px 11px}
.note{background:#f5f3ff;border-left:3px solid #a78bfa;padding:10px 14px;border-radius:0 8px 8px 0;font-size:13.5px;color:#4c1d95;margin:10px 0}
footer{color:var(--muted);font-size:12.5px;border-top:1px solid var(--line);padding-top:16px;margin-top:30px}
code{background:#f1f5f9;border:1px solid var(--line);border-radius:5px;padding:1px 6px;font-size:12.5px}
@media(max-width:900px){.layout{grid-template-columns:1fr}aside{position:static;height:auto}.pgrid,.two{grid-template-columns:1fr}main{padding:20px}}
"""


def build_html():
    parts = []
    parts.append('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">')
    parts.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    parts.append('<title>MES 案例业务流程 · 21 类真实案例流程图</title>')
    parts.append(f'<style>{HTML_CSS}</style></head><body><div class="layout">')

    parts.append('<aside><div class="brand"><b>MES 案例业务流程</b>'
                 '<span>REAL-01…21 · 真实企业案例流程图</span></div>')
    parts.append('<a class="sec">总览</a>')
    parts.append('<a href="#intro">说明与口径</a><a href="#overview">20 类案例总表</a>'
                 '<a href="#map">案例 ↔ 主干 ↔ 材料映射</a><a href="#glist">G-01…12 待补材料</a>')
    parts.append('<a class="sec">案例业务流程</a>')
    for c in CASES:
        parts.append(f'<a href="#{c["id"]}">{esc(c["id"])} · {esc(c["name"])}</a>')
    parts.append('<a class="sec">附录</a>')
    parts.append('<a href="#pending">与其他页的关系</a><a href="#foot">边界与只读声明</a>')
    parts.append('</aside><main>')

    parts.append('<h1>MES 案例业务流程</h1>')
    parts.append('<p class="lead">依据 <b>47·真实企业案例与岗位报表资料准备清单</b> 的 <b>REAL-01…20</b>，'
                 '并按 <b>E6 归位发现</b>补入 <b>REAL-21（基础资料与主数据维护）</b>，'
                 '把每一类"要证明什么"画成<b>案例业务流程图</b>（正常链 + 变体分支 + 待证疑点），'
                 '并挂上 45 的 <b>G-01…12 待补材料</b>与 <b>LC 命名线索</b>。'
                 '主干流程 P1…P12 沿用既有《MES_业务全链路.html》，<b>本页为纯增量补充</b>，全程只读。</p>')

    # 说明
    parts.append('<div class="card" id="intro"><h2>说明与口径</h2>'
                 '<div class="meta-grid">'
                 f'<div class="stat"><b>{len(CASES)}</b><span>真实案例类别（REAL）</span></div>'
                 '<div class="stat"><b>12</b><span>待补材料类（G-01…12）</span></div>'
                 f'<div class="stat"><b>{len({l for c in CASES for l in c["lcs"]})}</b><span>已明确命名线索（LC）</span></div>'
                 f'<div class="stat"><b>{sum(len(c["main"]) for c in CASES)}</b><span>案例链阶段总数</span></div>'
                 f'<div class="stat"><b>{sum(len(c["variants"]) for c in CASES)}</b><span>变体 / 分支总数</span></div>'
                 f'<div class="stat"><b>{sum(len(c["doubts"]) for c in CASES)}</b><span>待证疑点数</span></div>'
                 '</div>'
                 '<h3>三份材料如何咬合</h3>'
                 '<p><b>45</b> 说"哪条链路还没被证明"（G 材料类 + 224 候选 + LC 线索）；'
                 '<b>47</b> 说"用哪条真实案例去证明"（REAL-01…20 及其变体、疑点、原输出）；'
                 '本页把两者按<b>业务流程</b>缝到主干 P1…P12 上——'
                 '让每一条链路都能看到<b>证据强度</b>与<b>还缺什么</b>。</p>'
                 '<div class="legend">'
                 + "".join(f'<span style="border-color:{kc(k)};background:{kc(k)}14">{k}</span>' for k in KIND_ORDER)
                 + '</div>'
                 '<div class="note"><b>REAL-21 为按 E6 归位发现新增</b>：原 20 类案例无一以「基础资料」为域，'
                 '导致 ⑩ 基础资料域 18 条无文案候选（TfrmCpJxc / Tfrmeditprice / Tfrmkhxg / Tfrmzzwlmzxg）无案例可挂。'
                 '本条即该缺口的基础资料案例包，覆盖物料 / 产品 / 客户 / 定价 / 设备 / 人员 主数据维护。</div>'
                 '<div class="note"><b>224 无文案候选 / 48 台账 / 49 补证索引</b>已在《MES_候选归位与证据位.html》（E6）'
                 '与《MES_证据闭环与对标.html》（E1–E5 / L0）两页接入并在本目录内交叉引用，'
                 '本页案例与之一致，不再单列"待接入"。</div></div>')

    # 总表
    parts.append('<div class="card" id="overview"><h2>21 类案例总表</h2>'
                 '<p>点击 REAL 编号跳到对应流程图。同表见 <code>数据/案例流程链路矩阵.csv</code>。</p>'
                 '<div style="overflow:auto"><table><thead><tr>'
                 '<th>ID</th><th>案例 / 场景</th><th>域</th><th>优先级</th><th>确认岗</th>'
                 '<th>对应主干</th><th>阶段</th><th>变体</th><th>待证疑点</th></tr></thead><tbody>')
    for c in CASES:
        parts.append('<tr>'
                     f'<td><a href="#{c["id"]}">{esc(c["id"])}</a></td><td>{esc(c["name"])}</td>'
                     f'<td>{esc(c["domain"])}</td><td>{esc(c["prio"])}</td><td>{esc(c["role"])}</td>'
                     f'<td>{esc(c["rel_p"])}</td><td>{len(c["main"])}</td><td>{len(c["variants"])}</td>'
                     f'<td>{len(c["doubts"])}</td></tr>')
    parts.append('</tbody></table></div></div>')

    # 映射
    parts.append('<div class="card" id="map"><h2>案例 ↔ 主干 ↔ 待补材料 映射</h2>'
                 '<p>左＝主干流程；中＝该主干对应的真实案例；右＝该链路需要补齐的材料类与命名线索。'
                 '同表见 <code>数据/流程案例材料映射.csv</code>。</p>'
                 '<div style="overflow:auto"><table><thead><tr>'
                 '<th>主干</th><th>名称</th><th>对应案例（REAL）</th><th>需补材料（G）</th><th>命名线索（LC）</th>'
                 '</tr></thead><tbody>')
    main_keys = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12", "S1", "S2", "S3"]
    for mk in main_keys:
        rel_cases = [c for c in CASES if mk in c["rel_p"]]
        if not rel_cases and mk in ("S1", "S2", "S3"):
            rel_cases = [c for c in CASES if c["rel_p"].startswith(mk)]
        gset = sorted({g for c in rel_cases for g in c["gs"]})
        lset = sorted({l for c in CASES for l in c["lcs"] if any(l in d[0] for d in LC_DEFS if d[3] == mk)})
        parts.append('<tr>'
                     f'<td>{mk}</td><td>{esc(MAIN_NAMES.get(mk,""))}</td>'
                     f'<td>{esc(" / ".join(c["id"] for c in rel_cases) or "—")}</td>'
                     f'<td>{esc(" / ".join(gset) or "—")}</td>'
                     f'<td>{esc(" / ".join(lset) or "—")}</td></tr>')
    # 横向案例
    parts.append('<tr><td>全链路</td><td>横向（并发/失败/恢复）</td>'
                 '<td>REAL-20</td><td>G-02 / G-12 / G-08</td><td>—</td></tr>')
    parts.append('</tbody></table></div></div>')

    # G 清单
    parts.append('<div class="card" id="glist"><h2>G-01…12 待补材料（来自 45）</h2>'
                 '<div style="overflow:auto"><table><thead><tr>'
                 '<th>ID</th><th>顺序</th><th>材料</th><th>已知与缺口</th><th>准备岗</th>'
                 '</tr></thead><tbody>')
    for gid, prio, name, desc, owner in G_DEFS:
        parts.append(f'<tr><td>{gid}</td><td>{prio}</td><td>{esc(name)}</td>'
                     f'<td>{esc(desc)}</td><td>{esc(owner)}</td></tr>')
    parts.append('</tbody></table></div></div>')

    # 各案例
    for uid, c in enumerate(CASES):
        parts.append(case_section(c, uid))

    # 与其他页的关系
    parts.append('<div class="card" id="pending"><h2>与其他页的关系（已接入，非待接入）</h2>'
                 '<p>本页案例链已与同目录其余三层交叉引用，构成完整链路：</p><ul>'
                 '<li><b>224 无文案候选归位</b> → 见《MES_候选归位与证据位.html》（E6）'
                 '：候选按窗体归位到本页各 REAL 案例；<b>REAL-21</b> 即为补上 ⑩ 基础资料域 18 条候选缺口而建。</li>'
                 '<li><b>48 台账逐对象语义</b> → 回填到本页链路明细的"存储过程"列（见 E1 流程证据等级回填）。</li>'
                 '<li><b>49 补证索引 / 跨层差异</b> → 见《MES_证据闭环与对标.html》（E2 跨层差异 C10+S8、E5 一次性补证执行清单）。</li>'
                 '<li><b>45 的 G-01…12 待补材料</b> → 挂在本页每条案例的材料标签上（G 清单见下）。</li>'
                 '</ul></div>')

    parts.append('<div class="card" id="foot"><h2>边界与只读声明</h2><ul>'
                 '<li>本页<b>全部内容由 45 / 47 两份文档 + 既有静态解析产物再组织</b>生成，无新增观测。</li>'
                 '<li>"正常链 / 变体 / 疑点 / 原输出"四栏<b>忠实转写 47 §6 的原始表述</b>，未替企业改写规则。</li>'
                 '<li>窗体 / 过程 / 表列<b>沿用既有静态解析结论</b>（命中为硬证据，未命中的以"—"标注）。</li>'
                 '<li><b>本页未做</b>：连库、运行客户端、抓 DMV、观测客户端行为。不得据此在生产试点未知按钮。</li>'
                 '</ul>'
                 '<footer>生成：2026-10-11 ｜ 归属：MES业务流程串联/ ｜ '
                 '来源：45 理解缺口清单 + 47 真实案例清单 + 既有解析成果 ｜ '
                 '只读声明：未连库、未运行客户端、未写 生产环境。</footer></div>')

    parts.append('</main></div></body></html>')
    return "\n".join(parts)


# ---------------------------------------------------------------- Markdown
def build_markdown_files():
    docs = {}
    g = []
    g.append("# MES 案例业务流程总纲（REAL-01…21）\n")
    g.append("> 归属：`MES业务流程串联/文档/`｜生成：2026-10-11｜**只读**\n")
    g.append("## 1. 这是什么\n")
    g.append("依据 **47** 的 20 类真实案例（REAL-01…20），并按 **E6 归位发现**补入 "
             "**REAL-21（基础资料与主数据维护）**，把每类「要证明什么」画成案例业务流程图"
             "（正常链 + 变体分支 + 待证疑点），并挂上 **45** 的 G-01…12 待补材料与 LC 命名线索。\n")
    g.append("主干流程 P1…P12 见 `00_全链路总纲.md` 与 `P*.md`；可视化见上级 `MES_业务全链路.html`。\n")
    g.append("## 2. 案例清单\n")
    g.append("| REAL | 案例 / 场景 | 域 | 优先级 | 确认岗 | 对应主干 | 阶段 | 变体 | 疑点 |\n")
    g.append("|---|---|---|---|---|---|--:|--:|--:|\n")
    for c in CASES:
        g.append(f"| {c['id']} | {c['name']} | {c['domain']} | {c['prio']} | {c['role']} | "
                 f"{c['rel_p']} | {len(c['main'])} | {len(c['variants'])} | {len(c['doubts'])} |\n")
    g.append("\n## 3. 与 45 / 47 的关系\n")
    g.append("- **45**：哪条链路还没被证明（G 材料类 + 224 候选 + LC 线索）。\n")
    g.append("- **47**：用哪条真实案例去证明（REAL-01…20 及变体 / 疑点 / 原输出）。\n")
    g.append("- 本目录：把两者按业务流程缝到主干上，看清每条链路的证据强度与缺口。\n")
    g.append("\n## 4. REAL-21 的由来\n")
    g.append("- E6 归位发现指出：REAL-01…20 无一以「基础资料」为域，"
             "⑩ 基础资料域的 18 条无文案候选（TfrmCpJxc / Tfrmeditprice / Tfrmkhxg / Tfrmzzwlmzxg）无案例可挂。\n")
    g.append("- 故新增 **REAL-21 · 基础资料与主数据维护**（对应主干 S1），"
             "覆盖 物料 / 产品 / 客户 / 定价 / 设备 / 人员 主数据的建立、审核、变更、停用与引用。\n")
    g.append("- 224 候选、48 台账、49 索引已在《MES_候选归位与证据位.html》与《MES_证据闭环与对标.html》接入，本页与之交叉引用。\n")
    docs["R0_案例流程总纲.md"] = "".join(g)

    for c in CASES:
        m = []
        m.append(f"# {c['id']} · {c['name']}\n")
        m.append(f"> 域：{c['domain']}｜优先级：{c['prio']}｜确认岗：{c['role']}｜"
                 f"对应主干：{c['rel_p']}｜归属：`MES业务流程串联/文档/`｜**只读**\n")
        m.append("## ① 案例业务流程图\n")
        m.append("见上级 `MES_业务全链路.html` 或 `MES_案例业务流程.html` 的对应章节（含正常链与变体分支 SVG）。\n")
        m.append("## ② 链路明细（阶段 → 窗体 → 存储过程 → 数据表）\n")
        m.append("| # | 阶段 | 关键窗体 | 存储过程 | 数据表 | 说明 |\n|--:|---|---|---|---|---|\n")
        for i, st in enumerate(c["main"], 1):
            m.append(f"| {i} | {st[0]} | {st[1]} | {st[2]} | {st[3]} | {st[4]} |\n")
        m.append("\n## ③ 变体 / 分支（正常·边界·纠正·失败）\n")
        for text, kind in c["variants"]:
            m.append(f"- [{kind}] {text}\n")
        m.append("\n## ④ 待证疑点（源码已读出但需真实案例确认）\n")
        for x in c["doubts"]:
            m.append(f"- {x}\n")
        m.append("\n## ⑤ 原输出与关闭条件\n")
        for x in c["outputs"]:
            m.append(f"- {x}\n")
        m.append("\n## ⑥ 关联材料与线索\n")
        m.append(f"- 需补材料（G）：{' / '.join(c['gs']) or '—'}\n")
        m.append(f"- 命名线索（LC）：{' / '.join(c['lcs']) or '—'}\n")
        m.append("\n---\n*本文件由 `脚本/build_case_process.py` 依据 45 / 47 生成。*\n")
        docs[f"{c['id']}_{safe_name(c['name'])}.md"] = "".join(m)
    return docs


def safe_name(s):
    bad = '\\/:*?"<>| '
    out = "".join("_" if ch in bad else ch for ch in s)
    while "__" in out:
        out = out.replace("__", "_")
    return out.strip("_")


# ---------------------------------------------------------------- CSV
def build_matrix_csv():
    rows = []
    for c in CASES:
        for i, st in enumerate(c["main"], 1):
            rows.append([c["id"], c["name"], c["domain"], c["prio"], c["role"], c["rel_p"],
                         i, st[0], st[1], st[2], st[3], st[4]])
    return rows


def build_map_csv():
    rows = []
    main_keys = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12", "S1", "S2", "S3"]
    for mk in main_keys:
        rel_cases = [c for c in CASES if mk in c["rel_p"] or c["rel_p"].startswith(mk)]
        gset = sorted({g for c in rel_cases for g in c["gs"]})
        lset = sorted({l for c in CASES for l in c["lcs"] if any(l == d[0] and d[3] == mk for d in LC_DEFS)})
        owners = sorted({c["role"] for c in rel_cases})
        rows.append([mk, MAIN_NAMES.get(mk, ""),
                     " / ".join(c["id"] for c in rel_cases),
                     " / ".join(c["name"] for c in rel_cases),
                     " / ".join(gset), " / ".join(lset), " / ".join(owners)])
    rows.append(["全链路", "横向（并发/失败/恢复）", "REAL-20", "异常、并发、重试与恢复",
                 "G-02 / G-12 / G-08", "", "IT + 业务责任岗"])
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
    with open(os.path.join(BASE, "MES_案例业务流程.html"), "w", encoding="utf-8", newline="\n") as f:
        f.write(norm(build_html()))
    print("HTML ->", os.path.join(BASE, "MES_案例业务流程.html"))

    docdir = os.path.join(BASE, "文档")
    docs = build_markdown_files()
    for name, content in docs.items():
        with open(os.path.join(docdir, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(norm(content))
    print("MD   ->", docdir, "(%d files)" % len(docs))

    datadir = os.path.join(BASE, "数据")
    with open(os.path.join(datadir, "案例流程链路矩阵.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["案例ID", "案例名称", "域", "优先级", "确认岗", "对应主干",
                    "序号", "阶段", "关键窗体", "存储过程", "数据表", "说明"])
        w.writerows([[norm(c) for c in row] for row in build_matrix_csv()])
    print("CSV  ->", os.path.join(datadir, "案例流程链路矩阵.csv"))

    with open(os.path.join(datadir, "流程案例材料映射.csv"), "w", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["主干流程ID", "主干名称", "关联案例", "案例名称", "需补材料G", "命名线索LC", "责任岗"])
        w.writerows([[norm(c) for c in row] for row in build_map_csv()])
    print("CSV  ->", os.path.join(datadir, "流程案例材料映射.csv"))


if __name__ == "__main__":
    main()
