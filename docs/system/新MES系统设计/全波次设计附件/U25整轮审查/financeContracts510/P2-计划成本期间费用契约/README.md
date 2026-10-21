# P2 计划、成本、期间、费用与模具完整契约候选

MEM-0510，基线完整157（911表/14214列/8221 FK/13月载荷）。仅设计附件，不执行数据库、不写产品代码，不改变502选择/151来源或正式AV，不减少426待办；财务54、全根final与七治理尚未整组采用。

## 阅读顺序

1. [服务职责与多状态结果](服务职责与多状态结果510.md)：先看纯B/真实R/私有producer边界和各分支。
2. [28准确完整B/R bundle](28准确入口完整业务与真实结果510.bundle.schema.json)：28 B+28 R+11本地支持，共67定义；支持无外部Schema依赖。
3. [28身份、字段生产者与157映射](28准确身份字段生产者与157模型映射510.json)：准确unit/AV/page、字段分组、157实际列pointer、真实producer、390原服务职责位置、来源阅读与多状态。
4. [相对503/root509逐字段差异](旧503与root509逐字段差异510.json)：精确增删改，包括required/条件分支；计划14逐值保root509，其他14改510版本。
5. [实际阅读范围](来源与实际阅读范围510.json)与[有限自审](有限Schema与边界自审510.json)：阅读与结构核查分别记录；不把指纹当读完或业务验收。[合成样例](合成结构样例510.json)只供结构说明，UUID均无业务身份。

## 关键差异

- FIN02/FIN06四身份不合并。sourceWatermark=非负BIGINT字符串含0；真实fence/根版本为正字符串；maxUses/blockerCount/revisionNo保持整数。
- 计划14以root509统一64管理码覆盖候选为准，净匹配4位、预测/关闭6位，同币、当前头及真实逐行事件，原allocation不搬版；一个canonical receipt。
- 成本denominatorDefinition补businessRuleRevisionId用于真实规则FK，文档id仍是具名原件；contextId物理context与context文档分开。具名DocRef加documentRole解释准确职责，不重写历史文档正文。
- 费用post R改lifecycleControl.version为真实结果并加expenseVersion；四生命周期R明确committedVersion为expense版本，另列lifecycleVersion。post行映射补formalSubjectId/formalEntityKind，真实主体和实体UUID不混用，技术行键128并列出上游通用2000键准入需要同步的职责。
- 模具三分支保留；set_basis不要求费用ID。成本五源、六类费用claim实际处置、原冻结上下文与当日head比较分别由固定服务负责，不能让调用者勾选未来proof。

## 精确范围

|unit|AV|page|命令|
|---|---|---|---|
|UNIT515-b5f4fe22a06a973d4efb4959|AV458-c80d81afc26b0406c71c|FIN-02|period.close|
|UNIT515-94807104ad61e98487074bf5|AV458-5735782dfc2d54bb495e|FIN-02|period.reopenApproved|
|UNIT515-354c05ae98a03b5bdf24a745|AV458-8246b933907f3b1a8c1e|FIN-04|fundPlan.createDraft|
|UNIT515-e6b8821a42ee247aceddd504|AV458-2f6cf53a0c004d2b8c79|FIN-04|fundPlan.reviseDraft|
|UNIT515-55811410182a07866ca2902c|AV458-5e16e2e466aca5de9518|FIN-04|fundPlan.submit|
|UNIT515-31c38f537db8f62dbe544dc7|AV458-44f214bc796f22d83731|FIN-04|fundPlan.approve|
|UNIT515-d3600e507f872d68eb87f17b|AV458-2118a19c86edbf4f48a2|FIN-04|fundPlan.publish|
|UNIT515-c43397b787841ff5837e4003|AV458-9b205080ea24c3ef7f4c|FIN-04|fundPlan.forkRevision|
|UNIT515-f3f81768c66374c5a4c55b50|AV458-2e4fa02b393343f46f49|FIN-04|fundPlan.matchActual|
|UNIT515-82e10f2e1238ed0ce4099213|AV458-25e1a3f6d8e12d73aab0|FIN-04|fundPlan.reverseMatch|
|UNIT515-28de034eb34e2e5982899b68|AV458-a320028b7b770efa88cf|FIN-04|fundPlan.close|
|UNIT515-c58e979f48f9f3ea5dd5929d|AV458-ff5e40f82d1d436e1950|FIN-04|fundPlan.reopenRemaining|
|UNIT515-037b5d989ac6cec30e343e96|AV458-744094d8dc7bb9ca8033|FIN-04|fundPlan.withdrawSubmission|
|UNIT515-e4f0e295623c704627d50a88|AV458-ba08ceab9eee4da56c65|FIN-04|fundPlan.returnForRevision|
|UNIT515-eebc679cd76388be8a794cf0|AV458-2dabc31e2cca5ffe6f25|FIN-04|fundPlan.revokeUnpublishedApproval|
|UNIT515-2f469afd4696bb1c7d955820|AV458-8a8e55785ba8f82084b8|FIN-04|fundPlan.cancelDraft|
|UNIT515-2bf9e7c75136684945102a2e|AV458-3ba971997b614871eb20|FIN-05|cost.calculateDraft|
|UNIT515-bb234b7d0768d9ce71969a13|AV458-b14135a1b37c324258be|FIN-05|cost.publishApproved|
|UNIT515-521ae6b84e71474535c0910f|AV458-45c444164f3dc475e0e9|FIN-06|period.close|
|UNIT515-0c7cd5d137490f142add834f|AV458-14c9335260350220538d|FIN-06|period.reopenApproved|
|UNIT515-46f94fb23cc12913d92f5ebf|AV458-78efd109d40dbf9d0c30|FIN-07|expense.approvePost|
|UNIT515-ef33daae75e0e1d939ae44f1|AV458-fcfc56cc4d7663103114|FIN-07|expense.createDraft|
|UNIT515-5ceba0cf24a32f7ad225a40a|AV458-03d56ffd132b60a08c0d|FIN-07|expense.replaceApproved|
|UNIT515-a07c35c041caad6c014ad00c|AV458-55f0e592c3e3e5254809|FIN-07|expense.restoreApproved|
|UNIT515-6f8709a7e74546793d047d83|AV458-647ee4cdabb73b4fef1c|FIN-07|expense.restrict|
|UNIT515-74674f8b60847fd21af12bee|AV458-e4bbdf36dae47b9d0492|FIN-07|expense.reverseApproved|
|UNIT515-23ccf476bf6a0965c86354e0|AV458-5e55ce0fd6dcac95ee33|FIN-07|expense.reviseDraft|
|UNIT515-c32ca6787c5919a6009e1d88|AV458-b8a33ccf78f57cb0c9d6|FIN-07|mold.recordMaintenanceExpense|

## 有限自审范围

当前报告核2325项，126个合成Schema正反例（含56完整B/R正例），另63个BIGINT编码边界及6个算术示意。显式启用FormatChecker并实际拒非法日期、时区、末尾换行及溢出。未运行SQL/DDL、真实算法、锁、权限或企业案例；const不是批准或真实来源完整证明。

本组所有写入仅限此P2目录。共享主文、记忆、选择、模型、导航及最终采用由主代理统一处理。
