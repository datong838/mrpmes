# 开发前准备 · 缺口清单与准备度总账

> **⚠ 本文档已被 [RAG开发准备终态报告](RAG开发准备终态报告.md) 取代为最新结论。**
> 终态数字：契约 602（462三件套+7逻辑+133draft）、字段 10352（注释 85%）、任务 602。
> 本清单保留为 Loop 中间态留痕，最新以终态报告为准。

2026-11-17；MEM-0525（Loop 收口版）。**只准备，不开发**：不写产品代码、不建库、不部署、不执行迁移。

## 0. 准备度总账（Loop 前后对比）

| 项 | Loop 前 | Loop 后 | 状态 |
|---|---:|---:|---|
| 接口契约 | 150 | **602** | ✅ 方案580命令覆盖577 |
| 字段级模型 | 3567 | **10082**（561表） | ✅ |
| 开发任务 | 150 | **602** | ✅ 全落M01-M18 |
| 字段注释覆盖 | 31% | **59%**（5983/10082） | ◐ 业务字段待责任岗 |
| 无 schema 命令 | 10 | **3**（均为设计候选） | ✅ 非缺口 |

## 1. 剩余缺口（如实，不伪造）

### 1.1 三个设计候选命令（P2，非遗漏）

这 3 个在方案里明确标为「候选」，本身尚未定稿，所以无 schema 是**正确设计状态**：

| 命令 | 方案定位 | 说明 |
|---|---|---|
| `mold.reinstateRetired` | 独立设计身份、五角色/来源治理/根final/原key联合候选采用 | 只到 pending_qualification |
| `subcontract.changeFutureCommercial` | 具名候选，处理全部当前未履约 | 待精确ID/五角色/七治理/最终guard |
| `subcontract.confirmReceiptPricing` | 具名候选，真实单笔回收 | 同上 |

> 候选定稿并产 schema 后即可入契约表；现在不编造。

### 1.2 字段注释剩余 41%（P1）

已回填 34 类标准协议字段（schemaVersion/idempotencyKey/businessDate/iamVector/正文承载DocRef 等，均来自协议定义非猜测）。
剩余约 4099 字段是业务专有字段（如 payload.definition.*、mold 域具体列），需责任岗按业务语义补，不批量编造。

### 1.3 7 项 businessLock DocRef（P1，同 MEM-0524 C1）

approval/observation/originReconciliation/releasePolicy/currentSubjectGuard/sourceUsed/registryObservation 的 contentSchema 待业务域给定。

### 1.4 10 项族级推断（P2，同 MEM-0524 C1）

见 C1 台账 LOW 置信度项。

## 2. 已就绪（开发可直接消费）

| 制品 | 位置 | 内容 |
|---|---|---|
| 契约总表 | 开发准备包/contracts.csv | 602 条，带 biz_module/status/design_ref |
| 字段字典 | 开发准备包/fields.csv | 10082 列，59% 有注释 |
| 任务清单 | 开发准备包/tasks.csv | 602 条，全带 design_ref + 验收标准 |
| 模块/依赖 | 开发准备包/modules.csv, module_deps.csv | 18 模块 + 30 依赖 |
| 接口骨架 | 开发准备包/openapi_lite.json | 602 paths（设计骨架，非可运行） |

## 3. 契约来源分层（可信度）

| 来源 | 数量 | status |
|---|---:|---|
| 附件 `<command>.request/response/event` 三件套 | 445 | design_contract_complete |
| 附件 `<域>.logicalRequest/Response/Event` 逻辑三件套 | 7 | design_contract_logical_partial |
| manifest 的 rule/query 族 | 150 | draft |

## 4. 明确不做（边界）

- 不写产品代码、不建数据库、不执行 DDL、不部署、不迁移演练。
- `openapi_lite.json` 是设计契约骨架，不是可运行 API。
- 本清单是准备清单，不是开发排期承诺；启动开发需用户明确放行。