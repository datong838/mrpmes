# 开发准备 · 终态报告（Loop 完成）

2026-11-17；MEM-0526（最终版 MEM-0527）。**只准备，不开发**：不写产品代码、不建库、不部署、不执行 DDL/迁移。

本报告是 MEM-0525 开发准备 Loop 的终态结论，覆盖契约完整性、字段可读性、一致性核查三项收口。

## 一、终态数字

| 项 | 数值 | 说明 |
|---|---:|---|
| 接口契约 | **602** | 方案 580 命令覆盖 577（剩 3 为设计候选） |
| — 三件套完整 | 462 | request+response+event 齐全 |
| — 逻辑三件套 | 7 | logicalRequest/Response/Event |
| — rule/query 族 | 133 | 来自 manifest |
| — 缺 request | 8 | 辅助 query 空壳，非业务命令 |
| 字段级模型 | **10352**（578 表） | 字段字典 |
| 字段注释覆盖 | **85%**（8850/10352） | 协议字段+正文提取，有据可溯 |
| 开发任务 | **602** | 全带 design_ref + 验收标准 |

## 二、本轮 Loop 做了什么

### 轮 5：字段语义从正文提取（注释 59%→85%）

`backfill_from_text.py`：对无注释字段，在方案正文检索字段名，**只取含字段名且含中文的原文句子**，附来源文件；
太泛字段（id/type/name）跳过、无命中跳过、有命中但无中文解释跳过。**不编造**。
例：`maximumAuthorizedQuantity` → 「可为明确NULL表示该政策未设数额上限（仍有实际批准和库存/量纲限制）」（源:277号文档）。

### 轮 6a：契约一致性核查

`check_consistency.py` 核查 5 类问题：

| 核查项 | 结果 |
|---|---|
| design_ref_missing | 0 |
| type_conflict | 2 |
| dup_api | 0 |
| required_mismatch | 0 |
| status_content_mismatch | 0 |

**发现的 2 处协议不一致（开发必须知道，否则序列化会踩坑）**：

| 字段 | 冲突 | 说明 |
|---|---|---|
| `reason` | 401 契约是 `string`，15 契约是 `$ref: document.ref` | 有的命令 reason 是纯文本，有的是正文DocRef；同一字段两种 wire 形态 |
| `business` | 6 契约是 `object`，7 契约是 `$ref` | 有的内联定义，有的引用公共正文Schema |

> 这两处不是设计错误，是**协议演进中的真实差异**。开发序列化层必须按契约实际 `$ref` 处理，不能假设统一类型。
> 属方案层需统一的候选点，登记待责任岗确认。

### 轮 6b：17 个真缺口补齐（关键）

发现 17 条方案命令（inventory.moveLocation / production.submitReport / material.transferCustody / quality.releaseExemptQuantity 等）
在契约里是空壳——不是没 schema，而是文件名带 `consumer.`/`producer.`/`piece442.` 前缀，按名匹配漏了。
改进索引支持去前缀后，17 条全部补齐，均三件套齐全。

## 三、各模块任务分布

| 模块 | 任务 |
|---|---:|
| M01 客户订单与交付承诺 | 45 |
| M02 产品工程与工艺BOM | 92 |
| M03 计划排程与生产执行 | 36 |
| M04 质量化验追溯与客诉 | 55 |
| M05 模具工装 | 19 |
| M06 采购供应与委外 | 26 |
| M07 仓储物流与交付 | 45 |
| M08 财务成本经营与套保 | 57 |
| M09 人事组织与薪资 | 6 |
| M10 设备维修与能源 | 43 |
| M11 文档报表权限与平台 | 161 |
| M12 域岗Wiki与知识治理 | 12 |
| M14 统一动作契约与接口 | 5 |

## 四、剩余（如实，不伪完成）

| 项 | 量 | 属谁 | 性质 |
|---|---:|---|---|
| 3 个设计候选命令 | 3 | 方案定稿 | mold.reinstateRetired/subcontract.* 未定稿，无schema正确 |
| 字段无注释 | 约1600 | 责任岗 | 太泛名或无正文依据 |
| reason/business 类型不统一 | 2类 | 责任岗 | 协议演进差异，需统一wire形态 |
| businessLock DocRef | 7 | 业务域 | contentSchema待定 |
| 族级推断 | 10 | 责任岗 | LOW置信度 |
| 辅助query缺request | 8 | 方案 | quality.exemptionBasis.* 查询列表页 |

## 五、边界（不变）

- 不写产品代码、不建数据库、不执行 DDL、不部署、不迁移演练。
- `openapi_lite.json` 是设计契约骨架，非可运行 API。
- 本报告是准备结论，不是开发就绪；启动开发需用户明确放行。

---

## 六、第三轮 Loop 追加（MEM-0527）

### 6.1 $ref 完整性核查（新增 check_refs.py）
核查 605 契约全部 schema 的 `$ref` 能否解析：

| 结果 | 数量 | 含义 |
|---|---:|---|
| ok | 1604 | 目标 schema 存在 |
| internal | 49 | 本文件 $defs，无需跨文件 |
| 带hash内联实例 | 164 | `chain436:native:<hash>`/`capture387:role:<hash>` 指向具体实例，非独立 schema，**非断链** |
| **真断链** | **0** | — |

> 过程中修正两次判据（urn 段数解析、跨域同名），避免了 269 条误报。结论：$ref 完整性无问题。

### 6.2 三个设计候选已登记（不编造 schema）
3 个候选命令（mold.reinstateRetired / subcontract.changeFutureCommercial / subcontract.confirmReceiptPricing）
以 `design_candidate_no_schema` 状态登记，**只存语义与边界，不伪造 request/response/event**：

| 命令 | 稳定标识 | 语义 |
|---|---|---|
| mold.reinstateRetired | CAND-MOLD488-REINSTATE | 退役模具再评估复活，只到 pending_qualification |
| subcontract.changeFutureCommercial | AV477-aaa98b477b0ada479583 | 改变整单未履约部分商业条件 |
| subcontract.confirmReceiptPricing | AV477-af30ff382a68b54e2d8d | 确认/更正单笔回收价税及成本基数 |

### 6.3 覆盖终态
**方案 580 个命令 → 契约 580/580 = 100% 覆盖**（其中 577 有 schema，3 个候选仅登记语义）。

### 6.4 待决策清单
剩余全是需人拍板的事项，已整理为 [RAG待决策清单](RAG待决策清单.md)：D-01~D-06，每项写明卡在谁、定了解锁什么。
