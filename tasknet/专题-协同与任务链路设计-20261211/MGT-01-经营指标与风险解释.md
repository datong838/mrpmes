task: N62
# MGT-01 经营指标与风险解释 研究报告

- 检查项：N62（菜单17 / 来源：§7.1 菜单17·报表与经营）
- 左侧菜单：菜单17 · 报表与经营（路由：`management-overview`；另有别名路由 `/page/reports` 同组件）
- 页段：MGT-01 ｜ 顶部业务链归属：improvement（improvement 链为 MGT-01 → MGT-03 → MGT-02；支持 FIN-05、DOC-02、ADM-01）
- 前置节点 / 后置节点：菜单前序 N61 SHOP-02 审计恢复与安全诊断（`correction-recovery`）；链上下游 MGT-03 价格敞口套保与资金计划（N64 `price-risk-plan`）、MGT-02 跨部门决策与改进闭环（N63 `improvement-cases`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「看板/统计型（只读研判）」；准备只读查 `/page/management-overview` 路由渲染、`management-overview-reality` 9 项真数、`overviewModel`/`reportCatalog` 本地模型与 `improvement_*` 表行数；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：看板/统计型
- 判断依据：本节点是经营岗的「经营指标与风险」只读研判页——按业务范围（法人A/一厂 / 受准子范围）与财务原币种（CNY/USD）查看 9 项经营指标、口径与边界、相关报表入口，并给出 6 条例外（汇总不越权、子范围不等于企业全集、币种不跨合计、草算不等于正式成本、缺源不填零、风险吨不等于实物吨）；页面自述「本页没有独立领域写命令」「只读研判」。

## ① 有没有数据表/数据
- 结论：有真数来源（9 项指标中 3 项 known、5 项 zero、1 项 unknown），无指标登记与改进台账。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`quality_disposition_scope`、`inventory_balance`、`cost_calculation`、`energy_allocation_line`、`equipment_downtime`；改进域 `improvement_metric_comparison`、`improvement_plan_revision`、`improvement_measure`、`improvement_task`、`improvement_event`、`improvement_verification`；老库 kind `legacy.full.khddnr`、`legacy.full.produceFinishDetails`、`legacy.full.temp_yfkqc`、`statWorkerDaily`、`orderPayDet`、`legacy.full.pubJobStation`。
  - 行数 / 样本（E1/E2）：`legacy.full.khddnr` **19,959**、`legacy.full.produceFinishDetails` **307,199**、`statWorkerDaily` **95,486**、`orderPayDet` **8,531**、`legacy.full.pubJobStation` **39**；`quality_disposition_scope` 0、`inventory_balance` **1**（qty=0 占位）、`cost_calculation` 0、`energy_allocation_line` 0、`equipment_downtime` 0；`improvement_metric_comparison` 0、`improvement_plan_revision` 0、`improvement_measure` 0、`improvement_task` 0、`improvement_event` 0、`improvement_verification` 0。
  - `GET page/management-overview-reality` 实返 9 项（E3）：`outstanding` known **0.073 吨**（khddnr 19,959 行按 fhsl−sjfhsl 逐行取非负求和 = 73 kg）、`production` known **123,811.083 吨 / 234,028,553.5 支**（produceFinishDetails 307,199 行 weight/quantity 求和）、`quality` zero 0.000000 吨（quality_disposition_scope 0 行）、`inventory` zero 0.000000 吨（inventory_balance 1 行 qty 0 占位，自有库存实物不可据此认定）、`overdue` known **63,731,775.92 CNY**（136 个客户往来余额合计，**不是逾期金额**：库里没有到期日字段，逾期不可判定，不给逾期数与占比）、`cost` zero 0.0000 CNY（cost_calculation 0 行）、`energy` zero 0.000000 千瓦时（energy_allocation_line 0 行）、`downtime` zero 0 分钟（equipment_downtime 0 行）、`risk` unknown 待核 风险吨（无风险台账）。

## ② 页面是否符合该形态
- 页面实际调用的端点：`ManagementOverviewWorkspace` 通过 `useEffect` 调 `GET /api/tnet/page/management-overview-reality`（唯一真请求，1 处 fetch），通过 `applyRealFacts(view(s), facts)` 用真值覆盖 9 项指标，缺真数则降为「待核」；页面另有 4 个页签（待办与例外 / 指标明细 / 口径与边界 / 相关报表）、范围与币种切换、`MgovTodo` 待办 9 行（编号为空、责任岗「待指定责任岗」）、`MgovExceptions` 6 条例外、`reportCatalog` **22 条**（RPT-001..RPT-022，每条映射业务路由）、`OutstandingExplanation` 本地规则生成预览（无模型调用）。`/api/tnet/page/management-overview` 无路由（404）；无写端点（页面自述无独立领域写命令）。
- 是否符合：**符合形态（看板/统计型已真实化）**：9 项指标全部改为真库现算（Q70），合成样本（overviewModel 中的 100 吨/200 吨/40,000 元等 zero/late/over/multi 切换）被 `applyRealFacts` 覆盖，仅源码保留 `合成` 字样 15 处；页面口径自述「九个指标分别取自各自现有数据来源现算；未证明跨域同一事务快照」。**但**：5 项 zero 是因上游源表为 0（质量处置/库存账/成本/能源分摊/停机），逾期缺到期日字段无法判逾期，风险无台账，相关报表目录为本地（未接 DOC-03 受控输出）。
- 若「无数据」：为什么没数据（链路）——页面 → `management-overview-reality` 逐表现算：`quality_disposition_scope` 0、`inventory_balance` 1 且 qty 0、`cost_calculation` 0、`energy_allocation_line` 0、`equipment_downtime` 0 → 5 项 zero；`temp_yfkqc` 有余额 63,731,775.92 但无到期日字段 → 逾期不可判定；风险台账不存在（risk 相关表 0 行）→ unknown；指标登记 `improvement_metric_comparison` 0 → 待办编号与责任岗无登记来源。

## ③ 前序→本节点状态衔接
- 上一节点：菜单前序 N61 SHOP-02 审计恢复与安全诊断（`correction-recovery`）；improvement 链首段为本节点 MGT-01（下游 MGT-03、MGT-02），支持来源 FIN-05 成本核算（N47）、DOC-02 岗位知识库（N53）、ADM-01 账号与权限（N55）。
- 上一节点结束态（状态字段/关联 id）：更正/恢复 14 张契约表全 0、可更正底数 459,860/95,486/8,531/2,557/3,194；N60 规则绑定 0、derivedChecks 104 违规；N59 终端治理 6 表 0；N58 导入模板 0；N57 质量前置 8 项 0；N56 规则草稿 0；N55 权限治理动作 0；N47 12 张 cost 表 0、cost-allocation-reality costCalculations 0。
- 本节点能否读到：**能读到 9 项指标真值**（3 known + 5 zero + 1 unknown）与底数（khddnr 19,959、produceFinishDetails 307,199、statWorkerDaily 95,486、orderPayDet 8,531）；读不到上游质量处置/库存账/成本/能源分摊/停机（相关表 0 或占位）与指标登记（improvement_metric_comparison 0）；证据 E1/E3/E4。

## ④ 本节点→后节点结束态
- 下一节点：链上下游 MGT-03 价格敞口套保与资金计划（`price-risk-plan`，N64）与 MGT-02 跨部门决策与改进闭环（`improvement-cases`，N63）。
- 本节点办完应产出的可移交状态：9 项指标读数与口径解释（含来源表/窗口/双截止）、待办指标与责任岗认领、改进对比（`improvement_metric_comparison`）记录、相关报表入口的封存版本引用。
- 现在是否有可读结束态：**有部分**——9 项指标读数由端点现算可读（3 known / 5 zero / 1 unknown）；但 `improvement_metric_comparison` 0 行（无指标登记/对比）、待办编号为空、责任岗未指定到人（老库 pubJobStation 39 全是班组岗）；证据 E1/E4。

## ⑤ 定性 + 方案
- 定性：**符合形态**（看板/统计型 9 项指标已全部接真值：3 known / 5 zero / 1 unknown；指标登记与改进对比台账为 0，5 项 zero 因上游源表为空）
- 方案：
  1. **保留 9 项真口径与「只读研判」边界**：`management-overview-reality` 与 `applyRealFacts` 不动；缺源保持 zero/unknown，不显示合成数字（`overviewModel` 合成样本仅作切换样本，已被覆盖）；6 条例外保持（不生成跨域总分/总利润、币种不跨合计、缺源不填零、风险吨≠实物吨）。
  2. **补齐 5 项 zero 的上游**：quality 需 N35 隔离品处置（`quality_disposition_scope` 0）、inventory 需 N29 库存账建立（`inventory_balance` 仅 1 行 0 量占位）、cost 需 N47 成本核算（`cost_calculation` 0）、energy 需 N27 能源分摊（`energy_allocation_line` 0）、downtime 需 N24 设备停机（`equipment_downtime` 0）——均为上游业务未发生所致，不是本页缺端面。
  3. **逾期口径**：`temp_yfkqc` 往来余额 63,731,775.92 元（136 户）缺到期日字段，需业务补到期日或账龄口径后才能算逾期；当前保持「不判逾期」。
  4. **风险口径**：库内无风险台账（`risk` 相关表 0），保持 unknown 待核；如需「风险吨」，由业务给风险来源（可与 MGT-03 价格敞口、QLT 质量风险联动）。
  5. **指标登记与待办责任岗**：`improvement_metric_comparison` 0 行 → 待办编号/责任岗为空；建议在 MGT-02（N63 improvement-cases）建指标登记与改进对比表，本页只读引用；`reportCatalog` 22 条相关报表跳转保持（DOC-03 受控输出 0 时只作入口）。
  6. **验证**：上游某表出现 1 行 → 对应指标由 zero 变 known；写 1 条 improvement_metric_comparison → 待办编号非空；研究阶段只写文档。成本：本页无需改造（已真实化）；上游 5 项补齐是各自节点的开发项（另立卡）。
- 待用户决策：D-69（已同步登记 `Q0-待用户决策.md`）：5 项 zero 上游补齐顺序（库存账/成本/能源/停机/质量处置）；逾期需补到期日字段还是改账龄口径；风险吨来源是否由 MGT-03 价格敞口与 QLT 质量风险提供；`improvement_metric_comparison` 指标登记与责任岗由谁建（MGT-02 或本页）；`/page/management-overview` 与别名 `/page/reports` 是否保留双入口；3 项 known 的跨域快照一致性是否需专门快照（端点注「未证明跨域同一事务快照」）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**（轻量）。依据：本页本身是只读研判（无写命令），但页内 4 步「经营阅读工作区」与 6 条例外要求「先核范围与双截止→选指标核来源→需处理事项回原工作区→交责任岗」；且 9 项指标分属生产/财务/质量/库存/设备多域，5 项 zero 与 1 项 unknown 要靠上游域补齐，待办责任岗未指定（`improvement_metric_comparison` 0）——需要跨域协同把「异常读数→处理」派到原域岗位（MGT-02 改进闭环承接）；单页只读无法闭环。
- Q2 若需要，协同怎么建模：发起＝经营岗/经营分析岗（选定范围+币种+指标，挂原指标口径与 reading 依据）；承接＝各指标对应原域责任岗（生产/仓库/财务/质量/设备，由 MGT-02 改进任务承接）；前置＝有读取权限与范围授权、指标来源完整（known/zero）、双截止（业务截止+知识截止）明确；时限＝**无真源不编，待用户决策（D-69）**；证据＝指标来源表/窗口/口径与读数、改进对比记录、原域回执；关闭＝本页无写动作，异常项以原域工作区处理结果与 MGT-02 改进闭环关闭为结束态；本页只做「读数+解释+交办建议」。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页产出「待办指标」9 行（`MgovTodo`，状态 known/unknown/stale）与 6 条例外；待办编号/责任岗为空，需在 MGT-02 建登记后指派；交接面=经营岗→原域责任岗（改进任务）；消息只作通知，解释草稿（`OutstandingExplanation` 本地规则生成）不是业务动作、不写库；不得以汇总页口径替代原域批准或关闭。
- Q4 与腾讯 IM 群关系：**可推部门群**（经营管理群/跨部门改进群）：异常读数（5 项 zero 长期为 0 或 unknown 未解）、待办指标指派、逾期/风险口径变化可推群通知；经营岗可在群内发起责任岗认领（承接落 MGT-02 `improvement_task`）；需回执用于闭环跟踪；当前页面未接 IM 端点，如需推送需单独立项。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——看板/统计型：应有 9 项指标明细（读数+口径+状态）、待办指标列表、相关报表目录列表、例外清单；不是每项都要可编辑列表。
- 实际是否有数据列表：**有**——`MgovTodo` 待办 9 行（数字取自 `facts` 真值：known 3 / zero 5 / unknown 1）、`指标明细` 9 卡（值/单位/状态/来源定义/窗口）、`相关报表` 22 条（`reportCatalog` RPT-001..022 映射路由）、`例外` 6 条；`improvement_metric_comparison` 0 行 → 无指标登记/责任人清单。
- 列表入口/位置：4 页签（待办与例外 / 指标明细 / 口径与边界 / 相关报表）；顶部工具条（业务统计范围 plant/subset、财务原币种 CNY/USD、样本 current/late/zero/over/multi、读状态）；`asOf` ASOF 2026-10-23T17:00:00+08:00 / CUT 18:00:00 / LATE 2026-10-24T10:00:00+08:00。
- 数据来源端点：`GET /api/tnet/page/management-overview-reality`（页面实际调用，唯一真请求）；`/api/tnet/page/management-overview` 无路由（404）；无写端点。
- 真实数据探查（E1/E2/E3）：9 项 facts（0.073 吨 / 123,811.083 吨·234,028,553.5 支 / 0 / 0 / 63,731,775.92 CNY / 0 / 0 / 0 / 待核）；底数 khddnr 19,959、produceFinishDetails 307,199、statWorkerDaily 95,486、orderPayDet 8,531、pubJobStation 39；上游表 quality_disposition_scope 0、inventory_balance 1（qty 0）、cost_calculation 0、energy_allocation_line 0、equipment_downtime 0；improvement_* 6 表 0。
- 是否有行内点选/详情入口：**有**（指标卡点开详情、来源口径/双截止、阅读依据与边界弹层；`OutstandingExplanation` 对未结量可生成解释草稿但为本地规则预览），无真实指标登记记录可点选。
- 若「应有而无」或「有端面无数据」：为什么没数据——5 项 zero 因上游源表为 0（质量处置/库存账/成本/能源分摊/停机），逾期缺到期日，风险无台账，指标登记 0 → 待办编号/责任岗为空；缺口方案（只写文档）：①上游 5 项按各自节点补齐；②到期日字段或账龄口径由业务定；③风险来源与 MGT-03/QLT 联动；④指标登记与责任岗在 MGT-02 建表后本页只读引用。

## 证据
```text
$ sed -n '948,951p' client/renderer/src/routes/domains.tsx
    path: '/page/management-overview',
    title: '经营指标与风险解释',
    render: () => <ManagementOverviewWorkspace />,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/managementOverviewVisual | cut -c1-170
client/renderer/src/pages/d/managementOverviewVisual/ManagementOverviewWorkspace.tsx:83: React.useEffect(()=>{let alive=true;fetch('/api/tnet/page/management-overview-reality',{headers:{Accept:'application/json'}})
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/management-overview-reality" | python3 -m json.tool
{
    "facts": {
        "outstanding": {"state": "known", "value": "0.073", "unit": "吨", "note": "现有客户订单行未发量合计 0.073 吨（khddnr 19,959 行，按 fhsl−sjfhsl 逐行取非负后求和）。"},
        "production": {"state": "known", "value": "123811.083", "unit": "吨", "note": "完工明细 307,199 行，重量合计 123811.083 吨 / 234,028,553.5 支（produceFinishDetails 的 weight、quantity 原值求和）。"},
        "quality": {"state": "zero", "value": "0.000000", "unit": "吨", "note": "quality_disposition_scope 0 行 —— 一次处置分量都没登记，待处置实物为 0。"},
        "inventory": {"state": "zero", "value": "0.000000", "unit": "吨", "note": "inventory_balance 1 行、数量合计 0 —— 库存账只承接了 1 行 0 量占位，自有库存实物不可据此认定。"},
        "overdue": {"state": "known", "value": "63731775.92", "unit": "CNY", "note": "这是现有数据客户往来余额合计 63,731,775.92 元（136 个客户），**不是逾期金额**：库里没有到期日字段，逾期部分无法判定，因此不给逾期数、也不给逾期占比。"},
        "cost": {"state": "zero", "value": "0.0000", "unit": "CNY", "note": "cost_calculation 0 行 —— 成本一次都没算过，也没有未发布草算。"},
        "energy": {"state": "zero", "value": "0.000000", "unit": "千瓦时", "note": "energy_allocation_line 0 行 —— 没有能源分摊来源，用量不填估值。"},
        "downtime": {"state": "zero", "value": "0", "unit": "分钟", "note": "equipment_downtime 0 行 —— 没有停机记录，并集为 0。"},
        "risk": {"state": "unknown", "value": "待核", "unit": "风险吨", "note": "库内没有风险台账（risk 相关表 0 行），风险规模无来源。"}
    }
}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'quality_disposition_scope',count(*) from quality_disposition_scope union all select 'inventory_balance',count(*) from inventory_balance union all select 'cost_calculation',count(*) from cost_calculation union all select 'energy_allocation_line',count(*) from energy_allocation_line union all select 'equipment_downtime',count(*) from equipment_downtime"
quality_disposition_scope|0
inventory_balance|1
cost_calculation|0
energy_allocation_line|0
equipment_downtime|0
$ psql ... -Atc "select 'improvement_metric_comparison',count(*) from improvement_metric_comparison union all select 'improvement_plan_revision',count(*) from improvement_plan_revision union all select 'improvement_measure',count(*) from improvement_measure union all select 'improvement_task',count(*) from improvement_task union all select 'improvement_event',count(*) from improvement_event union all select 'improvement_verification',count(*) from improvement_verification union all select 'legacy.full.pubJobStation',count(*) from records_data where kind='legacy.full.pubJobStation'"
improvement_metric_comparison|0
improvement_plan_revision|0
improvement_measure|0
improvement_task|0
improvement_event|0
improvement_verification|0
legacy.full.pubJobStation|39
$ psql ... -Atc "select 'legacy.full.khddnr',count(*) from records_data where kind='legacy.full.khddnr' union all select 'legacy.full.produceFinishDetails',count(*) from records_data where kind='legacy.full.produceFinishDetails' union all select 'legacy.full.statWorkerDaily',count(*) from records_data where kind='statWorkerDaily' union all select 'legacy.full.orderPayDet',count(*) from records_data where kind='legacy.full.orderPayDet'"
legacy.full.khddnr|19959
legacy.full.produceFinishDetails|307199
legacy.full.statWorkerDaily|95486
legacy.full.orderPayDet|8531
$ python3 -c "import re; s=open('client/renderer/src/pages/d/managementOverviewVisual/reportCatalog.ts',encoding='utf-8').read(); print(len(set(re.findall(r'RPT-\\d+', s))), sorted(set(re.findall(r'RPT-\\d+', s)))[0], sorted(set(re.findall(r'RPT-\\d+', s)))[-1])"
22 RPT-001 RPT-022
$ sed -n '1363,1370p' client/renderer/src/routes/domains.tsx
    path: '/page/configuration', ... (MasterImportsVisualWorkspace)
  { path: '/page/reports', title: '报表与经营', render: () => <ManagementOverviewWorkspace /> }
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：经营指标看板与风险解释（known/zero/unknown 三态明示）。
- **为什么这样设计**：看板只读研判，不造数、不隐藏 zero 来源（02-业务域岗位与工作台设计 §4）。
- **对业务的强化与提升**：9 项指标已接真值（3 known/5 zero/1 unknown）；只读边界清晰。
- **边界与约束**：里程碑 0；5 项 zero 因上游空；逾期/风险口径无源保持 unknown。
- **旧系统痛点 → 本设计回应**：9 项经营指标 3 known / 5 zero / 1 unknown，旧页含合成数字；新设计缺源保持 zero/unknown、不填数不合成，5 项 zero 等上游补齐，指标登记与改进对比另立台账。
- **设计依据**：`02-业务域岗位与工作台设计.md` §4；`06-计划排程生产执行与车间岗位.md` 看板口径。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`management-overview-reality` 9 项 3 known/5 zero/1 unknown；`improvement_metric_comparison` 0；temp_yfkqc 63,731,775.92 元/136 户。
- **审查结论与补强**：方案成立。补强：5 项 zero 由上游补（N35/N29/N47/N27/N24）；逾期/风险缺到期日字段须业务补；指标登记在 MGT-02 后建、本页只读引用。
- **Q0 建议 ★最佳复核**：D-69 维持 ★A（保持只读真口径，5 项 zero 由上游节点补齐，逾期/风险业务定口径，指标登记在 MGT-02 建表后只读引用）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 27px / 行高 1.8；surface 12 块、说明 5 处、fetch 2。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——5 项 zero 因上游源表为 0（质量处置/库存账/成本/能源分摊/停机），逾期缺到期日，风险无台账，指标登记 0 → 待办编号/责任岗为空；缺口方案（只写文档）：（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：菜单前序 N61 SHOP-02 审计恢复与安全诊断（correction-recovery）；链上下游 MGT-03 价格敞口套保与资金计划（N64 price-risk-plan）、MGT-02 跨部门决策与改进闭环（N63 impro；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留 9 指标真值；补指标登记/责任岗入口（现 0）并把 5 项 zero 标明确切来源表；顶部「经营指标 → 风险解释 → 改进事项 → 闭环」节点条；12 surface 合并为指标表+详情。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N62-经营指标与风险解释-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。
