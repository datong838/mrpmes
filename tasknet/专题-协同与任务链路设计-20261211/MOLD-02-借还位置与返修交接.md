task: N21
# MOLD-02 借还、位置与实际交接 研究报告

- 检查项：N21（菜单06 · 模具与工装 · 来源：§7.1 菜单06）
- 左侧菜单：第 6 个菜单 · 模具与工装（路由：`tooling-custody`）
- 页段：MOLD-02 ｜ 顶部业务链归属：mold
- 前置节点 / 后置节点：MOLD-01 模具定义与技术验收（`tooling`，N20） / MOLD-03 使用、维修与受控复用（`tooling-lifecycle`，N22）
- 检查日期：2026-12-15

**开工三段备案（R11）**：形态预判＝办理/表单型（交接任务筹备 → 实际发出 → 本人实际受领；原记录纠正与位置核对；结果与后继责任）；只读探针清单＝`/page/tooling-custody` 路由渲染 → `ToolingCustodyWorkspace.tsx` / `custodyModel.ts` → `/api/tnet/mold-custody`、`/api/tnet/tooling/handovers`、`/api/tnet/mold/handoff/list` → `mold_custody_control` / `mold_custody_event` / `mold_custody_transfer` / `mold_life_event` 表与 `records_data` kind 真实行数；成本＝1 卡、一次只读探针 + 一份报告。

## 0. 形态判定
- 形态：办理/表单型
- 判断依据：该节点能力是「模具真实保管交接」——筹备交接 / 登记实际发出 / 本人实际受领（两条真实腿）、原记录纠正与位置核对、原结果与后继责任；不是台账列表页。

## ① 有没有数据表/数据
- 结论：**模具保管/交接新表全部 0 行**；老库有 169 条模具进出/流转记录（`legacy.full.modelInOut`，138 副模具、80 客户、金额 56,880）但无「交接人」字段。
- 实查证据：E1、E2、E3：
  - 真实表名（`information_schema` 确认）：`mold_custody_control`、`mold_custody_event`、`mold_custody_transfer`、`mold_life_event`、`mold_maintenance_request`、`mold_maintenance_event`、`mold_maintenance`、`mold`。
  - 行数：`mold_custody_control` **0**、`mold_custody_event` **0**、`mold_custody_transfer` **0**、`mold_life_event` **0**、`mold_maintenance_request` **0**、`mold_maintenance_event` **0**、`mold_maintenance` **0**；`mold` 10,924（status 全 `pending_qualification`）。
  - 老库可读数据：`records_data kind='legacy.full.modelInOut'` **169 行**；`/api/tnet/mold-custody` total **169**，summary：`total 169 / molds 138 / parties 4 / amountTotal 56,880 / customerCount 80 / customerAmount 32,450 / qualityCount 10 / qualityAmount 4,370 / openCount 2 / linkedCustomers 8 / attributed 169 / dateRange 2025-03-12 ~ 2026-11-19`；样本 `docNo 2026110001 / moldCode XD-C71-CC-3 / moldModel XD-01-0340 / customerName 皇田存货 / reason 更改定位方式 / fromUser 190507006 / toUser 141028007 / handoverAt 2026-11-19 / status IN`。
  - 端点 note 明说：现有数据 `modelInOut` **没有「交接人」字段**，只有 `khdm`（外协单位，169/169 命中 `pubkhxx` 且全是 `khlb=02`）和 `jsr`（接收人代码）；`inorout` 169 行全是 1、值域无字典，不用于判出入；原因分类按文本归（客户设变 38 / 客户设变改模 16 / 截面变更 13 等）。

## ② 页面是否符合该形态
- 页面实际调用的端点：`/page/tooling-custody` → `ToolingCustodyWorkspace`，**全页 0 次请求**（`grep -c "fetch(" = 0`，无 summary hook）；页头仅合成标题「真实保管、借还与返修交接」，**连真实口径文本都没有**。主办理区全部来自本地 `custodyModel.ts`：5 个合成案例（`normal/missing/unknown/correction/absence`，编号 M-2026-501..505）、4 个合成岗位（林工·筹备/取消、赵工·实际发出、王工·实际受领核对、周工·纠正/核对）、5 种方向（内部移库/借出/借出归还/送修/维修返厂）、5 步 workflow（核原位置与责任 → 筹备或取消未发出 → 登记实际发出 → 本人确认实际受领 → 保历史归还使用另办）；命令 `mold.prepareCustodyTransfer / cancelPreparedCustodyTransfer / dispatchCustodyTransfer / receiveCustodyTransfer / correctCustodyRecord / reconcileCustody` 均只改本地 reducer。
- 3 个页签：`transfer`（交接任务与实际两腿）/ `records`（原记录纠正与位置核对）/ `history`（原结果与后继责任）。
- 相关真端点已存在但本页未调：`/api/tnet/mold-custody`（total 169，老库进出记录）、`/api/tnet/tooling/handovers`（total 0）、`/api/tnet/mold/handoff/list`（total 0）、`/api/tnet/mold/handoff/detail`、`/api/tnet/mold/handoff/accept`（POST）。
- 是否符合：**不符合（有端面错位）**。页面有完整办理能力与 3 页签，但没有调用任何真端点，也没有像 N15/N16 那样在页头展示真实底数（连「验收与保管在库里是 0」的口径都没有在本页出现）；`mold-custody` 169 条老库记录与 `tooling/handovers` 0 都未展示。
- 若「无数据」：**为什么没数据**：`mold_custody_control` / `mold_custody_event` / `mold_custody_transfer` 全 0；上游 MOLD-01 无验收/资格（`mold_acceptance` 0，`mold` 全 `pending_qualification`），没有可借还的合格模具；老库 169 条 `modelInOut` 缺「交接人」字段，无法直接迁成两条实际腿的交接事实。

## ③ 前序→本节点状态衔接
- 上一节点：MOLD-01 模具定义与技术验收（N20）
- 上一节点结束态：模具正式定义 + 试模验收结论（`mold_acceptance`）+ 技术资格（`granted_initial`）+ 适配（`mold_item_compatibility`）+ 位置与交接入口；当前 `mold_acceptance` 0、`mold_item_compatibility` 0、`mold_guarantee_revision` 0、`mold` 全 `pending_qualification`。
- 本节点能否读到：**不能（断点）**。本页需要原位置/control/版本/预期接收责任，当前 `mold_custody_control` 0、`mold_custody_transfer` 0；模具无技术资格不能进入借还，`tooling/handovers` 0、`mold/handoff/list` 0，证据 E1–E3。

## ④ 本节点→后节点结束态
- 下一节点：MOLD-03 使用、维修与受控复用（N22，`tooling-lifecycle`）
- 本节点办完应产出的可移交状态：交接任务（`mold_custody_transfer`：prepared → dispatched → received / cancelled）+ 两条实际腿事件（`mold_custody_event`：custody_dispatched / custody_received）+ 当前位置（`mold_custody_control` 的 control/head/version）+ 纠正/核对记录（custody_corrected / custody_reconciled）；下游 MOLD-03 据此核资格、占用、寿命、维护条件。
- 现在是否有可读结束态：**无**。`mold_custody_*` 全 0；`tooling/handovers` total 0、`mold/handoff/list` total 0，证据 E1–E3。

## ⑤ 定性 + 方案
- 定性：**有端面错位（并状态链断）**。页面有完整保管交接办理能力（3 页签 + 5 步 workflow + 6 动作），但全页 0 请求、页头无真实口径；老库 `modelInOut` 169 条存在且 `mold-custody` 端点已做统计与归类，未接入；新保管表全 0 因 MOLD-01 无验收资格。
- 方案（只写文档，不改代码）：
  1. **页头补真实口径**：在 `ToolingCustodyWorkspace` 顶部接 `/api/tnet/mold-custody`（169 条 / 138 副模具 / openCount 2 / 缺交接人字段说明）与 `tooling/handovers`（0）、`mold/handoff/list`（0）；如实写出「保管控制在库里 0 条，本页为办理流程演练」。作用：与 N15/N16 同口径，不让用户误以为有真数据。成本：需另立卡（前端接线）。
  2. **明确两套语义边界**：`mold-custody`（169 条 `legacy.full.modelInOut`）是带金额/客户设变/质量返修的**模具进出变更记录**，`custodyModel` 里的保管交接是**位置与两条真实腿**，两者不是一回事；页面须分开标注，不可用 169 条冒充交接任务。作用：口径不混。成本 0（文档）。
  3. **落库保护与交接模型**：`mold_custody_control / event / transfer` 全 0，需在 MOLD-01 验收授资格后，由筹备岗建 transfer、发出经手人登记 dispatch、接收本人确认 receive（两条实际腿），写 control 位置与版本；纠正追加记录不重演运输。作用：保管闭环。成本：另立卡。
  4. **老库 169 条处置**：因缺「交接人」字段（只有外协单位 khdm 与接收人 jsr），建议作为历史进出参考只读展示，不直接作为两条腿交接事实；若要用需业务确认映射（登记 Q0）。作用：不伪造交接事实。成本：业务确认。
  5. **验证**：`mold_custody_transfer` / `mold_custody_event` 行数从 0 变 >0；`mold/handoff/list` 非空；页头真实口径可见；MOLD-03 能按模具 code 读到当前位置与资格。
- 待用户决策：写入 `Q0-待用户决策.md`（D-28）：筹备/发出/受领/纠正/核对岗位与时限（页面 4 个合成岗位：筹备/取消、实际发出、实际受领核对、纠正/核对）；老库 `modelInOut` 169 条（缺交接人）是只读参考还是补映射后迁移；`mold-custody` 169 与保管交接新表的关系口径；本人实际受领是否强制本人确认（页面规则「角色切换/AI/管理员不能替本人」）。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：模具借还涉及筹备岗（发起 transfer）、发出经手人（登记实际发出）、接收本人/独立确认（登记实际受领）、纠正/核对岗（原记录更正与位置核对）四岗之间三次交接与独立回执；现有 `mold_custody_*` 全 0，且 `modelInOut` 缺交接人表达不了「谁发出、谁受领、谁是独立确认」。
- Q2 若需要，协同怎么建模：发起＝筹备责任岗（planner）按原位置与预期接收责任筹备 transfer；承接＝真实发出经手人（dispatcher）登记 dispatch、真实接收本人/独立确认（receiver）登记 receive、纠正/核对岗（auditor）做记录更正与位置核对；前置＝原位置/control/版本与 currentHead + 预期接收责任证据（EXPRECV）+ 方向与伙伴；时限＝无真源，不编，登记 Q0；证据＝两条实际腿事件（`custody_dispatched` / `custody_received`）+ control 位置版本 + 独立回执；关闭＝收到事实登记且位置/head 更新，MOLD-03 接手使用/归还另办。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本节点本身就是**交接**办理（发出→受领 + 责任转移）；产生**待办**（待筹备/待发出/待受领/待核对）；不直接产生消息。边界：交接事件是业务事实（落库），待办是给责任岗的入口；归还/使用不在此处办，交 MOLD-03/现场另办。
- Q4 与腾讯 IM 群关系：**是**。交接任务发出/待受领/逾期未核可推送到模具群与接收班组群，作为**群内可认领/确认通知**（接收本人确认 → 回执落 `custody_received`）；是否强制回执待用户定（Q0）。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**（办理/表单型：交接任务列表 + 实际两腿记录 + 原记录纠正/位置核对列表 + 历史结果）。
- 实际是否有数据列表：**无真列表**（页面 0 请求，任务/案例为本地 `custodyModel` 5 个合成案例 M-2026-501..505）。
- 列表入口/位置：页头 `custody-heading`（无真实统计）；主区 `custody-main`（任务选择、3 个页签 transfer/records/history、抽屉 `custody-detail`）。
- 数据来源端点：页面无调用；真实相关端点 `/api/tnet/mold-custody`（total 169，老库 `modelInOut`）、`/api/tnet/tooling/handovers`（total 0）、`/api/tnet/mold/handoff/list`（total 0）。
- 真实数据探查：`mold_custody_control` 0、`mold_custody_event` 0、`mold_custody_transfer` 0、`mold_life_event` 0、`mold_maintenance*` 0；`mold` 10,924；`legacy.full.modelInOut` 169（summary：138 副模具、80 客户、金额 56,880、open 2）；`tooling/handovers` 0、`mold/handoff/list` 0；证据 E1–E4。
- 是否有行内点选/详情入口：有设计（任务列表可选、页签切换、抽屉 `custody-detail` 展示来源/路线/步骤/证据/执行/回执），无真行可点。
- 若「应有而无」或「有端面无数据」：**为什么没数据**：`mold_custody_*` 全 0 + MOLD-01 无验收资格（`mold_acceptance` 0）+ 上游无使用事实；页面本身 0 请求，连 `mold-custody` 169 条与 `tooling/handovers` 0 都没接。**缺口方案**：按 §⑤ 步骤 1–3：页头接真实口径 → 落库保管交接表 → 老库 169 条按边界只读参考。只写文档，不改代码。

## 证据
```text
$ psql mes_shard_01 -Atc "select 'mold_custody_control',count(*) ... "
mold_custody_control 0 / mold_custody_event 0 / mold_custody_transfer 0 / mold_life_event 0 /
mold_maintenance_request 0 / mold_maintenance_event 0 / mold_maintenance 0 / mold 10924

$ curl -s "http://localhost:8080/api/tnet/mold-custody?pageSize=2"
total 169
summary: total=169, molds=138, parties=4, amountTotal=56880, customerCount=80,
  customerAmount=32450, qualityCount=10, qualityAmount=4370, openCount=2,
  linkedCustomers=8, attributed=169, dateRange=2025-03-12 ~ 2026-11-19
item0: docNo=2026110001, moldCode=XD-C71-CC-3, moldModel=XD-01-0340, customerName=皇田存货,
  reason=更改定位方式, fromUser=190507006, toUser=141028007, handoverAt=2026-11-19, status=IN,
  source=legacy.full.modelInOut
note: modelInOut 没有「交接人」字段，只有 khdm（外协单位）和 jsr（接收人代码）；inorout 全 1 无字典。

$ curl -s "http://localhost:8080/api/tnet/tooling/handovers?pageSize=2"
{"items":[],"total":0,"page":1,"pageSize":2}

$ grep -c "fetch(" client/renderer/src/pages/d/toolingCustodyVisual/ToolingCustodyWorkspace.tsx
0   （全页无请求；custodyModel.ts 5 个合成案例 M-2026-501..505、4 个合成岗位、5 种方向、5 步 workflow）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：模具保管位置与借还交接（筹备/发出/本人受领确认/纠正/核对），两条真实腿闭环。
- **为什么这样设计**：发出与受领两腿分别确认，本人实际受领必须本人确认（角色切换/AI/管理员不能代签）；纠正追加记录不重演运输（08、02 §3）。
- **对业务的强化与提升**：模具位置与责任可追；老库 169 条缺交接人只读参考，不伪造交接事实。
- **边界与约束**：`mold-custody` 169 条（物料进出/返修）与保管交接不是一回事；`mold_custody_*` 全 0。
- **旧系统痛点 → 本设计回应**：mold_custody_*/transfer 0、老库 /mold-custody 169 条（open 2）、handovers 0；旧页 0 请求；新设计页头补真口径、两套语义分开标注（169 条只读不直接当交接任务）、本人受领确认服务端强制。
- **设计依据**：`08-模具工装与模具岗位.md` §2–§3；`02-业务域岗位与工作台设计.md` §3。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`mold_custody_control/event/transfer` 0；`/mold-custody` total=169（open 2）、`tooling/handovers` 0、`mold/handoff/list` 0；页面 0 请求一致。
- **审查结论与补强**：方案成立；补强：页头补真口径、两套语义分开标注、本人受领确认服务端强制；老库 169 条不直接当交接任务。
- **Q0 建议 ★最佳复核**：D-28 保持 ★A（新表落两条腿+本人受领确认；老库 169 条只读参考；岗位 4 岗、时限留空）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 22px / 字号 29px / 行高 2；surface 5 块、说明 13 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据：mold_custody_* 全 0 + MOLD-01 无验收资格（mold_acceptance 0）+ 上游无使用事实；页面本身 0 请求，连 （详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：MOLD-01 模具定义与技术验收（tooling，N20） / MOLD-03 使用、维修与受控复用（tooling-lifecycle，N22）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：接 `/api/tnet/mold-custody` 真端点补页头；5 步 workflow 保留但压缩为一行 stepper；左借还对象右保管交接；清 0 请求本地状态。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N21-模具借还位置与返修交接-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。
