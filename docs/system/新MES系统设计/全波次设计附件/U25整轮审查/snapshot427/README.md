# 发货五角色、真实快照与来源阶段一致性修正

MEM-0427，2026-10-18。只方案，不发货、运行SQL或变更数据库。完整141模型仍854表13208列7725FK、13张按月分区载荷表；旧MES只读。本轮候选解决序列化与阶段边界，7来源provider正文的完整141采用仍未完成。

## 阅读顺序

先读509五角色职责、363完整发货、501的141来源，再看[本候选包](发货快照相容五角色与来源阶段修正候选包.json)、[实际表列与约束](141真实快照列约束与五角色保存身份映射.json)及[装配与回放程序](逻辑原键纯意图完整响应与实际结果无环装配程序.json)。历史425/426保各自原字节，此文承接并修正其快照边界。

## 核出的实际矛盾

141实际表是command_receipt_snapshot，保存request_json/response_json；不是名为command_request_snapshot或command_result_snapshot的表。它要求原请求顶层idempotencyKey与真实行一致，原响应顶层status=completed及receipt身份/原键/完成时点一致，首次replayed=false。

425的logicalRequest是严格对象且没有idempotencyKey；response是带nativeResult的业务包装体，没有顶层status/receipt。直接按它们保存所谓完整快照会不满足现有设计CHECK。仅改URI或写“原请求已保存”不能解决。

本轮保持141模型和CHECK不变：可重放逻辑封套增加同原transport复制的稳定operation key，纯业务意图不包含key；完整响应增加同一真实回执的顶层封套，全部原业务包装体保在result。没有把request_schema_id改成transport，没有削弱原键核验，也没有另造快照表。

## 消息、摘要和物理存放

|对象|包含什么|实际保存身份|
|---|---|---|
|纯业务意图|原完整业务、选择、观察及必要既有证据；不含operation key或本次proof|domain draft中封存内容；纯意图摘要|
|transport|同原key、命令版、已封存intentRef及必要批准引用|contract transport_schema_id；execution binding的transport_json/digest|
|logical replay envelope|同原key、完整纯业务及逻辑合同身份|contract request_schema_id；receipt snapshot的request_schema_id/request_json；payload_digest|
|execution input|真实当前来源、守卫与完整native INPUT|execution_schema_id；execution_json/execution_digest|
|完整response|schemaVersion/status/同一实际receipt/result（原完整业务体）|response_schema_id；snapshot.response_json/response_digest|
|event|实际事件/序号/原结果及同一receipt身份|event_schema_id与原outbox；不冒response|

原key属于可回放操作身份，不是企业业务语义。纯意图摘要和完整logical payload摘要目的不同；后者覆盖本次逻辑封套中的原key。dispatcher由真实transport和封存pure body构造logical并核同key，不让caller另填后台proof。

首次完整response的顶层receipt与内部nativeResult.receipt源于同一个真实回执，id/code/key/逻辑请求Schema/完成时点相同；完成时点统一UTC六位小数，与timestamptz真实值对应。原领域结果仍区分草稿、正式、诊断；posted命令不自动代表银行/设备/业务放行成功。完整业务输入树保持，正常发货的非法泛化物料scope由明确profile限制。

## 来源与结果不能形成摘要环

冻结pure/原key→logical payload→当前source/guard→private INPUT digest→同事务实际结果和待插身份→post-only sourceUsed→完整response digest。sourceUsed可以记录本事务真实receiptSnapshotId/executionBindingId等身份及冻结输入digest；不得含包含自己的response_json、response_digest或自身contentDigest。

先生成组装所需真实待插身份，再构造完整响应；数据库按实际立即FK先插command_receipt_snapshot，后插command_execution_binding，再按各结果anchor/payload/document的实际FK序同事务完成。预分配身份只是组装句柄，提交前不作存在证明、不对外可见；不能先发送“已提交”结果再补业务。

## 35条声明的实际阶段

|阶段|声明行数|解释|
|---|---:|---|
|准备输入|7|冻结意图后由可信后台捕获，最终事务仍重核|
|最终事务重核|2|guard不是外部写令牌，权限/完整根/预算/期间在实际事务中核|
|原输入回显|10|只回显真被使用的原准备内容，不读今天值替换，不证明已提交|
|实际后置记录|4|实际sourceUsed，提交后可见，不反向喂入自己准备阶段|
|正常发货强制NULL|12|通用noMaterial/preOrigin字段的base与条件重复声明，本正常入口不产生对应内容|

35是带条件的声明行，非35个唯一运行实例。[逐项表](35声明准备重核回显真实结果与NULL分支逐项判定.json)保留所有原路径、条件和provider。正常发货只有existing_issue_effect、warehouse_only、mixed：必须真实custody/库存正实发，不能用origin_creation、reservation_only或no_material_effect绕过实物效力。

正常custody路径stockEvidence为NULL，直接issue根非空；warehouse/mixed需要真实stock证据，preOrigin/noMaterial均NULL；直接消费issue根与跨issue实物祖先分开。其他命令合法创建/预约/无效力模式仍按各自合同，不被本专门profile删除。12个NULL声明不是从全局1415未定义位置中核销12项；其正文仍可能被其他入口需要。

## 原键查询与重放

保存首次完整response时replayed=false。原键查询经当前访问授权后，原业务结果、原Schema/完成时点和原sourceUsed不重算；只在返回副本的顶层receipt标replayed=true，内层原业务回执保持原件值。原snapshot及response_digest始终指初次原件，不能写回今天的重放标志。

真实shipmentEvent换新command key仍受独立事件去重，不能把旧key的completed回执冒成新key成功；返回冲突/可查原结果的对账路径。unknown/processing/缺原件只按原key核对，不能重发或用今天库存/规则头重拼。

## 公共问题的范围与下一步

[592入口根形状逐项核查](592提交候选逻辑原键与完整响应根形状逐项审查.json)实际读取当前候选选择：592逻辑根均为严格对象且不能容纳快照要求的原key；345响应根也不能容纳完整顶层status/receipt。这是候选设计的公共边界缺陷，本轮未修改全局选择，不能描述成已部署故障或已经全入口修复。另247响应根未被这个直接根判据判错，仍需精确Schema/原回执身份核对，不自动通过。

下一波优先统一592逻辑重放封套及相应响应根、Schema版本/原回执元数据，保全部领域业务和caller方式；然后回到7 provider与其他领域实际内容。35阶段说明不代7 provider的141字节/算法全部采用，专用政策编制、归属prepare/apply、独立计件、各域岗位/输出/Wiki及1415/物流72仍按主线完成。

有限核查：33新结构节点、78处新节点普通引用；实际表列/复合FK与原JSON路径核对、6布尔条件模拟、12设计见证和592根形状逐项审查。无完整Schema引擎、SQL、实际并发或企业验收。数据库模型原字节保持，目标仍未完成。
