# BOARD（自动生成，勿手改）

> 由 `gate.py render` 生成于 2026-12-11T19:50:19。**唯一执行入口是 `board.json`**，本文件只是视图。

进度（分两类，别混着看）：

- **机制**（GOV-*）：**0/0** done
- **开发**（其余）：**11/11** done —— 历史已办 0 项，本次待办 0 项，0 进行中

> 合计 11/11。机制做完不等于业务做完。

| id | 批次 | 状态 | 标题 | 下一步 | 依赖 |
|---|---|---|---|---|---|
| S1 | 甄别 | done | B 类 11 页静态只读甄别：227 处标记逐条辨真假（不建端点、不改页面） | 读 11 个目录源文件 + 定位每条标记行号与渲染路径 | — |
| S2 | 候选探针 | done | 0-fetch 候选页探针：5 个已知零请求页逐个查「有无真表可接」 | 先 information_schema 查表，再 count，再读页面代码 | S1 |
| R1 | 补端面 | done | /page/product-specification 五类基础主档接真表：uom 53 / product_spec 10,473 / product_spec_revision 329,493 已有数据，页面却本地跑 | 探针：curl 现有端点 + grep units/baseline 消费点 | S1 |
| R2 | 补端面 | done | /page/inspection 检验指示图写死假图纸：drawing-spec-demo · DWG-A01 / REV4→REV5 / 铝型材 A-01 已上屏，真库无图纸数据 | 先探针：查是否有 document_revision 可取的真实图纸（2 行是什么），再定空态文案 | S1 |
| R3 | 补端面 | done | /page/inspection-standards 标准编制页本地跑：DEMO-LOT-301..304 / DEMO-PLAN/METHOD v3·v4 写死，真库检验数据为 0 | 探针：查 /page/inspection-standards 端点现状与页面渲染路径 | S1 |
| C1 | 补端面 | done | /page/sales-settlement 结算案例 DEL-2026-501/502 编造：真端点已有 10.2 万账单明细/8,531 付款/1,601 回款 | 探针：读 SalesSettlementWorkspace 的 DEL 常量消费点与 summary 字段映射 | — |
| C2 | 补端面 | done | /page/import-preview 导入批次 IMP-2026-0421/0439/0442 编造：master-imports 真端点有 648 伙伴/4,030 员工 | — | — |
| C3 | 补端面 | done | /page/terminal-governance 终端 SB-2026-042 编造：真设备 100 台 + 临时 82 + 账号 466 未用 | 探针：读 TerminalGovernanceWorkspace 的 SB/ZD/BD/CX 常量消费点 + tgovTodoRows 上屏路径 + summary 六字段映射 | — |
| C4 | 补端面 | done | /page/document-journey 单据路线写死 DOC/KB/LOT/IMP/RULE 编号与林工·周工·吴敏·李贵：真文件 22 份（待审 18 / 已审 4）未用 | 已改为 knowledgeScope(22 行) + 新建 document-journey-summary 驱动；待跑全量 smoke 后 close | — |
| C5 | 补端面 | done | /page/improvement-cases 改进事项 TR-1022 写死 11 处：improvement_* 五表全 0 且无端点 | 已补 page/improvement-summary（九表+车次 0），编号/车次/人名/一厂 清零；待全量 smoke 后 close | — |
| D1 | 修车 | done | /page/production 白屏回归：executionLifecycleModel 的 fixture 已改成空壳，initialExecutionLifecycle 仍读 fixture.events.production.reason | 探针已定位到 executionLifecycleModel.ts:11 与 :10/:77/:82 的 fixture.events 消费点；改成取不到就回空串/跳过，不改结构 | — |

## 停滞

- 无

## 最近事件

- 2026-12-11T19:04:32 · D1 · check · pass=True
- 2026-12-11T19:04:35 · D1 · close
- 2026-12-11T19:04:40 · C4 · start
- 2026-12-11T19:06:17 · C4 · update
- 2026-12-11T19:06:34 · C4 · check · pass=True
- 2026-12-11T19:26:34 · C4 · close
- 2026-12-11T19:26:37 · C5 · start
- 2026-12-11T19:30:01 · C5 · update
- 2026-12-11T19:30:18 · C5 · check · pass=True
- 2026-12-11T19:50:19 · C5 · close
