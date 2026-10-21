# P2 计划、成本、期间、费用与模具来源事务候选

MEM-0511，纯方案。完整158与510完整B/R只读；原28准确unit/AV/page不变。仅写此P2目录，不编产品程序、不运行SQL/DDL、不注册AV，不改变151来源/502选择、426原余或财务54状态。

## 阅读顺序

1. [业务来源、七治理与事务说明](来源生产治理与事务职责511.md)：五族真实读取顺序、具体守卫与恢复。
2. [28精确来源七治理与事务目录](28精确来源七治理与事务目录511.json)：每入口准确B/R、required/条件query、七治理消费、真实根候选、缺行/final/原key。
3. [固定谓词及158实际字段](固定来源谓词与158实际字段目录511.json)：95条固定选择设计、88表明示字段/类型/NULL/完整PK；5套具名集合展开程序；另3个专用原key恢复读取，不混business_preflight。
4. [相对504变化与真实未决](相对504差异与真实未决511.json)、[原文pins与阅读范围](原文指纹与实际阅读范围511.json)、[有限结构与反例核查](有限结构与反例核查511.json)。

本目录中的predicate是固定选择设计IR，不是已编译SQL。可信集合参数须来自具名seed/原typed档案/受准规则，而非调用方SQL或任意ID列表。明示current/原已提交history/条件分支和捕获阶段；相同表里的未来输出不因名字相同就进入本次source。列真实、依赖明确仍不等真实collector已完成。

## 本轮补全重点

- 计划真实head、全修订原line/source、同款跨plan原match/reverse、逐原close净reopen；预测6/实际4同币，原allocation不搬版。新control/availability不是132旧根交集即自动已注册。
- 成本五源：材料原use/用途更正与估值、人工共享/反向与真实分钟、能源line_source深链、委外真实receipt pricing、费用/模具/期初原经济根。当前head与原冻结context分开，不按历史版本相加。
- 六费用claim逐类真实处置与双根；restrict只禁新用途并保历史，不误要求先清零。承接root511具体单费用producer expense.main，每修订新真实line，无费用B行键输入。其它域键不擅改。
- FIN02/FIN06四准确身份保留；真fence正版本、水位允许0与缺行不同；原precheck仅历史，本次precheck在raw后生成；受限重开按原closed run/命令/subject/时窗/次数/报告定义。
- 规则binding从受准command manifest真实definition/kind取完整revision/binding，投影全部scope/purpose/优先/窗/覆盖列，按matching_date_basis及受准NULL/冲突比较器判胜出，不能只查B选中的policy。
- 新158 billing_source的allowance原immutable receipt与八可变来源snapshot正版本区分，不能造1；同九源strong-parent/NULL边界保留。

## 精确入口目录

|required指本入口骨干query，其余按真实条件升级required或有据NA，不表示可以随意省略。|
|---|

|unit|AV|页面|命令|骨干query数|
|---|---|---|---|---|
|UNIT515-b5f4fe22a06a973d4efb4959|AV458-c80d81afc26b0406c71c|FIN-02|period.close|17|
|UNIT515-94807104ad61e98487074bf5|AV458-5735782dfc2d54bb495e|FIN-02|period.reopenApproved|19|
|UNIT515-354c05ae98a03b5bdf24a745|AV458-8246b933907f3b1a8c1e|FIN-04|fundPlan.createDraft|5|
|UNIT515-e6b8821a42ee247aceddd504|AV458-2f6cf53a0c004d2b8c79|FIN-04|fundPlan.reviseDraft|13|
|UNIT515-55811410182a07866ca2902c|AV458-5e16e2e466aca5de9518|FIN-04|fundPlan.submit|13|
|UNIT515-31c38f537db8f62dbe544dc7|AV458-44f214bc796f22d83731|FIN-04|fundPlan.approve|15|
|UNIT515-d3600e507f872d68eb87f17b|AV458-2118a19c86edbf4f48a2|FIN-04|fundPlan.publish|17|
|UNIT515-c43397b787841ff5837e4003|AV458-9b205080ea24c3ef7f4c|FIN-04|fundPlan.forkRevision|17|
|UNIT515-f3f81768c66374c5a4c55b50|AV458-2e4fa02b393343f46f49|FIN-04|fundPlan.matchActual|16|
|UNIT515-82e10f2e1238ed0ce4099213|AV458-25e1a3f6d8e12d73aab0|FIN-04|fundPlan.reverseMatch|16|
|UNIT515-28de034eb34e2e5982899b68|AV458-a320028b7b770efa88cf|FIN-04|fundPlan.close|16|
|UNIT515-c58e979f48f9f3ea5dd5929d|AV458-ff5e40f82d1d436e1950|FIN-04|fundPlan.reopenRemaining|16|
|UNIT515-037b5d989ac6cec30e343e96|AV458-744094d8dc7bb9ca8033|FIN-04|fundPlan.withdrawSubmission|16|
|UNIT515-e4f0e295623c704627d50a88|AV458-ba08ceab9eee4da56c65|FIN-04|fundPlan.returnForRevision|16|
|UNIT515-eebc679cd76388be8a794cf0|AV458-2dabc31e2cca5ffe6f25|FIN-04|fundPlan.revokeUnpublishedApproval|16|
|UNIT515-2f469afd4696bb1c7d955820|AV458-8a8e55785ba8f82084b8|FIN-04|fundPlan.cancelDraft|16|
|UNIT515-2bf9e7c75136684945102a2e|AV458-3ba971997b614871eb20|FIN-05|cost.calculateDraft|34|
|UNIT515-bb234b7d0768d9ce71969a13|AV458-b14135a1b37c324258be|FIN-05|cost.publishApproved|13|
|UNIT515-521ae6b84e71474535c0910f|AV458-45c444164f3dc475e0e9|FIN-06|period.close|17|
|UNIT515-0c7cd5d137490f142add834f|AV458-14c9335260350220538d|FIN-06|period.reopenApproved|19|
|UNIT515-46f94fb23cc12913d92f5ebf|AV458-78efd109d40dbf9d0c30|FIN-07|expense.approvePost|15|
|UNIT515-ef33daae75e0e1d939ae44f1|AV458-fcfc56cc4d7663103114|FIN-07|expense.createDraft|4|
|UNIT515-5ceba0cf24a32f7ad225a40a|AV458-03d56ffd132b60a08c0d|FIN-07|expense.replaceApproved|9|
|UNIT515-a07c35c041caad6c014ad00c|AV458-55f0e592c3e3e5254809|FIN-07|expense.restoreApproved|9|
|UNIT515-6f8709a7e74546793d047d83|AV458-647ee4cdabb73b4fef1c|FIN-07|expense.restrict|7|
|UNIT515-74674f8b60847fd21af12bee|AV458-e4bbdf36dae47b9d0492|FIN-07|expense.reverseApproved|9|
|UNIT515-23ccf476bf6a0965c86354e0|AV458-5e55ce0fd6dcac95ee33|FIN-07|expense.reviseDraft|8|
|UNIT515-c32ca6787c5919a6009e1d88|AV458-b8a33ccf78f57cb0c9d6|FIN-07|mold.recordMaintenanceExpense|6|

## 自审与真实剩余

有限结构核1985项，35个明确设计反例，核字段/type/NULL/PK、predicate物理名、28身份、query/set引用和七角色。反例是静态设计预期，不冒执行了SQL/collector/并发/真实企业公式。

3项采用依赖保留：158 typed来源/原件decoder与精确集合编译；新增finance根及全部writer/final注册；历史原Schema/原key恢复联编。它们是本方案内部准确采用工作，不据此向用户索取新资料，也不把既有资料未联编说成企业资料不足。54/426不扣，主代理统一共享文件/记忆/导航。
