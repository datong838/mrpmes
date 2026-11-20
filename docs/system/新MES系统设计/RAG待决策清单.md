# 开发准备 · 待决策清单

2026-11-17；MEM-0527。**只准备，不开发。**

这份清单列出「方案侧已尽力，剩下需要人拍板」的事项。每项写明：是什么、卡在谁、定了之后解锁什么。

## 一、必须拍板才能继续的（P0）

### D-01 三个设计候选命令是否定稿

| 命令 | 稳定标识 | 方案定位 | 边界 |
|---|---|---|---|
| `mold.reinstateRetired` | CAND-MOLD488-REINSTATE | 退役模具再评估复活，只到 pending_qualification | 不直接授生产资格、不伪造维修 |
| `subcontract.changeFutureCommercial` | AV477-aaa98b477b0ada479583 | 改变整单未履约部分的商业条件 | 未发AV/权限，不加入615/610选择 |
| `subcontract.confirmReceiptPricing` | AV477-af30ff382a68b54e2d8d | 确认/更正单笔回收的价税及成本基数 | 不重复库存/自动付款/总账 |

**卡在谁**：业务责任人（模具/委外域）。**定了解锁什么**：这 3 条可产 request/response/event schema → 契约升为三件套完整 → 开发可实现。
**当前状态**：已登记为 `design_candidate_no_schema`，语义与边界已入库，只差 schema 定稿。

### D-02 `reason` / `business` 字段两种 wire 形态是否统一

| 字段 | 现状 | 影响 |
|---|---|---|
| `reason` | 401 契约是 `string`，15 契约是 `$ref: document.ref` | 序列化层两种处理路径 |
| `business` | 6 契约内联 `object`，7 契约 `$ref` | 同上 |

**卡在谁**：架构/协议负责人。**定了解锁什么**：序列化层可统一实现，减少分支与出错面。
**我的建议**：保留两种形态但在契约里显式标注（`x-wire-form: string|docref`），不做强制统一（因为 DocRef 用于追溯，本质不同）。

## 二、需要业务域给内容的（P1）

### D-03 7 项 businessLock DocRef 的 contentSchema

| 字段 | 角色语义 |
|---|---|
| approval | 批准依据 |
| observation | 观察证据 |
| originReconciliation | 原结果对账 |
| releasePolicy | 释放政策 |
| currentSubjectGuard | 当前主体守卫 |
| sourceUsed (response) | 结果来源 |
| registryObservation (event) | 事件登记观察 |

**卡在谁**：业务域责任岗。**定了解锁什么**：C1 台账 7 项待定可升 HIGH，D458-07 可推进到 79/79。

### D-04 约 1500 字段的业务注释

**现状**：85% 已有注释（协议字段 34 类 + 方案正文提取 933 类）。剩约 1500 是太泛名（id/type/name）或无正文依据。
**卡在谁**：各域责任岗。**定了解锁什么**：开发读契约不需反查正文。
**我的建议**：优先补 M02(92契约)/M08(57)/M04(55) 三个高频域的字段；太泛名（id/type）可不补。

### D-05 10 项族级推断确认

见 [C1台账](../C1-79项精确采用台账.md) LOW 置信度 10 项。**卡在谁**：责任岗逐条确认或改判。

## 三、可后补的（P2）

### D-06 8 个辅助 query 缺 request

- `mold.reinstateRetired`
- `quality.exemptionBasis.allowance`
- `quality.exemptionBasis.detail`
- `quality.exemptionBasis.impactPreview`
- `quality.exemptionBasis.list`
- `quality.exemptionBasis.members.list`
- `quality.exemptionBasis.resolutions.list`
- `quality.exemptionBasis.reversals.list`
- `quality.exemptionBasis.uses.list`
- `subcontract.changeFutureCommercial`
- `subcontract.confirmReceiptPricing`

**性质**：都是 `quality.exemptionBasis.*` 的查询/列表页，读操作为主，request 可从相近 query 推。**卡在谁**：质量域。

## 四、我已经做完的（不需决策）

| 项 | 结果 |
|---|---|
| 方案 580 命令契约覆盖 | **580/580 = 100%** |
| 契约总量 | 605（462三件套+7逻辑+133draft+3候选登记） |
| 字段级模型 | 10352（578表，注释 85%） |
| 开发任务 | 605，全带 design_ref + 验收标准 |
| $ref 完整性 | 1604 ok / 164 带hash内联实例（非断链）/ **真断链 0** |
| 一致性核查 | design_ref失效0/重复ID0/status不符0；类型冲突2（见D-02） |

## 五、决策后的路径

```
D-01 定稿 → 3候选产schema → 契约全三件套
D-02 统一 → 序列化层单实现
D-03/04/05 补内容 → 契约注释100% + D458-07闭合
D-06 补query → 辅助查询可开发
      ↓
全部完成 → 开发就绪（但仍需用户明确放行才启动）
```