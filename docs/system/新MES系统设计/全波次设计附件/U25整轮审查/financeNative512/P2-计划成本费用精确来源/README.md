# P2：计划、成本、期间、费用的159精确来源候选（MEM0512）

本组完成28个原入口的来源与阶段设计附件。模型159原件只读；原身份为14资金计划、2成本、4期间、7费用和1模具。没有新增正式AV/原单元，没有执行数据库，也没有减少426待办。结构检查通过不代表全部writer、原Schema解码器或业务事务已采用。

## 阅读顺序

1. 本说明和《具名解码与七治理实际消费职责512.md》先明确采集阶段、真实来源和权限边界。
2. 《28准确入口七治理与159字段采用映射512.json》按准确unit/AV/page查入口、95固定谓词、必需/条件来源和七治理Schema。
3. 《95谓词五集合及JSONB实际解码消费512.json》查真实表/字段、80种参数实际类型、5个集合固定点、13个JSONB语义解码器和八步policy matcher。
4. 《28准确159来源阶段与具名上下文512.bundle.schema.json》是本组自包含候选；全部引用本地闭包，包括只读克隆主代理当前158根字典的161个定义。没有用换旧475 SHA冒新来源设计。
5. 《有限自审范围与真实剩余512.md》和对应JSON报告说明实际核了什么、哪些必须由受准producer、公共协调契约和真实案例后续核实。

## 已形成的结构

- 95条固定查询各有实际Row、完整集合、条件NA、不完整集合与准确predicate参数结构；1040个实际列逐项核159模型pointer、类型和nullable。
- 80种参数的实际值在 `Set-Q.resolvedPredicateInputs` 明确承载，复合时间键保留两列；受限binder从真实父行和固定集合闭包产生，调用者不能换WHERE或裁剪派生成员。
- 5个具名上下文分清当前准入、原冻结事实与本次事务结果；13个JSONB列由原Schema和真实decoder投影，未知历史布局明确不完整。
- 28入口各有Intent、Capture、IncompleteCapture、Origin、Impact、Authority、PreparedPlan、锁内FinalCapture和ActualUsed准确结构。七治理各自消费这些对象，ActualUsed附实际R和一个真实canonical receipt，不造resolutionEventID。
- 当前158根/50类字典仅作为结构候选克隆，保READ COMMITTED、SHARE/UPDATE角色配对、原相对顺序和新摘要；payment是无CAS不可变锚，不因有物理row_version就伪造业务CAS。

## 准确入口目录

| 页面 | 原unit | 原AV | 命令 |
|---|---|---|---|
| FIN-02 | `UNIT515-b5f4fe22a06a973d4efb4959` | `AV458-c80d81afc26b0406c71c` | `period.close` |
| FIN-02 | `UNIT515-94807104ad61e98487074bf5` | `AV458-5735782dfc2d54bb495e` | `period.reopenApproved` |
| FIN-04 | `UNIT515-354c05ae98a03b5bdf24a745` | `AV458-8246b933907f3b1a8c1e` | `fundPlan.createDraft` |
| FIN-04 | `UNIT515-e6b8821a42ee247aceddd504` | `AV458-2f6cf53a0c004d2b8c79` | `fundPlan.reviseDraft` |
| FIN-04 | `UNIT515-55811410182a07866ca2902c` | `AV458-5e16e2e466aca5de9518` | `fundPlan.submit` |
| FIN-04 | `UNIT515-31c38f537db8f62dbe544dc7` | `AV458-44f214bc796f22d83731` | `fundPlan.approve` |
| FIN-04 | `UNIT515-d3600e507f872d68eb87f17b` | `AV458-2118a19c86edbf4f48a2` | `fundPlan.publish` |
| FIN-04 | `UNIT515-c43397b787841ff5837e4003` | `AV458-9b205080ea24c3ef7f4c` | `fundPlan.forkRevision` |
| FIN-04 | `UNIT515-f3f81768c66374c5a4c55b50` | `AV458-2e4fa02b393343f46f49` | `fundPlan.matchActual` |
| FIN-04 | `UNIT515-82e10f2e1238ed0ce4099213` | `AV458-25e1a3f6d8e12d73aab0` | `fundPlan.reverseMatch` |
| FIN-04 | `UNIT515-28de034eb34e2e5982899b68` | `AV458-a320028b7b770efa88cf` | `fundPlan.close` |
| FIN-04 | `UNIT515-c58e979f48f9f3ea5dd5929d` | `AV458-ff5e40f82d1d436e1950` | `fundPlan.reopenRemaining` |
| FIN-04 | `UNIT515-037b5d989ac6cec30e343e96` | `AV458-744094d8dc7bb9ca8033` | `fundPlan.withdrawSubmission` |
| FIN-04 | `UNIT515-e4f0e295623c704627d50a88` | `AV458-ba08ceab9eee4da56c65` | `fundPlan.returnForRevision` |
| FIN-04 | `UNIT515-eebc679cd76388be8a794cf0` | `AV458-2dabc31e2cca5ffe6f25` | `fundPlan.revokeUnpublishedApproval` |
| FIN-04 | `UNIT515-2f469afd4696bb1c7d955820` | `AV458-8a8e55785ba8f82084b8` | `fundPlan.cancelDraft` |
| FIN-05 | `UNIT515-2bf9e7c75136684945102a2e` | `AV458-3ba971997b614871eb20` | `cost.calculateDraft` |
| FIN-05 | `UNIT515-bb234b7d0768d9ce71969a13` | `AV458-b14135a1b37c324258be` | `cost.publishApproved` |
| FIN-06 | `UNIT515-521ae6b84e71474535c0910f` | `AV458-45c444164f3dc475e0e9` | `period.close` |
| FIN-06 | `UNIT515-0c7cd5d137490f142add834f` | `AV458-14c9335260350220538d` | `period.reopenApproved` |
| FIN-07 | `UNIT515-46f94fb23cc12913d92f5ebf` | `AV458-78efd109d40dbf9d0c30` | `expense.approvePost` |
| FIN-07 | `UNIT515-ef33daae75e0e1d939ae44f1` | `AV458-fcfc56cc4d7663103114` | `expense.createDraft` |
| FIN-07 | `UNIT515-5ceba0cf24a32f7ad225a40a` | `AV458-03d56ffd132b60a08c0d` | `expense.replaceApproved` |
| FIN-07 | `UNIT515-a07c35c041caad6c014ad00c` | `AV458-55f0e592c3e3e5254809` | `expense.restoreApproved` |
| FIN-07 | `UNIT515-6f8709a7e74546793d047d83` | `AV458-647ee4cdabb73b4fef1c` | `expense.restrict` |
| FIN-07 | `UNIT515-74674f8b60847fd21af12bee` | `AV458-e4bbdf36dae47b9d0492` | `expense.reverseApproved` |
| FIN-07 | `UNIT515-23ccf476bf6a0965c86354e0` | `AV458-5e55ce0fd6dcac95ee33` | `expense.reviseDraft` |
| FIN-07 | `UNIT515-c32ca6787c5919a6009e1d88` | `AV458-b8a33ccf78f57cb0c9d6` | `mold.recordMaintenanceExpense` |

## 冻结状态

本目录是可评审设计附件。全部writer兼容清单、规则发布资格/独立批准、decoder原Schema受准采用、完整实例集合absence和锁后新可见源final仍由主代理统筹闭合。本组不改共享模型、根排序、注册表、公共正文或导航。
