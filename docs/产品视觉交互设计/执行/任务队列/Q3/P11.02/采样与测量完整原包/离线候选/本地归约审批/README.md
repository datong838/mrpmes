# 本地归约审批：作者有限运行候选

当前交付见 author-delivery.json。此前 checkpoint.json / API与安全断点.md 是语法检查阶段历史断点，保留原字节；当前已恢复并完成作者有限运行。仅写本目录，未改取消、Root3/O4、原Schema、live或共享。不将这里的受信 hook 投影称作真实 unknown physical target producer/consumer、正式批准、独立审查、浏览器或全41通过。

## 精确接口

`createReconciliationApprovalIssuer({verifyCurrentTarget,verifyHistoricalTarget,readCommittedUse})`：三同步hook必须齐全，无默认或吞错回退。仅受信内部主模块安装函数；UI/客户端任意lambda不是企业权限。

- verifyCurrentTarget(target) 必须返回同一个真实 opaque target，实际核同Root/current attempt/outcomes/proposedFacts/full dependencies/当前读权/资格/时窗/epoch；clone或失效原目标拒。target完整闭合格式见 approvalContracts.json。当前作者测试用 private WeakSet 标记的**测试投影**，明确不提供真实physical品牌。
- verifyHistoricalTarget(target) 返回同一个仍有权读取的历史原件目标；不把原历史头要求成当前可执行头，不从归档重新生owner。
- readCommittedUse({target,bindingId,targetDigest,issuedBinding,issuedBindingDigest,usagePolicyVersion}) 必须读真实Root状态。首次尚未安装须显式 `{status:'not_installed',bindingId,targetDigest}`；已安装须 `{status:'installed',binding,use}`，unused时use=NULL。null/undefined、异常、forbidden、未知status均不能当首次未安装。installed未用binding须与源真实已发行原binding全相等；实际已用则须精准consumed2/use同父delta。

factory 返回：

1. `create(target)` → `{owner,authority,boundary}`，私有opaque owner/authority。
2. `setCurrent(authority,patch)`：受信本地控制接口，仅固定reporter/reviewer、读/issue、scope/purpose/fields/end/time；不能为任意账号自授资格。新具名LOCAL目的/路由/窗口实际匹配S原账号→员工→稳定自然人；旧S.reviewer空duties从未当审批授权。
3. `issue(owner,{key,action,expectedVersion,decision?,comment?},newTarget?)`：createDraft→validate→submit→decide→bind；revise接新的真实opaque目标；revoke/withdraw收回未消费资格。所有草稿/修订/snapshot/report/instance/route/step/binding/local receipts由source writer真实分配；客户端不传未来领域ID。decision只允许decide；新目标只允许revise。currentTarget/current权限先核，键与请求/目标摘要绑定，replay不重发原件，同键改稿不放宽。
4. `readOriginal(owner)` / `verifyOriginal(owner,read)`：完整历史原件与rows/Schema/bytes/raw/local receipts/政策/原身份，WeakMap绑owner/epoch/version；历史读取与当前consume分责。
5. `planUse(owner,target,{at,receiptId,key,expectedVersion})` / `verifyUse(owner,plan,target)`：完整候选，不在私仓提前consume；返回 publicReconciliationApproval、nativeReconciliationApproval（另含真实dependencySnapshot{id,expectedVersion}）、issuedOriginals、bindingBefore/After、use及CAS affectedObject。plan是opaque WeakMap记录，clone/旧epoch/跨target拒。主线最终核后一次同world原子安装，**没有world替换后可能失败的外部写回调**。实际已提交use后源不能私下撤回/改稿来抹去它。

## 准确161与独立责任

approval161.json保存12表完整原列/检查/FK及原模型SHA。draft source command与正式目标command严格不同；draft body Schema与正式目标完整请求Schema不同。报告、依赖snapshot、binding、approval/route/decision须同draft修订/target/command/content/scope。实际report是固定检查器算出，允许记录failed及blocking issues；不是caller passed。binding准确状态枚举active/consumed/revoked/expired，lifecycle_version；本LOCAL一次使用plan active1→consumed2。starts_at≤commit<expires_at及report/snapshot/current scope/CAS均核。

reporter编制，reviewer依新LOCAL目的校验/审批；稳定自然人不能与编制人相同，不要求全员两两不同。new policy保原actors/personRelations/qualifications/readGrant完整输入，声明独立本地用途而非旧qualification已授审批。policy/command/checker/supporting parents是具名LOCAL候选，不冒正式business_rule/contract/checker/algorithm/企业IAM签发。原local_source_received receipt不冒正式161 command_receipt FK；本候选不是全SQL/FK引擎。

目标投影不含未来report/binding/outcome，防摘要自循环。dependencies保完整body/schema及字节、body digest与原contentDigest分列、版本模式/用途。proposedFacts全五成员精确previousOutcome，known physical facts和confirmed身份/原input不可改；consumed/damaged不可再生，原实际时点有序。`old.actors.operatorIdentityState` 是保护分支的实际字段路径。

## 首红与有限证据

- author-checks-01.json：实红，submit的完整Schema拒。通用audit把created_by加进approval_instance/step/route，而准确161这些表无该列。已按原列剥除内部通用审计并加extra列拒绝；修前issuer-first-runtime-submit-red.mjs.source.txt保留。
- author-checks-02.json：实红，known confirmed资料可被重写。guard误读old.operatorIdentityState；实际target在old.actors.operatorIdentityState。已修，原源码issuer-known-identity-red-02.mjs.source.txt保留。
- author-adjacent-01.json：harness误复用改稿前validation key，系统正确拒同键换目标；仅改测试为新校验命令键，未放宽产品。
- 当前author-checks-04：29项；author-adjacent-02：22项，各自起止SHA相同。相邻核withdraw/revision2/旧report不复用/failedreport/过期半开窗/installed use及binding父链/严格数据/同自然人。same-person是受控内存模块variant，只改reviewer person及其匹配关系，源文件不改，普通不同账号不能假独立。

作者测试未调用 actualUnknownOutcomePrefix，未建Root、未用归档/after重建物理事实；没有真实physical target、真正Root readCommittedUse或同world域效果提交。主线下一轮须把actualsource品牌/历史reader/当前consume三hook接合后真实联核，不重复本作者整套、不升级本scope。
