# 采样初生B：交接与初事件观察补料

稳定问题ID是 **QLT02-COLLECTION-CREATED-ORIGIN-01（采样初生B）**。M5在制目录的MGT008/MGT-008采样名称是历史别名，与根MGT-008 accepted_quote两表写集不同；本补料不重命名其目录，也不表示已采用出生候选。

固定 `M2-record固定输入与原件.json` 原字节未改，SHA256：`c1a45676a6792390c56530f9cf84e739909083410fc3607e2dfc68ca102b6ce7`。originals实际在 source.originals 列表。本补料完整复用五份既有plan/inspection/method/handling/identity原件，原id/body/bodyBytes/bodyDigest保持相等。原B和source冻结，未往其中暗补字段。

新增 `M2-record交接与初事件补充.json` 声明五份具名独立 **本地合成** 交接及初状态观察来源，五个handoverInputRevisionId均复用原B；keeper/storage/policy、采样pieceKey/sampleCode和inspection/plan/lot也同原。新增的是本地来源receipt、Schema声明、assignment/grant/same-person原件；没有分配collection/requirement/group/piece/control/event/use等未来业务实体身份，没有出生成功R或command_receipt。

## 实际员工与时间的明确出处

每件 body.handover 明确 actualDepositor/actualReceiver（accountId/employeeId/personId）、physicallyReceivedAt/confirmedAt、keeper/storage/policy、原采样事实；body.initialStateObservation 独立明确 actualOperatorId/actualOperatorAccountId/actualOperatorPersonId/occurredAt/physicalStatus/custodyStatus。映射到初事件的actual_operator_id/occurred_at时消费这两个观察字段，**不能从B.actualCollectorId/B.collectedAt默认填**。

| 件key | 交接确认UTC6 | 初状态观察UTC6 | 来源受理UTC6 |
| --- | --- | --- | --- |
| S1 | 03:51:10.000011Z | 03:56:10.000021Z | 03:59:00.000031Z |
| S2 | 03:51:24.000012Z | 03:56:28.000022Z | 03:59:06.000032Z |
| S3 | 03:51:48.000013Z | 03:56:47.000023Z | 03:59:12.000033Z |
| S4 | 03:52:05.000014Z | 03:57:11.000024Z | 03:59:18.000034Z |
| S5 | 03:52:39.000015Z | 03:57:46.000025Z | 03:59:24.000035Z |

以上均为明确声明的2026-10-28本地案例事实；不用机器当前时钟。各件已采03:50:00.000001Z ≤ 真实交接确认 ≤ 初始已in_storage观察 ≤ 原资料受理/审计 ≤ 固定包04:00:01.000001Z。来源raw.created_at和local receipt.receivedAt取同次来源受理时刻，未拿采样时刻当审计。留样由原handling.retentionSeconds=86400及实际采样时点计算，截止2026-10-29T03:50:00.000001Z。

本例实际观察人与采样/保管岗是同一具名自然人：沿原identity.collector的账号→员工→personRelations及record资格，明确声明其本人完成入储接收和初状态观察。不是把账号别名当第二自然人，也不是独立双签或审批。新增LOCAL assignment明确这两本地职责、policy/storage限制和03:40–04:10半开窗；新增field grant明确same-scope/account/purpose及需要的八组字段、同半开窗。二者均由独立完整body/bytes/digest保存，不改原identity.duties。原record资格与原采样保管岗角色继续实际核，新增职责只声明本地producer责任，不冒企业IAM正式授权。

267§3禁止reserve/cancel/finish凭空造回库；266§2/3要求初建真实保管人、专用位置和留样；268§3要求created保存原policy/保管身份/原来源；269§2 confirmed custody是实际证据、未知不得假in_storage。原文未规定初始保管岗与采样岗必为不同自然人，故本例不造不同人约束。若真实企业流程要求双方独立签收，需另供对应原件，不能用本同人场景通过该要求。

## 完整原件及raw边界

每件包含 body/bodyBytes/bodyDigest、raw和receipt。raw按当前161 quality_input_evidence_revision完整十列：id、tenant_id、created_at、created_by、receipt_id、schema_revision_id、source_system、source_key、content_digest、actual_inspector_id。schema_revision_id指本补料具名LOCAL内容Schema声明，其完整schema/schemaBytes/schemaDigest及角色原件均可检查，**没有声称已存在正式contract_schema_revision行或企业issuer完成**。

receipt.kind固定local_source_received：本地来源受理说明，不是command_receipt/command_receipt_snapshot/成功业务回执。故虽然raw布局完整、receipt引用可在本地合成原件中解析，未声称其满足真实租户正式FK/issuer运行。新raw.created_by为明确接收账号；actual_inspector_id为明确接收员工，二者与body实际观察的账号/员工/自然人链一致，不把账号UUID填员工。

原固定plan/input/handling等id引用保持，未借P11.01草稿或未交跨域fixture。`sourceGuardAndBodyAdoptionComplete=false`、actualOldIssuerVerified=false、actualOldSourceReaderVerified=false、historicalSuccessReceiptVerified=false继续明确保留；新增当前local来源不冒旧版历史证明。

## 初事件source映射供审核

`initialEventMapping` 仅有clientPieceKey、actual_operator_id、occurred_at、source_input_revision_id及准确created typedDetails，无未来事件id。typedDetails实际通过原 piece_event.details created 分支有限验证：schemaVersion/action/handlingPolicyRevisionId/keeperId/storageLocationId/sourceInputRevisionId/retentionUntil。

该本地映射建议：collection record来源仍为原B.sourceInputRevisionId；每件初事件 source_input_revision_id 和 typedDetails.sourceInputRevisionId 指该件已有handover revision，因为它的完整body同时封入本件真实交接与初状态观察。267/269未给“初事件source必须等record input”的公开字段等式，故这只是具名本地装配规则，交primary/M5审核后承接，不冒原合同强制。若出生writer选用原record input作为事件状态来源，应明确保存本件handover/初观察依赖链及对应准确语义，不得丢掉新原件或默填操作者/时点。

## 有限核对与原记录

`verify-M2-record-supplement.mjs` 只读固定包和补料；只向本目录写新结果且拒覆盖同名证据。stable结果16/16：固定SHA、完整五件双射、十列raw、原件bytes/digest及原身份pin、五维scope/职责/current grant/半开窗、保管与初事件时序/留样、准确created内层角色、无未来业务ID和明确边界。受控反例包括缺列/漏件/重复input、观察早于交接、受理晚于固定观察、撤权/越法人/独占end、账号冒员工、同人冒双签、旧原件变造、未来piece id、采样时点默认、错位置。

首轮暴露新增assignment/grant/same-person三个wrapper漏role，定位失败；首补料原字节保 `M2-record交接与初事件补充-first-red.json`，首结果保-first.json。仅为三个新wrapper补显式role后recheck01及stable绿；固定包和五旧original始终原字节不变。没有将首失败覆绿，也没有把本地核对当完整JSONSchema引擎/SQL/FK/native/真实许可/出生成功证明。

交父负责人审核后由父正式给M5；本agent未直发根/M5。材料来源SHA及本补料稳定SHA见 `M2-record补料来源与稳定指纹.json`。
