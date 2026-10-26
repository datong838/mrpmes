# 同一恢复5支：现场接收与真实开始的只读核查

2026-10-27。本包仅新增研究资料/定位脚本，未改业务源码、公共组件、原Schema/模型、项目记忆、Git或浏览器/服务。ADM03两目录继续只读。根自行裁决并实现现场接入，本包不宣称start已集成或验收。

结论：根现有release writer已实际保存两项3支/2支新assignment，各有本案三个真实assignment_resource及booking桥。可以基于这组真实投影建立接收适配，再用本案独立的当前现场来源构造startExecution；不能把旧SHOP01的E01/M08/AUX换个显示名接过来，也不能把冻结时的idle/qualification字符串当当前actual_state或员工许可。

## 1. 当前确实有什么

源为 `交互原型/src/shared/recoveryPlanningModel.js`，release分支 `chosen.map(...)` 真正产生 `s.release.assignments`，同次history.postReadProjection保存其原值；`readAssignments`经checkActualRelease核原command/key/business/result/assignment/consumption/当时capacity后才允许读取。原release主R只有计数与稳定身份，没有assignment IDs全集；明细是受控本地writer读取，不是给原R添字段。

已脱离所有live Provider会话，以纯函数重演原reopen→freeze→simulate→release→readAssignments：实际两项数量3/2、六个不同assignmentResourceId、六booking，两个execution仍NULL；首项三个resource与旧E01/M08/AUX无同源关系。证据[实际release安排与桥.json](实际release安排与桥.json)保存该次输出和源SHA。脚本[核本案实际新安排.mjs](核本案实际新安排.mjs)只读源码、写本目录研究快照，不对真实业务、共享会话或服务执行动作。

首项实际读取：

|用途|来源位置|应保的原值|
|---|---|---|
|本次派工|release.assignments[0].id/version|DEMO-RECOVERY5-ASSIGNMENT-1，第1版，3支|
|同案谱系|releaseItemId/candidateId/snapshotId/releaseId/workOperationId/reopenLineId|全部来自本次实际writer，不从reopen计数拼ID|
|首次应占用片|assignments[0].resources[*].assignmentResourceId|ASSIGNMENT-RESOURCE-1-1/1-2/1-3三条真实桥|
|真实物理资源|resources[*].resource_id|本案机台B、CG60模具、人员资源LIN；不是旧E01/M08/AUX|
|原预约|resources[*].bookingId/version/state|BOOKING-1-1/1-2/1-3，原版1/confirmed；预约不等实际hold|
|材料|assignments[0].material.reservationId/quantity/fulfilled|本案预留6公斤、履行0，未证明领料或耗料|
|另一安排|release.assignments[1]|2支、下一相邻窗口；execution仍NULL，不能首项开始时一并开|

首项窗口为2026-10-27T00:00Z—00:30Z；第二项00:30Z—01:00Z。planning.clock原为2026-10-26T03:20Z，冻结资源观察03:05Z。它们是前一天的计划依据，不能当本案开始时当前现场；本地原型可明确设置独立合成现场clock和新观察时点，但不得把未来实际发生当现实已发生。

## 2. SHOP01准确三动作

|code|Unit|AV|本次职责|
|---|---|---|---|
|production.startExecution|UNIT515-e5ae2e9df21b031514d8d730|AV458-466ccbcacbfbfad6022f|当前完整首次阶段资源、真正员工及条件成立后登记实际开始|
|production.changeExecutionPhase|UNIT515-b9e30323ecbff27fe162c834|AV458-75b29a2e3036a411bddb|原execution/currentPhase的真实continue/clear/acquire；不静默换人|
|production.finishExecution|UNIT515-94b45e833ac2de886a03276e|AV458-2c1b1cf7769adf875dfb|记录原执行及当前阶段结束，不清全部hold、不报工|

memory10现行516 selection的entries59/60/61与515 detail的entries10/11/12精确匹配。三个B为consumers444对应`--one.business.schema.json`；准确primary R在boundary509 bundle，实例均 `/result/nativeResult/nativeResult/nativeResponse/result`。完整节点、准确指针、19张161表及45项来源pin见[准确三动作与161定位.json](准确三动作与161定位.json)，由[提取定位.py](提取定位.py)生成。模型SHA46f27b…0ad63，不按旧历史144/136标题当现行。

### start的完整业务字段映射

顶层必须businessDate/reason/payload；businessDate取现场业务日，不改原release.businessDate。payload不加“接受派工”或显示成功flag。

|B字段|根适配的准确来源|拒绝边界|
|---|---|---|
|assignmentRef.id/expectedVersion|已核原writer首项id/version，并独立核当前schedule_assignment.row_version|不能把candidateId/releaseItemId或其它安排的版填入|
|actualStates[*].resourceId|首项三个实际resource_id去重全集|不能仅主机、不漏模具/人员、不借其它任务的资源|
|actualStates[*].actualStateRef.id/expectedVersion|各resource对应的新resource_actual_state.id/version|planning.currentObservation字符串不是此引用；count0不证明idle|
|actualEmployeeId|实际操作员工身份，由本案person资源到employee_id及本人事实解析|不得填记录人、资源ID、班组或计划首个人来替真实人|
|startedAt|真正本次合成事实时刻、带时区；按新当前clock/证据及policy重核|未来时刻拒绝；晚补事实不能用今天idle倒证过去许可|
|policyRevisionId|本案已准现场开始/首次setup资源政策|release选定startPolicy不是永久开始许可，仍核当前适用/版本|
|evidenceRevisionId|本案现场实际开始证据原件，绑定assignment、资源、实际人、时刻及完整scope|不能复用旧E01证据或把已读当证据|
|initialAssignmentResourceIds|本次真正首阶段setup完整三桥，取assignmentResourceId全集|不是resource_id、bookingId或candidate_resource.id；长度相等不代集合一致|
|initialPhaseKind|本案政策允许且实际发生的setup|固定三桥purpose都是setup；不能改production/hold继续借同原件|
|previousExecutionId（可选）|仅真实同assignment上次已结束execution的受权来源|首次无此源应省略，不能预造恢复指针|

start primaryR准确只有executionId、executionVersion、assignmentId、createdHoldCount、phaseId、customerEligibility六字段。customerEligibility必须保完整true/eligible/unitCount/archive(id/schemaRevisionId/sha256)/applicationIds；应来自本次当前客户用途重核归档，不只复制前一天release资格。不能追加hold IDs或三个桥到原R，后继明细应从本次writer的单独postReadProjection受权读。

## 3. 根必须独立补取的当前来源

### 人员资源不是员工

161 production_resource `/tables/419` 的kind是equipment/mold/person/team/pool；person实际employee_id指employee，资源id与员工id不同。planningSources第三项type='employee'只是本例规划分类，不是当前161 kind，也没有提供employee_id字段。

因此当前源要具名保存本案人员资源的kind=person及真实employee_id、实际操作人的employee.id、有效任职control/区段/站点/工序范围和operator_qualification（表123）。操作者账号/记录人权限另核，不能由实际员工身份代授。若实际人和计划资源成员不是同一人，应走明确换人/重准备规则，不能在start或phase改显示名就交接。团队需resource_team_member/实际成员终结链；本代表person可避免假团队展开。

### 状态、观察与全实际占用

各资源要有自己的resource_actual_state（表447）及最新resource_actual_observation（448）、当前观察时刻/政策/证据、完整live_hold（451）集合及absence/插入谓词。idle须本案当前新观察及实际hold完整空集合共同支持；旧freeze的activeHolds=[]、资格名称或bookingAbsenceRecord只是旧计划来源。

不把观察期限写成全企业固定5分钟。按具名已准政策定义本案新鲜度和当前clock；过期、未来或未采纳观察、最新观察不匹配、未知/未归属占用/不完整集合均阻断新开工。开始后按同三真实物理resource生成occupied观察、更新各state及hold/phase/fact/booking桥；不能新hold已在而状态仍idle。

### 材料、客户、工程和policy

同assignment_material（446）→原candidateMaterial/balance/uom/reservation完整核，首项6公斤保fulfilled0及库存100不动。若setup政策明确可在材料仍预留时开始准备，原件应给出该适用条件；不能为通过start伪领料、实物消耗或质量放行。进入production所需材料兑现另核。当前客户用途/工程版本/资源能力/日历/模具资格/当前班次与完整condition也需与本案assignment关联。

原release confirmed仅代表当时承诺，不能绕过今天新增hold、员工转岗、客户冻结或模具在途；相同booking与实际hold按真正父链去重，不能双计。本案start不能反向改used5或原关闭20/旧余30。

## 4. 最小根适配建议

1. 受控接收器以不透明taskKey加实际assignment定位，从已核release原记录读首项；验证原command/key/result/完整postReadProjection及当前读取权限。保原同案谱系，独立案例保持原入口。
2. 单独建立现场事实容器：clock、当前三resource映射及state/观察/完整holds、真实员工/资格、当前材料客户/工程和policy、实际startedAt/证据；不复制旧executionModel固定resources。该容器明确是本案合成来源，与被冻结输入分开。
3. UI展示“读取/本地接责”只算界面交接，不注册production.accept。准备B时取实际三桥，核当前状态等完整集合，输入或来源变化清本人查阅/确认；固定独立审核或领域policy如确需另批准则精确绑定，不自动重签。
4. 一次start成功只写首项resource_execution（449）+phase456+三个实际物理hold451及hold_booking455/fact458/phase_booking459、三资源occupied观察/state和实际原回执。主R严格六字段；三hold/谱系和原件明细另存本地writer投影。
5. 首项3支execution.running、另2支仍execution=NULL；主任务路线只把首项状态从“待现场”改“首项已开始/另项未开始”。unknown原key绑定原assignment/B/原件/计数，只查原结果；查无不另开。撤权不抹原执行，但隐藏无权原件。

当前executionModel仅是一组固定独立UI state：它的start结果只有command/title/execution/phaseId/createdHoldCount，没有完整assignmentRef、真实actualStates或完整customerEligibility。不能据其旧SSR或浏览器通过声称本案start已具准确B/R；根应增加适配层或独立本案模型，保旧独立稿说明，不只换别名。

## 5. phase/finish后继保持的边界

phase必须executionRef/currentPhaseId，完整continueHolds/clearHolds/acquireAssignmentResourceIds/actualStates和时刻/policy/evidence。原全部活跃holds在continue或clear恰一次；clear逐原hold/version及证据，保留不先清再抢。取得新资源或进入production另核当前资格，协议没有静默换actual_employee_id参数。exclusive无demand假1；shared_quantity有真实正量及同单位，转换后其它实际量+新量计算，不旧新双计。

finish必须同原executionRef/currentPhase、endKind、endedAt/policy/evidence；结果executionId/endId/executionVersion/activeHoldCount/phaseEndId。员工今天停用不抹历史结束，结束不默认清hold或报告产出，剩余hold交相应清空流程。后续2支若共用同三资源，必须真实释放并有新的完整idle观察/资格材料后才另开始；不能按首项计划ends_at自动空闲。

## 6. 未决与核查范围

已实际读三B及准确primaryR、515准确root/任职/效力职责、120/121与442/444全文，以及161十九表的列/规则/CHECK/唯一与相关FK元数据。定位/机器展开不表示全部私有typed、所有current collector及完整22/27profile都语义闭合。旧源名中的139/136/137仍须按516覆盖准确解码，不能只换SHA冒161新协议已采用。

正式读接口发现缺口沿既有恢复衔接审计保持：新assignment/桥明细当前靠本地writer投影，不冒公开getAssignments API。首项当前source构建、完整资格/客户/材料证明、观察新鲜度和首次阶段完整性由根完成；本包给出字段及不变量，没有以摘要自签通过。无人值守不在本代表范围：当前start B要求actualEmployeeId且161 actual_employee_id非空，若要无人分支须先对准确现合同/模型另提差异，不填假员工。

原型纯函数离线检查只证明本次源码会产上述真实两安排/六桥且当前未开工，不代浏览器、数据库、并发或企业验收。根正在建设活源码，JSON保本次源SHA；源变化后应重核相关结论，不用旧快照持续否定新成果。
