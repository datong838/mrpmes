# 发货入口五角色、141内容绑定与实际回执修正

MEM-0425，2026-10-18。只设计。唯一入口WH-04 / delivery.postShipment / AV458-e48ec0ac7bc8c6c8b514；本包尚未形成可选择的完整141入口，不执行发货或SQL，原592选择和141模型保持。

## 阅读顺序

先读系统363的完整通知/直发、订单/stock、仓库/员工保管业务，再读501的141归属/实物/质量内容；本页解释五角色与发现，[候选包](发货五角色可达结构与141精确内容候选包.json)和[四选择精确绑定](五角色四选择与141正文精确绑定.json)提供准确路径。完整纯业务与material facet经解引用逐项比较保持；不是只保字段数量。

## 从操作者意图到同一次结果

```mermaid
flowchart LR
 A[岗位选择真实物料与发货范围] --> B[冻结完整业务意图]
 B --> C[后台读取当前141事实与证明]
 C --> D[回投四选择 核全部守卫]
 D --> E[按统一根锁序重核并提交]
 E --> F[一份真实回执与结果快照]
 F --> G[响应 事件 原键查询]
```

transport只携命令版、幂等键、已冻结意图及批准绑定；logical保全部纯业务/材料facet；execution才由后台装配当前proof和原生正文。四个选择分别是custody、custody group、订单commitment、发货policy的真实既有身份/不可变证据，caller不得上传当前proof来取得权限。保通知/direct、订单/stock_sale等原分支、客户条件、正原量和真实件数/量测，不因新归属放宽。

两份独立文件保证无字节摘要环：先固化[25节点原生闭包](contracts/native.reachable.bundle.schema.json)，再由[五角色与纯业务](contracts/five-role.bundle.schema.json)固定它的真实字节digest；原生闭包不包含锁定自身字节的纯业务节点。共31个实际可达节点，未带入其他入口不可达的1584节点池全部正文。可达节点减少不表示删掉业务能力。

## 四选择与正文的准确位置

|选择|private实际路径（均在actualNativeRequest/nativeInput下）|141内容状态|
|---|---|---|
|custodySourceChoice|baseRequest/payload/lines/*/custodyEvent|绑定424 physical:shipment.custody|
|dimensionGroupChoice|baseRequest/payload/lines/*/dimension/sourcePicks/*/dimensionGroup，仅custody_group_managed oneOf index2|绑定424 quality:shipment.group；stock group分支另核|
|commitmentChoice|baseRequest/payload/lines/*/commitmentAllocations/*/commitmentRevision|原正文仍须完整141当前帧整合|
|shipmentPolicyChoice|baseRequest/payload/shipmentPolicyRevision|原正文仍须完整141当前帧整合|

每次回投用选择中实际字段逐值核真实模型列；正文证明同tenant/actor/意图/模型/布局/readView及实际来源，不能用单一hash相同代物理子集或批准。群组路径在stock和custody两个分支都有，不能按字符串搜到即当唯一命中；本包明确只绑定custody分支，完整stock分支保持。

## 本轮发现：此前七处版本修改不在真正回执里

419候选当时在大型输出池七处requestSchemaVersion作了替换；这七处不在本发货入口实际可达的receipt结构。实际receipt原来没有该字段，因此旧统计不能证明本发货回执已经绑定逻辑请求版。

425在真实可达receipt新增requestSchemaVersion、requestSchemaRevisionId、requestSchemaUri；event新增相同逻辑请求的version/revision id。值来自实际冻结logical schema注册及已提交command request snapshot，与actualReceiptId、结果快照及原key一致，不是新增SQL列或伪造现在已签发的UUID。只有一份真实领域回执；外层不能再调旧endpoint再拿另一份回执。

affectedObjects采用141实际全PK/versionKind codec，含分区复合键、无独立版本的不可变事实，不再用通用objectId加CAS代表一切对象。这是未发布设计候选的明确结构修正，不声称曾部署接口已完成迁移。

## 结果身份与查询

响应与事件中的两份结果结构同时加强：custody_only必须inventoryTxnId=NULL、库存dimensionAllocations/createdGroupMappings为空且真实来源全custody；stock_debit必须真实txn且来源全stock；mixed须有stock和custody两类真实映射，txn只表示stock部分。每custody行必须真实custodyShipmentSourceId；stock行该字段为NULL。金额/客户签收/核费/付款仍非posted shipment的含义。

byKey只按同tenant/code/key读取已提交原receipt/request schema/快照，不查今天库存重拼。completed重放原结果且replayed标明；processing/unknown持续只读对账，不能换key或重调原生endpoint。物理shipmentEvent namespace/eventKey的独立去重继续保留，防换命令key重复实际出货。无权查询返回受限状态，不能靠key枚举别人的发货与金额。

## 仍待补的内容与核查边界

来源/守卫/source-used原清单对此AV共35条条件声明，不是35唯一实例路径；每条条件、原provider和新可达路径都保留。它们与政策/承诺141正文及其他DocRef角色仍未全统一，不能把两处141正文绑定或五角色结构完成当整个入口可用。完整必要根/批准/质量/客户/期间与所有writer采用仍须完成；独立计件及原1423/物流80仍开放。

有限核查：31可达节点，完整纯business及material facet解引用后与419相等；四路径精确核、两份输出模式约束、实际一份receipt身份；31节点加实际全PK provider共928普通引用可解析。12组正常/冲突/unknown/权限设计见证，无完整Schema引擎、真实发货/并发或企业验收。[自审修正](425自审可达回执缺项与输出约束修正.json)单独记录实际缺陷，不把语义未完成掩在导航或哈希通过后面。
