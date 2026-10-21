# -*- coding: utf-8 -*-
"""
MES 证据闭环与产品对标 · 生成器（只读）
================================================================
把「原系统理解门」的证据层（45/46/47/48/49 + 原系统理解证据包）与新系统设计框架
（新MES系统设计 00—49 + 全波次设计附件）缝到既有的主干流程 P1…P12 上，形成：

  E1 流程证据等级回填（每条主干流程：硬证据 / 推断 / 未证）
  E2 跨层差异对照（49 §3 客户端×10 + §4 SQL×8 ↔ REAL 案例）
  E3 调用与事务复核（46：26 处有效 EXEC / 13 边 / 9 过程显式事务）
  E4 旧新对标差异（W5：旧窗体/权限 → 能力组 → 新主域，承接 vs 验收）
  E5 一次性补证执行清单（G-01…12 + REAL-01…20 + 责任岗）
  L0 来源与路径映射（旭德前缀 → 本地目录）

数据来源（全部只读，本脚本【不连库、不连网、不写 生产环境】）：
  MES业务流程串联/脚本/build_process_chain.py   （主干 PROCESSES）
  MES业务流程串联/脚本/build_case_process.py    （REAL-01…20 / G / LC）
  新MES系统设计/原系统理解证据/*.csv / .json     （46 证据包）
  新MES系统设计/全波次设计附件/*.csv             （80能力组 / 293窗体 / 214权限）
  45-… / 46-… / 47-… / 48-… / 49-….md            （U1/U2 说明）

用法：python build_evidence_board.py
产物：
  ../MES_证据闭环与对标.html
  ../文档/E0…E5_*.md 、 L0_来源与路径映射.md
  ../数据/流程证据等级矩阵.csv 、 跨层差异对照.csv 、 调用与事务.csv 、
          旧新对标差异.csv 、 来源路径映射.csv
"""

import os
import io
import csv
import json
import html

BASE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))      # 交付根：MES业务流程串联
ROOT = os.path.dirname(BASE)                                            # 交付根上一级
NEWDESIGN = os.path.join(ROOT, "新MES系统设计")
EVID = os.path.join(NEWDESIGN, "原系统理解证据")
ATTACH = os.path.join(NEWDESIGN, "全波次设计附件")


def esc(s):
    return html.escape(str(s), quote=True)


def rd_csv(path):
    if not os.path.exists(path):
        return []
    with io.open(path, "r", encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


# ---------------------------------------------------------------- 证据基线（读 理解证据统计.json）
def read_stats():
    p = os.path.join(EVID, "理解证据统计.json")
    if os.path.exists(p):
        return json.load(io.open(p, encoding="utf-8-sig"))
    return {}


# ---------------------------------------------------------------- 主干流程（名称，供对标引用）
MAIN_NAMES = {
    "P1": "客户订单", "P2": "生产与排产（含报工/计件工资）", "P3": "物料需求→采购→原料入库",
    "P4": "委外加工", "P5": "模具管理", "P6": "质检化验", "P7": "销售发货",
    "P8": "销售结算与应收", "P9": "资金与应付", "P10": "月末结账",
    "P11": "辅助流程（退货/废铝换棒/盘点调整）", "P12": "期货套保与铝价",
    "S1": "基础资料与主数据", "S2": "系统与权限", "S3": "设备/能源/薪资/文档/报表（旁路模块）",
}

# 主干 → 新系统主域（用于 W5 对标）
PROC_DOMAIN = {
    "P1": ["销售订单"], "P2": ["计划生产"],
    "P3": ["计划生产", "采购委外", "库存物流"], "P4": ["采购委外"],
    "P5": ["模具"], "P6": ["质量客诉"], "P7": ["库存物流", "销售订单"],
    "P8": ["财务经营"], "P9": ["财务经营"], "P10": ["财务经营", "平台"],
    "P11": ["库存物流"], "P12": ["财务经营"],
    "S1": ["产品工程", "平台"], "S2": ["平台"],
    "S3": ["设备能源", "人事薪资", "平台"],
}

# ---------------------------------------------------------------- E1 流程证据等级回填
# grade：硬证据等级（源码命中为主）；hard=硬证据；infer=推断；unproven=未证；diffs=跨层差异编号
PROC_EVID = {
    "P1": {
        "grade": "部分硬证据",
        "hard": [
            "窗体/过程/表静态命中：edit_khddml、edit_khddnr 写 khddml / khddnr（源码 FROM/INTO 解析，硬证据）",
            "权限位存在：订单确认 / 作废 / 工艺路线指定为独立权限项（sys_power dataOrder）",
        ],
        "infer": ["菜单硬编码在客户端，库内无菜单表 → 功能项与过程的点对点映射不存在"],
        "unproven": [
            "edit_khddnr 有 50 个参数，各参数语义与省缺值未签认（48 台账）",
            "priceType 影响头汇总；2000-01-01 被转成空值的业务含义",
            "每保存记一次交期历史；dzt 不负责计划状态；界面如何驱动计划状态 需实证",
        ],
        "diffs": ["C1"], "role": "销售 / 跟单 / 计划",
    },
    "P2": {
        "grade": "硬证据（源码最密）",
        "hard": [
            "主干 13 条过程间 EXEC 边全部落在此域（26 处有效 EXEC，去注释后保留、0 删除）",
            "调用方 5 个：edit_FinishDetails、edit_2024/2026FinishDetails、edit_outDoRkd、edit_outDoCkd",
            "被调目标：edit_wlxhTotalFinished（型号累计）、cacu_flow_wlGyStore（库存结转）、cacu_khddPmDetails（排产分配）",
        ],
        "infer": ["备货/正式订单覆盖关系、已发量对剩余量的影响，靠命名与字段重合推断"],
        "unproven": [
            "passQuantity 在 53 声明、178—195 计算但未见后续读取 → 不能证明写了报告/库存（46 §2 纠正）",
            "pmOrderCount 在 84 声明、92 比较前未见赋值 → 不能作为已有「多订单禁止删除」保护证据",
            "add 模具计量条件含同部门，upe 增加条件未同样包含 → 静态条件差异，未证实总吨位已错",
            "外层 ADO 事务（G-02）无法由过程单体证明；错误码有 return 也有仅置 result 的分支",
            "TfrmWagesRpt 四套 SQL 分别适用哪个页签未证（49 §3）",
        ],
        "diffs": ["C1", "C2", "C3", "C4", "C7", "C8", "C9"], "role": "计划 / 车间 / 薪资",
    },
    "P3": {
        "grade": "部分硬证据",
        "hard": ["采购/入库过程写 cljhcgdml/nr、clrkdml/nr、clshdml/nr、clzj（源码解析硬证据）"],
        "infer": ["材料入库明细 clrkdnr 被 20 个对象引用（引用命中，非调用证明）"],
        "unproven": [
            "采购关联串 <号#量=行> 格式与注释不一致（REAL-13 疑点）",
            "edit_clrkd / edit_newclrkd 价精度 / pmFee 不同；upe 无旧行时 rkly 硬 01",
            "edit_shd 没有 del 分支 → 哪个入口负责整单删除 未明",
            "SP + Client / Client direct 通路并存（50 表客户端直连，无过程兜底）",
        ],
        "diffs": ["S3", "S4"], "role": "采购 / 收货 / 质检",
    },
    "P4": {
        "grade": "部分硬证据",
        "hard": [
            "edit_outDoCkd / edit_outDoRkd 直接进入主干结转链（EXEC 边硬证据，5 调用方之一）",
            "被注释的「更新作业令」段不计有效调用，但同 caller 其它有效段仍调用相同 callee → 整条边不能删",
        ],
        "infer": ["外协库存与应付联动由 look_* 报表过程与字段重合推断"],
        "unproven": [
            "新量 × lenMulti 与 旧量 FLOOR((len−40)/(orderLen+3)) 不对称（REAL-06）",
            "scrapFlag 0/1/2 ↔ qaState 0/2/1 映射；lenMulti 来源需确认",
            "设备 TOP1 无排序关联 需确认",
        ],
        "diffs": ["S3"], "role": "委外 / 采购 / 仓管",
    },
    "P5": {
        "grade": "部分硬证据",
        "hard": ["edit_mjshd / edit_shd / edit_mjsyjl / edit_modelInOut / del_modal 写模具相关表（源码解析）"],
        "infer": ["模具费用进入成本口径，靠 look_mjfyjs / look_overMjfyjs 报表过程推断"],
        "unproven": [
            "look_order_store 与 look_all_mjxx 均为模具统计（名称不代表业务/版本，49 §4）",
            "无 01 状态分支；1005.05 重复校验豁免 → 需企业解释",
            "view_moudle_pm_Weight / view_okModalCount / view_selfMoudle_pmRate 三个视图供客户端直读",
        ],
        "diffs": ["S2"], "role": "模具 / 采购",
    },
    "P6": {
        "grade": "硬证据（含显式事务）",
        "hard": [
            "9 个显式事务过程中 5 个属质检域：DB_AddZJD、DB_AddZJXX、DB_CancelZJXX、DB_DelZJD、DB_DelCpzjd",
            "27 处 begin/commit/rollback 关键字（显式事务线索.csv 硬定位）",
        ],
        "infer": ["QA 判定生效层（事件 / 过程 / 人工）靠窗体与过程命名推断"],
        "unproven": [
            "DB_AddZJD 的 @@error<.0 写法、exists 检查在事务前及 acc 设置时机 → 非自动并发防重证明",
            "DB_AddZJXX 按单号字符串匹配采购、循环 top1、hgsl-sl 分支及 @@error 检查范围需真实样本",
            "空结果是否算合格；qaState 与 scrapFlag 不能直接同码复用",
            "qaItem* / wlQuInfo 全部客户端直连（无过程），审计盲区",
        ],
        "diffs": [], "role": "检验 / 质量",
    },
    "P7": {
        "grade": "部分硬证据",
        "hard": ["edit_xsfhdnr / edit_2025xsfhdnr / edit_clckdnr 写 xsfhdml/nr、clckdnr（源码解析）"],
        "infer": ["xsfhdnr 被 23 个对象引用（引用命中）"],
        "unproven": [
            "edit_xsfhdnr 与 2025 版在工序/部门及头修改上不同，2025 头修改已取消（49 §4）",
            "谁负责更新头金额 / 已发量；期初退货与库位 Flow 缺失时的回退策略",
            "同一「未发足」通知查询 Tfrmxsfhlr 与 Tfrmfhdlr 只筛 fhsl−sjfhsl>0（49 §3）",
        ],
        "diffs": ["C10", "S3"], "role": "发货 / 仓管 / 结算",
    },
    "P8": {
        "grade": "部分硬证据",
        "hard": ["edit_xsjsdnr / edit_2025xsjsdnr / edit_sailBill / edit_wlztz 写结算与发票表（源码解析）"],
        "infer": ["应收账龄与客户收入靠 look_yszk_* / look_percoustomer_income 报表过程推断"],
        "unproven": [
            "edit_sailBill 的 zf 只撤来源累计；发票自身作废入口未明（REAL-09）",
            "ABS / 负量符号与提前 return；源码 result 为 char(2) 却装 4 位错误码",
            "look_yszk_zz 累计重算与当月头金额不同（REAL-10）",
        ],
        "diffs": ["S3", "S5"], "role": "结算 / 财务",
    },
    "P9": {
        "grade": "部分硬证据",
        "hard": ["edit_fkrjz / db_fjz / edit_yfkqcye / edit_yfwlztz / edit_wlztz 写资金与应付表（源码解析）"],
        "infer": ["TfrmCapitalMain 资金台账两查询口径靠内嵌 SQL 静态提取推断"],
        "unproven": [
            "look_yfkye 账面 / 总余额口径不同；new 应付明细更早且无运输支",
            "发票修改来源 0 撤旧、到期 GETDATE、固定历史日期、同账户转入出（49 §3/§4）",
            "利息 /100000 且每日显示 ROUND2，但 total 未逐日 round；总利息外层来源需确认",
        ],
        "diffs": ["C5", "S5"], "role": "会计 / 出纳",
    },
    "P10": {
        "grade": "硬证据（含显式事务）",
        "hard": [
            "9 个显式事务过程中 4 个属盘点/月结域：DB_CLPDBXX、DB_CPPDSJ、del_cpdbdml、del_cpqcpdbml",
            "会计期间 kjqj 被 14 个过程引用（源码引用硬证据）",
        ],
        "infer": ["期间报表为 look_* 过程 + view_* 视图（40 个报表过程）"],
        "unproven": [
            "DB_cljz 初始未限 period；插月账后标源已结且期间 +1；自身不删、重跑也无事务",
            "末条 @@error 不能证明每条前序失败都被捕捉（46 §5 纠正）",
            "外层重跑保护 / 反记账及恢复不能仅靠过程证明（G-12）",
            "FK：原 48 导出行实为 47 个对象，双列 FK_produceRoadMap_wlPmNo 占 2 行",
        ],
        "diffs": ["S1", "S4"], "role": "仓管 / 财务",
    },
    "P11": {
        "grade": "部分硬证据",
        "hard": ["edit_thjl / edit_wastOut / edit_wastAlRk / edit_clqcpdb / edit_wlpd 写退货/废铝/盘点表（源码解析）"],
        "infer": ["盘点差异按类别分摊，靠 clpdbnr 与 myclkcpdbml 字段重合推断"],
        "unproven": [
            "2024 库存含报废；2026 总量排报废；2027 历史从 2025-07-01（年度差异）",
            "明细两 Memo 库位处理不同，一版移出列用 storePosition（49 §3）",
            "edit_clqcpdbnr 旧数 int / 新数 float；qa2 与 NULL 处理不同",
        ],
        "diffs": ["C6", "S1"], "role": "仓管",
    },
    "P12": {
        "grade": "弱（无 SQL 写过程）",
        "hard": ["该域全部为客户端直连，无存储过程写入（源码对象中无对应 edit_*）"],
        "infer": ["期货/铝价计算全部在客户端（不能因无 SQL 过程就认定无计算）"],
        "unproven": [
            "确认当前哪些页 / 公式实际在用；浮盈 / 实盈 / 结算价口径",
            "敞口与个人可见性；手续费与日终整理规则",
            "权限仅 2 项 → 属「半停用/窄用」功能，在用状态需业务确认（G-11）",
        ],
        "diffs": ["S6"], "role": "授权记录岗 / 财务",
    },
    "S1": {
        "grade": "硬证据（引用密度最高）",
        "hard": ["pubkhxx 被 36 个过程引用、pubgyxx 26、pubclxx 21（全局最热，源码引用硬证据）"],
        "infer": ["主数据是整个 MES 的底座，靠引用中心度推断"],
        "unproven": ["24 张主数据表仅 7 个过程维护，其余客户端直连（无校验兜底）", "代码对照字典（单位/材质/库位）需企业解释（G-05）"],
        "diffs": [], "role": "主数据管理员",
    },
    "S2": {
        "grade": "硬证据",
        "hard": ["sys_power 214 功能项 / 54 模块；sys_czy.useqx 位掩码（第 i 位 ↔ dataOrder=i）"],
        "infer": ["权限模板 T01 占 357 人（静态集合统计）"],
        "unproven": [
            "sys_czy.userid 是共享登录名（432 行仅 11 值，123456 占 416）→ 一行=一名员工，真实身份=usename+workerid",
            "静态模板不是实际岗位；历史终端/机器授权不能当员工授权（G-07）",
            "无权限位不等无授权；授权矩阵与真实拒绝案例缺证（49 §4）",
        ],
        "diffs": ["S7"], "role": "管理员",
    },
    "S3": {
        "grade": "弱（旁路/直连）",
        "hard": ["薪资 salary*、能源 energyMeter*、文档 doc*、质检 qaItem* 为客户端直连（50 表通路硬证据）"],
        "infer": ["薪资/能源在权限目录中缺失或错配（无权限模块），靠权限表比对推断"],
        "unproven": [
            "能源分摊核心逻辑无 SQL 过程覆盖，不能据窗体推比例（REAL-18）",
            "文件传输与 DB 登记先后 → 失败孤儿文件（REAL-19）",
            "TfrmWagesRpt 四套 SQL 适用页签；数据修改工具授权（G-09/G-10）",
        ],
        "diffs": ["S6", "S8"], "role": "设备 / 能源 / 薪资 / 文控",
    },
}

PROC_ORDER = ["P1", "P2", "P3", "P4", "P5", "P6", "P7", "P8", "P9", "P10", "P11", "P12", "S1", "S2", "S3"]

# ---------------------------------------------------------------- E2 跨层差异（49 §3 + §4）
DIFFS_C = [
    ("C1", "TfrmDOforOrder 订单生产流转", "按交期→单号→行号累计前后需求，结合后工序库存分配；备货/正式订单覆盖关系、已发量影响剩余",
     "实际追加筛选、库存截点、同义加工号和分配输出；为什么与仓库实物不同", "REAL-01 / 02 / 05"),
    ("C2", "TfrmNewPm 排产明细、TFRMMAIN 待产工时", "计划/订单日期、产能及材料来源有层级回退；产能类型分别按量或重量，CEILING 计算分钟；部分关联写 s1.prjNo=s1.prjNo 等自比较",
     "当前启用哪套排产页、日期及设备容量单位、异常重复/NULL 及计划实际排序", "REAL-02"),
    ("C3", "Tfrmzzwlmz 产品工程工资定额", "单/多人、计件/计重、正常/组合工序合并；组合工序连接存在 a.pmno=b.wlxh，TOP1 加工号选择",
     "是否实际执行，重复/不同加工号定额如何确定，工价同步是否改历史", "REAL-02 / 11"),
    ("C4", "TfrmWagesRpt 生产工资四条 SQL", "已存 wages；数量或重量/1000×标准价/人数，ROUND2；(addPrice×weight+quantity×price)×nowRate/totalRate；部分人员按头连或固定 flowVouCx=1",
     "四查询的页签/适用部门/追加筛选；人数/权重/重复连接、质量条件、每行与汇总舍入、保存报表和手改如何落库", "REAL-04 / 11"),
    ("C5", "TfrmCapitalMain 资金台账", "两查询：固定 2017/2018 起点，或开期余额+区间流水；明细 balance 为 NULL，由外层累计的可能性需证据；同账户同时进出 CASE 选择影响余额",
     "目前采用页和参数、上期余额范围、客户端排序/累计与同账户转账的认可结果", "REAL-10"),
    ("C6", "TfrmViewInnerDoDetaisl 库存明细两 Memo", "六种质量流量、倍长 FLOOR 标准支、委外两端、退货入库；一版仅 020501 保留库位，另一版不同；一版移出库位列取 storePosition 而描述称 sourcePosition；perBoxCount 被用作余额列初始值",
     "运行选用、追加日期/客户过滤、库存余额在外层如何滚算，来源库位与账面显示差异", "REAL-03 / 05 / 06 / 08"),
    ("C7", "TfrmWlPmFlowRpt 流转平衡", "合并/不合并批号，同义加工号，自产/转移/返工/报废分不同查询，日期<=截止；多条查询组合输出",
     "外层如何拼接/补零/期初/排序/累计，截止时刻及合格/报废平衡能否对齐", "REAL-05"),
    ("C8", "TfrmChoosePrjForPm 计划选择", "按累计量区间或既有关联找 TOP1 计划/行；无匹配回退最早 createDate/prjNo/rowCx",
     "实际选择/回写/锁/修改时是否重分配，等量边界及 samePmno", "REAL-02 / 04"),
    ("C9", "TfrmNoDoQuantity 未产棒量", "剩余权重 ROUND2；棒量按 tcbs 或 bestTccd 回退；一些 materialCost/stickLen/materialWeight 输出仅用 ddhc 占位",
     "客户端填充的真实计算、棒根数单位、机台限定和工程定额；不能把占位值当真实成本", "REAL-02 / 03"),
    ("C10", "Tfrmxsfhlr 与 Tfrmfhdlr", "同一「未发足」通知查询，只筛 fhsl−sjfhsl>0",
     "后续配车/发货入口、生成头及实发分库位过程、已发满重开/退货", "REAL-08"),
]

DIFFS_S = [
    ("S1", "库存年度过程", "2024/2025/2026/2027 期初来源、截点、samePmno、库位、质量总量与重量有差异；2027 过程历史起点是 2025-07-01",
     "实际入口→过程与库版本；历史期初是否重计，实物/标准量/报废到底用哪列", "REAL-03 / 05 / 14"),
    ("S2", "名称不代表业务/版本", "look_order_store 与 look_all_mjxx 均为模具统计；look_new_yfzkmxz 并非时间上较新，且无运输分支；view_innerStore_forWlxh 文件中的 CREATE 对象名不同",
     "当前部署对象身份、调用方、公司是否在用；不凭 new/年份/文件名选逻辑", "REAL-12 / 10"),
    ("S3", "采购/委外/发货修改", "多处撤旧/加新不对称、头/行操作不完整、OUTPUT 绑定和提前 RETURN；发货 2025 取消头修改，销售发票 zf 只撤来源累计",
     "外层入口、头保存、失败回滚、返回解码与重试；不能凭存储过程单体宣布完整事务", "REAL-06 / 08 / 09 / 13"),
    ("S4", "月结与约束", "DB_cljz 本身无重跑清除/整操作事务且结账后推进期间；原 FK 48 导出行是 47 个对象，双列 FK_produceRoadMap_wlPmNo 占 2 行",
     "foreign_key_actions 已给 47 均启用、其中 3 不受信任；需确认头行历史异常及新时点差异；外层重跑保护/反记账及恢复不能仅靠过程证明", "REAL-13 / 14"),
    ("S5", "利息/提成/应收应付", "每日显示舍入与总计不同，固定日期与 GETDATE 影响历史输出；提成有加价/成品率/吨利阶梯/保底/退货/个人扣减顺序；部分年关联可能匹配多月",
     "真实企业政策与原输出、外层总利息参数、规则生效范围；不能把公司特例变成新产品硬编码", "REAL-10 / 15"),
    ("S6", "桌面/扫码/文件", "年度库引导及 ADO 直连是已有链路线索；HTTP/FTP 用于辅助扫码/文件，跨文件与 DB 登记的事务未知",
     "服务身份/权限、文件失败补救、扫码重复；不能据单个常量猜所有服务授权，也不能默认 Web 与桌面同库同账号", "REAL-16 / 19"),
    ("S7", "原报告三向对齐", "149 表/86 过程/14 视图/1 函数为引用命中线索；「50 表客户端直写」不能只由字符串存在认定；无权限位不等无授权",
     "事件/数据集提交和调用证据，授权矩阵及真实拒绝案例", "REAL-17"),
    ("S8", "外部系统与历史岗位", "linked_servers=0 只说明该元数据快照无链接服务器，不排除 Excel/人工/HTTP/其他 ERP 集成；共享 userid、52 历史指纹、30 活动主机是不同维度",
     "在用集成清单、真实岗位/有效期、权限范围；不按数值直接一一配对", "REAL-17 / 19"),
]

# ---------------------------------------------------------------- E3 调用与事务（46）
EXEC_CALLERS = [
    ("edit_FinishDetails", "报工（当前版）"),
    ("edit_2024FinishDetails", "报工（2024 年度版）"),
    ("edit_2026FinishDetails", "报工（2026 年度版）"),
    ("edit_outDoRkd", "委外入库"),
    ("edit_outDoCkd", "委外出库"),
]
EXEC_CALLEES = [
    ("edit_wlxhTotalFinished", "型号累计完工"),
    ("cacu_flow_wlGyStore", "库存结转"),
    ("cacu_khddPmDetails", "订单排产分配"),
]
TXN_PROCS = [
    ("DB_AddZJD", "材料质检目录存在检查，事务内条件插入", "@@error<.0 写法、exists 检查在事务前及 acc 设置时机"),
    ("DB_AddZJXX", "材料收货合格量/质量状态，采购量/已购金额同步", "按单号字符串匹配采购、循环 top1、hgsl-sl 分支及 @@error 检查范围需样本"),
    ("DB_CancelZJXX", "回到待检并撤回采购数量/金额", "来源定位和 sjsl 口径与原合格量是否一致需案例"),
    ("DB_DelZJD", "删质检目录，循环清收货检查和采购回退", "字符串关联、一笔对多采购、循环 hgsl>0 与总 count 的关系"),
    ("DB_DelCpzjd", "产品质检撤回，调整调拨合格量/工单完工", "拼接质检号、loop 计数、acc<.0 检查不等正常非零检查"),
    ("DB_CLPDBXX", "上月材料盘点转本月期初，月度表优先/期初表备用", "部分 select into 列数与 insert 列数不同的静态线索，来源期间范围需核对"),
    ("DB_CPPDSJ", "产品期初/上月库存转指定月份", "目标月份已有记录则不复制；id=2 取期初，否则上月；不等任意重算"),
    ("del_cpdbdml", "按调拨单/部门删目录与内容，事务提交或回滚", "末条 @@error 不能证明每条前序失败都被捕捉"),
    ("del_cpqcpdbml", "按产品删期初盘点目录/内容", "同样不能把显式事务当作失败检查完全正确"),
]

# ---------------------------------------------------------------- L0 来源与路径映射
PATH_MAP = [
    ("`../旭德MES客户端解析/MES客户端解析/…`", "`MES客户端解析/…`", "同构改名；用户确认：旭德MES客户端解析 = MES客户端解析，内容完全一样"),
    ("`../../dbmodule/旭德MES解析/MES数据库解析/…`", "`MES数据库解析/…`", "同构改名；去「旭德MES解析」中间层"),
    ("`../../dbmodule/新MES数据库模型方案/…`", "（本机不存在）", "新系统数据库模型设计目录，未随本批材料提供；45–49 引用其约束状态专文"),
    ("`/Users/ddt/work/projects/ai_agent/mrpmes/docs/system/…`", "`MES客户端解析/…`", "原制作环境（macOS）绝对路径，对应本地客户端解析目录"),
    ("`/Users/ddt/work/projects/ai_agent/mrpmes/docs/dbmodule/旭德MES解析/…`", "`MES数据库解析/…`", "原制作环境绝对路径，对应本地数据库解析目录"),
    ("`新MES系统设计/`（本轮新增发现）", "本地可读", "新系统设计工程（00–49 系列 + R1/R2/S1 版本 + 知识/AI/岗位域 + 原系统理解证据 + 生成脚本），11 MB"),
]


# ================================================================ 读取新系统对标台账
def load_cap():
    rows = rd_csv(os.path.join(ATTACH, "80能力组全域目录.csv"))
    out = {}
    for r in rows:
        d = (r.get("主域") or "").strip()
        out.setdefault(d, []).append(r)
    return out


def load_lf():
    rows = rd_csv(os.path.join(ATTACH, "293窗体全量新产品承接.csv"))
    out = {}
    for r in rows:
        d = (r.get("新主域") or "").strip()
        out.setdefault(d, []).append(r)
    return out


def load_lp():
    rows = rd_csv(os.path.join(ATTACH, "214权限全量承接.csv"))
    out = {}
    for r in rows:
        d = (r.get("R2主域") or r.get("R1候选域") or "").strip()
        out.setdefault(d, []).append(r)
    return out


def load_224():
    rows = rd_csv(os.path.join(EVID, "224无文案动作逐项复核.csv"))
    return rows


def load_objledger():
    """E7 产物：对象语义台账.csv → 主干 -> [对象行]（若尚未生成则返回空）。"""
    path = os.path.join(BASE, "数据", "对象语义台账.csv")
    if not os.path.exists(path):
        return {}
    out = {}
    for r in rd_csv(path):
        for m in [x.strip() for x in (r.get("主干") or "").split("/")]:
            if m:
                out.setdefault(m, []).append(r)
    return out


# ================================================================ SVG
def svg_overview(stats):
    W, H = 1320, 470
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="证据基线与闭合状态">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">原系统「理解门」证据基线（U1/U2 · 2026-10-11）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">已读完 ≠ 理解完成：下表左列是「已登记/已定位」，右列是「仍未闭环」。</text>')

    sql_t = stats.get("sql_types", {})
    cells = [
        ("179", "源码对象已登记阅读", "153 过程 / 24 视图 / 2 函数", "#2563eb"),
        ("23,398", "SQL 源行数", "全部注释/字符串感知定位", "#2563eb"),
        ("4,258", "条件行（词法定位）", "非独立控制流分支数", "#ca8a04"),
        ("224", "无文案动作候选", "A2 通用 / B12 有线索 / C210 缺事件体", "#dc2626"),
        ("96", "含无文案候选的窗体", "分布在 293 窗体内", "#dc2626"),
        ("26", "有效 EXEC 调用处", "去注释后 13 个 caller/callee 对", "#059669"),
        ("9", "过程含显式事务", "27 处 begin/commit/rollback", "#059669"),
        ("863", "客户端文件", "XDAPP.exe 及资源", "#64748b"),
    ]
    x0, y0, cw, ch, gx, gy = 30, 96, 300, 96, 15, 18
    for i, (num, label, sub, col) in enumerate(cells):
        cx = x0 + (i % 4) * (cw + gx)
        cy = y0 + (i // 4) * (ch + gy)
        p.append(f'<rect x="{cx}" y="{cy}" width="{cw}" height="{ch}" rx="12" fill="#ffffff" stroke="{col}" stroke-width="1.6"/>')
        p.append(f'<rect x="{cx}" y="{cy}" width="6" height="{ch}" rx="3" fill="{col}"/>')
        p.append(f'<text x="{cx+20}" y="{cy+40}" font-size="27" font-weight="700" fill="{col}">{esc(num)}</text>')
        p.append(f'<text x="{cx+20}" y="{cy+64}" font-size="13" font-weight="600" fill="#0f172a">{esc(label)}</text>')
        p.append(f'<text x="{cx+20}" y="{cy+84}" font-size="11.5" fill="#64748b">{esc(sub)}</text>')

    # 闭合状态条
    by = y0 + 2 * (ch + gy) + 12
    p.append(f'<rect x="30" y="{by}" width="{W-60}" height="104" rx="12" fill="#fff7ed" stroke="#fdba74" stroke-width="1.6"/>')
    p.append(f'<text x="52" y="{by+30}" font-size="14" font-weight="700" fill="#9a3412">闭合状态：原系统全部理解完成 = 否 ｜ 运行验证 = 否</text>')
    p.append(f'<text x="52" y="{by+56}" font-size="12.5" fill="#7c2d12">179/179 对象已登记「完整正文或基线+差异」阅读，但实际采用版本、事件实现、外层事务、企业案例及报表等价仍未闭环。</text>')
    p.append(f'<text x="52" y="{by+78}" font-size="12.5" fill="#7c2d12">完成「理解门」＝ 旧入口与能力ID → 采用版本 → 实参及单位 → 生效分支 → 调用及事务 → 数据影响与逆操作 → 岗位权限 → 原报表及责任解释（49 §5）。</text>')
    p.append('</svg>')
    return "\n".join(p)


def svg_proc_grade():
    W = 1320
    rows = len(PROC_ORDER)
    ch, gap = 34, 8
    H = 96 + rows * (ch + gap) + 30
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="流程证据等级回填">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">流程 × 证据等级回填（硬证据 / 推断 / 未证）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">绿＝源码命中的硬证据；黄＝命名/引用推断；红＝仍需真实案例或源码才能闭环。右侧为命中过程/差异/案例。</text>')
    y = 96
    for pid in PROC_ORDER:
        e = PROC_EVID[pid]
        n_hard, n_infer, n_unp = len(e["hard"]), len(e["infer"]), len(e["unproven"])
        # 三段比例条
        total = max(n_hard + n_infer + n_unp, 1)
        bx, bw = 250, 620
        segs = [("#059669", n_hard), ("#ca8a04", n_infer), ("#dc2626", n_unp)]
        p.append(f'<text x="30" y="{y+22}" font-size="13" font-weight="700" fill="#0f172a">{pid}</text>')
        p.append(f'<text x="70" y="{y+22}" font-size="12" fill="#475569">{esc(MAIN_NAMES[pid][:22])}</text>')
        cx = bx
        for col, n in segs:
            w = bw * n / total
            if w > 0:
                p.append(f'<rect x="{cx:.0f}" y="{y+6}" width="{w:.0f}" height="22" rx="4" fill="{col}" opacity="0.85"/>')
                if w > 24:
                    p.append(f'<text x="{cx+w/2:.0f}" y="{y+22}" font-size="11.5" font-weight="700" fill="#fff" text-anchor="middle">{n}</text>')
            cx += w
        p.append(f'<text x="{bx+bw+16}" y="{y+22}" font-size="11.5" fill="#334155">差异 {" ".join(e["diffs"]) or "—"}</text>')
        y += ch + gap
    # 图例
    ly = y + 6
    lx = 30
    for col, lab in (("#059669", "硬证据（源码命中）"), ("#ca8a04", "推断（命名/引用）"), ("#dc2626", "未证（需案例/源码）")):
        p.append(f'<rect x="{lx}" y="{ly-11}" width="14" height="14" rx="3" fill="{col}"/>')
        p.append(f'<text x="{lx+20}" y="{ly}" font-size="12" fill="#475569">{lab}</text>')
        lx += 210
    p.append('</svg>')
    return "\n".join(p)


def svg_crossdiff():
    W = 1320
    rows = len(DIFFS_C) + len(DIFFS_S)
    ch, gap = 30, 6
    H = 150 + rows * (ch + gap) + 40
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="跨层差异与案例映射">')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">跨层差异 ↔ 真实案例映射（49 §3 客户端 ×10 ＋ §4 SQL ×8）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">左＝客户端↔数据库交叉差异（C）；右＝SQL 跨版本/规则边界（S）。连线指向必须补证对账的真实案例。</text>')

    # 双列
    y0 = 92
    lx, rx = 40, 700
    colw = 600
    p.append(f'<text x="{lx}" y="{y0}" font-size="13" font-weight="700" fill="#2563eb">C · 客户端 ↔ 数据库 交叉差异（49 §3）</text>')
    p.append(f'<text x="{rx}" y="{y0}" font-size="13" font-weight="700" fill="#b91c1c">S · SQL 跨版本 / 规则边界（49 §4）</text>')
    # 左列
    y = y0 + 14
    for did, obj, logic, need, real in DIFFS_C:
        p.append(f'<rect x="{lx}" y="{y}" width="{colw}" height="{ch-2}" rx="6" fill="#ffffff" stroke="#bfdbfe" stroke-width="1.2"/>')
        p.append(f'<rect x="{lx}" y="{y}" width="4" height="{ch-2}" rx="2" fill="#2563eb"/>')
        p.append(f'<text x="{lx+12}" y="{y+20}" font-size="12.5" fill="#0f172a"><tspan font-weight="700" fill="#2563eb">{did}</tspan>  {esc(obj[:34])}</text>')
        p.append(f'<text x="{lx+colw-10}" y="{y+20}" font-size="11.5" fill="#7c3aed" text-anchor="end">{esc(real)}</text>')
        y += ch + gap
    # 右列
    y = y0 + 14
    for did, obj, logic, need, real in DIFFS_S:
        p.append(f'<rect x="{rx}" y="{y}" width="{colw}" height="{ch-2}" rx="6" fill="#ffffff" stroke="#fecaca" stroke-width="1.2"/>')
        p.append(f'<rect x="{rx}" y="{y}" width="4" height="{ch-2}" rx="2" fill="#b91c1c"/>')
        p.append(f'<text x="{rx+12}" y="{y+20}" font-size="12.5" fill="#0f172a"><tspan font-weight="700" fill="#b91c1c">{did}</tspan>  {esc(obj[:34])}</text>')
        p.append(f'<text x="{rx+colw-10}" y="{y+20}" font-size="11.5" fill="#7c3aed" text-anchor="end">{esc(real)}</text>')
        y += ch + gap
    p.append('</svg>')
    return "\n".join(p)


def svg_exec_txn():
    W, H = 1320, 470
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="调用与事务复核">')
    p.append('<defs><marker id="ea" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 z" fill="#64748b"/></marker></defs>')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">主干调用链与显式事务复核（46）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">左：5 个调用方 → 3 个结转引擎（26 处有效 EXEC / 13 边，原 13 对全保留）。右：9 个过程含显式事务（27 关键字）。</text>')

    # 调用图
    p.append('<rect x="30" y="88" width="640" height="360" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.4"/>')
    p.append('<text x="50" y="116" font-size="13.5" font-weight="700" fill="#059669">有效 EXEC 调用边（去注释、区分字符串/EXECUTE AS 后）</text>')
    cy0 = 140
    for i, (name, lab) in enumerate(EXEC_CALLERS):
        y = cy0 + i * 58
        p.append(f'<rect x="52" y="{y}" width="250" height="40" rx="8" fill="#ecfdf5" stroke="#059669"/>')
        p.append(f'<text x="64" y="{y+17}" font-size="12" font-weight="600" fill="#065f46">{esc(name)}</text>')
        p.append(f'<text x="64" y="{y+32}" font-size="10.5" fill="#64748b">{esc(lab)}</text>')
    for j, (name, lab) in enumerate(EXEC_CALLEES):
        y = 168 + j * 76
        p.append(f'<rect x="380" y="{y}" width="270" height="46" rx="8" fill="#eff6ff" stroke="#2563eb"/>')
        p.append(f'<text x="392" y="{y+20}" font-size="12.5" font-weight="600" fill="#1e40af">{esc(name)}</text>')
        p.append(f'<text x="392" y="{y+37}" font-size="10.5" fill="#64748b">{esc(lab)}</text>')
        for i in range(len(EXEC_CALLERS)):
            yy = cy0 + i * 58 + 20
            p.append(f'<path d="M302,{yy} C340,{yy} 350,{y+23} 378,{y+23}" fill="none" stroke="#94a3b8" stroke-width="1.4" marker-end="url(#ea)"/>')

    # 事务表
    p.append('<rect x="690" y="88" width="600" height="360" rx="12" fill="#ffffff" stroke="#e2e8f0" stroke-width="1.4"/>')
    p.append('<text x="710" y="116" font-size="13.5" font-weight="700" fill="#b91c1c">9 个显式事务过程（27 处关键字）</text>')
    ty = 138
    for name, biz, risk in TXN_PROCS:
        p.append(f'<circle cx="718" cy="{ty+6}" r="4" fill="#b91c1c"/>')
        p.append(f'<text x="732" y="{ty+11}" font-size="12" fill="#0f172a"><tspan font-weight="700">{esc(name)}</tspan>　{esc(biz[:26])}</text>')
        ty += 34
    p.append(f'<text x="710" y="{ty+16}" font-size="11.5" fill="#92400e">注：显式事务 ≠ 失败检查完全正确（末条 @@error 不能证明前序全被捕捉）；外层 ADO 事务仍是 G-02 缺口。</text>')
    p.append('</svg>')
    return "\n".join(p)


def svg_w5(cap, lf, lp):
    W, H = 1320, 560
    p = []
    p.append(f'<svg viewBox="0 0 {W} {H}" xmlns="http://www.w3.org/2000/svg" font-family="Segoe UI,Microsoft YaHei,sans-serif" role="img" aria-label="旧新对标">')
    p.append('<defs><marker id="wa" markerWidth="10" markerHeight="10" refX="8" refY="3" orient="auto"><path d="M0,0 L8,3 L0,6 z" fill="#94a3b8"/></marker></defs>')
    p.append(f'<rect x="0" y="0" width="{W}" height="{H}" fill="#f8fafc" rx="14"/>')
    p.append('<text x="30" y="44" font-size="19" font-weight="700" fill="#0f172a">旧 → 新 承接漏斗（W5 对标 · 全量承接 ≠ 全量理解 ≠ 验收通过）</text>')
    p.append('<text x="30" y="68" font-size="13" fill="#64748b">旧系统入口被逐项登记为「候选承接」，但承接状态与验收状态均为未闭环；这是对标差异的真正位置。</text>')

    stages = [
        ("旧系统入口", "293 窗体 / 214 权限项 / 2872 动作候选 / 54 模块", "#475569"),
        ("能力组归并", f"{len(sum(cap.values(), []))} 能力组（CAP）· 11 主域", "#2563eb"),
        ("窗体承接", "293 窗体 → 34 显式候选对应 + 259 保留原域入口", "#ca8a04"),
        ("验收状态", "0 已执行 / 0 已验收（全部「未执行」）", "#dc2626"),
    ]
    bw, gap = 300, 20
    y = 106
    for i, (t, s, col) in enumerate(stages):
        x = 30 + i * (bw + gap)
        p.append(f'<rect x="{x}" y="{y}" width="{bw}" height="104" rx="12" fill="#ffffff" stroke="{col}" stroke-width="1.8"/>')
        p.append(f'<rect x="{x}" y="{y}" width="{bw}" height="6" rx="3" fill="{col}"/>')
        p.append(f'<text x="{x+18}" y="{y+42}" font-size="15" font-weight="700" fill="#0f172a">{esc(t)}</text>')
        p.append(f'<text x="{x+18}" y="{y+72}" font-size="12" fill="#475569">{esc(s[:30])}</text>')
        if i < len(stages) - 1:
            p.append(f'<line x1="{x+bw+2}" y1="{y+52}" x2="{x+bw+gap-2}" y2="{y+52}" stroke="#94a3b8" stroke-width="2" marker-end="url(#wa)"/>')

    # 主域承接表
    ty = 240
    p.append(f'<text x="30" y="{ty}" font-size="13.5" font-weight="700" fill="#0f172a">按新主域的承接分布</text>')
    ty += 16
    hdr = ["新主域", "能力组 CAP", "窗体承接 LF", "权限承接 LP", "承接状态", "验收"]
    cxs = [30, 260, 420, 600, 760, 1080]
    for i, h in enumerate(hdr):
        p.append(f'<text x="{cxs[i]}" y="{ty+16}" font-size="11.5" font-weight="700" fill="#334155">{esc(h)}</text>')
    ty += 24
    allcap = list(cap.items())
    allcap.sort(key=lambda kv: -len(kv[1]))
    for d, items in allcap:
        nlf = len(lf.get(d, []))
        nlp = len(lp.get(d, []))
        p.append(f'<line x1="30" y1="{ty}" x2="{W-30}" y2="{ty}" stroke="#e2e8f0"/>')
        p.append(f'<text x="{cxs[0]}" y="{ty+18}" font-size="12" fill="#0f172a">{esc(d)}</text>')
        p.append(f'<text x="{cxs[1]}" y="{ty+18}" font-size="12" fill="#2563eb">{len(items)}</text>')
        p.append(f'<text x="{cxs[2]}" y="{ty+18}" font-size="12" fill="#ca8a04">{nlf}</text>')
        p.append(f'<text x="{cxs[3]}" y="{ty+18}" font-size="12" fill="#0891b2">{nlp}</text>')
        p.append(f'<text x="{cxs[4]}" y="{ty+18}" font-size="11" fill="#64748b">归组待评审 / 待语义对应</text>')
        p.append(f'<text x="{cxs[5]}" y="{ty+18}" font-size="11" fill="#dc2626">未执行</text>')
        ty += 24
    p.append('</svg>')
    return "\n".join(p)


# ================================================================ HTML
HTML_CSS = """
:root{--bg:#f5f7fa;--panel:#fff;--ink:#0f172a;--muted:#64748b;--line:#e2e8f0;--blue:#2563eb;
 --shadow:0 1px 2px rgba(15,23,42,.06),0 8px 24px rgba(15,23,42,.06)}
*{box-sizing:border-box}
html{scroll-behavior:smooth}
body{margin:0;background:var(--bg);color:var(--ink);font-family:"Segoe UI","Microsoft YaHei",system-ui,-apple-system,sans-serif;line-height:1.66;font-size:15px}
a{color:var(--blue)}
.layout{display:grid;grid-template-columns:300px 1fr;min-height:100vh}
aside{position:sticky;top:0;align-self:start;height:100vh;overflow:auto;background:#0f172a;color:#cbd5e1;padding:22px 0}
aside .brand{padding:0 20px 16px;border-bottom:1px solid #1e293b;margin-bottom:12px}
aside .brand b{display:block;color:#fff;font-size:16px}
aside .brand span{font-size:12px;color:#94a3b8}
aside a{display:block;padding:8px 20px;color:#cbd5e1;text-decoration:none;font-size:13px;border-left:3px solid transparent}
aside a:hover{background:#1e293b;color:#fff}
aside a.sec{border-left-color:#334155;color:#94a3b8;font-size:11.5px;text-transform:uppercase;letter-spacing:.6px;margin-top:10px;pointer-events:none}
main{padding:34px 44px 80px;max-width:1240px}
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
th{background:#f1f5f9;font-weight:600}
tbody tr:nth-child(even){background:#fafbfc}
.tagrow{margin-top:8px;display:flex;flex-wrap:wrap;gap:6px}
.tag{font-size:11.5px;border-radius:8px;padding:3px 9px}
.tag.g{background:#eff6ff;border:1px solid #bfdbfe;color:#1e40af}
.tag.l{background:#f5f3ff;border:1px solid #ddd6fe;color:#5b21b6}
.tag.d{background:#fef2f2;border:1px solid #fecaca;color:#991b1b}
.tag.a{background:#f0fdf4;border:1px solid #bbf7d0;color:#166534}
.toc{columns:2;column-gap:26px}
.toc a{display:block;padding:4px 0;font-size:13.5px;text-decoration:none}
.note{background:#f5f3ff;border-left:3px solid #a78bfa;padding:10px 14px;border-radius:0 8px 8px 0;font-size:13.5px;color:#4c1d95;margin:10px 0}
.box{border-radius:10px;padding:12px 16px;font-size:13.5px}
.box.ok{background:#f0fdf4;border:1px solid #bbf7d0}
.box.warn{background:#fffbeb;border:1px solid #fde68a}
.box b{display:block;margin-bottom:6px;font-size:13px}
.box ul{margin:0;padding-left:18px}
.three{display:grid;grid-template-columns:1fr 1fr 1fr;gap:14px;margin-top:12px}
footer{color:var(--muted);font-size:12.5px;border-top:1px solid var(--line);padding-top:16px;margin-top:30px}
code{background:#f1f5f9;border:1px solid var(--line);border-radius:5px;padding:1px 6px;font-size:12.5px}
@media(max-width:900px){.layout{grid-template-columns:1fr}aside{position:static;height:auto}.three{grid-template-columns:1fr}main{padding:20px}}
"""


def build_html(stats, cap, lf, lp, n224, objl=None):
    objl = objl or {}
    parts = []
    parts.append('<!DOCTYPE html><html lang="zh-CN"><head><meta charset="utf-8">')
    parts.append('<meta name="viewport" content="width=device-width,initial-scale=1">')
    parts.append('<title>MES 证据闭环与产品对标</title>')
    parts.append(f'<style>{HTML_CSS}</style></head><body><div class="layout">')

    parts.append('<aside><div class="brand"><b>MES 证据闭环与对标</b><span>45–49 → 主干 P1…P12 → 新系统 CAP</span></div>')
    parts.append('<a class="sec">总览</a>')
    parts.append('<a href="#intro">说明与口径</a><a href="#base">证据基线</a><a href="#grade">流程证据等级</a>')
    parts.append('<a class="sec">证据层</a>')
    parts.append('<a href="#cross">跨层差异 ↔ 案例</a><a href="#exec">调用与事务复核</a>')
    parts.append('<a href="#e1">E1 流程证据回填</a>')
    parts.append('<a class="sec">对标层</a>')
    parts.append('<a href="#w5">W5 旧新对标差异</a><a href="#path">来源与路径映射</a>')
    parts.append('<a href="#todo">一次性补证执行清单</a>')
    parts.append('<a class="sec">附录</a>')
    parts.append('<a href="#foot">边界与只读声明</a>')
    parts.append('</aside><main>')

    parts.append('<h1>MES 证据闭环与产品对标</h1>')
    parts.append('<p class="lead">把「原系统理解门」的证据层（<b>45–49</b> + 原系统理解证据包）与新系统设计框架'
                 '（<b>新MES系统设计 00–49</b> + 全波次设计附件）缝到主干流程 <b>P1…P12</b> 上：'
                 '每条链路都能看到<b>证据强度、待补材料、真实案例与责任岗</b>。'
                 '<b>本页为纯增量补充</b>，不改动既有《MES_业务全链路.html》与《MES_案例业务流程.html》，全程只读。</p>')

    # 说明
    parts.append('<div class="card" id="intro"><h2>说明与口径</h2>'
                 '<div class="meta-grid">'
                 '<div class="stat"><b>179</b><span>SQL 对象已登记</span></div>'
                 f'<div class="stat"><b>{n224}</b><span>无文案候选（224）</span></div>'
                 '<div class="stat"><b>18</b><span>跨层差异（C10+S8）</span></div>'
                 '<div class="stat"><b>26 / 13</b><span>有效 EXEC / 调用边</span></div>'
                 '<div class="stat"><b>9 / 27</b><span>显式事务过程 / 关键字</span></div>'
                 '<div class="stat"><b>12 + 20</b><span>待补材料 G / 真实案例 REAL</span></div>'
                 '</div>'
                 '<h3>五层如何咬合</h3>'
                 '<p><b>45</b> 说「哪条链路还没被证明」（G 材料类 + 224 候选 + LC 线索）；'
                 '<b>46</b> 给调用/分支/事务的深入复核（26 EXEC / 9 事务）；'
                 '<b>47</b> 说「用哪条真实案例去证明」（REAL-01…20）；'
                 '<b>48</b> 是 179 对象逐对象语义台账；'
                 '<b>49</b> 把客户端↔SQL↔约束↔报表的差异摊开（C10+S8）并给出闭环方法。'
                 '本页把这五份按<b>业务流程</b>缝到主干上，再用<b>新MES系统设计</b>的能力组（CAP）做旧→新对标。</p>'
                 '<div class="note"><b>关键结论：</b>已完成阅读 ≠ 理解完成（179/179 已读，但 224 候选、'
                 '外层事务、实际采用版本、企业规则、报表等价仍是缺口）；'
                 '新系统 293 窗体虽已「全量承接」，但承接状态与验收状态<b>均未闭环</b>——'
                 '这正是「100% 覆盖」尚不能宣布的位置。</div></div>')

    # 基线
    parts.append('<div class="card" id="base"><h2>证据基线（U1/U2 · 2026-10-11）</h2>'
                 '<div class="diagram">' + svg_overview(stats) + '</div></div>')

    # 流程证据等级
    parts.append('<div class="card" id="grade"><h2>流程 × 证据等级总览</h2>'
                 '<p>按主干流程统计「硬证据 / 推断 / 未证」条目数。详见 E1 与 <code>数据/流程证据等级矩阵.csv</code>。</p>'
                 '<div class="diagram">' + svg_proc_grade() + '</div></div>')

    # 跨层差异
    parts.append('<div class="card" id="cross"><h2>跨层差异 ↔ 真实案例映射</h2>'
                 '<p>来自 49 §3 / §4 的 <b>10 条客户端差异</b>与 <b>8 条 SQL 边界</b>，'
                 '每条都指向必须补证对账的 REAL 案例。详见 E2 与 <code>数据/跨层差异对照.csv</code>。</p>'
                 '<div class="diagram">' + svg_crossdiff() + '</div>'
                 '<h3>差异明细</h3><div style="overflow:auto"><table><thead><tr>'
                 '<th>ID</th><th>层次</th><th>对象 / 任务</th><th>已读到的具体逻辑</th><th>必须补证的问题</th><th>案例</th>'
                 '</tr></thead><tbody>')
    for did, obj, logic, need, real in DIFFS_C:
        parts.append(f'<tr><td>{did}</td><td>客户端</td><td>{esc(obj)}</td><td>{esc(logic)}</td><td>{esc(need)}</td><td>{esc(real)}</td></tr>')
    for did, obj, logic, need, real in DIFFS_S:
        parts.append(f'<tr><td>{did}</td><td>SQL</td><td>{esc(obj)}</td><td>{esc(logic)}</td><td>{esc(need)}</td><td>{esc(real)}</td></tr>')
    parts.append('</tbody></table></div></div>')

    # 调用与事务
    parts.append('<div class="card" id="exec"><h2>主干调用链与显式事务复核（46）</h2>'
                 '<div class="diagram">' + svg_exec_txn() + '</div>'
                 '<h3>9 个显式事务过程</h3><div style="overflow:auto"><table><thead><tr>'
                 '<th>过程</th><th>人工解释</th><th>关键静态风险 / 待证</th>'
                 '</tr></thead><tbody>')
    for name, biz, risk in TXN_PROCS:
        parts.append(f'<tr><td><code>{esc(name)}</code></td><td>{esc(biz)}</td><td>{esc(risk)}</td></tr>')
    parts.append('</tbody></table></div></div>')

    # E1
    parts.append('<div class="card" id="e1"><h2>E1 · 流程证据等级回填（P1…P12 + S1…S3）</h2>'
                 '<p>每条主干列 <b>硬证据 / 推断 / 未证</b>，并回填<b>对象语义（48 台账 · E7）</b>——'
                 '把该主干命中的 SQL 对象逐条列出其 48 逐对象语义与理解边界。详见 <code>文档/E1_流程证据等级回填.md</code> 与 '
                 '<code>文档/E7_对象语义台账归位.md</code>。</p>')
    for pid in PROC_ORDER:
        e = PROC_EVID[pid]
        parts.append(f'<h3 style="margin-top:18px">{pid} · {esc(MAIN_NAMES[pid])} '
                     f'<span class="tag d">{esc(e["grade"])}</span></h3>')
        parts.append('<div class="three">')
        parts.append('<div class="box ok"><b>硬证据</b><ul>' + "".join(f'<li>{esc(x)}</li>' for x in e["hard"]) + '</ul></div>')
        parts.append('<div class="box warn"><b>推断</b><ul>' + "".join(f'<li>{esc(x)}</li>' for x in e["infer"]) + '</ul></div>')
        parts.append('<div class="box" style="background:#fef2f2;border:1px solid #fecaca"><b style="color:#991b1b">未证（需案例/源码）</b><ul>'
                     + "".join(f'<li>{esc(x)}</li>' for x in e["unproven"]) + '</ul></div>')
        parts.append('</div>')
        tags = [f'<span class="tag a">责任岗 {esc(e["role"])}</span>']
        if e["diffs"]:
            tags.append('<span class="tag d">跨层差异 ' + " ".join(e["diffs"]) + '</span>')
        parts.append('<div class="tagrow">' + "".join(tags) + '</div>')
        # 对象语义（48 台账 · E7 回填）
        objs = objl.get(pid, [])
        if objs:
            n48 = sum(1 for r in objs if (r.get("48语义") or "").strip())
            parts.append('<div class="box" style="margin-top:12px;background:#f8fafc;border:1px solid var(--line)">'
                         f'<b>对象语义（48 台账 · {len(objs)} 个对象，含 48 语义 {n48}）</b><ul>')
            for r in objs:
                o = esc(r.get("对象", ""))
                mk = " <span class=&quot;tag l&quot;>工具</span>" if r.get("归位方式") == "工具" else (
                    " <span class=&quot;tag l&quot;>推断</span>" if r.get("归位方式") == "推断" else "")
                sem = esc((r.get("48语义") or "—"))
                bnd = esc((r.get("理解边界") or "").strip())
                bnd = f'　<i style="color:#64748b">边界：{bnd}</i>' if bnd else ""
                parts.append(f'<li><code>{o}</code>{mk} — {sem}{bnd}</li>')
            parts.append('</ul></div>')
    parts.append('</div>')

    # W5
    parts.append('<div class="card" id="w5"><h2>W5 · 旧 → 新 对标差异</h2>'
                 '<p>旧系统入口（293 窗体 / 214 权限 / 2872 动作）在 <b>新MES系统设计</b> 中被逐项登记为「候选承接」，'
                 '归入 80 能力组（CAP）与 11 主域。下表按主干流程对齐新主域，并标出承接与验收状态。</p>'
                 '<div class="diagram">' + svg_w5(cap, lf, lp) + '</div>'
                 '<h3>主干流程 → 新主域 → 能力组 对标</h3>'
                 '<div style="overflow:auto"><table><thead><tr>'
                 '<th>主干</th><th>名称</th><th>新主域</th><th>能力组 CAP</th><th>窗体承接 LF</th><th>权限承接 LP</th><th>验收状态</th>'
                 '</tr></thead><tbody>')
    for pid in PROC_ORDER:
        doms = PROC_DOMAIN.get(pid, [])
        ncaps = sum(len(cap.get(d, [])) for d in doms)
        nlfs = sum(len(lf.get(d, [])) for d in doms)
        nlps = sum(len(lp.get(d, [])) for d in doms)
        parts.append(f'<tr><td>{pid}</td><td>{esc(MAIN_NAMES[pid])}</td><td>{esc(" / ".join(doms) or "—")}</td>'
                     f'<td>{ncaps}</td><td>{nlfs}</td><td>{nlps}</td><td style="color:#dc2626">未执行</td></tr>')
    parts.append('</tbody></table></div>'
                 '<div class="note"><b>对标差异的实质：</b>差异不在「新系统缺了什么功能」，而在'
                 '「旧系统的实际业务规则是否已被证明并等价承接」。旧侧 224 无文案候选 + 18 条跨层差异 + 企业规则（G-05）'
                 '未闭环前，任何「100% 覆盖」都只是<b>入口承接</b>，不是<b>业务等价</b>。</div></div>')

    # 路径映射
    parts.append('<div class="card" id="path"><h2>L0 · 来源与路径映射</h2>'
                 '<p>45–49 与证据包引用的是<b>另一目录树</b>（多「旭德MES解析」前缀）。'
                 '<b>用户确认：<code>旭德MES客户端解析</code> = <code>MES客户端解析</code>，内容完全一样</b>，故按下表映射到本地目录。</p>'
                 '<div style="overflow:auto"><table><thead><tr>'
                 '<th>原文引用路径</th><th>本地等价</th><th>说明</th></tr></thead><tbody>')
    for a, b, note in PATH_MAP:
        parts.append(f'<tr><td>{a}</td><td>{b}</td><td>{esc(note)}</td></tr>')
    parts.append('</tbody></table></div>'
                 '<div class="note">因此 45–49 的溯源链在本地<b>可闭合</b>：'
                 '<code>../旭德MES客户端解析/MES客户端解析/…</code> → <code>MES客户端解析/…</code>；'
                 '<code>../../dbmodule/旭德MES解析/MES数据库解析/…</code> → <code>MES数据库解析/…</code>。'
                 '仅 <code>../../dbmodule/新MES数据库模型方案/…</code> 本机不存在（新库模型设计目录）。</div></div>')

    # 一次性补证执行清单
    parts.append('<div class="card" id="todo"><h2>E5 · 一次性补证执行清单</h2>'
                 '<p>按 <b>49 §5</b> 的闭环方法组织：每条独立能力建立「旧入口与能力ID → 实际采用版本 → 实参及单位 → '
                 '生效分支 → 调用及事务 → 数据影响与逆操作 → 岗位权限 → 原报表及责任解释」。'
                 '材料由 <b>G-01…12</b> 与 <b>REAL-01…20</b> 两份清单驱动，逐项答复模板见 <code>新MES系统设计/原系统理解证据/</code>。</p>'
                 '<div class="meta-grid">'
                 '<div class="stat"><b>G-01…12</b><span>待补材料类（P0 前 8 类）</span></div>'
                 '<div class="stat"><b>REAL-01…20</b><span>真实企业案例包</span></div>'
                 '<div class="stat"><b>LC-xxxxx</b><span>动作候选命名线索（224）</span></div>'
                 '<div class="stat"><b>0 / 179</b><span>仍缺的：实际运行验证</span></div>'
                 '</div>'
                 '<h3>按流程分配到责任岗</h3><div style="overflow:auto"><table><thead><tr>'
                 '<th>主干</th><th>责任岗</th><th>优先级</th><th>关键缺口</th></tr></thead><tbody>')
    gr_p = {"P1": "P0", "P2": "P0", "P3": "P0", "P4": "P0", "P5": "P1", "P6": "P0", "P7": "P0",
            "P8": "P0", "P9": "P0", "P10": "P1", "P11": "P1", "P12": "P1",
            "S1": "P0", "S2": "P0", "S3": "P1"}
    for pid in PROC_ORDER:
        e = PROC_EVID[pid]
        key = e["unproven"][0] if e["unproven"] else "—"
        parts.append(f'<tr><td>{pid}</td><td>{esc(e["role"])}</td><td>{gr_p[pid]}</td><td>{esc(key)}</td></tr>')
    parts.append('</tbody></table></div></div>')

    # foot
    parts.append('<div class="card" id="foot"><h2>边界与只读声明</h2><ul>'
                 '<li>本页内容由 <b>45–49 文档 + 原系统理解证据包 + 新MES系统设计台账 + 既有静态解析产物</b>再组织生成，无新增观测。</li>'
                 '<li>差异与疑点<b>忠实转写 46/49 的原始表述</b>，未替企业改写规则、未把静态差异认定为正在发生的缺陷。</li>'
                 '<li>新系统侧的 CAP/LF/LP 台账<b>只读引用</b>，其「承接候选/归组待评审/未执行」状态照原样呈现。</li>'
                 '<li><b>本页未做</b>：连库、运行客户端、抓 DMV、观测客户端行为、向 7688 提交登录。不得据此在生产试点未知按钮。</li>'
                 '</ul>'
                 '<footer>生成：2026-10-11 ｜ 归属：MES业务流程串联/ ｜ '
                 '来源：45–49 + 新MES系统设计 + 既有解析成果 ｜ 只读声明：未连库、未运行客户端、未写 生产环境。</footer></div>')

    parts.append('</main></div></body></html>')
    return "\n".join(parts)


# ================================================================ Markdown
def build_markdown(stats, cap, lf, lp, n224, objl=None):
    objl = objl or {}
    docs = {}
    g = []
    g.append("# E0 · 证据闭环与产品对标总纲\n")
    g.append("> 归属：`MES业务流程串联/文档/`｜生成：2026-10-11｜**只读**\n")
    g.append("## 1. 这是什么\n")
    g.append("把「原系统理解门」的证据层（45–49 + 原系统理解证据包）与新系统设计框架"
             "（新MES系统设计 00–49 + 全波次设计附件）缝到主干流程 P1…P12 上，"
             "让每条链路都看到证据强度、待补材料、真实案例与责任岗。\n")
    g.append("## 2. 五份材料如何咬合\n")
    g.append("- **45**：哪条链路还没被证明（G-01…12 + 224 候选 + LC 线索）。\n")
    g.append("- **46**：调用/分支/事务深入复核（26 有效 EXEC / 13 边 / 9 过程显式事务 / 4258 条件行）。\n")
    g.append("- **47**：用哪条真实案例去证明（REAL-01…20）。\n")
    g.append("- **48**：179 对象逐对象业务理解台账（对象视角，与流程视角正交）。\n")
    g.append("- **49**：客户端↔SQL↔约束↔报表差异（C10+S8）与理解闭环方法。\n")
    g.append("## 3. 三条硬结论\n")
    g.append("1. **已读完 ≠ 理解完成**：179/179 已登记阅读，但实际采用版本、事件实现、外层事务、企业案例及报表等价未闭环。\n")
    g.append("2. **全量承接 ≠ 验收通过**：新系统 293 窗体全部为候选承接（259 待语义对应 + 34 待动作复核），验收状态全部「未执行」。\n")
    g.append("3. **溯源链本地可闭合**：旭德前缀 = 本地目录（用户确认同构同名），仅新库模型设计目录缺失。\n")
    g.append("\n> 可视化见上级 `MES_证据闭环与对标.html`。\n")
    docs["E0_证据闭环与对标总纲.md"] = "".join(g)

    # E1
    m = ["# E1 · 流程证据等级回填（P1…P12 + S1…S3）\n",
         "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "每行：该主干流程的 **硬证据 / 推断 / 未证**，并挂责任岗与跨层差异编号；"
         "末尾附 **对象语义（48 台账）** 回填（E7）。\n"]
    for pid in PROC_ORDER:
        e = PROC_EVID[pid]
        m.append(f"\n## {pid} · {MAIN_NAMES[pid]}（{e['grade']}）\n")
        m.append(f"- 责任岗：{e['role']}\n")
        if e["diffs"]:
            m.append(f"- 跨层差异：{' '.join(e['diffs'])}\n")
        m.append("\n**硬证据**\n")
        for x in e["hard"]:
            m.append(f"- {x}\n")
        m.append("\n**推断**\n")
        for x in e["infer"]:
            m.append(f"- {x}\n")
        m.append("\n**未证（需案例/源码）**\n")
        for x in e["unproven"]:
            m.append(f"- {x}\n")
        objs = objl.get(pid, [])
        if objs:
            m.append("\n**对象语义（48 台账 · E7 回填）**\n")
            for r in objs:
                tag = "（工具）" if r.get("归位方式") == "工具" else ("（推断）" if r.get("归位方式") == "推断" else "")
                m.append(f"- `{r.get('对象','')}`{tag} — {r.get('48语义') or '—'}\n")
    docs["E1_流程证据等级回填.md"] = "".join(m)

    # E2
    m = ["# E2 · 跨层差异对照（49 §3 + §4）\n", "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "## 3 客户端 ↔ 数据库 交叉差异（C1…C10）\n",
         "| ID | 对象/任务 | 已读到的具体逻辑 | 必须补证的问题 | 案例 |\n|---|---|---|---|---|\n"]
    for did, obj, logic, need, real in DIFFS_C:
        m.append(f"| {did} | {obj} | {logic} | {need} | {real} |\n")
    m.append("\n## 4 SQL 跨版本 / 规则边界（S1…S8）\n")
    m.append("| ID | 主题 | 已读清的差异/校正 | 补证重点 | 案例 |\n|---|---|---|---|---|\n")
    for did, obj, logic, need, real in DIFFS_S:
        m.append(f"| {did} | {obj} | {logic} | {need} | {real} |\n")
    docs["E2_跨层差异对照.md"] = "".join(m)

    # E3
    m = ["# E3 · 调用与事务复核（46）\n", "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "## 1 有效调用复核\n",
         "- 去注释并区分字符串 / EXECUTE AS 后：有效过程调用 **26 处**、**13 个 caller/callee 对**；原 13 对全部保留（0 删除）。\n",
         "- 调用方（5 个）：" + "、".join(f"`{n}`（{l}）" for n, l in EXEC_CALLERS) + "\n",
         "- 被调目标（3 个）：" + "、".join(f"`{n}`（{l}）" for n, l in EXEC_CALLEES) + "\n",
         "- 数量一致不代表条件和副作用已理解；实际采用版本、ADO 参数及外层事务按 G-01—03 补证。\n",
         "\n## 2 显式事务纠正：9 个过程 / 27 处关键字\n",
         "| 过程 | 人工解释 | 关键静态风险/待证 |\n|---|---|---|\n"]
    for name, biz, risk in TXN_PROCS:
        m.append(f"| `{name}` | {biz} | {risk} |\n")
    m.append("\n## 3 边界\n")
    m.append("- 显式事务 ≠ 失败检查完全正确；`@@error` 检查范围与写法不能自动证明并发防重或整体原子。\n")
    m.append("- 4258 条件行是**词法定位**，不是独立控制流分支覆盖率。\n")
    m.append("- 46 的 13 过程 / 2 视图为**专题范围**，不能代替 48 的全部对象目录。\n")
    docs["E3_调用与事务复核.md"] = "".join(m)

    # E4 W5
    m = ["# E4 · 旧 → 新 对标差异（W5）\n", "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "## 1 承接漏斗\n",
         f"- 旧系统入口：293 窗体 / 214 权限项 / 2872 动作候选 / 54 模块。\n",
         f"- 能力组归并：{len(sum(cap.values(), []))} 能力组（CAP）· 11 主域。\n",
         "- 窗体承接：293 窗体 = 34「显式候选对应，待动作复核」+ 259「保留原域入口，待逐窗体语义对应」。\n",
         "- 验收状态：**全部「未执行」**（0 已验收）。\n",
         "\n## 2 主干流程 → 新主域 → 能力组\n",
         "| 主干 | 名称 | 新主域 | CAP | LF | LP | 验收 |\n|---|---|---|---|--:|--:|---|\n"]
    for pid in PROC_ORDER:
        doms = PROC_DOMAIN.get(pid, [])
        ncaps = sum(len(cap.get(d, [])) for d in doms)
        nlfs = sum(len(lf.get(d, [])) for d in doms)
        nlps = sum(len(lp.get(d, [])) for d in doms)
        m.append(f"| {pid} | {MAIN_NAMES[pid]} | {' / '.join(doms) or '—'} | {ncaps} | {nlfs} | {nlps} | 未执行 |\n")
    m.append("\n## 3 按新主域的承接分布\n")
    m.append("| 新主域 | 能力组 | 窗体承接 | 权限承接 |\n|---|---|--:|--:|\n")
    for d, items in sorted(cap.items(), key=lambda kv: -len(kv[1])):
        m.append(f"| {d} | {len(items)} | {len(lf.get(d, []))} | {len(lp.get(d, []))} |\n")
    m.append("\n## 4 结论\n")
    m.append("> 差异不在「新系统缺了什么功能」，而在「旧系统的实际业务规则是否已被证明并等价承接」。\n")
    m.append("> 旧侧 224 无文案候选 + 18 条跨层差异 + 企业规则（G-05）未闭环前，「100% 覆盖」只是**入口承接**，不是**业务等价**。\n")
    docs["E4_旧新对标差异表.md"] = "".join(m)

    # E5
    m = ["# E5 · 一次性补证执行清单\n", "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "## 1 闭环方法（49 §5）\n",
         "每条独立能力建立：旧入口与能力ID → 实际采用版本 → 实参及单位 → 生效分支/直接SQL/外层计算 → "
         "调用及事务 → 数据影响与逆操作 → 岗位权限 → 原报表及责任解释。\n",
         "**材料状态与理解状态分列**；不能因上传齐或文件 hash 通过就标业务理解完成。\n",
         "\n## 2 五步执行\n",
         "1. 先核版本/时期/匿名键/规则一致性，把 G、LC、REAL 绑定现有源行与对象；不同历史库分开解释。\n",
         "2. 对每变体复算数量、长度、质量、金额/税、工资/提成及原报表，检查更新/撤销后全链恢复。\n",
         "3. 解释差异来自企业规则、旧缺陷、年度变化、读库/筛选、精度/时间/权限还是材料不足。\n",
         "4. 责任岗确认业务认可结果和特殊政策；技术岗确认实现/事务证据。无法观察的路径保留未证。\n",
         "5. 理解完成的能力才进入新产品方案修订。\n",
         "\n## 3 按流程分配到责任岗\n",
         "| 主干 | 责任岗 | 优先级 | 关键缺口 |\n|---|---|---|---|\n"]
    gr_p = {"P1": "P0", "P2": "P0", "P3": "P0", "P4": "P0", "P5": "P1", "P6": "P0", "P7": "P0",
            "P8": "P0", "P9": "P0", "P10": "P1", "P11": "P1", "P12": "P1",
            "S1": "P0", "S2": "P0", "S3": "P1"}
    for pid in PROC_ORDER:
        e = PROC_EVID[pid]
        key = e["unproven"][0] if e["unproven"] else "—"
        m.append(f"| {pid} | {e['role']} | {gr_p[pid]} | {key} |\n")
    m.append("\n> 模板：`新MES系统设计/原系统理解证据/` 内的 12 类材料需求 / 20 类案例需求 / 224 复核 / 补证包目录模板 / 逐项答复模板。\n")
    docs["E5_一次性补证执行清单.md"] = "".join(m)

    # L0
    m = ["# L0 · 来源与路径映射\n", "> 归属：`MES业务流程串联/文档/`｜**只读**\n",
         "## 背景\n",
         "45–49 与证据包引用的是**另一目录树**（多「旭德MES解析」前缀）。"
         "**用户确认：`旭德MES客户端解析` = `MES客户端解析`，内容完全一样**，故映射到本地目录。\n",
         "\n## 映射表\n",
         "| 原文引用路径 | 本地等价 | 说明 |\n|---|---|---|\n"]
    for a, b, note in PATH_MAP:
        m.append(f"| {a} | {b} | {note} |\n")
    m.append("\n## 结论\n")
    m.append("45–49 的溯源链在本地**可闭合**；仅 `../../dbmodule/新MES数据库模型方案/…` 本机不存在（新库模型设计目录）。\n")
    docs["L0_来源与路径映射.md"] = "".join(m)
    return docs


# ================================================================ CSV
def build_csvs(cap, lf, lp):
    out = {}
    rows = []
    for pid in PROC_ORDER:
        e = PROC_EVID[pid]
        rows.append([pid, MAIN_NAMES[pid], e["grade"], len(e["hard"]), len(e["infer"]), len(e["unproven"]),
                     " / ".join(e["diffs"]), e["role"],
                     " | ".join(e["hard"]), " | ".join(e["infer"]), " | ".join(e["unproven"])])
    out["流程证据等级矩阵.csv"] = (
        ["主干ID", "名称", "证据等级", "硬证据数", "推断数", "未证数", "跨层差异", "责任岗", "硬证据", "推断", "未证"], rows)

    rows = []
    for did, obj, logic, need, real in DIFFS_C:
        rows.append([did, "客户端↔DB", obj, logic, need, real])
    for did, obj, logic, need, real in DIFFS_S:
        rows.append([did, "SQL跨版本", obj, logic, need, real])
    out["跨层差异对照.csv"] = (["ID", "层次", "对象/任务", "已读到的具体逻辑", "必须补证的问题", "案例"], rows)

    rows = []
    for name, biz, risk in TXN_PROCS:
        rows.append([name, "显式事务", biz, risk])
    for n, l in EXEC_CALLERS:
        rows.append([n, "调用方", l, ""])
    for n, l in EXEC_CALLEES:
        rows.append([n, "被调目标", l, ""])
    out["调用与事务.csv"] = (["对象", "类别", "说明", "待证"], rows)

    rows = []
    for pid in PROC_ORDER:
        doms = PROC_DOMAIN.get(pid, [])
        for d in doms:
            rows.append([pid, MAIN_NAMES[pid], d, len(cap.get(d, [])), len(lf.get(d, [])), len(lp.get(d, [])),
                         "归组待评审 / 待语义对应", "未执行"])
    out["旧新对标差异.csv"] = (["主干ID", "主干名称", "新主域", "能力组CAP", "窗体承接LF", "权限承接LP", "承接状态", "验收状态"], rows)

    rows = [[a, b, note] for a, b, note in PATH_MAP]
    out["来源路径映射.csv"] = (["原文引用路径", "本地等价", "说明"], rows)
    return out


# ================================================================ 主流程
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


def main():
    stats = read_stats()
    n224 = len(load_224())
    cap = load_cap()
    lf = load_lf()
    lp = load_lp()
    objl = load_objledger()

    html_path = os.path.join(BASE, "MES_证据闭环与对标.html")
    with io.open(html_path, "w", encoding="utf-8", newline="\n") as f:
        f.write(norm(build_html(stats, cap, lf, lp, n224, objl)))
    print("HTML ->", html_path)

    docdir = os.path.join(BASE, "文档")
    docs = build_markdown(stats, cap, lf, lp, n224, objl)
    for name, content in docs.items():
        with io.open(os.path.join(docdir, name), "w", encoding="utf-8", newline="\n") as f:
            f.write(norm(content))
    print("MD   ->", docdir, "(%d new)" % len(docs))

    datadir = os.path.join(BASE, "数据")
    for name, (hdr, rows) in build_csvs(cap, lf, lp).items():
        with io.open(os.path.join(datadir, name), "w", encoding="utf-8-sig", newline="") as f:
            w = csv.writer(f)
            w.writerow(hdr)
            w.writerows([[norm(c) for c in row] for row in rows])
        print("CSV  ->", os.path.join(datadir, name))


if __name__ == "__main__":
    main()
