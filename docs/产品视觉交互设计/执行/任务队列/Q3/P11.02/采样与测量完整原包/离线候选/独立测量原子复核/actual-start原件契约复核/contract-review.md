# actual-start 两层原件候选契约

本包只给闭合 JSON Schema 候选与待执行的有限反例清单，不实现 issuer/reader、无业务提交、不改 frozen source/core/live。候选命名 `LOCAL.QLT02.*.candidate.1`，不是原269新增字段、已正式发行 Schema 或 enterprise/source139/native 授权。没有构造任何已批准 UUID 或真实未来 domain ID。

## 读源与准确公共映射

回读266全文§4、267全文§3与当前头补正、268全文§1—4、269全文§1/3/5，以及 actual-start合同接续五文件中的准确payload/当前选择/五角色/161读写集与差额。路径、SHA及范围在 read-source-pins.json。161完整 quality_input_evidence_revision 为10列、全非NULL，receipt_id原FK指command_receipt；本LOCAL `rawProjection`只有同列投影，local_source_received不能凭形状冒该正式FK已满足。

准确 public recordStarted payload 仍仅 attemptControl/sourceInputRevisionId/actualStateOperatorId/startedAt/startedAttemptPieceIds/startAuthority，AV458-8cece25a405c3911a4cb / UNIT515-9acf21ffd7649ddb046ef0c4。新LOCAL输入 body 是它的来源，不往准确B偷偷加字段。原268 started typed_outcome 和 started piece-event.details 的 startEvidenceRevisionId 均应落 B.sourceInputRevisionId（实际start资料），不能落 manualAssignmentInputRevisionId；typed_outcome 另保 startedAt 与真实 startedAttemptPieceIds。startAuthority 用已登记 manualAssignment input ID；sourceInputRevisionId 用另登记 actual-start input ID，两者不能互换。B.actualStateOperatorId 是真实状态处置 employee，actor 来自当前 account；不取账号UUID当员工，也不自动取reservation责任人。

原文268明确 start 证据不能来自 reserve 时刻。原269只要求原受控派工/可信native及实际start，**没有 preparedAt===reservedAt**。现旧 physicalSources.mjs的 recordStarted分支把preparedAt生成自physicalTimes.reservedAt，旧raw也保该本地等式；这是一项既有local guard差额，不能为了沿用它而伪造新真实原件时间。候选保两个独立字段，新准入需修准确本地adapter/guard，不能改原正文或用假时间消红。

## 两层 body 与 envelope

`actual-start-origins.candidate.schema.json` 顶层 oneOf：manualAssignmentOriginal 与 actualStartOriginal。每个对象 additionalProperties=false，字段全列 required；UUID小写、UTC严格六位Z、正int64原精确pattern；19个闭合对象、99内部refs只作语法/闭合审计，未运行完整JSON Schema引擎。

manualAssignment：明确 pre_execution_manual_authority、完整scope、actual reserved根、完整已存在 member/piece/control/use、真实preparedAt/authorizedStartNotBefore/Until、派工签发人与被指派实际员工的账号/员工/自然人及完整身份资格资料引用，受控人工fence。它不声称已开始。

actualStart：明确 actual_happened_start_observation，绑定相同根与原executionKey、原assignment input/schema/hash/incoming receipt/真实registry登记原件，实际startedAt/observedAt、每个已实际开始成员的实际员工、状态处置员工与观察报告人分别列，另有execution_observed fence观察。它不是把授权body改kind，也不是本次recordStarted服务privateExecution的别名。

两者各有完整body/bodyBytes/bodyDigest、raw10投影、incoming local_source_received。raw.id/schema/receipt/sourceSystem/key/digest与外层逐项等式由实际registrar核；raw.created_by取真实受理执行账号，raw.actual_inspector_id取该输入真实责任员工，不能默认新命令actor、预约责任人或全部样件实际人。manual输入实际责任人可由新政策明确为派工原件责任人，start输入可明确为观察报告人；必须有真实账号员工关系，不能靠Schema自动等同。

registry自己的registrationId/receipt/生命周期在私仓生成；incoming receipt原ID保留供后续B/R引用，不能用registry receipt悄换。Schema UUID→实际declared/check(actual body)/active角色记录→完整Schema bytes/hash原件必须完整可读，不是URI存在或caller activation:true。body内boundary只声明LOCAL限制，不是注册或权限证明。

## 独立语义核对，不能交给Schema自证

1. **真父链与当前帧。** 实际Root2 reader得到同一个已确认born→reserve的opaque owner/world；attempt保reserved、真实control/current_resolution指针版本与状态一致，读取immutable attempt/member/coverage、piece/group/collection/inspection/method/plan/lot全父链。不得从旧existing fixture、summary、旧head副本、未知reserve R造新来源。parent中的历史观察版不能伪装当前CAS；当前消费读集/源权限需另真实同帧proof，first-await和最终提交都重核。
2. **完整成员。** 候选只覆盖当前明确LOCAL whole-group一次开始：assignment成员、start.startedMembers、实际attemptPiece全集按ID完整双射，member→piece/control/use与实际7 coverage一致；不把piece ID当attemptPiece ID。Schema uniqueItems只能去完全相同对象，不能证明ID唯一或全量。原269公开Schema允许1..500子集，不据此宣称本LOCAL支持多次partial-start；确有未开始成员则本候选incomplete，不伪称它们已开始。
3. **两原件独立。** assignment先真实登记/可读后，producer才接受独立发生观察；start引用原assignment完整bytes/hash/receipt/登记且同executionKey/attempt/member/operator/fence。相同人可兼任被政策允许的两个职责，但须分别有原事实及角色资格；“独立证据”不自动等于必须不同自然人。若政策另要求独立批准，则按自然人判独立，账号别名不能绕过。
4. **真实因果时序。** 普通本地路径actual reserve commit≤assignment真实登记≤actual startedAt≤start.observedAt≤incoming receivedAt≤start登记≤本次record ctx.at。preparedAt≤assignment收到/登记、preparedAt≤authorizedStartNotBefore≤startedAt<authorizedStartUntil；preparedAt与reservedAt没有等式。若同一UTC6时间粒度相等，仍需私仓真实先登记后观察的因果顺序，不能仅凭相等字符串推定已先存在。原assignment/每件实际start不得在发生后补造而伪称pre-authority。
5. **精确时间。** 合法日历UTC6以整数微秒比较，不能Date.parse毫秒截断；start须不早于原reservation，授权/派工/人员资格/读grant/fence按各自真实时点核，所有半开窗start含、until不含。真实记录时刻与物理startedAt分别保存；原分辨率不静默降级或改today/businessDate。迟到已发生事实另受控路径，不能冒普通new-start；不得用当前方法停用抹掉过去已消耗事实。
6. **人、账号与职责。** command actor account→唯一有效employee→稳定person，当前记录职责/目的/字段与历史发生职责分别核。assignmentIssuer、assignedOperator、每件实际operator、observationReporter、actualStateOperator不能默认为同人。若本LOCAL明确同一员工/自然人，原件逐角色声明并有该时点资格；不能把责任员工当已实际操作人。旧operator duties只有reserve/recordStarted，原readGrant六动作purpose不等于已授 manual-assignment.issue；必须有新具名LOCAL issuer政策的真实授权映射，原grant/qual保原字节作输入，不重签为“原来已有”。
7. **fence与方法。** 派工原fence真存在、同原执行定位、同全部成员/员工和有效时窗；actual-start观察独立证明同fence执行已发生，不以新命令privateExecution、reservation receipt、TTL/timeout、当前数据库reserved代原设备/人工授权。当前method/control/handling/retention和普通start许可需核；fence已关闭/撤销且无合法实际start证据时拒。后续记录不发仪器指令，不自动回库、不生成measurements/物理消耗或completed次数。
8. **读与写分责。** 当前scope全部tenant/legal/site/partner/item、purpose、field集合、端用途、账号职责、身份时窗实时核。撤issue保历史原件读；撤read遮来源/原包/当前派生全文，恢复须真实新读，旧opaque frame/descriptor epoch拒；clone/fake/crossowner拒，历史reader不谎称旧head当前。source.originals/identity/provenance等缺任一不得用shape可读冒完整consumer资格。
9. **原键与版本。** 同key相同完整请求只幂等；同ID换body、同key换ID/schema、部分依赖缺失拒。accessor/非JSON属性在任何getter或写入前拒；declare/check/activate/register失败不能半发布。unknown只保原key描述符，不公开新R/raw/command privateExecution，query不再执行物理或native。

10. **审批与命令执行角色另核。** 两个来源原件不自动解决准确transport的approvalBindingRef准入；原UUID-or-NULL形状也不证明免批。普通LOCAL start如明确免额外审批，须有实际新版本固定政策/授权原件作据；需要审批时核全binding/report/dependency及独立责任。新recordStarted privateExecution是这次“记录已发生”的命令执行原件，必须完整保存，但不能反向当原物理开始授权。

## 反例与有限范围

`finite-counterexamples.json` 是后续registrar必须执行的有限正反例清单，标明Shape/semantic/opaque各层预期；本包没有执行它们，不能把清单项数当通过数。candidate-structural-audit.json仅记录JSON解析、19闭合对象、required和99本地refs无悬空，不是SQL/FK、完整JSONSchema或当前运行许可。

native provider、任意partial start、unknown实际人补认、停用后历史异常补录和正式全局receipt/FK资格均不在本candidate可发行范围。缺这些分支不阻止明确LOCAL whole-group controlled_manual的实际实现，但不能用同一candidate宣称它们完成。
