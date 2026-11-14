# recordOutcome 准确合同与实际后继映射

本目录只交开发读源映射，未发行原件、未分配未来ID、未写运行代码或修改任何原Schema。P11.02仍current；已封Root3 start证据沿用，不重跑，也不借该绿证明outcome consumer。

## 准确选择与可读原件

身份 `AV458-65096ac862f11c5bf896 / quality.measurementAttempt.recordOutcome / UNIT515-7e86858b41981be30a253232`：516 `/entries/91` → 515 `/entries/91` → P2 `/entries/34` → 502 `/rows/91`。实际这条身份选择592五角色，既保原509/native父，又给明确envelope版本；不按编号套历史428模板。全部节点和SHA在 `current-selection-chain.json`。

`outcome-five-role-catalog.json` 是本身份准确B/T/private execution/R/event与三个native原角色闭包，12个资源、21处引用均可离线解析；未改原 `$ref`/节点。`encoding-contracts.json` 给逐层完整B业务、payload、实际nativeRequest、nativeResponse、主业务R和const；`161-full-nodes-and-raw-content-roles.json` 给20个原161完整节点及9原raw/内容角色；`developable-outcome-mapping.json` 按99个实际列给来源/写法，不仅摘要。现代值来源271另收 `measurement-provider-original-reference.json`，不得混成当前outcome请求闭包。

原五角色bundle SHA `a664b8f1e33c190f4468d9443c848ecf19c7ba7022dc2003f95ecbc74a18ea81`；业务B `fa4af8cab94cfbfa7f38b58fa1b2fcabb01db451d002c9f9e161652abcd326d8`；native489 `aa431decc89abee23b765bf43c376747dc5678e321169757c3a8aec96532179c`；boundary509 `4003579f9173a7be95d18bbadc2f1975ffd67e03d8084a21858189410ec433d7`。原161 SHA `46f27b78129a99f35cf7b4ee1eadb09676d2f748ea7a001dbc0916ce5930ad63`。

## 输入、原件与职责

逻辑payload位于 `/business/business/payload`，五项全部必需：attemptControl、sourceInputRevisionId、actualStateOperatorId、pieceEffects、measurementInputRevisionIds。attemptControl是真正正int64字符串CAS；pieceEffects 1..500、measurement输入0..1000、均原集合限制。每piece完整必需attemptPieceId/pieceId/previousOutcome/effect/startedAt/finishedAt/observedAt/actors/originInputRevisionId。首次前版真NULL，后继前版是同成员精确ID+int32修订号；服务分配outcome/resolution/event未来ID，不能由请求自证。

时点UTC六微秒，NULL保未知；原已记started时点不得改写；已知finish≥start且都≤observedAt≤实际登记时刻。unknown不补0、今日时间或假结束。账号created_by、尝试责任员工、状态处置员工、逐件报告员工、逐件实际检测员工、原值actualMeasurer分别核。confirmed必须实际operator；unknown/not_started必须operator NULL；报告人始终非空employee。269、268与原448 actorBindings明确这些职责，完整原节点在 `native-semantic-and-actor-originals.json`；不从actor/qual实际inspector/责任人默补检测人。

物理effect原件应真实独立受理：quality_input_evidence_revision的schema/原receipt/system/key/完整body、原UTF8、digest、原source scope及发生授权齐备。payload.sourceInputRevisionId是本状态原件；每件originInputRevisionId可同一真实原件，也可不同真实原件，但逐件raw.source_input_revision_id必须取逐件origin，不能全复制主input。state resolution/event的原input按其本职精确映射。原受理receipt与本次command receipt不得强等或覆盖。

`measurementInputRevisionIds=[]` 明确本次未引用原值受理资料，可与真实失败/缺值或独立值可用性说明一起登记真实物理效果；不证明未发生、未消耗、测量成功或可以再执行。非空分支必须真正读每个已受理输入、原Schema/原receipt/源键/原字节、精确受控recordKey条目和完整成员/执行关联，不接受旧fixture生成的measurement UUID。相关最小协议在 `provider-and-unknown-minimum.json`。

271确有现代原值与规范输入角色，不是不存在：manual_entry允许普通人工值，received_input用inputRevisionId+recordKey精确查原条目，原值/actualMeasurer/时间与来稿全相等；数值signed/非负精确字符串、boolean false等不能丢。**quality.result-submission.input.1属于inspection.submitResult，本身现代measurement项已要求pieceOutcomeId**，不能在首次outcome前生成未来outcome来回填该角色，不能用后来result-set规范输入代本次先在场的测量原资料。物理effect和raw值可不同receipt；关联靠真实方法/设备/原件，不凭时间近似。非空provider须独立实际受理通道；如采用新LOCAL原值角色，应具名保差异与目的授权，不冒原全局issuer。后续inspection.submitResult/choice/判定不是本任务。

## 真实写集与结果

当前161逐件outcome是 `/tables/605`，attempt resolution `/tables/601`，attempt control `/tables/598`，piece control `/tables/595`，piece event `/tables/596`；完整列/nullable/CHECK/FK见JSON。每一新effect追加不可变outcome；同成员真前版链，不改旧outcome。resolution解析phase=outcome完整typed pieceOutcomes；每changed件追加outcome_recorded event，与当前event精确before版/双状态/previous ID、同attempt/member/outcome/root关联，然后更新真实control。原attempt/member/7coverage及所有旧audit/subjects/receipt保留。

沿实际已确认五件start头首次登记时，领域新增1 resolution+5 outcomes+5 events，更新1 attempt control+5 piece controls。只有实际头仍是attempt CAS2/5piece CAS3才是2→3和3→4；不能写成不核当前的常量。Receipt事实只记实际推进controls，固定outcome修订号不是CAS。原有business_subject必须同真实target/schema/created_at，不再造主体；receipt/facts/outbox/本地archive/snapshot/全部docs/schema生命周期和真实数据在同一个实际worldswap提交。

none指已发生但无破坏，计该真实attempt一次；consumed终结、清本piece activeAttempt，计一次；damaged→unusable，计一次，即使measurementFailed仍不复活。physical unknown继续原attempt占用、不计次；身份unknown但物理已known仍保物理安全事实/计一次，不能硬把物理事实抹成unknown。custody独立保原，完成/失败不造回库。

核心当前以完整成员计算unknown（效果/身份/时间不足）优先；否则全not_started→cancelled；否则真实measurementFailed→failed；否则completed。measurementFailed不是B字段，必须独立原件派生实际boolean，不能默false。后继身份确认/修订/重放不增加物理次数；按不同实际发生attempt集合核，不按revision/receipt数。破坏性方法确认发生不能none，须来源/consumer另实核，旧core无该显式分支且旧source固定false不证明一般支持。

R主业务层是 `/result/nativeResult/nativeResponse/result`，比start多完整outcomes和measurementConsumability；outcomes返回全当前成员的真实outcome ID/修订/效果/报告人/检测身份，包括后续保留的已知原件，不仅新写部分。pieceStates保真实物理/保管双轴和control CAS。native receipt resultKind=`measurement_outcome_recorded`。**nativeResponse严格仅status/receipt/result，无schemaVersion**。外response有版本，domain/nativeResult各自版本不能丢；outer/native同一次五共同receipt字段相等，event/R/sourceUsed/nativeSourceUsed/roleBindings/effect同实际提交帧。payloadDigest含完整L与key；纯intent只B.business不含key或receipt，T摘要真T，manifest摘要真manifest，实际native回投B只调用handler一次。

命令status completed/posted不等物理completed。unknown/未确认人/not_started必须incomplete_identity_or_effect；failed+damaged且其余物理人时点完整时可以eligible_for_source_checks，**仅允许进入完整来源校验，绝非quality pass/accepted/放行**。原始typed时间与事实仍需全保，窄R不能代content前像。LOCAL结果archive/provider不得冒正式641或添加未经采用的snapshot ID等式。

## unknown后继与未闭差额

266§4、267§2、269§3明确unknown原执行不能重发，可信调解需要真实取证与独立批准；reconcileUnknown准确payload另有originalExecutionKey+reconciliationApproval，没有measurementInputRevisionIds。不能为了ordinary outcome少一个批准字段就绕过它。

旧 `physicalTransitions.mjs` f874... 190..242对outcome/reconcile共同允许reserved/started/unknown，只有kind=reconcile核reconciliationAdmitted；普通outcome还可携previousOutcome追加。原B自身没有“继续正常报告/更正/调解”分类字段，原正文也未给可直接执行的全局分类程序。**这不是ordinary outcome可免批解决unknown的证据**。本次可具名LOCAL限定首次普通recordOutcome：实际当前started且无已有outcome/unknown历史，只完整真实五成员；对unknown/已有outcome普通提交拒绝并交准确reconcile后继。原Schema不改；更广迟到正常续报/终态更正分类另保未物化。原161允许终态保态追加证据，而旧core拒终态，此也不能冒已支持。

原raw3f对逐件区间不同只报 `MAIN_RESOLUTION_TIME_RULE_REQUIRED`，不擅取min/max；新source需实际主range或具名本地聚合政策。piece-event.details原角色有outcome_recorded分支，268没有独立完整event content角色；应明确LOCAL完整前像/codec排除规则。T.approvalBindingRef原结构可NULL，但不自动有全局免批资格；新固定普通记录policy必须独立核record purpose，不借O3派工issuer/出生NULL/复测批准。

可立即开发的下一步：独立effect原件发行/reader + 非空原值原件与无原值两分支（各保真实理由与Schema）→当前同world started source/frame→准确五角色与完整raw/content/receipt事务→unknown原key查询。先对normal、mixedUnknown、failedDamaged、identityUnknown、非空值错父/时间/字节、[]误作未开始、普通outcome旁路reconcile做明确反例；不先扩partial/native设备/正式global许可。此为可执行任务边界，未声称已运行outcome或整Goal41验收。
