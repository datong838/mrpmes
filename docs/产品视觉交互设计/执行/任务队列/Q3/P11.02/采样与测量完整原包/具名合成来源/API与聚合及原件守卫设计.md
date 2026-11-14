# P11.02 独立来源工厂：API与聚合、原件守卫设计

2026-10-27。设计协商已获模块负责人认可，根窗口WH01-NAV-WINDOW-20261027-A要求安全点后暂停源码。当前physicalSources.js尚未新建，本文件仅记录准备实施的合同，不是已实现API或业务通过。仅写本目录；不改Model/Wire/Codec/UI/原inspection三文件，不HMR/restart/浏览器。恢复须等模块负责人明确通知。

## 文件与导出边界

恢复后唯一运行源码为`docs/产品视觉交互设计/交互原型/src/domains/inspection/physicalSources.js`。将复用已存在physicalCodec的clone/freeze/canonical/digest/uuid/version/utc6/instant/id，统一SYN-Q3-physical-canonical-1，不重复写另一摘要算法，不导入未完成Model或Wire，不导P11.01未发布草稿。

拟导出：

- `physicalSources`：deep-frozen固定本地cohort。明确producerKind=local_visual_origin_producer，sourceGuardAndBodyAdoptionComplete=false，不是企业已发行Schema/租户producer。含scope、observedAt、原件目录、actors、roles和固定场景事实。
- `makeRecordBody(scenario='shared')`：从固定独立已发布plan/inspection与原采样input事实构建准确record payload。scenario为shared/independent/unknownCustody，不读取拟提交body，不生成未来collection/requirement/group/piece/use/attempt ID。
- `defaultPhysicalContext(kind,overrides={})`：返回合法本地默认上下文；完整字段见下。UI可从真实identity树读取职责，而不是只凭角色标签。
- `observePhysicalSource(kind,confirmedAggregate=null,scenario='shared',at=physicalSources.observedAt)`：独立原资料producer模拟器；只读固定cohort及writer已确认实体，生成该动作完整原body、原input、receipt、bytes与provenance。kind严格record/reserve/recordStarted/cancelBeforeStart/recordOutcome/reconcileUnknown。
- `physicalSourceIssues(kind,payload,aggregate,source,currentContext)`：返回具名错误数组。核待提交payload与独立来源、全父链/完整成员/当前用途、历史事实及相应原件的实际一致性；不能仅凭source自报passed、UUID、digest或client flag准入。

observe返回概念结构：

```
{kind, scenario, observedAt, body, bodyBytes, bodyDigest,
 input:{id,schemaRevisionId,receiptId,sourceSystem,sourceKey,bodyBytes,bodyDigest},
 receipt, originals, provenance, resolved}
```

body是**原准确payload形状**，包括源input身份，不能加入resolved或其他自由证明字段；bodyBytes是原canonical UTF-8正文，bodyDigest是该正文前像角色。input元数据/raw与receipt分别有自己的前像和摘要，不把source file SHA、report digest和业务正文digest混用。

当前default上下文：

```
{actorKey,actorId,readAllowed:true,executeAllowed:true,end:'desktop',
 purpose:'local.quality.physical.'+kind,observedAt:physicalSources.observedAt}
```

record默认collector；reserve/recordStarted默认operator；cancelBeforeStart/recordOutcome/reconcileUnknown默认reporter。actorId必须与所选actorKey真实accountId匹配。归约批准由独立reviewer原件提供，不把reporter登录或按钮确认冒批准。允许同人履行政策允许的不同职责；只有明确独立要求才比稳定自然人。

`physicalSources.actors`拟含collector/operator/reporter/reviewer和同人别名账户，逐人保account→employee→person、资格职责、scope、有效窗；`roles`仅提供对应key/label/duties供UI显示，不签发IAM。

## writer已同意的聚合字段

```
{
 inspection:{id,version,lotId,planRevisionId},
 collection:{id,control:{id,version},inspectionId,lotId,planRevisionId,
             sourceInputRevisionId,sourceInputReceiptId},
 requirements:[{id,criterionSourceId,methodBindingId,groupId,minimumSampleSize,required}],
 groups:[{id,methodRevisionId,pieceIds}],
 pieces:[{id,clientPieceKey,groupId,physicalStatus,custodyStatus,retentionUntil,
          handlingPolicyRevisionId,control:{id,version},
          sampleCode,collectedAt,collectedById,keeperId,storageLocationId}],
 uses:[{id,requirementId,criterionSourceId,pieceId,groupId,requirementSampleNo}],
 attempt:{id,executionKey,kind,retestOfAttemptId,status,control:{id,version}},
 attemptPieces:[{id,attemptId,pieceId}],
 coverages:[{id,attemptId,attemptPieceId,pieceId,sampleUseId,requirementId,criterionSourceId}],
 outcomes:[{id,attemptPieceId,pieceId,revisionNo,physicalEffect,...}],
 selectedGroupId // 可选：independent场景选择既有另一组
}
```

writer成功record才用私有nonce/key分配group/requirement/piece/use等ID，后续source可引用这些已出生实体。fixed本地原input/Schema/批准原件可以各有自己既有身份，但不得在record前替未来领域实体分配ID。source工厂不得从拟提交payload补aggregate缺项；缺已确认父即明确报告具体差额。

writer补存sampleCode/collectedAt/collectedById/keeper/location是原事实，不要求其此前旧模型已有。别把当前piece保管字段从effect“完成”自动归库。若需后续多attempt历史，父模块应补独立confirmed attempt历史与前件结果，而不是用一个active attempt覆盖过去再让工厂猜retest父。

## record 的服务派生 resolved

父模块明确要求如下契约：

```
resolved:{
 groups:[{key,methodRevisionId,criterionSourceIds,pieceKeys}],
 requirements:[{criterionSourceId,methodBindingId,minimumSampleSize,required}],
 retentionByPiece:{clientPieceKey:UTC6},
 bindingBySource:{criterionSourceId:methodBindingId}
}
```

这些来自固定plan/全source选择、受信sharing policy、handling固定政策、原body解析和完整source input，**不是客户端分好组自证**。guard独立重建resolved并核逐值/集合/计数/真实父；writer只消费guard认可的同份source.resolved。group.key是同次服务解析计划中的技术定位，非未来group UUID。

- shared：固定两源A最低2、B最低5，完整相容事实齐；实际5 pieceKeys，A2/B5共7个use，各原源sampleSize/required保真，group.required=OR。
- independent：独立原政策或受信场景事实选独立采样；A2、B5共7真实pieceKeys，两个组。不是对5件复制UUID补数量，也不拿same method或digest冒共享批准。
- unknownCustody：采样发生可有原件但交接未确证；准确body用unknown custody原原因。可record，resolved不伪已入库；reserve阶段因custody阻断。

同一固定plan如何对shared/independent表达适用政策，应在固定cohort明确两份规则修订或明确受信政策选择与source scenario关系；不得仅相信调用者scenario字符串就给相同原input强改共享。guard必须检查独立scenario的原input/政策身份及原bytes，不能把source共享模式改名当新原件。

## 七具名原件与最小内容

1. **SYN-QLT02-PUBLISHED-PLAN-1**：独立既有已发布spec/route/plan与必要set3/member；完整item/source/selection/resolution/input2/sample-plan2/method binding全集，前像和原bytes一致。无P11.01父关系。固定target的planRevisionId与set/member身份不互换。
2. **SYN-QLT02-INSPECTION-1**：同tenant inspection/material_lot/plan/item/site/partner/法人，当前真实inspection version及既有开立原input/receipt。当前161 business_subject仅6列typed目录，真实资格从对应domain repo核，不采用旧source84的362桥槽作为当前布局。
3. **SYN-QLT02-METHOD-1**：固定method的SOP原bytes及字节摘要、独立出生draft/conversion/claim/report/dependency/approval/receipt、固定instrument全集/校准、method control当前版/状态、样件UOM与测量UOM、明确受信window算法/Schema/参数。可声明本地固定政策已存在，但不借ROOT5或随机role UUID。
4. **SYN-QLT02-INPUT-1**：真实本地quality_input_evidence_revision全列、serialized body、原角色/Schema、原receipt/source tuple/实际inspector。集合collectedAt/actualCollector及各piece collectedAt/collectedBy分别来自原条目；input原签收与本次命令签收不同职责，不能一律强相等。
5. **SYN-QLT02-HANDLING-1**：fixed allow_non_destructive_reuse/max_physical_attempts/retest_requires_approval/retention_seconds/allow_retention_extension与封闭parameters；原批准/receipt、storage location、实际双方交接/keeper、原policy固定来源。unknown custody保NULL/原因，不编已回库。
6. **SYN-QLT02-IDENTITY-1**：account/employee/person关系、任职和实际动作qualification、scope/UTC6半开窗、当前purpose/action/object/field读写。reporter/actualOperator/responsibleOperator/measurer各自职责，不从登录账号默认补人。独立审批比较稳定person。
7. **SYN-QLT02-PHYSICAL-EVIDENCE-1**：manual/native启动、not_started/dispatch fence、逐piece效果、原executionKey/成员/原outcome前版；unknown归约含独立T/validationReport/dependency/approval完整原包/bytes，原真pending不因按钮已确认而解除。

原件可有本地新的固定身份；其schemaRevisionId必须指同cohort的具名Schema原行/完整定义或准确原artifact映射，不以任意UUID冒企业发行。自定义局部source-report用明确local contract code，与原五工程checker/result严格区分；不声称该包新增正式checker、producer或共享Schema。

## 本地可复算的T/report/dependency/approval

这里拟制的是完整本地已发生证据的独立验证原件，不是先塞`passed:true`：

- `draftOriginal`保存固定T id/revision/bodyBytes/bodyDigest/目标command/原executionKey/完整attemptPiece成员/发生窗口/编制person及原来源ID。
- `dependencyOriginal`完整列本T原input、原execution/成员、原outcome前版、not-start/fence或实际effect、identity/policy/Schema等必要原件的id/version/digest/Scope；每条实际body可读取。缺少/多出/重复/错父均由guard独立重建名单判错，不能报告跟自己比较。
- `validationOriginal`声明明确local validator code与算法版本，checks必须由原件复算：same_root、full_members、original_execution、physical_evidence、temporal_window、source_bytes、identity_scope、independent_review等。各check含必要sourceIds和实际结论；结论由执行检查生成，不能将调用者给的空issue数组或passed当真。report绑定同T bodyDigest/dependencyDigest/target/purpose及原校验者。
- `approvalOriginal`保存完整审批实例/全部步骤/binding/current expectedVersion、原T/report/dependency/bodyDigest、明确目标command及purpose、审批person/记录时间/有效窗、原批准bodyBytes。按该T编制/处置人与独立reviewer关系核；当前actor权限另核，不能用旧method出生批准顶替归约批准。
- guard重新构造其所需source IDs及校验前像，从完整原件实际验证；篡改任何对外返回的raw body或report/approval快照不改变工厂的冻结独立事实。原件只声明本地语义准入，不把文件SHA/UUID/本地结构合法提升成企业可信发行。

## observe 各动作的来源生成责任

- record：只依固定inspection/已发布plan和原采样input；source.body不含未来实体ID。生成resolved完整分组和留样。
- reserve：必须已有confirmed collection/group/pieces/requirements/uses，选selectedGroupId或一个明确未处理组；body引用真实controls/current版本与full sampleUseIds；initial与retest NULL/非NULL依真实handling policy，不由caller flag切换。
- recordStarted：必须已有confirmed attempt及attemptPieces，产出独立controlled_manual原派工与实际start，或scenario=native时具名nativeExecution/fence；不发设备命令。
- cancelBeforeStart：必须reserved且有独立not-start与closed fence原件，source.resolved附原execution/证明内容和成员，不凭reserved/TTL生成事实。
- recordOutcome：scenario可normal/mixedUnknown/failedDamaged；对完整confirmed attemptPiece集合逐件独立出实际effect/人/时点/原input；mixedUnknown保部分consumed与其余unknown；failedDamaged明确measurementFailed=true且damaged，不拿record命令完成当检测成功。
- reconcileUnknown：须原attempt/原executionKey/既有outcomes与独立证明、完整T/report/dependency/approval；只对原unknown追加新确认修订，已确认consumed保持原事实，不重新计物理次数。resolved提供actualOriginalExecution、measurementFailed和原evidence语义，writer不根据client status自行推导。

## guard 实施顺序

1. 检查kind/scenario、plain完整对象/准确body shape、可用confirmed aggregate；当前context类型、actor关系、purpose/end、真实UTC6和本动作读写均先核。
2. 从受信固定cohort和confirmed实体重建预期origin，核input/receipt/bodyBytes/digest/schema/original tuple和全source原件。重建不读取待提交payload，也不使用caller伪resolved。
3. 原表/内容/原角色分别解析，完整固定plan与domain父链逐项核；canonical digest按明确角色复算，不拿current control状态混进历史fixed body摘要。
4. 核原payload逐值/全集与已确认当前CAS；源ID存在不代同父/全成员。piece/use/coverage/previousOutcome按实际主键去重与全双射，不以uniqueItems代主键唯一。
5. 调用精确微秒时间/资格/校准/保管/留样/方法当前状态与历史发生授权守卫；迟到历史effect/current记录用途分开，不以今日active否认过去损坏。
6. 必须批准的分支全量验证T/report/dependency/approval，独立稳定person、target/purpose/Scope/时窗及binding当前版；缺原件只阻该分支，不造passed占位。
7. record独立重建resolved；其他动作核resolved实际原execution/measurementFailed/逐件派生事实，确认没有未来域ID占位或原unknown默认none。
8. 返回具体可操作错误数组，不从异常串泄无权SOP/raw明细。完整成功guard不能自发写领域状态或消费批准；writer承担原子事实/签收/owner/unknown/并发。

## 时间与模式

原准确动作是UTC6，复用physicalCodec.instant整数微秒。采样与资格窗半开start≤actual<end；±1us成对反例，不用Date.parse毫秒比较。unknown/not_started的NULL严格保原分支，不虚构started/finishedAt。at是当前来源观察/受理时点，不改原collected/start/finish时点。

source工厂出原input与其receipt可声明在模拟采集时已经受理，不能用拟提交领域命令的未来receipt ID充原sourceInputReceipt。与writer成功命令R的receipt明示分离。source/actor返回对象deep-frozen或克隆；guard不把public history当私有权威。私有头/active/异步帧/StrictMode/原key查询由父模块Model负责，来源只给固定事实与独立重核。

## 恢复后最小验证

先record三scenario逐源full shape与无future IDs、resolved A2/B5计数/留样；再用已确认聚合测试每步原body及record exact schema，再加错父/漏多重复/use/control/±1us/撤读/同人别名批准/原件bytes/report/dependency变体。source工厂测试只写本子目录，保首红和源SHA；不能写旧inspection或P11.01证据。跨模块sender对合成原件的约定是设计，不是实际M5/企业数据供给证明。
