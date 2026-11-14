# 五角色扩展：原子接合独立复核01

仅本新目录写证据。原两轮首红/修后记录、作者代码/原registry/live均只读。此轮按职责只审私有execution capsule与新增draft/definition两仓的原子接合、known/unknown恢复；准确角色内容及政策语义由contracts Agent独审，不用本21项代替。

## 截点与证据完整性

首次冻结：unit `0cbb404df3a0d960c073890a9df2d458cb0a5c42467ffd4e6dac20c1e5a01771`；packet `1650ee2bf4e19ec9c6ed8b7d5955948e42670efcdd6bbbdf9d4a38e6cd6122fc`；execution `aa189140de1d6ad739bc3a7593d210634f43be4c5945fb0ee04d36c4d25aa524`；materializer仍f77。7主文件原bytes与只改import的snapshot保存，递归21个静态import源SHA保source-start-pins。

本轮21项运行期间，live作者unit更新为 `675ed3d78457356f1c3bbb07271ddb28234a2b066b42a5ff5f94dca06d2c75d9`，因此first结果的allImportsUnchanged=false如实保留；其余20源SHA同。实际运行的是已冻结0cbb副本，不把675更新冒首轮运行。已diff确认675仅committedPacket回填实际active commandDefinition和实际committed documents；没有改本轮原子分支。另冻675及其6主依赖，针对该差异做3项复核，起止全同，未重跑无变化31旧例。

`traced/`在snapshot上只加计数器及独立观察器：实际prepare成功、native invoke通过一次性守卫、read capsule通过守卫各+1；controller观察两新增仓实际值。它不改任何写入、准入、返回业务字段或流程。原bytes/运行副本/追踪版各自SHA分列，不混原版。

`after-store-fault/`是明确标注的受控反例，仅在next.intentDrafts/commandDefinitions均已写后、world替换前同步抛一次异常。用于验证已经填入临时仓也不会漏到正式world，不当作者运行入口；原十表fault案例仍真实运行原逻辑。

## 21项冻结轮实际结果

`atomic-five-role-first-results.json` **21/21**；实际角色/库/trace证据保 `atomic-five-role-actual-evidence.json`。

- 正常world：34领域行、10文档、15Schema、intentDrafts 1、commandDefinitions 1，archive/receipt/snapshot/command/outbox原单元一起出现。实际controller观察definition.state=active_local、transactionId等packet.localCommit，draft id与transport.intentRef、definition id与privateExecution.selectedCommandRevisionId对应。每份实际已登记source保原incoming层，不重签旧原件。
- 十个表分别故障：worldRevision0，所有tables/commands/docs/schemas/archive/receipt/snapshot/outbox及两新增仓均0，eventSequence0，history无确认。实际prepare/native/read-capsule各1已经完成，但其内容未入world，失败不留下“已发Schema/已冻draft”的半包。
- 增加next两仓都已填后的真实同步失败：正式world仍全0；新event原流程重试成功，恰一次command、两新增仓各1、eventSequence1。没有把失败时私有context的计算当成已提交domain或已登记command。
- 实际first-await挂起时已完成prepare/native/read-capsule；撤读再恢复、端切换再回、CAS1→2→1、原因编辑再回均使原确认失效，全部world仓0。不能因为最终字段相同沿用旧epoch提交。
- 相同event并发两次、不同event重入：实测prepare/native/read-capsule各1，最终command/draft/definition各1。相同private context一次性守卫实际生效，无第二个native端点或第二world提交。
- 同步throw null/字符串时，失败稳定返回非空error；全部旧仓/两新增仓0，未回归上一轮异常归约首红。
- lost时world真实已有34/10/15及两新仓，但公开history空、aggregate=null，只pending key/requestDigest。公开view中无privateExecution/transportBytes/intentDraft，raw原件APIunknown；notfound保原key，撤读后旧state rawreader仍forbidden。恢复同owner/query才看到同key实际transport/privateExecution和R，trace仍各1，无重新native。伪history/aggregate/privateExecution公开字段不能开读；clone/别owner也不能恢复。

计数证明的是prepare、实际native invocation、capsule读取各一次。packet为抵御candidate片段变造，仍有一次**纯materializer重算比对**；故不能称字面materializer函数仅调用一次。它没有重复native调用/领域副作用或world提交。若后续目标要求移除这一纯重算，应另以不可变私有candidate快照守卫替代，不可直接删防线。

## 675针对复核

`current-commit-metadata-results.json` **3/3**，675及6主依赖起止SHA全同：

1. known原包commandDefinition为实际active_local，有正确transactionId/activatedAt；10份document都有实际committedInWorkUnit，15Schema active。
2. lost仍在query前不露升级后的commandDefinition/documents/privateExecution/transport，原key确认后返回一致实际metadata；command仍一条。
3. 675真实await撤权/恢复继续阻旧capsule，所有world旧仓与新增仓仍0。

这3项仅覆盖已diff的归档metadata变更及其known/unknown/等待路径，未偷称675重新跑完21或旧31。其他作者后续browser host变更不在本轮冻结import执行图。

## 本轮结论

所测新增两仓/opaque execution接合、全仓回滚、一次native及known/unknown在固定截点未发现新增未修原子红。没有混入五角色正文的准入结论、真实SQL/641/native/global资格、持久化/进程恢复、六端UI或41整体验收。本地archive provider仍明确非641，原global flags保持false；长期目标未完成的剩余不因本报告关闭。
