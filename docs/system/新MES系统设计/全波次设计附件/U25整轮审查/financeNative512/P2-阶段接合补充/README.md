# P2阶段接合补充：写前FinalRecheck与写后SourceUsed

确认原封定附件有一处真实语义接合缺陷：28映射中 `sevenGovernance.final_recheck` 指向 `Used-AV`，而Used要求 actualReceiptId、frozenActualResult、actualDomainWriteSet。这是写后实际档，不能作为写前最终准入。原FinalCapture虽有锁后source形状，但只是来源，不是完整写前判定。

本目录覆盖这28处映射和相关阶段消费说明。原9文件保持原样；不改原纯B/R、95查询、159模型、共享根、注册表、记忆或导航，没有执行数据库。

阅读顺序：

1. 《写前锁内判定与写后实际档消费边界512.md》明确流程及真实剩余。
2. 《28身份七治理与提交前后阶段覆盖512.json》逐unit/AV/page列旧错误pointer、正确七治理、raw source、writer唯一消费接口及提交后结果接口。
3. 《28准确写前FinalRecheck写后Used覆盖512.bundle.schema.json》是自包含覆盖候选，保原1014定义，新增171个阶段定义，共1185；当前161根定义与主代理158根字典逐值一致。
4. 《161根克隆指纹模式与原文复核512.json》记录根原件SHA、161项逐值比较、实际阅读范围及原9文件封定SHA。
5. 《阶段接合有限正反例512.json》和《阶段接合合成例值512.json》记录有限检查，不能代替真实writer/锁/事务验收。

`final_recheck` 现在指写前 `FinalRecheck-AV`；正式writer只消费其成功分支 `AdmittedFinalRecheck-AV`。写后 `PostWriteUsed-AV` 和确认提交后的 `CommittedUsed-AV` 另列消费通道，没有新增第八项治理，也不能反向授权写入。

## 原28准确身份覆盖

| 页面 | unit | AV | 命令 |
|---|---|---|---|
|FIN-02|`UNIT515-b5f4fe22a06a973d4efb4959`|`AV458-c80d81afc26b0406c71c`|`period.close`|
|FIN-02|`UNIT515-94807104ad61e98487074bf5`|`AV458-5735782dfc2d54bb495e`|`period.reopenApproved`|
|FIN-04|`UNIT515-354c05ae98a03b5bdf24a745`|`AV458-8246b933907f3b1a8c1e`|`fundPlan.createDraft`|
|FIN-04|`UNIT515-e6b8821a42ee247aceddd504`|`AV458-2f6cf53a0c004d2b8c79`|`fundPlan.reviseDraft`|
|FIN-04|`UNIT515-55811410182a07866ca2902c`|`AV458-5e16e2e466aca5de9518`|`fundPlan.submit`|
|FIN-04|`UNIT515-31c38f537db8f62dbe544dc7`|`AV458-44f214bc796f22d83731`|`fundPlan.approve`|
|FIN-04|`UNIT515-d3600e507f872d68eb87f17b`|`AV458-2118a19c86edbf4f48a2`|`fundPlan.publish`|
|FIN-04|`UNIT515-c43397b787841ff5837e4003`|`AV458-9b205080ea24c3ef7f4c`|`fundPlan.forkRevision`|
|FIN-04|`UNIT515-f3f81768c66374c5a4c55b50`|`AV458-2e4fa02b393343f46f49`|`fundPlan.matchActual`|
|FIN-04|`UNIT515-82e10f2e1238ed0ce4099213`|`AV458-25e1a3f6d8e12d73aab0`|`fundPlan.reverseMatch`|
|FIN-04|`UNIT515-28de034eb34e2e5982899b68`|`AV458-a320028b7b770efa88cf`|`fundPlan.close`|
|FIN-04|`UNIT515-c58e979f48f9f3ea5dd5929d`|`AV458-ff5e40f82d1d436e1950`|`fundPlan.reopenRemaining`|
|FIN-04|`UNIT515-037b5d989ac6cec30e343e96`|`AV458-744094d8dc7bb9ca8033`|`fundPlan.withdrawSubmission`|
|FIN-04|`UNIT515-e4f0e295623c704627d50a88`|`AV458-ba08ceab9eee4da56c65`|`fundPlan.returnForRevision`|
|FIN-04|`UNIT515-eebc679cd76388be8a794cf0`|`AV458-2dabc31e2cca5ffe6f25`|`fundPlan.revokeUnpublishedApproval`|
|FIN-04|`UNIT515-2f469afd4696bb1c7d955820`|`AV458-8a8e55785ba8f82084b8`|`fundPlan.cancelDraft`|
|FIN-05|`UNIT515-2bf9e7c75136684945102a2e`|`AV458-3ba971997b614871eb20`|`cost.calculateDraft`|
|FIN-05|`UNIT515-bb234b7d0768d9ce71969a13`|`AV458-b14135a1b37c324258be`|`cost.publishApproved`|
|FIN-06|`UNIT515-521ae6b84e71474535c0910f`|`AV458-45c444164f3dc475e0e9`|`period.close`|
|FIN-06|`UNIT515-0c7cd5d137490f142add834f`|`AV458-14c9335260350220538d`|`period.reopenApproved`|
|FIN-07|`UNIT515-46f94fb23cc12913d92f5ebf`|`AV458-78efd109d40dbf9d0c30`|`expense.approvePost`|
|FIN-07|`UNIT515-ef33daae75e0e1d939ae44f1`|`AV458-fcfc56cc4d7663103114`|`expense.createDraft`|
|FIN-07|`UNIT515-5ceba0cf24a32f7ad225a40a`|`AV458-03d56ffd132b60a08c0d`|`expense.replaceApproved`|
|FIN-07|`UNIT515-a07c35c041caad6c014ad00c`|`AV458-55f0e592c3e3e5254809`|`expense.restoreApproved`|
|FIN-07|`UNIT515-6f8709a7e74546793d047d83`|`AV458-647ee4cdabb73b4fef1c`|`expense.restrict`|
|FIN-07|`UNIT515-74674f8b60847fd21af12bee`|`AV458-e4bbdf36dae47b9d0492`|`expense.reverseApproved`|
|FIN-07|`UNIT515-23ccf476bf6a0965c86354e0`|`AV458-5e55ce0fd6dcac95ee33`|`expense.reviseDraft`|
|FIN-07|`UNIT515-c32ca6787c5919a6009e1d88`|`AV458-b8a33ccf78f57cb0c9d6`|`mold.recordMaintenanceExpense`|

当前有限检查965项，965项符合预期，0项不符合。仅离线Schema/结构及指定跨值反例；全部writer/缺行/原Schema与实际事务采用仍未完成，426待办不减。
