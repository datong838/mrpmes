task: N61
# SHOP-02 审计恢复与安全诊断 研究报告

- 检查项：N61（菜单16 / 来源：§7.1 菜单16·审计恢复与安全诊断）
- 左侧菜单：菜单16 · 审计恢复与安全诊断（路由：`correction-recovery`）
- 页段：SHOP-02 ｜ 顶部业务链归属：correction（SHOP-02 段；correction 链为 SHOP-02 → QLT-03 → WH-03 → FIN-05 → HR-02 → FIN-06，支持 ADM-03、MGT-02）
- 前置节点 / 后置节点：菜单前序 N60 ADM-03 校验审批与能力治理（`configuration-governance`）；后置 N62 MGT-01 经营指标与风险解释（菜单17 `management-overview`）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「办理/表单型（兼台账/清单型）」；准备只读查 `/page/correction-recovery` 路由渲染、`correction-recovery-summary` 真口径、14 张更正/恢复契约表行数、`correction-journey` 与 `page/correctionRecovery` 骨架端点、本地 `recoveryModel`/`fixtures` 规模；1 张卡、一次只读探针、1 份报告。

## 0. 形态判定
- 形态：办理/表单型（兼台账/清单型）
- 判断依据：本节点是「受准更正与临时占用恢复」页——上半是五个更正家族（production 报工劳动更正 / stock 盘点差异调整 / payment 付款核销反向 / payroll 工资调整草稿 / engineering 有限工程切换）与临时占用释放（edit 应用编辑会话 / orphan 孤立应用操作）的台账与真口径，下半是按准确计划/原占用办理：核原件→核当前来源与版本→一次受准应用/释放→查原结果与后继责任；页头写明「先看原计划、准确范围和实际效力，再分步办理」。

## ① 有没有数据表/数据
- 结论：有可被更正的业务底数（报工 459,860 / 日工时 95,486 / 付款明细 8,531 / 盘点单 2,557 与明细 3,194），但 14 张更正/恢复契约表全 0，老库无独立更正单表、仅有 schema 探针。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - 真实表名（`information_schema` 确认）：`business_correction_plan`、`correction_application`、`correction_scope`、`correction_payload_revision`、`correction_domain_execution_binding`、`engineering_change_plan`、`engineering_change_target`、`stock_count_adjustment`、`payroll_adjustment`、`report_labor_correction`、`report_physical_correction_event`、`labor_correction_cost_handling_event`、`labor_correction_cost_impact`、`settlement_allocation_reversal`；另有 `audit_event`/`audit_event_data`、`ai_review_audit`。
  - 行数 / 样本（E1/E2）：14 张契约表**全 0**（summary 实返 correctionPlans 0 / correctionApplications 0 / correctionScopes 0 / correctionPayloads 0 / correctionBindings 0 / engineeringPlans 0 / engineeringTargets 0 / stockAdjustments 0 / payrollAdjustments 0 / laborCorrections 0 / physicalCorrections 0 / laborCostEvents 0 / allocationReversals 0）；`report_physical_correction_event` 0、`report_labor_correction` 0、`audit_event` 0、`audit_event_data` 0、`ai_review_audit` 1。
  - 真业务底数（summary 实返）：reportRows **459,860**（`legacy.full.produceWorkers` 报工）、laborDays **95,486**（`statWorkerDaily` 日工时）、paymentRows **8,531**（`legacy.full.orderPayDet` 付款明细）、stocktakeOrders **2,557**（`clpdbml`）、stocktakeLines **3,194**（`clpdbnr`）。
  - 老库更正痕迹（E3）：`records_data` 中 `legacy.schema.billCancel` 1、`legacy.schema.wlztz` 1、`legacy.schema.wlpdjl` 1（均 1 行 schema 探针，不是独立更正单表）；无其它 correction kind。

## ② 页面是否符合该形态
- 页面实际调用的端点：`CorrectionRecoveryWorkspace` 通过 `useCorrectionRecoverySummary` 调 `GET /api/tnet/page/correction-recovery-summary`（唯一真请求，1 处 fetch）；`CrecRealSummary` 展示真口径一句话（13 项动作全 0 合计 0 + 可更正底数 459,860/95,486/8,531/2,557/3,194），并写「更正与恢复的契约表全部是 无记录，现有数据也没有独立更正单表」。
- 是否符合：**部分符合（有端面错位）**：真口径条与 2 组页签（correction 执行受准更正 / hold 恢复临时占用）都在；但主办理区是本地合成——`recoveryModel.ts`（30,747 B）+ `fixtures.json`（**1,783,143 B**、`synthetic: true`、`day 2026-10-26`、`corrections` **11 个** AV458-* 计划、`holds` **2 个** edit/orphan、`archives`）+ `sources.json`（1,568,709 B）+ `dataDictionary.json`（144,290 B）；`fixtures.json` 中 `DRILL-*` **1,110 处**；`useWorkspaceReducer('adm03-correction-recovery-v1')`；5 家族 `familyNames`（报工劳动更正 / 盘点差异调整 / 付款核销反向 / 工资调整草稿 / 有限工程切换）、约 15 种 `modes` 当前条件、页底 `<AiWorkspaceReview ws="recovery" group="production" role="班组长" />`。
- 若「无数据」：为什么没数据（链路）：页面 → `correction-recovery-summary` 逐表 count → 14 张契约表全 0；老库 `billCancel`/`wlztz`/`wlpdjl` 仅 1 行 schema 探针、无独立更正单表；可更正底数（报工/日工时/付款/盘点）真实存在但**从未被更正**；另存在骨架写端点 `GET/POST page/correctionRecovery` 与 `POST page/correctionRecovery/{}/advance`（P3 批次通用 CRUD 骨架，写 `records_data kind=correctionRecovery`，现 **0 行**，由另一路由 `/production/correction-recovery` 的 H 页调用）与 `GET page/correction-journey`（**4,778** 条差异项目）+ `POST page/correction-journey/{}/follow-up`，本页均未接。

## ③ 前序→本节点状态衔接
- 上一节点：菜单前序 N60 ADM-03 校验审批与能力治理（`configuration-governance`）；本域（correction 链）首段为 SHOP-02（本节点），下游 QLT-03 / WH-03 / FIN-05 / HR-02 / FIN-06。
- 上一节点结束态（状态字段/关联 id）：rule 治理表 25/26 为 0（binding 0、governanceRule kind 0）、仅 derivedChecks 5 项 104 处真实违规；N59 终端治理 6 表 0、N58 导入模板 0、N57 质量 8 项前置 0、N56 规则草稿 0。
- 本节点能否读到：**能读到 5 类可更正底数**（459,860/95,486/8,531/2,557/3,194）与「14 表全 0」；读不到任何更正计划/应用/范围/领域绑定（全 0）；上游审批/权限（N55 0、N60 批准 0）无记录；证据 E1/E2/E4。

## ④ 本节点→后节点结束态
- 下一节点：菜单下一卡 N62 MGT-01 经营指标与风险解释（菜单17 `management-overview`）；correction 链下游 QLT-03 / WH-03 / FIN-05 / HR-02 / FIN-06。
- 本节点办完应产出的可移交状态：更正计划（`business_correction_plan`）、更正应用（`correction_application`，含 `nativeResult.kind` applied/already_applied/not_applied/released 等）、范围（`correction_scope`）、载荷修订（`correction_payload_revision`）、领域执行绑定（`correction_domain_execution_binding`）；五家族对应落表（`report_labor_correction`、`stock_count_adjustment`、`settlement_allocation_reversal`、`payroll_adjustment`、`engineering_change_plan/target`）与原请求号/独立批准回执。
- 现在是否有可读结束态：**无**——14 表全 0、`correctionRecovery` kind 0、无原结果记录；`correction-journey` 4,778 条为欠产/超产差异跟踪（另一口径，不属本页结束态）；证据 E1/E4/E5。

## ⑤ 定性 + 方案
- 定性：**状态链断**（有端面错位：真口径已接，5 家族 + 2 临时占用全本地 `fixtures.json synthetic:true` 1,110 处 DRILL，14 张契约表全 0）
- 方案：
  1. **保留真口径与合成隔离**：`correction-recovery-summary` 与 `CrecRealSummary` 不动；`fixtures.json`/`sources.json` 明确本地演练，不把 `DRILL-RECOVERY-*` 写入真库；不把 4,778 条差异跟踪当更正结果。
  2. **明确最小闭环与正式表主从**：已有 `POST page/correctionRecovery`（kind=`correctionRecovery`，P3 通用 CRUD，字段由 SPECS 定义）可先作登记台账；正式链按 14 张契约表建写端点（一份计划对应一个准确目标命令、全部获批范围一次处理、未知只查原请求号）。建议先落 `business_correction_plan` + `correction_scope` + `correction_application` 三张，再补领域绑定与五家族专属表。
  3. **按 5 家族 + 2 临时占用分阶段建动作**：production（报工劳动更正 add/replace/withdraw，分配分钟/两层回执）、stock（截点账存/实盘/截点后净移动/有据差额过账）、payment（核销反向/保留原付款/三币种估值/可核销未清）、payroll（工资调整草稿/不删历史/申诉分支）、engineering（有限切换时点/批准任务范围/A-E 两项未开工/路线引用 R3→R4）、hold（应用编辑会话/孤立应用操作释放：会话结束与命令终态分别取证，不清质量/期间/租户/数据库锁）。每步带幂等键、版本 CAS、独立批准（批准人≠编制人）与回执。
  4. **前置依赖**：更正计划依赖 N18 报工（`production_report` 290,635 全 draft）、N29/N30 库存盘点（`material_lot` 6,413 / `stock_count` 0）、N45 收付（`payment` 0，老库 `hkhl` 1,601 / `orderPayDet` 8,531）、N47/N50 成本/工资（payroll_run 1 占位）、N11 工程变更（engineering_change_plan 0）；独立批准依赖 N55 权限链（`access_role_assignment` 0）；期间保护依赖 N42 FIN-06（期间 84 未结账）。
  5. **关联但有数据未接**：`page/correction-journey` **4,778** 条（prjNo 维度的欠产/超产差异，note 写明差异原因无真源）与 `report-correction-reality-summary`（报工更正口径）可作本页「可更正底数」的真实列表入口，先只读接入；`/page/correction-recovery`（visual）与 `/production/correction-recovery`（H 页骨架）两入口说明分工/收敛。
  6. **验证**：写一条 `business_correction_plan` → summary correctionPlans 由 0 变 1；写一条应用 → correctionApplications 由 0 变 1、对应家族表出现 1 行；研究阶段只写文档。成本：接 journey 只读 + 建 3 张核心表写端点约 1–1.5 人日；五家族全部落库与审计链约 3–5 人日（另立卡）。
- 待用户决策：D-68（已同步登记 `Q0-待用户决策.md`）：`correctionRecovery` kind 最小闭环 vs 14 张契约表正式链以哪套为准；5 家族 + 2 临时占用哪些先建写端点、岗位/时限；独立批准人与原计划来源如何校验（依赖 N55）；`correction-journey` 4,778 条差异是否接入本页作可更正底数（差异原因无真源）；`/page/correction-recovery`（visual）与 `/production/correction-recovery`（H 骨架）两入口收敛；老库 `billCancel`/`wlztz`/`wlpdjl` 1 行 schema 探针不用；`ai_review_audit` 1 行的归属；工资/成本/期间前置补齐顺序。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：本页是跨域纠正与恢复的「安全阀」——页面路线与例外区明确「一份准确计划，一次获批范围」「独立批准与领域执行分开」「原尝试未知只查原请求号，不换键重做」「释放只释放应用层有界编辑或孤立操作占用，不清质量、期间、租户或数据库锁」；更正涉及报工/库存/付款/工资/工程五域且必须有独立批准与原链对账（`recordIntegrity` 校验原链），单表无法表达多岗批准、原链完整性与领域执行绑定；当前 14 表全 0，从未发生过一次真实更正，若走协同必须从零建链。
- Q2 若需要，协同怎么建模：发起＝更正准备岗/原计划责任岗（按家族提交计划与准确目标）；承接＝独立批准岗（不与申请人同一自然人）、领域执行岗（各家族对应领域）、审计复核岗（`permissions.audit` 控制审计明细可见性）；前置＝原计划/范围/载荷/领域绑定齐全、当前版本与来源一致、独立批准未撤销未过期、期间允许、下游义务已处置、原应用审计链完整；时限＝**无真源不编，待用户决策（D-68）**；证据＝原计划号、独立批准原件、原请求号/原回执、`nativeResult.kind`（applied/already_applied/not_applied/released）、审计链校验结果；关闭＝本页以受准应用/释放的原结果为结束态，后继（工资/成本/估值/质量）由对应领域岗另办；未知保留原键只查，不换键重做。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点产生「待独立批准」「待领域执行」「待审计对账」「待处理原尝试未知」待办；交接面=计划岗→批准岗→领域执行岗→审计/后继岗；消息只作通知，不得以消息替代批准或结果；「原应用审计链残缺/原链待核」「已应用不重复应用」「释放不撤销既有事实」边界保持；`correction-journey` 的 4,778 条差异跟进属于另一口径，不自动等于待更正任务。
- Q4 与腾讯 IM 群关系：**可推部门群**（审计与安全恢复群/平台治理群）：更正计划待独立批准、原尝试未知待查、审计链待核、应用结果可推群知会；执行/复核任务可群内认领但独立批准约束不变、回执须落原请求号与原结果；当前页面未接任何 IM 接口（无相关端点），如需推送须单独立项（可复用 N59 的 `business_notice` 通道）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——办理/表单型兼台账型：应有 5 家族更正计划列表 + 2 类临时占用列表 + 原结果/历史列表，以及可更正底数列表。
- 实际是否有数据列表：**部分有**——页头 `CrecRealSummary` 显示真口径一句话（13 项动作全 0 + 底数 459,860/95,486/8,531/2,557/3,194）；任务选择下拉来自本地 `fixtures.json`（corrections 11、holds 2；`synthetic: true`）；无真实计划/应用列表（14 表全 0）；`page/correction-journey` 4,778 条真实差异列表存在但本页未接。
- 列表入口/位置：页头 `recovery-note`；2 组页签（correction / hold）与下拉「更正计划与目标 / 临时占用任务」；侧栏「办理路线与下一责任」与「原结果及实际效力」；弹层 route/conditions/original/payload/result/scope。
- 数据来源端点：`GET /api/tnet/page/correction-recovery-summary`（页面实际调用，唯一真请求）；未接：`GET/POST page/correctionRecovery`、`POST page/correctionRecovery/{}/advance`（p3-skeleton 通用 CRUD 骨架，kind `correctionRecovery` 0 行）、`GET page/correction-journey`（total 4,778）、`POST page/correction-journey/{}/follow-up`、`page/report-correction-reality-summary`。
- 真实数据探查（E1/E2/E3）：14 表全 0；`reportRows` 459,860（produceWorkers）、`laborDays` 95,486（statWorkerDaily）、`paymentRows` 8,531（orderPayDet）、`stocktakeOrders` 2,557（clpdbml）、`stocktakeLines` 3,194（clpdbnr）；`legacy.schema.billCancel`/`wlztz`/`wlpdjl` 各 1；`records_data kind=correctionRecovery` 0；`correction-journey` 4,778（样本 2026070039 XD-27-0017 planned 29,853 / actual 4,148 / diff 25,705 / OPEN）。
- 是否有行内点选/详情入口：**有**（2 组页签 + 下拉选计划/占用、弹层 original/payload/result/scope、`OriginalFacts` 展开原字段），对象为本地 `AV458-*` 合成计划与 `edit`/`orphan` 合成占用，非真记录。
- 若「应有而无」或「有端面无数据」：为什么没数据——14 张契约表全 0 + 老库无独立更正单表 + 无领域写端点，本页仅在本地草稿推进；真实底数（报工 459,860 等）在库但从未被更正。缺口方案（只写文档）：①接 `correction-journey` 4,778 条作只读可更正底数入口；②先落 `business_correction_plan`/`correction_scope`/`correction_application` 三表写端点；③五家族专属表与审计链分阶段；④合成 fixtures 隔离、`correctionRecovery` 骨架与正式链口径统一。

## 证据
```text
$ sed -n '1228,1231p' client/renderer/src/routes/domains.tsx
    path: '/page/correction-recovery',
    title: '审计恢复与安全诊断',
    render: () => <CorrectionRecoveryWorkspace />,
$ grep -rn "fetch(\|api/tnet" client/renderer/src/pages/d/correctionRecoveryVisual | cut -c1-170
client/renderer/src/pages/d/correctionRecoveryVisual/useCorrectionRecoverySummary.ts:68:    fetch('/api/tnet/page/correction-recovery-summary', { headers: { Accept: 'application/json' } })
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/correction-recovery-summary"
{"summary":{"correctionPlans":0,"correctionApplications":0,"correctionScopes":0,"correctionPayloads":0,"correctionBindings":0,"engineeringPlans":0,"engineeringTargets":0,"stockAdjustments":0,"payrollAdjustments":0,"laborCorrections":0,"physicalCorrections":0,"laborCostEvents":0,"allocationReversals":0,"reportRows":459860,"laborDays":95486,"paymentRows":8531,"stocktakeOrders":2557,"stocktakeLines":3194},"note":"更正与恢复的契约表 14 张全部 0 行（更正计划 / 应用 / 范围 / 载荷 / 领域绑定 / 工程变更计划与目标 / 盘点差异调整 / 工资调整 / 报工更正 / 实物更正 / 劳动成本处理 / 核销反向），现有数据也没有独立更正单表（billCancel、wlztz、wlpdjl 等只有 1 行 schema 探针）。可以更正、但从未被更正的业务底数是真的：报工记录、日工时、付款明细、盘点单及其明细。本页的五个更正家族与所有 DRILL- 编号均为办理流程演练，不是任何一次真实更正结果。"}
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'business_correction_plan',count(*) from business_correction_plan union all select 'correction_application',count(*) from correction_application union all select 'correction_payload_revision',count(*) from correction_payload_revision union all select 'correction_domain_execution_binding',count(*) from correction_domain_execution_binding union all select 'correction_scope',count(*) from correction_scope union all select 'audit_event',count(*) from audit_event union all select 'audit_event_data',count(*) from audit_event_data union all select 'ai_review_audit',count(*) from ai_review_audit union all select 'report_physical_correction_event',count(*) from report_physical_correction_event union all select 'report_labor_correction',count(*) from report_labor_correction"
business_correction_plan|0
correction_application|0
correction_payload_revision|0
correction_domain_execution_binding|0
correction_scope|0
audit_event|0
audit_event_data|0
ai_review_audit|1
report_physical_correction_event|0
report_labor_correction|0
$ psql ... -Atc "select kind,count(*) from records_data where kind='correctionRecovery'; select kind,count(*) from records_data where kind ilike 'legacy.schema.%' and (kind ilike '%billCancel%' or kind ilike '%wlztz%' or kind ilike '%wlpdjl%') group by 1"
(0 rows)
legacy.schema.billCancel|1
legacy.schema.wlpdjl|1
legacy.schema.wlztz|1
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/correction-journey" | python3 -c "import sys,json; d=json.load(sys.stdin); print('total',d.get('total'),'items',len(d.get('items',[]))); print('note',str(d.get('note'))[:200])"
total 4778 items 20
note 口径：一行 = 一个排产项目 prjNo（YYYYMMNNNN）。计划量 = khddPmDetails 的压排重量 ypczl 汇总；实际量 = produceFinishDetails 按同 prjNo 汇总的完工重量；diffQty>0 为欠产、<0 为超产，都算差异。现有数据没有工单号、没有批次…
$ python3 -c "import json; d=json.load(open('client/renderer/src/pages/d/correctionRecoveryVisual/fixtures.json')); print('synthetic',d.get('synthetic'),'day',d.get('day'),'corrections',len(d.get('corrections',{})),'holds',len(d.get('holds',{})))"
synthetic True day 2026-10-26 corrections 11 holds 2
$ grep -o "DRILL-[A-Za-z0-9-]*" client/renderer/src/pages/d/correctionRecoveryVisual/fixtures.json | wc -l
1110
$ grep -rn "page/correctionRecovery" cloud/server/src/page/p3-skeleton.page.ts | head -4
31:  { path: 'page/correctionRecovery', method: 'GET', kind: 'query' },
32:  { path: 'page/correctionRecovery', method: 'POST', kind: 'command' },
33:  { path: 'page/correctionRecovery/{}/advance', method: 'POST', kind: 'command' },
$ ls -la client/renderer/src/pages/d/correctionRecoveryVisual | awk '{print $5, $9}'
25386 CorrectionRecoveryWorkspace.tsx / 144290 dataDictionary.json / 1783143 fixtures.json / 30747 recoveryModel.ts / 1568709 sources.json …
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：业务更正/恢复计划与执行（报工/劳动/产出等更正事件：计划→批准→执行→结果）。
- **为什么这样设计**：更正不得覆盖原记录，须计划+独立批准（U21 125–127、205–207 更正契约）。
- **对业务的强化与提升**：`correction-journey` 4,778 条可作可更正底数；`POST page/correctionRecovery` 存在。
- **边界与约束**：14 张契约表 0；5 家族合成 1,110 处 DRILL 隔离。
- **旧系统痛点 → 本设计回应**：correction-recovery 三表 0、correction-journey 4,778、1110 处 DRILL；旧页无更正计划；新设计先接 correction-journey 只读作底数再建三表写端点，更正 append-only 不覆盖原报告。
- **设计依据**：`18-产品需求与数据库模型对齐及修订清单.md`；`205–207-U21` 独立纠正事件契约。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`correction-recovery-summary`；`business_correction_plan`/`correction_scope`/`correction_application` 0；`correction-journey` 4,778；1110 处 DRILL。
- **审查结论与补强**：方案成立。补强：先接 correction-journey 只读作底数，再落三表写端点；更正 append-only 不覆盖原报告；前置依赖 N18/N25。
- **Q0 建议 ★最佳复核**：D-68 维持 ★A（先接 correction-journey 只读作底数，再落三表写端点，五家族+2 临时占用分阶段，合成隔离）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：路由由根组件/子组件拼装（代码指标未单文件解析）；报告已证页面 0 请求或主区本地 state。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——14 张契约表全 0 + 老库无独立更正单表 + 无领域写端点，本页仅在本地草稿推进；真实底数（报工 459,860 等）在库但从未被更正。缺口方案（只写文档）：①接（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：菜单前序 N60 ADM-03 校验审批与能力治理（configuration-governance）；后置 N62 MGT-01 经营指标与风险解释（菜单17 management-overview）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留真口径；补 14 表与领域写端点；清 1,110 处 DRILL；顶部「报工/记录 → 更正申请 → 审批 → 恢复」节点条；紧凑两栏。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N61-审计恢复与安全诊断-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。
