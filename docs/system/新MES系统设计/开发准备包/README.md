# 新MES 开发准备包

2026-11-17；MEM-0525。**这是开发启动前的准备制品，不是产品代码，不含任何可运行实现。**

> 边界：不写产品代码、不建数据库、不执行 DDL、不部署、不迁移。本包只把「方案已确定的契约/字段/任务/模块」整理成开发能直接消费的形式。

## 0. 包内文件

| 文件 | 行数 | 用途 |
|---|---:|---|
| `contracts.csv` | 602 | 全部接口契约：api_id / biz_module / status / design_ref |
| `fields.csv` | 10082 | 字段级定义：contract / field / type / required / comment |
| `tasks.csv` | 602 | 开发任务：task / module / title / acceptance_criteria / design_ref |
| `modules.csv` | 18 | 业务模块划分 |
| `module_deps.csv` | 30 | 模块依赖（call/event） |
| `openapi_lite.json` | 602 paths | 轻量 OpenAPI 骨架（供建 stub 与接口对账，非实现） |

## 1. 怎么用（开发启动时的顺序）

1. **定服务边界**：读 `modules.csv` + `module_deps.csv`，按 M01–M18 划服务与依赖顺序。
2. **建接口 stub**：用 `openapi_lite.json` 生成接口骨架（只签名，不实现）。
3. **逐条实现契约**：按 `tasks.csv` 的 design_ref 溯源到方案，用 `fields.csv` 核对字段类型/必填/注释。
4. **验收对齐**：每条任务的 acceptance_criteria 是通用模板（契约一致/幂等/回执），业务专属验收按族补充。

## 2. 契约分布（按业务模块）

| 模块 | 契约数 |
|---|---:|
| M01 客户订单与交付承诺 | 45 |
| M02 产品工程与工艺BOM | 92 |
| M03 计划排程与生产执行 | 36 |
| M04 质量化验追溯与客诉 | 53 |
| M05 模具工装 | 19 |
| M06 采购供应与委外 | 26 |
| M07 仓储物流与交付 | 42 |
| M08 财务成本经营与套保 | 57 |
| M09 人事组织与薪资 | 6 |
| M10 设备维修与能源 | 43 |
| M11 文档报表权限与平台 | 159 |
| M12 域岗Wiki与知识治理 | 12 |
| M14 统一动作契约与接口 | 5 |
| **合计** | **602** |

> 注：M13/M15–M18 无独立命令契约（AI/数据库/运行时/迁移/记忆属能力或治理层，不是业务命令）。M11 最多（159）合理——权限/字典/模板/输出/规则配置都归平台。

## 3. 数据来源与可信度

- **445 条**：来自附件现成 `request/response/event` 三件套 schema（`status=design_contract_complete`），字段级可信。
- **150 条**：来自 manifest 的 rule/query 族（`status=draft`），字段级可信但为设计候选。
- **design_ref**：全部指向方案目录内真实路径（manifest 或 schema），100% 可查；不是猜测。
- **biz_module**：由契约前缀经 `domain_map` 映射，82 条映射含置信度（high/medium/low），low 需责任岗校正。

## 4. 已知缺口（开发前须补，见 [RAG开发前缺口清单](../新MES系统设计/RAG开发前缺口清单.md)）

| 缺口 | 量 | 属谁 |
|---|---:|---|
| 无 schema 命令（P0） | 10 | 方案补设计 |
| 字段注释缺失（P1） | 约 69% | 方案补注释 |
| businessLock DocRef（P1） | 7 | 业务域定 contentSchema |
| 族级推断待确认（P2） | 10 | 责任岗 |

## 5. 明确不包含

- 无产品源码、无数据库脚本、无部署配置、无 CI。
- `openapi_lite.json` 是**设计契约骨架**，不是可运行 API；`x-status` 标注每条的设计状态。
- 本包不代表"开发已就绪"或"用户已采纳"；它是开发**准备**材料，启动开发仍需用户明确放行。
