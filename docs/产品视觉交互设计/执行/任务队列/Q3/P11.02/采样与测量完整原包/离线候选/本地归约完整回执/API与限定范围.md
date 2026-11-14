# 归约完整候选回执 .2

固定入口 `reconciliationPacket.mjs` export `createReconciliationPacketAssembler({verifyFrame,verifyApprovalUse})`。两 hook 必须由主工作单元硬绑定真实 source2 与独立 issuer2；普通 UI 不可注入自证 lambda。内部实例化已独审 `reconciliationNativeProjection.v2.mjs`，私有文档仓每次角色读、read/packet/complete 都重新核当前 source、approval 和原 body/Schema 字节；跨工厂/clone token 拒绝。

接口：

1. `prepare(B,frame,plan,ctx)` 返回 opaque token。ctx 必有 nonce、transactionId、receiptId、eventId、resultArchiveId、key、at、sequence、actorId、tenantId、end=desktop、executeAllowed=true。批准 use 的 key/receipt/time 必精确一致。commandRevisionId/logicalSchemaRevisionId 若给必须等 target，最终均使用已批准 target 原身份；其他 Schema 与Doc IDs由私有 writer nonce/key稳定分配，全部是 tentative。
2. `invoke(token,handler)` 仅一次同步调用，handler 收 v2 的 `{B,frame,approvalUsePlan,context}`。必须返回真实领域 assembler 的完整 `{result,affectedObjects,evidence}`。不能仅返回结果摘要；新增 full raw/typed/content/前链/实际账号/whole interval/CAS 核在 invoke 当次执行，失败 token 封死，不得产生后续 packet。
3. `read(token)` 仅已执行且当前仍有权。返回投影副本与具名 handler-output-reference.2；不暴露未来提交许可。
4. `packet(token)` 产准确 selected592 B/T/privateExecution/R/event、完整文档与Schema proposal、真实 LOCAL archive、LOCAL snapshot。准确 nativeResponse 没有 schemaVersion。原R的 completed/posted/committed_domain_effect 是拟提交字面语义；整包仍 commitEligible=false、allocated/uncommitted。
5. `complete(token)` 产待同 world 安装的 domainRows、localRows、localSnapshotRow、approvalInstallation、documents、schemaRecords、commandDefinition/intentDraft、真实 after、writeChecks、expectedAffectedObjects。handler不会再次执行。

## .2文档池与闭包

五 native角色正文仍由 v2 projector 的规范 helper 生成并逐字核：businessIntent/current137Source/current137Guard/projectionManifest/native137RoleBindings。精确原selected592根及完整registry按原 URI/ref保留；非logical Schema分配新 tentative ID，logical与command ID复用已批准 target。

新具名 LOCAL packet .2 角色：approval-issuance-manifest、handler-evidence、transaction-evidence、source-used、native-source-used。实际批准各阶段原件完整 body/bodyBytes/hash/原Schema/独立接收registration只在实际 documents 池各存一次，不改发行原字节。manifest 保存原件DocRefs及 target/policy/rows 具体原正文位置、完整issuedOriginals digest、原读metadata；source-used只引用current137Source和handler-evidence，不再重复完整frame/plan。native-source-used引用实际intent/native/privateExecution摘要与transaction原件，不另复制全B/native。

handler-evidence.2 是新LOCAL规范：完整before/after的可再生编码metadata用显式byteStorage取代冗余numeric utf8Bytes；raw rows/writeChecks完整保，domain content/schema指向实际池；剩余证据字段、批准安装摘要/引用与原actualHandlerOutput digest都保。它不是原domain object字节的静默重签。packet/record.handlerOutput只给准确result/affectedObjects加该原件DocRef，不递归复制after/content/schema/完整批准计划。

六个wire view保存完整canonicalText、digest、byteLength、codec与明确byteStorage，向量可由TextEncoder原文精确再生。文档原canonical body内属于已存在原件的字段保持原值；不为减少大小改写任何原bodyBytes/摘要。暂定 `LOCAL.QLT02.reconciliation-wire-json.2`；规范原外层B/R字段不改，未冒原mes.command-envelope.1字节发行。

原source frame中的历史父DocRefs仍沿同一真实Root既有documents读取，新回执新增DocRefs在本次documents池闭合；不能把本次新池当脱离原Root的全历史源恢复包。

## 同world批准安装与四facts

complete不调用issuer消费setter。bindingBefore=实际active1源，bindingAfter=实际consumed2候选，use有本次真实key/receipt/time；not_installed需实际主world查空后同事务安装，installed需真实CAS，不能拿null/撤读当首次未安装。

准确517 `typedRegistrationMap/316` 声明 approval_command_binding 静态产品kind：原文件SHA e101782cb032797fa613d30d728afbbbf21860a62a4971ace07043b4674b0f04。候选同事务创建或复用business_subject六列，事实目标为真实binding.id，fact.committed_version取binding.lifecycle_version2，target_created_at取实际binding.created_at，不取目录row_version。

本固定两changed成员时 affected/facts 为 attempt + changed2 piece + binding，共4条；不为完整五件输出伪造未推进成员facts。准确 command_receipt/outbox列与完整LOCAL snapshot均生成。event.sequence取全世界下一事件序号，不混attempt/control版本。

## LOCAL source mirror边界

其余12表已批准来源行放 `approvalInstallation.issuedRows`，命名空间明确 `LOCAL.QLT02.approval-source-mirror.1`，有独立完整列Schema；formal161ForeignKeysVerified=false、objectIdsAreNotBusinessSubjectFKProof=true、pendingSourceSubjectMappingGap=true。snapshot_item/dependency_member的原subject_id当前对象UUID不能冒正式business_subject父FK。主工作单元应放独立approvalSourceMirrors池，不据此声称已安装正式161全父链；只有受核binding/use与领域实际写集由主world原子安装。

LOCAL结果provider `LOCAL.QLT02.reconciliation-result-archive.1` ID独立于LOCAL receipt snapshot ID。没有正式641、global139、SQL或整41验收声称。

## 实测范围与首证

所有本目录运行都明确 synthetic trusted hooks 或归档actual proposal作为结构数据；没有恢复旧opaque owner、没有额外新建真实prefix。旧21 synthetic与15结构为各自冻结源点，首RangeError发生在结尾巨型重复JSON输出，保首错误/原脚本；随后按完整body/Schema各文件分存，断言不弱化。最终定向检查的当前source SHA/结果见stable-point.json。实际source2/issuer2/domain2/packet2/Root与审批时间推进、故障、lost恢复要由主线单次真prefix联核。
