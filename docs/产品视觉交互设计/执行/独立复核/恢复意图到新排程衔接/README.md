# 恢复意图到新排程：只读衔接核查

结论：业务与161关系可支持“原关闭恢复5支→新冻结/仿真→同一恢复意图拆3＋2正式采纳→读取两项真实新安排→现场核条件后登记实际开始”。现有各独立原型不能直接串成该链：PLN02固定1240千克三任务、PLN03独立100支三工序和SHOP01固定原派工都不是PLN04的恢复原件。根可增加一个受控的本地连续案例台账及接收适配，不必等真实后端；不能仅改别名、复用旧批准或往原R添未来ID。

本次仅在本目录写研究资料，未改共享状态、App或任何业务域；未做浏览器、Git、导航或真实业务。PLN04由本子agent制作，此处回源重核属于技术对照，最终独立审阅仍由根负责，不宣称自己独立验收自己的稿。

## 选择同一条来源

选现有PLN04 `reopen` 任务：原作业 `DEMO-ASSIGNMENT-reopen`，工序 `DEMO-WORK-CG60`，单位 `DEMO-UOM-PIECE`（支），原发布 `DEMO-OLD-RELEASE-reopen`。原计划100/实际完成40/累计关闭20/移出10，旧余量30。原关闭额20此前已恢复5，本次批准再恢复5；原关闭容量第4版→第5版，累计恢复5→10，不是把原关闭20减为15，也不把旧余量30加为35。此前独立恢复意图5/已用3仍保留，与本次新意图5/已用0分列。

本任务已保存的独立批准、作用快照必须与同一个reopen任务的业务日、原因、原范围、当前原关闭容量、数量和摘要绑定；不能改成别的close任务后借用。若另选reopenSplit，同原关闭3＋2须先归一成一个line5，且必须使用reopenSplit自己的原件/批准；两任务不是可合并的同案历史。

## 每一环的真实输入与输出

|环节|必须取得的原物/版/量|本次效力与真实结果位置|下环怎么接|
|---|---|---|---|
|作用捕获/恢复|ready且purpose=reopen的actionSnapshot、原closed item/capacity第4版、真实同单位恢复5、根reopen批准|reopen主结果只有reopenId/actionSnapshotId/intentCount/capacityCount；完整当前R主结果路径`/result/nativeResult/nativeResult/nativeResponse/result`|按writer保存的实际line与capacity读，不从count推ID|
|新freezeInputs|真实工序及版本、全部资源版本/日历/能力、完整任务来源与当时闭包；reopenIntents=[真实lineId+真实capacity.id/expectedVersion=1]|新inputSnapshotId/inputDigest/截点/到期/state/count；同上nativeResponse/result路径。冻结不是额度预留，不需假正式派工批准|从真实input_reopen、input_task等归档读求解输入，完整才ready|
|新simulate|刚产生的inputSnapshotId/inputDigest及固定seed；算法属于冻结输入|simulationId/candidateRevisionId/state/terminationCode/candidateCount/blockerCount；同上路径。可行不等正式安排|读实际候选3和2；两个候选都引用同一input_reopen/line/工序/单位|
|新schedule.release|候选原修订+真实版本、同simulation/input、选定两个原candidate IDs、当前物料/开工政策及cutover；新的准确独立release批准|主结果在`/result/nativeResult/nativeResult/baseResult/result`，只有releaseId/发布版/安排与预约预留计数等和customerEligibility，不返回所有assignment IDs；质量/材料附属结果另保|用实际release writer产出的release_item→assignment/resource/material/booking关系读，不拼DEMO-ASG别名|
|PLN03读取|真实新assignment为根，原release_item/candidate/input/reopen谱系可审；当前asOf/读取范围/readerBinding|0正式动作；8字段及关联读取完整性/权限结果，不能发布或开工|仅交受权来源定位及下一责任；字段受限不泄漏真实个人与原件|
|SHOP01实际开始|同新assignmentRef和当前版本、真实全部计划资源片、当前actualStates及原版本、实际员工、真实startedAt/政策/证据、首次阶段完整资源集合|startExecution结果executionId/executionVersion/assignmentId/createdHoldCount/phaseId/customerEligibility，主结果同nativeResponse/result路径|形成真实执行/占用/阶段；不是报工、清机或机器指令|

10个相关准确身份（PLN04四个、PLN02三个、SHOP01三个）的Unit/AV、516采用→515职责、B/R、结果路径、任职时态与实际表位置见`准确动作表与模型读取定位.json`。PLN03零动作是只读职责，不补“接受派工”正式命令。页面中“接责/接收查看”可作为本地阅读交接状态；真正MES效力只能沿当前已有start/phase/finish身份，不能另造production.accept。

## 原R不能变成明细接口

161已有闭合存储关系：tables/468 schedule_reopen→469 line（reopen_id）→470 capacity（reopen_line_id唯一）；474 input_reopen保存实际line/capacity/捕获版本/量/used/available；437 candidate双恢复指针；444 release_item；471 consumption保存实际来源、release item、候选及容量before/after版本。这是合法明细来源，不是已有公开查询接口的证明。

当前511 PLN04只有以schedule_remaining_balance为根的两个关联分支，恢复分支`REL461-c719c48f966f4f3620d4`返回capacity.quantity/used_qty及sourceIdentity。**未返回line.reopen_id、capacity.reopen_line_id或capacity.version，也无按reopenId直取line/capacity的明确分支。**因此该页当前6字段不足以构造freeze.reopenIntents，不能假称已有一条公开getReopenDetails。

同理PLN02当前两个关联分支只读冻结截点/摘要与仿真状态/终止原因，不提供完整candidate行；PLN03虽以真实assignment读取8列，但原release R仅计数也不足以发现全部新assignment。需要根明确本地writer事实→内部受权读取适配，不向选定协议添加字段。正式服务公开读接口覆盖缺口留待设计补齐，不应阻止当前连续视觉案例。

## 3＋2数量与版本

首选一次release选两个已模拟候选3支和2支：同一line合计5，capacity从quantity5/used0/version1到used5/version2，更新一次；两条consumption各保3/2且同before1/after2、不同release_item。随后再派1应被剩余0及原源版漂移阻断，不靠幂等键防超用。

如果要分两次release，第一笔3使version1→2；第二笔2必须按新的当前version2重冻/仿真及独立审查，使用新的input_reopen和第二次批准，再使version2→3。不能拿同一个旧snapshot继续第二笔，哪怕剩余刚好2。结束执行、清hold或普通退回均不删除原consumption、不把额度加回。

普通计划余量与恢复意图必须分栏。新冻结中的普通input_task.remaining按正常来源分类；不能直接把旧assignment.remaining30再加line5成35，又让同一5能从普通源派一次、恢复源再派一次。此次候选仅指新line来源，父工序与完整全部恢复谱系仍须捕获，之前line余2不能因本次未选而从完整性集合漏掉。

## 时点、批准和现场边界

PLN04当前原快照来源10:30、捕获10:40、独立审核10:50、当前11:00（北京时间，原记录UTC）成立。本次新freeze须晚于恢复实际提交；新资料有自己的capturedAt/expiresAt和知情截点，不能冒用原action TTL。新release的cutover与候选时窗匹配；到期/新增实际占用/员工转岗/客户工程质量变化须阻断或走有据条件承诺，不悄换当前源仍称原输入。

原reopen批准只许可恢复，不许可未来release。freeze/simulate本身不要求捏造正式派工批准；release仍需独立精确绑定该新候选、输入、选择集合、业务日、原因、时点和依赖。原型可预置明确具名且固定的**这条新连续案例**审核原件，并检查绑定；输入改动或重新prepare不能让审核随输入自动重造。

未来confirmed/allow_conditional只预约承诺；开始setup也不能默认清原hold、模具已到位或员工获资格。SHOP01当前代表只支持三项完整资源的首次setup，尚不支持任意新资源组合。因此连续案例要么由根为新assignment生成相容三资源实际事实并完成逐项检查，要么明确扩展其通用接收适配；不能仅把派工号换掉就保留旧E01/M08/AUX的证据与许可。
