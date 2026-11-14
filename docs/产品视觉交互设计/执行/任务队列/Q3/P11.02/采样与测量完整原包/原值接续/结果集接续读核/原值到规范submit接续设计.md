# 原值到规范 submit 接续设计

本次仅回读准确原件与同 session23822 的实际导出，不运行 prefix、owner、HTTP 或提交。准确命令为 **inspection.submitResult**，AV458-89068fbf8cdd1fbf5671、516 entries98；不是 quality.submitResult。完整选择、五角色/B/R/native、22资源13 ref闭包及23张161表全文分别在本目录 JSON。抽取脚本重读原文件、核原 SHA/指针及实际节点，起止一致；原 Schema/模型/已加载源码未改。

结论是：本次五件七 use 在表示层可组成 **3 measured + 2 sample/linked missing，4 measured link + 3 unmeasured origin + 7 choice**。S2/S3 不能因 unknown 被省略、补零或改为 NA。缺测声明的真实责任、理由、时点与 submit 自身准入尚缺；因此这些计数是有界设计目标，不是已可提交的事实或源资格。

## 1. 实际本次根及七项义务

当前只读导出 `联合受理-01/result-continuation-live-physical-context.json` 来自同 session23822，worldRevision=4、inspectionVersion=`"1"`、attemptVersion=`"3"`、attemptStatus=`unknown`。序列化不带品牌或读取权，不能恢复 owner。旧 `实际物理reader-02` 来自另一 prefix，未混入本次映射。

|实件|实际物理事实|原 requirement/use|可表示的观察|每 use 选择提案|
|---|---|---|---|---|
|S1|consumed、身份确认，计次1|A#1、B#1|一条 measured，覆盖两个相容 source|两条 initial|
|S2|none，但身份 unknown，计次1|A#2、B#2|一条 sample/linked missing，两个 origin|两条 record_missing|
|S3|效果/身份/区间 unknown，计次0|B#3|一条 sample/linked missing，一个 origin|一条 record_missing|
|S4|none、身份确认，计次1|B#4|一条 measured|一条 initial|
|S5|damaged、身份确认，计次1|B#5|一条 measured|一条 initial|

每个精确 piece/attemptPiece/outcome/coverage/use/requirement/source UUID、原值 input/recordKey 和原导出指针都在 `本次五件七用途映射.json`；没有生成未来 UUID。A实际要求2件、required=false；B实际要求5件、required=true，不能因A非必需而丢其两项声明。source required=false 与“此 source 不参与”不是同义。

S2已有真实 outcome 但不满足 measured link 的 confirmed 身份条件；S3已有 unknown outcome 但缺效果/人/区间。linked missing 可以引用这些**已存在** coverage/outcome，不需要先伪归约为 known。归约若要改变物理 unknown，仍须独立 reconcile 批准和真实新事实；submit missing 不修改旧 outcome。现 attempt 整体 unknown 也不能被原值接收成功改成 completed。

来源计数：A 是1 measured+1 missing，B是3 measured+2 missing；全七 use 显式覆盖后才可能声明 sourceDeclarationState=complete。以本集这些 measured 表达B required5件时，测量资格应为 incomplete，不能因 observation 总数5或 choice 总数7称 complete。最终仍须完整受保护 consumer 按原政策/全部候选/当时方法校准实算，不能在现在预制成功R。三条原值1.250000还超过两 source 的标准上界1.10；校准量程可容纳该值不表示判据 pass。

## 2. 准确 B、规范输入与三种 input

选择链为516→515 override170→P2 entry41→准确现有 typed 内容/五角色。完整节点保 `准确选择追链.json`，不是把历史428按编号当今日 producer。502 producer pending/wholeDomainContentAdopted=false 等边界仍按准确采用记录保留。

逻辑 L 必须包含：schemaVersion=`mes.logical-replay.design.428.1`、actionVariantKey、commandCode、business、idempotencyKey。L.business 原 ref 指向完整 `operations437:business.inspection.submitResult--44d238ec`，它不是裸 payload：

* schemaVersion=`operations437-business.1`，tenantId/actorId，entryCode=`inspection.submitResult`，profileCode=`inspection.submitResult--44d238ec`，wireVersion=`u22-operations437.44d238ec.1`，captureDependentProofsAllowed=false；
* 内 business 含 businessDate、reason、payload。payload九项必填：inspection{id,expectedVersion}、planRevisionId、inspectedAt、measurements、submissionMode、actualInspectorId、missingItems、notApplicableItems、resultChoices；第十项 correctionRef 仅 correction 时出现且必有；initial 时禁止；
* correctionRef 是 originalResultSetRevisionId/impactSnapshotId/reason。inspectedAt 不代 measuredAt；businessDate来自真实经营日历，不从分区时间猜；actualInspectorId是检验员工，不从受理员工/测量人自动取；
* 三事实数组各0..500，至少一数组非空；choice至多50000、每观察来源至多1000。R的resultIds/observationMappings上限500，因此整集观察总数不得借三个500数组突破500输出容量。超完整单元预算全拒，不拆半个事务。

严格区分：

1. 逐件物理 origin input：原 outcome 的发生证据，不能当测值输入。
2. 已收原值 input：例如本次 case4原件 `42e350fa-c170-45f4-82ca-b0dd1f875a56` 的 record-1/2/3，各有原受理 receipt；UI后续又有其它真实原件，不能按最新或较合格值暗选。本例 JSON 仅保一个明确既有候选，未决定提交选用它。
3. 本次 submit 规范 input：须由实际 submit writer 同事务出生，result_set.origin_input_revision_id 指它。manual测量/缺测来源可指本规范输入；received测量指精确既有原值 input。三类 receipt 不强制同一ID。

271规范 input 原角色有五项 required：schemaVersion=`quality.result-submission.input.1`、requestSchemaVersion=`u21-physical-result.1`、normalizedPayload、requestDigest、actualInspectorId。当前 operations437/native 是u22协议，不能把真实u22说成u21来满足旧const。后继须明确原采用的投影/字节摘要对象，或独立命名新LOCAL规范输入角色与精确差额；不可修改原271 `$id`/const，也不能用已收measurement input冒这个未来规范输入。

292 quality_input_evidence_revision 的 source_system/source_key均varchar128；source_key由本次真实 receipt UUID形成有界键，用户命令key和recordKey原文分别保。规范input不含自身contentDigest，不能产生自指摘要。

## 3. 已收条目、measured 与 missing 的匹配

后继必须沿真实R2 owner调用 readReceivedMeasurementItem(owner,inputRevisionId,recordKey) 并 verifyReceivedMeasurementItem。只接受实际存在、原回执已确认、当前历史目的仍获准的条目；克隆JSON/归档条目不取得品牌。发布前还须当次重核完整当前physical/frame、方法admission、固定方法父桥、人员/校准/用途及源版本；不能把过去 sourceChecks 的布尔值当今天授权。

received_input匹配原事实：characteristicId/valueKind、原typed字段选择与原文、measuredAt、actualMeasurerId、适用uomId、instrumentId/calibrationRevisionId、证据原件及精确physicalOrigin/coverage全集。numericValue与signedNumericValue不得互换绕数域；字符串不经JS number、不舍入，限14整数位和6小数位；boolean false保真。clientObservationKey是本次提交关联键，sampleNo是本集观察序号，均不充当原条目永久身份或 source requirementSampleNo；原条目自身仍不可覆盖。

建议本集 client key为具名提案 submit-S1/S4/S5、submit-S2/S3，不是已出生业务事实。保既有三条 measured 的 sampleNo=1/2/3；缺测可新提案4/5，避免同集同特性冲突。各来源 requirementSampleNo仍为A/B各自真实1..2/1..5，不随该观察编号改变。

missing所需字段完整为 characteristicId、reasonCode、reason、attemptedAt、scope、clientObservationKey、valueOrigin、actualResponsibleEmployeeId、responsibleRoleId、unmeasuredOrigins；sample scope必须sampleNo，whole禁止sampleNo且仅no_physical origins。reasonCode只能 instrument_unavailable/sample_unavailable/measurement_failed/evidence_unavailable/other_controlled；具体原因必须真实来源/声明，不因unknown自动选某代码或填“measurement_failed”。责任员工/岗位不从物理operator、当前账号duty或受理collector默补。

本次S2/S3都是已有实样和use，必须sample+linked；每 origin 精确给 kind=linked、criterionSourceId、sampleUseId、attemptCoverageId、pieceOutcomeId。两可空字段必须出现；已有当前coverage/outcome本例可准确引用。若coverage为NULL，则outcome也必须NULL，161派生attemptPiece/attempt同时为空；不可有未来或半个物理父。服务从真coverage/use/requirement重建collection/group/piece/plan/characteristic等全父。

本次没有 no_physical_sample 或NA理由。notApplicableItems可明确空；不能把unknown改为NA、whole missing或无样件。真正NA须准确policy、独立批准、至少一份清洁受权文件和责任来源，当前没有这些材料。R2现行receiver只接 measured role，不能把缺测声明塞进它的recordKey当成已收 missing；若使用received missing，须独立准确原件provider，否则走获准的本次manual规范输入。

当前同一物理事实已有不止一个LOCAL received候选。完整submit/choice reader需枚举全部相关候选、原选择历史和来源说明；仅UI控制器knownKeys（允许初始化子集）或“最后模板”不足以证明候选全集。需要受保护的完整候选清单/版本观察，不能默认最新输入、更容易合格的值或只拿case4归档。

## 4. 161逐行物化与完整回执

拟议同一 caller 事务：本规范input(292)→resultSet(295)→5个统一observation(296)→3个inspection_result(54)+2个missing子事实(297)→4个modern link(591)+3个linked unmeasured origin(606)→7个choice(607)→真实inspection(53) CAS/当前结果集指针→确实消耗的批准use/binding→完整receipt/event/snapshot/outbox。任一错父/当前资格/完整性/预算失败，全事务不发布；早已发生的物理效果不回滚、不重测。

54、297子事实id须等于统一observation.id；R.resultIds是5个统一观察身份，不是仅3个numeric测值或7个来源桥。numeric/signed均写54.numeric_value（无signed_numeric_value列），measured_by_id来自实际测量员工；criterion_snapshot和逐source判据关系必须真实冻结，不凭新LOCAL量程写成pass。

591每一 link都是一个source/use；35列原节点完整保JSON。现代13列强非NULL：quality.physical-effect-origin.1、coverage/attemptPiece/attempt/outcome及精确修订/效果/confirmed状态/物理操作者/原开始结束、测量时点/actualMeasurer，均由writer从原父重建。S2/S3不能走旧13全NULL分支绕开现代来源。

606每 origin保存一个source/use的缺测来源，完整28列；linked missing真piece/use/requirement/group/collection/inspection/plan/特性同父。已有attempt coverage则attemptPiece和attempt也非NULL；outcome可未受理时为空，本例已有unknown outcome可引用。它不要求把unknown效果伪成confirmed，也不产生新物理outcome。

607每resultSet×use唯一，恰指本集modern measured link或linked unmeasured origin。S1共享两个source仍是一个measured observation、两个link、两个choice，不计两次测量或新实样。choice的handling_policy_revision_id从实样出生固定控制读，selection_source_input_revision_id须真实规范/选用来源，不能从UI提交policy码/许可flag自授。

准确R路径：outer response.result→domain.nativeResult.nativeResponse.result。内九项全必填：inspectionId/inspectionVersion/resultSetRevisionId/submissionInputRevisionId/resultIds/observationMappings/choiceMappings/sourceDeclarationState/measurementEligibility。本例若未来成功，映射应为5个client key→统一观察、4个measured origins+3个unmeasured origins、7个use→choice，无漏项；未来ID仅真正writer分配，不在当前资料生成。

nativeResponse必有schemaVersion=`u22-operations437-native.design.1`，status=completed、receipt.resultKind=recorded；outer receipt.commandOutcome=posted，outer requestSchemaVersion为逻辑428协议，不把三层posted/completed/recorded混写。native receipt affectedObjects恰一个inspection，及确实推进的approval_command_binding，committedVersion是真bigint字符串。不能给固定resultSet/link/choice编CAS；旧54原模型row_version列仍保，不能把该列上正默认值冒所有固定结果的公开CAS语义。

event的eventId/sequence/occurredAt及result与实际R同事务真帧一致，sequence不等inspectionVersion。全outer/domain sourceUsed、native sourceUsed、effectDecision/diagnostic、native137RoleBindings、effectReceipt、原T/privateExecution及四DocRefs/Schema原件均须完整。effectReceipt实际result snapshot provider必须具名准确核，不能默认等于641某表ID。

## 5. Initial、correction、批准与不得偷接的资格

first set必须由真实结果集/inspection head与历史reader证明，没有前集时才initial，correctionRef禁止。当前context只有inspectionVersion=1和物理world4，不提供质量结果集历史完整证明；四个物理命令不是四个resultSet。

initial本例measured use提案initial，missing use提案record_missing；前choice与selection binding可在原Schema表达NULL，但这不是当前policy已发行免批。须核原选用政策、submit职责/command policy及当前实际批准要求后才能正式取NULL。总transport.approvalBindingRef可空也不等于本命令无批准义务。

correction新增完整resultSet并保旧，必须真实originalResultSetRevisionId、impactSnapshotId、reason；不得UPDATE旧观察。retain_original/replace_with_retest必须准确同use/root的前choice与前resultSet；replace另需本次inspection.submitResult目标的独立selectionApprovalBinding及真实CAS。reserve/retest/reconcile批准、方法材料LOCAL review均不代替该批准；correction不启动物理复测，也不自动授权把unknown改known。

受理的receive_original_value/read_original grant只授本LOCAL原值作者/reader，不能继承为inspection.submitResult执行职责、actualInspector资格、missing责任岗位或质量放行。真账号/员工/自然人必须分别核；任意两个UUID不同也不自动证明独立批准自然人。

## 6. 可开发最小边界和材料清单

可先在独立LOCAL新版本做完整字段/义务草稿和缺项说明，精确引用既有受理原件及同Root读帧；不是以草稿Schema通过宣布submit成功。真正接续前至少补：

* submit专用当前职责、actualInspector/责任员工/角色、经营日历/业务日与新command政策；不能重用physical或receive用途。
* S2/S3真实缺测声明（理由、责任、attemptedAt、manual/received来源）；未知不能服务自动生成声明。
* 受保护完整plan/source/selection/sample requirements/handling/全部候选输入和前choice/resultSet历史reader、真实inspection CAS与当前可消费判断；不能把序列化context当opaque proof。
* 准确selected native current137Source/guard/rolebindings/businessIntent与新private context、真实Schema/command/DocRefs登记、单次native投影和完整B/T/private/R/event原件。
* u22实际请求与271 u21规范输入const的受准或明确新LOCAL映射、质量输入292/原receipt/Schema的本地命名与父链闭合；当前R2原件是LOCALledger，不能冒正式292 SQL已存在。
* 原方法/校准/人员full161差额。case4已有真固定方法已知投影和SOP父桥，但Root缺code/name/revision的三字段仍新LOCAL定义；新校准量程独立ID不重签旧证书；full161/企业资格/sourceGuard false仍保。
* selection替换/真正NA/correction影响批准等实际独立provider，仅遇相应分支才消费，不能预造UUID或借取消裁定免批。

本目录没有新的业务owner、提交候选运行代码或未来UUID。本次只建立精确原合同、原数据到行/返回映射与未闭义务；P11.02/整包/质量放行均未据此关闭。


## 补充：当前R2 namespace的可行全集观察

没有public enumerate并非永久无法接续。主线当前真实retained receiver tuple下input/receipt/sourceKeyCount均3，controller已知3个distinct key且逐key真读completed；在同同步fence前后计数不变、无pending、各input/receipt/source元组也唯一且真实当前读目的成立时，可有限证明这个R2仓内全集。三个input不是三个原值，items仍须逐份完整展开。

但现inspect(authority)没有与owner读帧同仓核对的品牌接口，任意传入owner=A/authority=B且计数相同不能证明同仓。当前可信retained tuple运行证据与未来通用reader强品牌是两层；详见`R2具名候选全集reader方案.json`。新通用ABI宜由R2私仓自己出生reader或先内部验证同一s；此轮不改已加载R2、不实现reader、不运行owner。即使R2全集成立，也不自动覆盖旧R1/其它producer、所有物理候选/choice历史或全submit源资格。
