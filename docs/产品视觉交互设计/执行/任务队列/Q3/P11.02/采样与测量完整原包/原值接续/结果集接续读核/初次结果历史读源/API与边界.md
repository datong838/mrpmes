# 初次结果历史读源 · 作者候选1

这是供未来唯一结果writer私持的**历史来源reader**，没有创建规范input、结果集、回执、world、Schema、namespace或任何业务ID。它复用既有原件；不是正式161/139源发行、通用同owner证明或实际提交实现。本目录有限验证是作者核，不冒独立审查或actual sourceReady通过。

## 固定ABI

```js
createInitialResultHistoricalSources({
  prefix, lease, sourceReady,
  physicalReader, receivedOwner, methodReader, declarationReader,
  publicationAuthority, publicationHistoryToken
}) // exact9字段 -> {reader, control, boundary}
readInitialResultHistoricalSources(reader) // -> 全文历史frame
verifyInitialResultHistoricalSources(reader, frame) // -> 原frame
renewInitialResultHistoricalSources(control, {
  publicationHistoryToken, methodReader, declarationReader
}) // -> historicalSourcesRenewed/epoch + 只读false边界
```

`reader`/`control`是私有WeakMap认可的冻结opaque对象；归档、clone、手写flag或UUID不能恢复。成功创建按同一真实lease只允许一次。主writer必须强持这两个对象；失去control不通过重新建reader绕过。构造失败不占用成功lease槽。

构造首先且末尾调用真实`Coordinator.verifyClosedInitialResultSources`。显式参数逐一绑定真实ready材料：P.verify当前物理frame及capture真正历史proof；R2.verify当前selected item绑定真正receivedOwner，并逐原key读取整个input/receipt及item；M.verify当前read_original context/admissions绑定该周期真实methodReader；D.verify两个真实missing品牌frame绑定实际declarationReader；A.verify该ready.bundle绑定同一authority和实际history token，再核同policy。

此处的prefix是主线可信保留tuple，不能向普通UI开放任意owner/controller构造接口。没有公开ABI证明所有独立模块的同仓owner耦合，`genericCrossReaderSameOwnerBrandProven=false`保留。

## 发布后历史读

构造后不再调用Coordinator、Fixed.current、P.current/Root当前头、S.current、N.prepare或执行资格。历史读按当前各来源的字段读门逐次实际执行：

1. A新history-purpose读/verify policy与**新取的**Schema bundle。A内部继续真核S/D/N历史读门；全部固定Schema IDs/正文/生命周期及原policy必须同构造时。
2. P.verify真实历史proof，沿原命令key核当前历史字段读取权限；不把原inspectionVersion改成未来当前版本。
3. R2逐已使用的原key读完整input/receipt/bytes/digest与原始item，验证真实owner品牌和原物理历史proof。
4. M以`read_original`重读context与测量当时完整admission。精确request的数值字符串/时间/真实员工/仪器/校准不变，完整method/characteristic/instrument/calibration/person/SOP/policy原文不变；当前履历可返回后来事件，但不能改已核原件。当前issue=false不等于撤读，仍不授新receive。
5. D以原read policy和原read身份重读两个missing品牌frame及完整原文；责任员工、角色、原物理引用和bytes保持不变。

每个read返回另一个WeakMap帧；verify再次执行当前门/完整原件读取和品牌核验。缓存的是不可变原数据，不是有效资格。普通clone、跨reader或续源前旧epoch都拒绝。

`historicalPhysical`/`historicalFoundation`和`fixedBindingHistoricalSnapshot`明确是初次准备时的只读历史快照；后者不再提交Fixed.verify，也不是当前Fixed品牌。结果writer自己的原B/R/raw/当前CAS仍由其唯一world保管。本reader不返回未来R/native结果或响应unknown查询，不替代writer原键查回。

只返回实际使用的3个测值条目、其2份完整R2input原包，以及2份缺测原件。原候选全集3input/9item读取是构造ready周期的前置事实，不把全部未使用候选导出成结果历史来源。

## 只读续源

在原authority分别真实重发只读凭据后调用renew；不要求旧已失效token，也不要求receive/issue/current材料。必须同原A policy/namespace、全部固定Schema IDs/完整正文、M policy与tenant/site、D policy/原read身份/inspection/attempt。

所有新A/P/M/D检查及完整已用材料核验先完成。最后一个可能失败的外部调用是`R2.renewReceivedMeasurementReadAccess`，它本身验证原owner/policy/scope后只换read token、不换receive。之后本reader仅同步保存新token并epoch++；没有await、用户回调或后置可失败业务写。任何预检失败不改变reader凭据；R2不合法也不能进入本地切换。这是读凭据接续，不声称跨world领域事务。

续源永不把旧bundle.frame放到新token下重新验证；真正A.read返回新品牌bundle，其固定Schema内容核同。旧帧永不复活。若新治理政策或新Schema身份替换原政策，必须后继明确版本/治理桥，本版拒绝默认迁移。

## 有限运行与未完成

主文件syntax通过；29项作者有限检查覆盖：实际hard-import无owner拒绝；六个显式synthetic品牌的逐角色构造绑定；同lease一次；完整原值/缺测/bytes；当前头变化后历史读；issue=false仍读；A/M/D/P撤读拒缓存；外policy或Schema换ID拒；新epoch显式续源/R2只读接续及旧帧拒。

`syntheticHistoricalBrands.mjs`读取已有35档案只是为了有真实数据**形状**；其中opaque对象、源门和周期证明是明确合成测试替身。没有真正关闭Root门，没有调用23822，没有实际新reader挂进真实world，没有actual pending/observer/租约正例。实际creator/reader/runtime接合由主线另做全读主审与真实验证。
