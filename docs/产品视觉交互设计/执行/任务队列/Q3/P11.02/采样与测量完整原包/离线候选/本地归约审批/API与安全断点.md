# 归约审批来源候选：安全断点

收到主线停止新增归约要求后保存本断点。未启动实际 unknown prefix、审批命令测试或归约集成，无活动长进程。只生成候选代码/Schema并通过 Node --check，**不声称状态机、批准签发、实际consumer、原子事务或浏览器已通过**。当前精确SHA/依赖见 checkpoint.json；恢复后先作者有限反例，再由主线独审整合。

## 现有候选接口

`createReconciliationApprovalIssuer({verifyCurrentTarget, verifyHistoricalTarget, readCommittedUse})` 为受信内部 factory。三函数都必传、同步、无默认；不能让 UI 提供任意 lambda 将客户端 JSON 变权限。

- `verifyCurrentTarget(target)`：必须返回同一个真实 opaque target。供方应实际验证同 Root 的当前 attempt/control/outcomes/source/权限/epoch，禁止 clone/跨root/旧head/响应pending。当前物理归约 producer 尚未实施，本候选未替它提供品牌。
- `verifyHistoricalTarget(target)`：同一真实历史原件对象，验证原来源可读和同私有Root出生/原首报事实，不能强迫旧历史头是当前可执行头。原件撤读必须拒。
- `readCommittedUse({target,bindingId,targetDigest,issuedBinding,issuedBindingDigest,usagePolicyVersion})`：必须真实查询同 Root 已提交状态。首次未安装仅返回显式 `{status:'not_installed',bindingId,targetDigest}`；已安装返回 `{status:'installed',binding,use}`。null/undefined、错误或缺读权均不得当首次未安装。不得由客户端传布尔状态充读取结果。

factory 返回 `create / setCurrent / issue / readOriginal / verifyOriginal / planUse / verifyUse / contracts`。

`create(target)` → `{owner,authority,boundary}`；owner/authority 私有 WeakMap，仅本 factory 可用。`setCurrent(authority,patch)` 是受信本地控制入口，仅选固定 reporter/reviewer 或撤权/时间/用途/scope/端/字段；不是企业 IAM 授权。编制与审批使用 S 中真实账号→员工→稳定自然人关系，同时另声明新的 LOCAL purpose grants。S.reviewer 原空 duties 不当已授资格。

`issue(owner,{key,action,expectedVersion,decision?,comment?},newTarget?)`：显式 createDraft→validate→submit→decide→bind；revise 接新的真实 opaque target；revoke 为绑定撤回。改键/同键改正文、访问器、旧版、跨target、错状态均计划拒。所有 draft/revision/snapshot/report/route/approval/binding/receipt IDs 由 source writer 分配；caller 不提供未来 domain IDs。

`readOriginal/verifyOriginal` 是历史原件 reader，与当前 consume 分责。`planUse(owner,target,{at,receiptId,key,expectedVersion})` / `verifyUse(owner,plan,target)` 输出完整原件、publicReconciliationApproval、nativeReconciliationApproval（含真实 dependencySnapshot id/expectedVersion）、bindingBefore/After、use 与CAS affectedObject。plan 和 proof 为私有 WeakMap，不接受普通clone。**plan不改 issuer私仓为 consumed，不在 producer/await 前提前消费，不设计 world替换后的失败回调。**主线应在最终无await核后，同 world 一次安装实际 binding2/use 与领域/receipt/outbox；下一次现态只来自 readCommittedUse。

## 目标投影约定（尚待主线实际producer对齐）

approvalContracts.json 的 target 是闭合 `LOCAL.QLT02.reconciliation-target.1`：targetId、scope、birthKey/outcomeKey、observedAt/expiresAt、compiler、原 unknown attempt/control/formalSubject/execution、五 current members、完整 currentOutcomes、完整 proposedFacts、dependencies、command。不含未来 report/binding/newOutcome IDs，避免审批摘要循环。

dependencies 保 full body/bodyBytes/schema/schemaBytes，`digest` 是完整 body 规范字节摘要，`contentDigest` 是原对象内容/角色摘要（可能不同于带审计列 raw 的全字节摘要）；当前 outcome 的 contentDigest 对其原内容，不能拿 hash(raw) 混替。每条 mutable/immutable 版本模式独立；current_attempt/current_piece/current_outcome、original_report/original_piece、独立reconciliation_evidence、identity/policy/method/handling 用途必须齐。

command 保存精确原 selected592 reconcile logical Schema、bytes/digest、实际命令登记 body/bytes/digest 与两个真实ID。原草稿创建/修改 sourceCommandRevision 与正式目标 commandRevision 明确分开；draft body Schema 与正式请求 targetSchema 也分开。目标来自受信真实producer，而不是“任意内容+passed”自证。

## 161 与本地边界

approval161.json 保12张表全文/原 CHECK/FK。binding 精确枚举 active/consumed/revoked/expired，生命周期 lifecycle_version；本 LOCAL 一次使用候选 active1→consumed2 是已有列/状态，不是新发明正式枚举。starts_at≤commit<expires_at，以及报告/快照父链、完整成员、当前 scope/CAS、passed 与自然人独立均需真实验证。

代码已生成12表全列 raw candidate（JSONB raw传原serializedJson）及原字段Schema、逐阶段完整 typed/bodyBytes/local receipt/Schema登记快照。它不是全 SQL CHECK/FK 引擎；本地 source receipt 不冒161 command_receipt；source-command/checker/route-policy 父记录是具名LOCAL supporting records，不冒正式contract/business_rule/algorithm签发采用。完整真正父角色与实际目标brand仍待恢复后的主线对齐及有限运行核查，不能以当前语法检查将其记为已准批准。

旧取消作者40首证不改。根指出取消不应额外生成五 outcome，故旧“5 not_started rows”作者断言保作历史候选事实，不再当正确语义验收。本包未因该旧断言启动任何新实例。
