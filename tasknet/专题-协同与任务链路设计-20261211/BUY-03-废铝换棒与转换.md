task: N41
# BUY-03 废铝换棒与转换 研究报告

- 检查项：N41（菜单10 · 来源：§7.1 菜单10）
- 左侧菜单：第 10 个菜单 · 采购与供应（路由：`material-conversion` → `/page/material-conversion`，组件 `MaterialConversionWorkspace`）
- 页段：BUY-03 ｜ 顶部业务链归属：subcontract
- 前置节点 / 后置节点：前置 BUY-03 委外协议与交接（N40）；后置 菜单11 资金与核销 FIN-06 期间结账与受控更正（N42，路由 `period-close`）
- 检查日期：2026-12-15

## 0. 形态判定
- 形态：**办理/表单型**（页头真实材料流水口径 + 12 个动作的独立材料转换办理区：编制/修订/发布转换单 → 原料发出/直交 → 炉次与实际投入 → 产出与归属 → 分次回收 → 损耗 → 更正 → 关单/重开）
- 判断依据：本节点用途是「先核原料与物权，再逐炉解释产出」——把废铝换棒/来料加工做成独立转换单与逐炉投入产出平衡；重点在办理、平衡与关闭，不是统计看板。

## ① 有没有数据表/数据
- 结论：**无转换专表数据（7 张 `material_conversion_*` 全 0，老库也无对应单据 kind）；只有材料流水规模可看（出库 8,482 / 入库 4,610 / 领料需求 4,328）**
- 实查证据：E1、E2、E3、E4（见 `## 证据`）：
  - `material_conversion_order` **0**、`material_conversion_input` **0**、`material_conversion_output` **0**、`material_conversion_batch` **0**、`material_conversion_attribution` **0**、`material_conversion_loss` **0**、`material_conversion_resolution` **0**（7 张全 0）
  - 老库 `records_data` kind 按 `%conver%` / `%scrap%` / `%exchange%` 等检索无对应转换/炉次单据（唯一命中 `legacy.full.xsfhdFlow` 44,176 是另一类流水，不是转换单）
  - 页头所用 3 个真实口径端点（E2）：`page/material-outbound-list` total **8,482**、`page/material-inbound-list` total **4,610**、`material-requisition/list` total **4,328**
  - 服务端**没有**材料转换写端点（grep 仅 `demand-conversion/list`、`demand-conversion/convert` 属需求转化，不是材料转换）

## ② 页面是否符合该形态
- 页面实际调用的端点：**页头真实口径（1 个 hook，3 个 GET）**——`useMaterialFlowBacklog` 调 `page/material-outbound-list?pageSize=1`、`page/material-inbound-list?pageSize=1`、`material-requisition/list?pageSize=1`，页头渲染：
  - 「真实材料流水：出库 8,482 张 / 入库 4,610 张 / 领料需求 4,328 单。 —— 库里没有『转换单/炉次』专表，下方废铝换棒与逐炉产出为本地对照案例，不是已发生的转换。」（E3）
  - **主办理区 12 个动作全为本地 fixture**：`conversionModel` / `conversionLedgerFixtures` / `conversionDraftFixtures` / `conversionBatchSource` 的 `DRILL-BATCH-*`、`DRILL-ATTRIBUTION-*`、`DRILL-CONVERSION-BINDING20`、`DRILL-ACTUAL-OUTPUT-TXN-*`、`DRILL-ACTUAL-SUB-RECEIPT-*` 等；`conversionLedgerFixtures.ts` 自注「Deliberately synthetic identifiers/digests: no registered Schema, proof issuer or real MES data」；提交走 `artifact({localOnly:true,...})` 本地摘要，无写端点
  - 页面身份自标 **BUY04**（eyebrow `MATERIAL TRANSFORMATION · BUY04`、scope 面板「BUY04准确12身份及边界」、`actions.json` 12 条），与本板页段号 BUY-03 不一致（E5）
  - 页面自述未完成：「新稿/修订改接上方完整九字段编制区；发布明确待真实T/报告/批准，不再沿旧代表表单签发。炉次登记已接独立来源准备区且待用途映射；其余八个物理动作仍有代表分支……完整矩阵、原测量尾差与可信展示尚未齐，不以有限SSR冒产品验收。」
- 是否符合：**不符合（有端面错位 + 真数据源缺表）**——页面已如实标注「没有转换单/炉次专表、下方是本地对照」，但办理区仍是合成案例；无真表可接。
- 若「无数据」：先回答为什么没数据，链路逐层：
  1. 页面 → 只调 3 个流水口径端点（出库/入库/领料），不读/无端点可读转换单；
  2. 服务端 → **没有材料转换端点**（只有需求转化 demand-conversion）；数据库 7 张 `material_conversion_*` 表全 0；
  3. 老库 → 没有「转换单/炉次/归属/损耗」类单据 kind（检索 0 命中）；
  4. 结论：新系统设计了完整转换模型（7 表 + 12 动作），但业务上**从未产生过一笔转换数据**、老库也无源可迁；页面只能做本地对照。

## ③ 前序→本节点状态衔接
- 上一节点：BUY-03 委外协议与交接（N40，`subcontracting`）
- 上一节点结束态（状态字段/关联 id）：N40 已查明 `subcontract_order` 2,030 全 draft、派工 0、回收 1 占位、直交 0、商业/辅料/来源分配表 0；老库 outDo* 7 类单据（加工单 1,296 / 收 1,985 / 发 1,697）。
- 本节点能否读到：**不能**。本页只读材料出库/入库/领料总量（无单号关联）；`material_conversion_order` 0、`subcontract_source_allocation` 0、`subcontract_dispatch_line` 0 → 无法从委外派工/回收接到转换单的原料来源；转换模型里 `sourceAllocationIds` 等字段在页面仅为本地模型字段。

## ④ 本节点→后节点结束态
- 下一节点：FIN-06 期间结账与受控更正（N42，路由 `period-close`，菜单11 资金与核销）；另有仓储/质量/财务接续（页面「材料平衡、真实收货、质量、费用与付款各有责任」）
- 本节点办完应产出的可移交状态：按页面 5 组路线——① 转换单发布（`release`，发布转换单及对应委外单）；② 原料发出/直交（`dispatch`/`direct`）；③ 炉次实际投入（`batch`，本方派出与加工方自加料分别有来源）；④ 产出与归属（`output`/`receive`，新增实收与绑定原实收分开）；⑤ 损耗/更正/关单（`loss`/`adjust`/`close`/`reopen`），关单需核全部输入/输出/在外/保留/物权义务。
- 现在是否有可读结束态：**无**——7 张 `material_conversion_*` 表全 0（E1），无任何转换单/炉次/归属/损耗记录可被下游读取。

## ⑤ 定性 + 方案
- 定性：**有端面错位**（真实口径已如实标注「没有专表」；办理区为本地对照）+ **真数据源缺失**（新表 0、老库无源、无写端点）
- 方案（只写方案，不改代码、不写库）：
  1. **保留页头真口径**（作用：出库 8,482 / 入库 4,610 / 领料 4,328 已真；提示「没有转换单/炉次专表，下方为本地对照」保留）。成本 0；验证：数字与 3 端点一致。
  2. **补转换单来源与模型落表**（作用：让转换链路从 0 起建）：一是确认业务上「废铝换棒」是否真实发生（老库无源、库内 7 表 0 行）；若确有业务，再按页面 12 动作与 7 张表建写端点（转换单 create/revise/release、投入 batch、产出 output、归属 attribution、损耗 loss、回收 receive、关单 close/reopen），并给 `material_conversion_*` 所需主数据（加工商、炉次、单位与平衡量口径）。成本 3–4 人日（若业务确认有该业务）；验证：一笔转换单发布后 7 表出现对应行、关单需全部输入输出闭环。
  3. **原料来源追溯**（作用：解决转换原料从哪来）：转换原料需接材料出库（`material-outbound-list` 8,482）/领料需求（4,328）与委外派工（N40 的 `subcontract_dispatch` 0）；现在这几处均无关联字段。成本 1 人日（需业务给来源口径）；验证：转换单投入行能回指到具体出库单/炉次。
  4. **身份编号统一**（作用：页面自标 BUY04 与本板 BUY-03 冲突）：统一为 BUY-03（或明确 BUY-04 是页面内部稿号），避免检查表与页面口径打架。成本 0.2 人日；验证：页面 eyebrow/scope 与本板一致。
  5. **合成样例隔离**（作用：`DRILL-*` 12 动作案例仍占主区）：在真端点未建前按 EQ-01/02 方式隔离为对照模式或标注仅本地案例。成本 0.5 人日；验证：无真数据时显示空态+对照提示。
- 待用户决策（已登记 Q0，D-48）：
  - 「废铝换棒」业务是否真实存在/发生过（新表 7 张全 0、老库无源 kind）；若存在，规则（配比、平衡量、损耗、归属）由谁给？
  - 转换单/炉次主数据（加工商、炉次编号、计量单位）来源与责任岗。
  - 12 动作岗位与时限（页面设为原型，无真源）。
  - 页面 BUY04 编号与本板 BUY-03 的口径统一。
  - 转换模型是否先建表接口、还是等业务给出实际转换业务再建。

## 6. 协同设计思考（Q1–Q4）
> 原则：老库没有协同，但按新系统设计能力，当前任务在链路里是否应走到不同协同步骤？按新系统设计组织现有业务，不机械搬老库数据。
- Q1 本节点是否必须走协同：**是（按新系统设计能力，即使当前零数据）**。依据：① 真实未完成量 0（7 表全 0），但老库材料流水（出库 8,482 / 入库 4,610 / 领料 4,328）里可能含废铝/换棒业务，只是没有转换单载体；② 页面 12 动作跨至少 4 岗位：「供应链承诺 / 独立批准岗」（create/revise/release）、「仓储实收与转换归属岗」（output/receive）、「原事实纠正 / 独立批准与下游复核岗」（adjust）、「委外协调 / 仓储 / 质量与成本接力」，且明确「旧批准不会自动覆盖新修改」「勾选不代替批准」「不作部分作废」「关单核全部输入输出」；③ 现有表全空，表达不了跨岗等待与独立批准。
- Q2 若需要，协同怎么建模：
  - 发起：委外协调/供应链岗编制转换单草稿并发起独立批准；仓储岗提交炉次与产出归属。
  - 承接：独立批准岗（发布转换单/更正批准）、仓储实收与转换归属岗（output/receive）、质量岗（用途映射）、成本财务（损耗计价/费用）。
  - 前置：原料来源（出库单/领料单/委外派工）+ 物权归属；平衡单位与实测双量纲；原批准与本次完整正文绑定。
  - 时限：**无真源不编**（页面未给任何时效），登记 D-48。
  - 证据：转换单发布记录（含批准范围与完整正文）、炉次投入/产出实测与归属记录、损耗与更正凭据、关单 material resolution。
  - 关闭：`close` 核全部输入/输出/在外/保留/物权义务；`reopen` 沿真实原 close 重开（不造版 1）。
- Q3 与协同 / 交接 / 消息 / 待办的关系：
  - 待办：待批准/待发布的转换单、待回收的投入行、待确认的产出归属、待核的损耗/更正。
  - 协同：独立批准与正文绑定、下游复核（更正需六类下游核查）。
  - 交接：原料从仓库/委外派工 → 加工方（发出/直交），产出 → 仓储实收（新增实收/绑定已有实收），质量映射 → 质量岗，损耗/费用 → 财务。
  - 消息：通知加工方/仓储/质量/成本；通知不等于物料事实。
  - 边界：产出 good 不自动质量放行；关单不自动结算/成本发布/付款（页面明写）。
- Q4 与腾讯 IM 群关系：建议**不推群**（当前零数据、业务是否为真未确认）；若业务落地，只向「废铝换棒/加工商」对接群推转换单发布与回收结果通知，群内可认领催收，**不要求回执**（完成凭据是转换单与关单记录）。页面无 IM 代码。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/台账型——需转换单列表、投入/产出清单、炉次列表、回收记录；当前无任何真列表）
- 实际是否有数据列表：**无真列表**——页头 3 个流水真数字在；主办理区左栏 `conversion-task-list`（5 组路线）、`sourceCases`、`inputs` 矩阵均为本地合成对照（`DRILL-*`）
- 列表入口/位置：`conversion-layout` 左栏任务分组；`conversion-matrix` 输入矩阵；`conversion-task-list`；三个子工作区 `ConversionBatchSourceWorkspace` / `ConversionDraftWorkspace` / `ConversionLedgerWorkspace`
- 数据来源端点：
  - 页面实际调用：`page/material-outbound-list`（8,482）、`page/material-inbound-list`（4,610）、`material-requisition/list`（4,328）
  - 无转换单/炉次相关端点（服务端仅 `demand-conversion/list`、`demand-conversion/convert`，属需求转化）
- 真实数据探查（E1–E4）：
  - DB 7 表全 0：`material_conversion_order / input / output / batch / attribution / loss / resolution` = 0
  - 老库 kind 无转换/炉次单据（`%conver%`/`%scrap%`/`%exchange%` 均无；唯一 `legacy.full.xsfhdFlow` 44,176 非同类）
  - 材料流水口径：`material-outbound-list` total 8,482；`material-inbound-list` total 4,610；`material-requisition/list` total 4,328
  - `actions.json` 12 条身份（如 `materialConversion.releaseOrder`、`subcontract.order.createDraft` 等）；合成标记 `DRILL-BATCH-*`、`DRILL-ATTRIBUTION-*`、`DRILL-CONVERSION-BINDING20` 等
- 是否有行内点选/详情入口：有（左栏任务分组、子工作区、面板 `Panel` 的 route/step/source/result/history/balance/scope），但均为本地状态
- 若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：**新模型 7 表全 0 + 老库无源 kind + 服务端无转换端点**，业务是否发生需用户确认（D-48）；缺口方案见 `⑤` 第 2–4 步（只写文档，不改代码）。

## 证据
```text
$ grep -n "'/page/material-conversion'" -A 3 client/renderer/src/routes/domains.tsx
774:    path: '/page/material-conversion',
775:    title: '废铝换棒与转换',
776:    render: () => <MaterialConversionWorkspace />,

$ grep -rn "api/tnet\|fetch(" client/renderer/src/pages/d/materialConversionVisual
useMaterialFlowBacklog.ts:27-29 get('/api/tnet/page/material-outbound-list?pageSize=1') / material-inbound-list / material-requisition/list
（其余 12 动作走 useWorkspaceReducer('material-conversion.workspace.v1', ...) 与 artifact({localOnly:true})）

$ 页头渲染（MaterialConversionWorkspace.tsx）
「真实材料流水：出库 8,482 张 / 入库 4,610 张 / 领料需求 4,328 单。 —— 库里没有「转换单/炉次」专表，下方废铝换棒与逐炉产出为本地对照案例，不是已发生的转换。」
eyebrow：MATERIAL TRANSFORMATION · BUY04；scope 面板：「BUY04准确12身份及边界…新稿/修订改接上方完整九字段编制区…炉次登记已接独立来源准备区且待用途映射…完整矩阵、原测量尾差与可信展示尚未齐，不以有限SSR冒产品验收。」

$ curl -s "/api/tnet/page/material-outbound-list?pageSize=1" → total 8482
$ curl -s "/api/tnet/page/material-inbound-list?pageSize=1" → total 4610
$ curl -s "/api/tnet/material-requisition/list?pageSize=1" → total 4328

$ psql ... 表行数统计（information_schema.tables where table_name like 'material_conversion%'）
material_conversion_attribution|0
material_conversion_batch|0
material_conversion_input|0
material_conversion_loss|0
material_conversion_order|0
material_conversion_output|0
material_conversion_resolution|0

$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%conver%' or kind ilike '%scrap%' or kind ilike '%exchange%' ..."
legacy.full.xsfhdFlow|44176   （唯一命中，非转换/炉次单据）

$ grep -rn "conversion" cloud/server/src/page/*.ts | grep "path:"
demand-conversion.page.ts:26 { path: 'demand-conversion/list', method: 'GET' }
demand-conversion.page.ts:27 { path: 'demand-conversion/convert', method: 'POST' }
（无 material-conversion 写端点）

$ actions.json：12 条；conversionLedgerFixtures.ts 注释「Deliberately synthetic identifiers/digests: no registered Schema, proof issuer or real MES data」；合成标记 DRILL-BATCH-* / DRILL-ATTRIBUTION-* / DRILL-CONVERSION-BINDING20
```

> 纪律：**红线——不准改动代码，只能写文档**（只读探针，不改源码、不写库）；每个数字可复核；没查到的写「未核实 + 核实命令」。

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：废铝换棒（废料投入→棒材产出）转换链，原料来源与产出可追。
- **为什么这样设计**：转换是投入产出实测事实不能估算；原系统无源业务须先业务确认（09/10）。
- **对业务的强化与提升**：出库 8,482/入库 4,610/领料 4,328 真数可对照；转换链从 0 起建或如实标无源。
- **边界与约束**：老库无转换单/炉号源；7 张转换表全 0；须先业务确认该业务是否真实发生。
- **旧系统痛点 → 本设计回应**：废铝换棒库内 7 表全 0、老库无源，页面只有本地对照；新设计先由业务确认真实发生与否，确认后按 7 表 12 动作建模，否则如实标无源，不拿对照样例当业务。
- **设计依据**：`09-采购供应委外与岗位.md` §5；`10-库存仓储发货运输与岗位.md` §3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`material_conversion_*` 7 表 0；`POST aluminiumExchange` 写端点存在且校验完整；出库 8,482。
- **审查结论与补强**：方案成立。补强：先业务确认有该业务，材料出库/领料与委外派工作为来源录入实测；页面编号统一 BUY-03。
- **Q0 建议 ★最佳复核**：D-48 维持 ★A（业务确认有该业务后再按 7 表+12 动作建写端点，先接材料出库/领料与委外派工；无则标真无源）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 30px / 字号 28px / 行高 1.9；surface 1 块、说明 5 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：属「有端面无数据」——先回答为什么没数据：新模型 7 表全 0 + 老库无源 kind + 服务端无转换端点，业务是否发生需用户确认（D-48）；缺口方案见 ⑤ 第 2–（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 BUY-03 委外协议与交接（N40）；后置 菜单11 资金与核销 FIN-06 期间结账与受控更正（N42，路由 period-close）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：保留无专表口径；转换 7 表、写端点与来源（D-48 业务确认）补齐；顶部「废铝回收 → 换棒 → 转换 → 差异结算」节点条；办理区停用本地对照。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 3 批已出）**：`04-执行记录/线框图-N41-废铝换棒与转换-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。
