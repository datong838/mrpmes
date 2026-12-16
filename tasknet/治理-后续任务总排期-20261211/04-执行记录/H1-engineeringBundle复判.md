task: H1

# H1 · engineeringBundle「73 处半真」复判（2026-12-12，W2 落地后）

> 卡面挂起理由原文：「受 911 项目 W2『route_revision 粒度重构』约束，现在改这批 JSON 会在重构后返工。
> 要你定：等 W2 落地 / 先按当前结构清。我的建议：等 W2。」
> **W2 已于 2026-12-12 15:58 双库落地**（1,386 条路线 × 16,347 道工序，见 F23）。本卡按约复判。

## 一、73 处到底是什么（逐文件，实测）

| 文件 | DEMO- 次数 | 性质 |
|---|---:|---|
| `localEngineeringMethodCheckerImplementation.json` | 35 | 原型 `routeSessionModel.js` **源码快照**（1.35MB，含 sha256），DEMO 串是快照里的原文 |
| `draftModel.ts` | 28 | 草稿负载里的业务引用：`DEMO-OP-EXTRUSION/AGING`（工序）、`DEMO-UOM-*`（单位）、`DEMO-PARAM-*`（参数定义）、`DEMO-SPEC/R7`、`DEMO-*-POLICY-R*`、`DEMO-FORMULA/PROGRAM/CHILD-*` |
| `routeSessionModel.ts` | 7 | 别名解析器 + 两本中文名字典（`{'DEMO-OP-EXTRUSION':'挤压'}`） |
| `nativeEngineeringMaterialPresentation.ts` | 3 | 把「本地路线参数定义 DEMO-PARAM-*」译成「工序温度参数」等 |

### 运行时事实（`check-h1.py` i0，Chromium 实渲染）

- `/page/engineering-bundle` 正文 **2,092 字**，`DEMO-` 上屏 **0 处**。
- 原因：`routeSessionModel.ts:31` 的 `resolve()` 在会话初始化时把每个 `DEMO-` 别名换成本次会话随机 uuid，
  并登记 `{alias, id, origin:'本次本地源；未连接正式MES', state:'synthetic_reference'}` ——
  **这层是设计态显式声明的合成源，不是冒充真数据**。

### 数据边界（i1）

- 该目录仅 1 个端点引用：`engineeringBundle.tsx:114` 的 `/api/tnet/engineering/bomRevision/get`（repo 层，已注册可用）。
- **工作区组件不调任何端点**，草稿在浏览器内存里。

## 二、为什么现在仍然接不了真库（这是复判的关键，不是偷懒）

草稿契约（`draftModel.routePayload` / `routeBodyIssue`）**强制要求**：
`parameterProfileRevisionId` 必须是 uuid、每道工序必须有 `parameters[].definitionId / definitionRevisionId`（uuid）。

而库里实测（`check-h1.py` i2，`mes_shard_01`）：

| 被引用实体 | 库中状态 |
|---|---|
| `parameter_definition`（参数定义） | **表不存在** |
| `route_parameter_profile_revision`（工序参数档案） | 表存在，**0 行** |
| `formula_revision` | 表存在，**0 行** |
| `draft_policy_revision` / `quantity_policy_revision` / `terminal_input_policy` / `child_selection_policy` / `conversion_policy` | **表不存在** |

→ 接真源只能填 `null`，而 `null` 会让「路线编制 → 保存草稿」整条流程直接不可用，
并且要删掉界面上三个参数输入框（**改 UI，纪律禁止**）。
**换句话说：卡住的不是「页面愿不愿意接」，是「这些实体在新库里根本没建」。**

有真源的那部分（`operation_type` 87 / `uom` 53 / `item` 6,497 / `product_spec_revision` 329,493）
也接不进去 —— 因为一次提交是**整包校验**，缺任何一个参数定义修订就整包拒绝，不是"接一半"能跑。

## 三、处置定版（E 类保留 + 立后续卡）

1. **本卡不清理这 73 处**，判定为 **E 类（本地沙箱，显式合成源）**，与本板 F6 对 46 个 DRILL 文件的处置同口径：
   判据是「有没有冒充事实」，不是「有没有 DEMO 字样」；此处零上屏、零端点消费、模型自证合成。
2. **立 F24**：「工程路线编制接真实 route_revision/route_step」，前置条件是
   `parameter_definition` 建表 + `route_parameter_profile_revision` 灌数 + 策略/公式实体设计 ——
   属**新域建模**，需要业务口径（参数定义从哪来），不是本阶段清得掉的。
3. W2 的成果不白拿：F24 可以直接用 1,386 条路线 / 16,347 道工序（`route_step.parameters` 目前全是 `{}`，
   等参数定义实体建好后才有内容可灌）。

## 四、判据（`check-h1.py`，4/4 PASS）

| 子项 | 判据 | 结果 |
|---|---|---|
| i0 | 页面正文 DEMO- 上屏 0 处、不白屏 | PASS（2,092 字 / 0 处） |
| i1 | 目录引用端点均已注册；工作区数据源为本地沙箱且自证 `synthetic_reference` | PASS |
| i2 | `parameter_definition` 无表 / 参数档案 0 行 / 策略表 0 张（≡ 接真源缺实体） | PASS |
| i3 | DEMO- 共 73 处，**只许降不许升** | PASS（73 = 基线） |
