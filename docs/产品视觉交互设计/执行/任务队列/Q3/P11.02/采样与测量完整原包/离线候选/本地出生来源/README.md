# PhysicalRecordIncomingOriginAdapter.local.1

本包在根已有限采用的“五件后补两层装配”下，实际实现**一个record原输入及其五个实际登记handover依赖**的本地登记、Schema生命周期、opaque owner/current authority和同帧reader。仅本新目录写入，原4f handover registry、原fixed packet/source/.1文件以及raw/core/Session/live/shared均未改。未执行collection出生、未分配未来业务实体ID。

固定输入实际SHA c1a45676a6792390c56530f9cf84e739909083410fc3607e2dfc68ca102b6ce7；补料c052a9a234b5962d39387b04bd513c85ecec4d9417334129268401cd3f34fa3e；复用registry源4f63af1840afd2453883e760b5f5719990047cb53a9eb198b5a34ad24d134916。创建runtime实际readFileSync核这些bytes，不接受caller manifest/seed/hash/registered=true。准确business record完整Schema96dd655a…d40bd也实际读原bytes和SHA，不用目录数量代正文。

## 角色和receipt分层

incoming record input固定 `12eb6d4c-e3fc-44f5-8fef-a1245cd12ad0`，原完整body/bodyBytes/bodyDigest/raw/schemaRevisionId/receipt/system/key原值保存。原incoming source receipt固定 `9c75d281-768e-411a-8057-4b4b50734d76`，供新R.originInputReceiptId；incoming raw.receipt_id仍指它，schema_revision_id仍原efbd…，没有改成新adapter ID。

`record.registrationReceipt`是本owner运行中实际产生的新local_record_source_registered原件，记录实际record registration、origin、原incoming receipt及bodyDigest/实际登记actor/time。它与incoming receipt分列，不能替换R.originInputReceiptId，也不是161 command_receipt。`rawProjection`保原incoming十列投影，新adapter对它做结构/语义读取，不宣称原schema/正式FK发行。

五handover在原4f registry中逐件真实produceAndRegister，私有子owner/auth由本adapter持有且不外泄。frame中的每件不仅有body或布尔，还有真实registry行、Schema校验/激活/lifecycle、独立local source receipt及完整依赖。原seed receipt保输入性质，不冒真实企业command receipt父。

新adapter Schema独立declare→check→activate（0→draft1→checked2→active3，退役4）实际登记。正文schema使用原准确payload requirements/pieces/采样人时点节点及完整incoming源字段；没有整body const。incoming raw10、原local_source_received receipt各有完整封闭Schema/字节/digest。check运行实际incoming body/raw/receipt校验，保原完整payload Schema bytes/path/SHA、固定plan/inspection/lot/source/binding/requirement/use数量、active method/window、handling/storage、scope及原账号员工自然人证据；activate依真实私有校验记录，禁止activation:true自授。

incoming raw.created_by/actual_inspector_id保原资料接收账号/员工（reporter），不拿它冒B.actualCollector；发生采集人沿incoming body及固定原identity关系/record资格，当前登记issuer沿原collector账号/assignment/grant检查。原受理、原发生和当前登记三职责分开。此处是具名合成来源adapter，不替企业IAM/原issuer补签。

## API和实际frame结构

```js
const {owner,authority}=createRecordOriginRuntime();
declareRecordOriginSchema(owner,{key:'schema/d',expectedVersion:'0'});
transitionRecordOriginSchema(owner,{key:'schema/c',action:'check',expectedVersion:'1'});
transitionRecordOriginSchema(owner,{key:'schema/a',action:'activate',expectedVersion:'2'});
const issued=registerRecordOrigin(owner,{key:'record-source/1',expectedSchemaVersion:'3'});
const frame=readRecordOriginFrame(owner,issued.descriptor);
verifyRecordOriginFrame(owner,frame); // 首await后再核
// …主writer自己的纯候选与最终锁内检查…
verifyRecordOriginFrame(owner,frame); // 最终原子提交前再核
```

- frame.record.incomingOriginal：完整原record input；rawProjection/incomingReceipt/registrationReceipt/registration/schema分列。
- frame.handovers：五个 `{clientPieceKey,key,source}`，source为原4f实际reader全文。
- frame.source/fixedRequest/identity/plan/method/handling/inspection：实际受控来源原件。
- frame.layerMapping.collection：原record sourceInputRevisionId、originInputReceiptId、sourceSystem/sourceKey。
- frame.layerMapping.createdEvents：逐件handover sourceInputRevisionId与typedDetailsSourceInputRevisionId；actualOperatorId/occurredAt取该件initialStateObservation，不默认抄collector/collectedAt。
- frame.registryProof：root实际Schema/lifecycle/record registration及子registry实际Schema/lifecycle/五registration。

register只收key/expectedSchemaVersion，不收拟提交body、originId、handover列表或许可布尔。producer读取已经封入受控seed的独立事实；先把五件在子registry实际登记并全量读取核父，再产生root record登记。相同key完整命令重放同root registration/新registry receipt/原incoming receipt，不多写；改Schema版同key拒、同origin另key拒；caller加originId/新body/半包直接拒。新local adapter不重签旧profile/键/原B/R。

## 严格同帧验证与当前授权

`verifyRecordOriginFrame(owner,frame)`不是检查公开frameProof.true或hash。实际reader产生的冻结frame对象被登记在模块私有WeakMap，绑定原owner、root epoch、子registry accessGeneration、实际root登记id/bodyDigest及五个actual登记id集合。每次verify先走私有子reader当前授权，再查私仓记录和五个实际原件全文/登记集合；只有同一对象、同owner、同当前epoch且全部原件仍一致时返回同冻结frame。

frame/descriptor/owner普通clone、手写同字段/hash/proof、别owner、原key在新owner上均拒。当前readAllowed/issueAllowed、fields、scope、purpose、actor/账号员工自然人和半开窗经私有opaque authority更新，原frame不能带旧permission copy覆盖。撤权后reader/byKey/verify/inspect全遮；恢复同owner原key要重新read，原frame/descriptor不复活，新frame指同原件/原incoming及registry receipts。Schema生命周期变化也使旧frame失效。对外值深冻结/克隆，伪改导出副本不影响私仓。

`setRecordOriginCurrent(authority,patch)`只交主层可信local控制器，不交UI自授权。权限变更同时推进私有子registry观察和root epoch。verify保证的是**当前来源读取**，主writer自身的办理许可、期间、CAS/预算/方法当前执行准入仍由writer核，不能把source reader有权等同出生许可。

root Schema retired后可有权读原登记/verify新历史frame，禁止新register；没有重签旧body/receipt。authority/owner/私仓只驻当前进程，无持久化重启恢复，丢失owner不能bootstrap冒旧会话。

## 原子边界与局部范围

本包source登记与domain出生分开。五份来源可以在私有子registry独立先登记；root record只有全部五份实际可读和父链核完后才登记并可外发frame。中途失败不会暴露半个root record/frame；同原key重试复用已登记的同依赖后补齐，五条源各实际只登记一次。本包没有将来源事务冒整个collection/38行领域原子提交。

本地成功资格 `actualRegisteredRecordAndFiveDependencies/currentSameFrameReadAllowed`来自真实私仓记录与当前reader，能实际成功。globalIssued/nativeAdmission/formalIncomingCommandReceipt/sourceGuardAndBodyAdoptionComplete/birthExecuted仍false。完整B/R/T/E/物化/出生工作单元及UI、unknown原键恢复由主模块后继接入，本文不把未接部分冒交付。incoming原local receipt正式161 command_receipt provider仍是明确外边界，不因本地source登记而宣称已满足真实SQL FK。

## 有限实测

`record-origin-first-results.json`首16/16保原；raw/receipt完整Schema后recheck01仍16/16。`record-origin-stable-results.json`19/19及完整-frame原件证据，覆盖：schema实际生命周期与未校验激活拒、原incoming和新登记receipt分层、五实际登记与两层映射、私有frame首await/最终重复verify、克隆/假proof/跨owner/同ID异正文/同key异ID/半包拒、撤权及恢复旧frame拒、字段/用途/scope/别名账号/半开窗、retire历史读/新发拒、实际读入bytes变造、冻结副本、原global边界。

额外实际反例 `physicalRecordOriginRegistry.partial-fault-variant.mjs`由正常实现仅注入一次S3依赖前抛错，标明CONTROLLED TEST ONLY，不是运行入口。前两份已真实登记但root无登记/无frame，重试同key后恰五个origin-registered事件，无重复。另真await后撤读/恢复，最终verify旧frame都拒，新read才可继续。它们不是只测公开列表长度或自报proof。

有限Schema引擎是现有支持关键字实现，不冒完整标准引擎、SQL、企业IAM、正式发行/native或已出生。稳定文件/读源SHA见record-origin-stable-point.json。没有覆盖任何旧first/独立红，未向根重复问或直发M5。
