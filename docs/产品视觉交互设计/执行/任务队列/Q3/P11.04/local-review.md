# P11.04局部只读审查

2026-10-27，局部审查子Agent。范围：模块2交接、quality/nonconformanceModel.js、NonconformanceWorkspace.jsx、verify-nonconformance.mjs、P11.04合同审查，以及共用WorkspaceSession的寿命语义。未改代码/原Schema/公共文件/Git，未操作浏览器。下列是修复前实际源码结论，后续由负责人复核关闭；不是独立整波业务验收。

## 必须修复

### 1. 原键查询在离线状态会确认成功

`nonconformanceModel.js:67–70`只检查readAllowed/revoked/notfound，之后直接commit预存在pending中的R。实际执行：normal编制输入→unknown提交→把mode改offline→query；返回pending=null、draftVersion=1与“新稿第1版已保存”，没有等待连接恢复。本页把offline解释为当前离线，不能在该状态下从原查询确认服务结果。应保pending及原key并显示连接不可用；如果该R是已取得的本地可读缓存，须另有明确的“此前已确认原结果”状态与来源，不能从unknown直接靠缓存成功。补离线原键查询后恢复查询的负例。

### 2. “重读当前头”没有实际当前头

`nonconformanceModel.js:46,72`的冲突由mode==='conflict'制造；readHead只把mode改normal，s.head与s.draft.version完全不变。实际执行v1→mode conflict→readHead后仍head=1/draftVersion=1，重新勾选即能修订。现有测试只证按开关拒绝，没证同根CAS对不同当前头拒绝及重新基于实际新头处理。应让本地模拟writer保存独立头/版本原件，冲突时确实给出新头，重读不得覆盖本地未保存编辑；旧版本和另一版本应分开可追。或者明确将此分支列为未实现，不宣称CAS冲突恢复通过。

### 3. 资格与政策对象尚未参与准入

`nonconformanceModel.js:31,49–53`用s.actor字符串区分职责，但没有核sources.qualification的actorId、duty、scopeLot、state，以及sources.policy.allowedActors/state。实际在内存独立编译模型后，把qualification.state改revoked、actorId/scopeLot改错，并把policy.state改retired、allowedActors清空，mode仍normal/ack=true时create依然产生v1。这是合成来源语义的漏核，不是要求真实后端或浏览器安全防篡改。

登记也没有具名registrar资格原件，`responseFor`对所有kind的native137RoleBindings固定hash编制资格；不能拿编制资格声明登记岗绑定。应补每动作自己的具名资格和范围原件，并以当前源的实际内容核准入；负例核actor/范围/状态失配。对sources做浅层Object.freeze并不能替代这些检查。

## 需明确保留的缺口

独立已批T与新稿身份分开是正确的，原失败检验未被改判；但T的批准、校验与依赖目前是代码字面量的短对象（`nonconformanceModel.js:23`），完整原件链尚弱。合同要求独立已有已批T及批准原件，不能只凭approved/passed/complete三个字段或UUID通过。建议把该例的完整固定正文、实际校验输入/结果/摘要、独立审阅责任/决定历史、依赖清单及版本关联作为可查看的具名合成原件；核同一draft/version/digest、审阅者与编制者不同、报告完整性和依赖当前版。否则交付声明应限“已有已批原件外形演示”，登记准入仍待源证据。

WorkspaceSession会在本应用寿命内保留本包独立state；路由回程不天然重置。但刷新/新应用重建不迁移原尝试，这一边界需浏览器实际留证。未发现本包重用归档旧R来伪造新会话事实的代码。当前头/历史UI分别展示；完整B/R及false/null/空映射保留良好，源producer采用缺链也已有合同说明。

## 修复前复现结果

仅Node进程内内存编译，未写代码或修改进程外fixture：

```json
{"case":"offline original query","sameOriginalKey":true,"pending":null,"draftVersion":"1","notice":"新稿第1版已保存；尚未批准，不能用本稿登记。"}
{"case":"readHead","before":{"head":"1","draftVersion":"1"},"after":{"head":"1","draftVersion":"1","mode":"normal"},"issueAfterAck":""}
{"case":"revoked qualifications and retired policy","history":1,"error":"","draftVersion":"1"}
```

修复前现有自测的通过仅说明这些已选正反例，没有覆盖上述实际来源失配与离线查询恢复。请保留此修复前记录，修复后另写复核结论。

## Recheck 1 · 原红保留后的修复复核

负责人修复后只读重读源码并独立Node进程复现，未改代码，未覆盖修复前原记录。

1. **原离线查询红项已修**：query在offline保pending与原键，history不增加；实际复核offlineFixed=true。
2. **原CAS恢复主路径已修**：conflict输入现在创建独立currentHead+1，本地draft和未提交content不改；readHead从同id/current head采用实际版并保headReads。缺currentHead时不能解除冲突。按新路径能基于v2提交v3，保留本地编辑。
3. **原资格红项主路径已修**：具名compiler/registrar资格分开，资格actor/duty/lot/legalEntity/状态/业务日期与IAM/政策当前内容参与准入；绑定选择对应资格。sources已深冻结。独立T新增可查看的draftOriginal/validationOriginal/approvalOriginal/dependencyOriginal，root/version/digest/独立责任检查已加入。它仍是明确独立声明的合成原件，不能冒服务发行/实际生产资格。

### Recheck新增缺陷：unknown查询覆盖并发当前头

UI在pending期间仍允许切换当前条件至conflict。实际步骤：

- 正常新建v1。
- 以unknown提交修订，pending中已预生成v2原R，当前s.head仍1。
- 通过mode field切conflict，独立并发currentHead变v2，描述为“另一个合成编制者已提交的当前头…”。
- query提交原pending R的commit，无条件把head/currentHead覆盖为原unknown修订v2。

两次不同内容写各占v2，并发原头内容被原键查询覆盖。查询可以确认原结果，不能改写已经推进的当前头。建议把“unknown但已写”的writer头推进与界面确认分开，原键查询只确认原结果/历史，保留更新的当前头；或明确限制pending期间不能注入该并发演示，保留组合待验。对应负例应覆盖unknown→并发当前头→查询→当前头仍为较新版本。

实际Node复现输出：

```json
{"beforeQuery":{"head":"2","localVersion":"1","currentHeadDescription":"另一个合成编制者已提交的当前头；原检验失败保留。","pendingVersion":"2","pendingKey":"SYN-Q3-NC-RECHECK-2"}}
{"afterQuery":{"head":"2","localVersion":"2","currentHeadDescription":"样件S-01壁厚0.86 mm，固定标准下限0.90 mm；保留失败原件。","pending":null,"historyKeys":["SYN-Q3-NC-RECHECK-1","SYN-Q3-NC-RECHECK-2"]}}
{"offlineFixed":true}
```

以上是局部合成writer/流程一致性复核，不是完整Schema引擎或整波验收。负责人所报44例正反检查没有覆盖此组合，因此不能据已通过例数关闭此项。

## Recheck 2 · unknown与并发组合修复复核

重读修复后commit/unknown提交/currentHead/readHead路径，并在独立Node内存编译进程实际复现同一组合，未改代码、未覆前两次原红。

组合缺陷在本轮局部复核中已修：unknown已写R v2时独立writer head立即推进到v2、界面本地draft仍v1；随后并发来源推进v3；原键query确认原R v2和历史，独立currentHead v3及其内容保持不变；未重读前即使改回normal仍因head3!=local2拒绝修订；readHead采用v3后完整修订到v4，B中的expectedVersion准确为3。原unknown结果没有伪装成v3，也没有回退writer当前头。

实际复现：

```json
{"stage":"unknown","head":"2","localVersion":"1","pendingVersion":"2"}
{"stage":"concurrent","head":"3","localVersion":"1","currentHeadDescription":"另一个合成编制者已提交的当前头；原检验失败保留。"}
{"stage":"query","head":"3","localVersion":"2","concurrentHeadUnchanged":true,"pending":null,"originalResultVersion":"2"}
{"stage":"revise before read","error":"同根版本冲突；原稿与本地编辑都保留，先读取当前头。","head":"3"}
{"stage":"read and revise","head":"4","localVersion":"4","expectedVersion":"3","error":""}
```

本次只关闭上述已复现的局部模型红项；浏览器实际组合/跨端/现行producer采用与整波仍由负责人按独立证据验收，不扩大结论。

## Recheck 3 · 总负责人独立首跑四红的局部复核

只读读取总负责人原红 `执行/任务队列/总负责人独立审查/Q3/P11.04-independent-first.json`，未修改或覆盖。再次实际读取最新模型及自测，并用单独Node内存编译进程复核四类修复；结果另存 `local-recheck3.json`。

- **确认失效**：实际reducer的edit以及reason/businessDate/actor/mode更改均把ack清为false；编辑后未重新确认不能提交，不增加history。
- **检验强父关系**：仅在内存变体中把源inspection.lotId替换为另一个lot（原文件不动），实际create reducer拒绝，history=0；该变体的approvedOK也拒绝。代码同时检查failed原结论及quarantined父批次状态。
- **校验检查来源**：不相关code、漏sourceId、多sourceId、重复sourceId、重复code均拒绝；不再因三行全passed就接受任意来源。
- **全部证据原件覆盖**：把独立T扩为两证据，并修齐内容/批准/校验全部摘要和相应校验sourceIds，若dependencyOriginal仍只有第一份记录仍拒绝；补齐两份当前完整原件后正例接受；把第二份原件父lot改错再拒绝。该正反配对确认了是完整证据集合检查起效，不是残留摘要差异偶然拒绝。

共14个该复核有限用例通过。本次仅确认这四个已具名局部红项的修复，不覆盖总负责人原红，不替代总负责人独立复跑/浏览器原B/R与全端集成，更不把producer pending或P11.04整波变为已完成。
