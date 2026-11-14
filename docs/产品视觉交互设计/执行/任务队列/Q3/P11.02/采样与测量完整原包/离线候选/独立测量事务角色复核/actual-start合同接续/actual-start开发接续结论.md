# actual-start合同接续：只读开发映射

准确身份 `quality.measurementAttempt.recordStarted` / `AV458-8cece25a405c3911a4cb` / `UNIT515-9acf21ffd7649ddb046ef0c4`。只完成原合同/模型/当前实现读源和可开发映射，没有新运行模块、实例、测试或来源资格。

## 精确原来源

`current-selection-chain.json`完整保存当前视觉目录/actions/2 →516/entries/89 →base515/entries/89 →P2/entries/32 →502/rows/89原节点与SHA。516 SHA `85db1bcf7e3a1d33207c9c41d11dcfa29b3abba400b15846c0a8dca7fa4dd0ee`；base515 `169d44c889664307eca6c2c73167208194efaa5420017f9952d8e06d9c2078ca`；P2 `16d712d4131aa8a195186a1667e3b5984a3ff06abb74dd67c9fc727a96c542e7`；502 `a09c8552226068db257f05b4b42dfb9540e6f796cbac41124e542e22466146b3`。这些仍是准确设计选择，不是runtime发行/权限。

`start-five-role-catalog.json`保准确五根logical/transport/private execution/response/event及全部原ref闭包10资源/69refs、原路径/指针/SHA、完整B payload/R结果节点和常量。五根原envelope428 bundle SHA `a664b8f1e33c190f4468d9443c848ecf19c7ba7022dc2003f95ecbc74a18ea81`，原native489 bundle `aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c`，start native根 `urn:mrpmes:native489:fork:65d0aac639bd712fc08f0f55`。不能套reserve/record native分支。

准确typed B业务原件 `business.quality.measurementAttempt.recordStarted--b2c33bcb.schema.json` SHA `69793c4d67614df05bfc23673705f059a2b7a05d45b9d25dd4f178c9784ee514`。当前161 model SHA `46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63`，19张相关表完整原列/键/FK/CHECK、三个原content/details角色全文见 `161-read-write-and-content-originals.json`。核心f8742a59、原fixture source906e4569、raw3f763b7e及详细正文266—270/数据库199的精确SHA见 `source-pins.json`。

## 准确输入与结果

逻辑封套仍含准确AV/command/key，business完整保businessDate/reason/payload及其准确元数据。payload六字段全部必需：attemptControl真实CAS、sourceInputRevisionId、actualStateOperatorId、startedAt UTC6、startedAttemptPieceIds（1..500唯一member UUID）、startAuthority。

startAuthority恰二分支：native `{kind:'native',nativeExecutionId}`，或受控人工 `{kind:'controlled_manual',manualAssignmentInputRevisionId}`，封闭无额外字段。它是原物理开始依据，不是新recordStarted命令自己的private execution context。新sourceInput是实际已发生开始的独立原资料；不能默认等reserve input、派工原件或native执行ID。

R实际业务路径 `/result/nativeResult/nativeResponse/result`，只返回attempt（同原attempt/control、真实推进版本、status='started'）、resolutionId和pieceStates。没有新attempt/member/coverage，也没有测量outcome。nativeResponse只有status/receipt/result，无schemaVersion。complete/posted指本条记录已提交，不表示测量完成或质量合格。

start transport仍有必填UUID-or-NULL approvalBindingRef，但没有原provider明确本次免工作流批准的证明；startAuthority是另种物理授权，不代transport审批政策。后继若用新LOCAL普通整组人工政策需独立命名、准确范围、实际登记与当前用途；global原批准provider未采纳保持，不借reserve政策或collection resolution NULL。

## 同world reserve后应实际读取什么

1. 同一真实Root2 world2当前头和全raw：attempt/control/reserved resolution、5piece control及各reserved current event、collection当前control、实际subject。B只携attempt CAS，5piece没有caller CAS，服务仍须读取和锁定完整五个实际前版/当前event/占用；不可把省略字段解释为免CAS。
2. 完整固定attempt/member/7coverage及它们的piece/use/requirement/binding/group/collection/inspection父链，原reserve B/R/T/private execution/event、原输入与原受理receipt、固定executionKey。不能复制独立既有fixture，也不能用command idempotencyKey猜physical executionKey。
3. 固定method/policy及当前method control、handling/retention/custody、instrument/SOP/校准职责、当前账号/员工/自然人/任职purpose/半开窗、当前读取与记录/消费用途。新start按当前许可；迟到真实发生资料需原发生授权和独立补录路径，不能把过去发生改成今天新启动。
4. **先于实际start已经存在的**受控人工派工或native授权原件，以及**实际发生后的**start观察/设备结果原件，两者各有准确Schema/bytes/hash/raw/原receipt/来源键/真实员工与时点。原资料受理、来源registry receipt、新start command receipt分别保。
5. 实际reader同owner/同Root世界、原件/当前代次/字段purpose，首await后与最终swap前重核。start source不得直接复用Source2.reserve的payload/qualified字段；Source2当前只覆盖initial reserve，需要新start producer/reader角色。

原资料应明确绑定executionKey、attempt/member全集或实际子集、prepared/authorizedNotBefore、实际startedAt、实际人、原reserve input/receipt及dispatch fence。native分支必须读取真正provider的状态/设备/permit/证据，不能因表229 native_tool_execution存在就默认public nativeExecutionId是它的PK；原合同未建立该provider FK/采用关系。

## 当前完整写集及真实版本

可直接编码的逐字段/NULL/来源映射保 `developable-start-mapping.json`，19表原节点含精确指针。当前整组5路径的domain增量为：新增1 attempt resolution +5 started piece events；更新1 attempt control +5既有piece controls。新resolution原before/previous精确接reserved旧头；attempt控制1→2/status started；piece控制2→3，physicalStatus仍reserved、activeAttempt仍原attempt、custody/审计/subject/retention/handling均保，completedPhysicalAttempts仍0，不造outcome或测量值。

固定attempt/member/coverage/collection/piece/use/原历史均不重生，已有subject复用。若仍普通无额外批准消费，另1receipt+6facts+1outbox、LOCAL snapshot/archive/docs/schemas与intent/command元数据同world替换；facts指实际推进的1 attempt CAS2+5piece CAS3，target_created_at沿旧行。全局event sequence在精确born→reserve→start前缀预期3，而attempt CAS预期2，二者不能强等。该条件下表行增量14，不能把它当任意批准/分支的固定预算。

当前core把真实物理开始保在 `p.startedAt`、resolution.started_at及原typed outcome；resolution/piece event的occurredAt取ctx.at（状态处置/登记时点）。两者不是同一个时间角色，后继必须显式保这一LOCAL解释或提出具名变更，不能偷偷把ctx.at或reserve时点替实际开始。

原typed resolution started分支为 `quality.attempt-resolution.outcome.1`：startedAt、startedAttemptPieceIds、startEvidenceRevisionId；piece started details为 `quality.sample-piece.event-details.1`：attemptId/attemptPieceId/startEvidenceRevisionId。原268仅给resolution/outcome content角色，没有独立piece-event content角色；新started hash需明确新LOCAL封闭preimage/codec/schema，不改已固定reserved事件角色或重签过去hash。

## partial start：结构可表达，完整职责未闭

原公众Schema允许非空唯一member列表，typed started分支另列startedAttemptPieceIds，逐piece started event有独立member和startEvidence ID。正文269§3要求“可信native执行/受控人工派工及真实start证据”，没有写必须每个计划成员同时开始；266/267明确的是部分**结果**与unknown不能释放，不能将那段当完整分批start算法。

因此准确结论是：原Schema可表达非空子集；所读原正文没有建立“所有recordStarted必须全集”的普遍守卫，也没有闭合已started后再recordStarted、各批次多时点/员工、主attempt状态、未开始成员fence/取消、全部结果affected集合等连续职责。不能从Schema可表达就宣布partial运行已准，也不能说原Schema强制全集。

现core start（L163–172）只reserved→started，强exactMembers等全部attempt member，循环全组写started事件；第二次recordStarted会因status非reserved被拒。原source43行只造whole_group_only_local_case并沿原fixture身份/资料。后继首窄包应明确**整组五件确证同时实际开始**；若原实际仅部分发生，不能补全started列表制造事实，必须报真实partial范围缺口。当前独立JSON仅描述该缺口，不实现新分批状态机。

## 必须保持的其它源差额

旧physicalRaw start守卫要求 `startAuthorityOriginal.body.preparedAt===attempt.reservedAt`，这只是旧LOCAL producer映射，不是原公共合同要求每次派工prepared时间恰等reserve时刻。新真实派工可以在reserve之后、start之前；不得改其原时刻来消旧守卫。应保原reservationPreparedAt与实际assignmentPreparedAt等准确不同角色，提出明确本地接合/差额，而非套原fixture正文。

旧physicalClock会在未有start时算reserved+1秒，再将记录时点推进1微秒，它是具名合成案例时钟，不是设备发生证明或actual source。旧observePhysicalSource的同人/全组/whole_group声明也不能自动成为新来源资格。先独立登记人工派工和happened-start事实、真实reader，再用同world当前头接合原子writer。

交付仅6份只读映射/原节点证据；没有新增运行代码、没有修改core/source/model/live/shared，没有把UI已通过的reserve接续点扩称actual-start或P11.02/Goal完成。
