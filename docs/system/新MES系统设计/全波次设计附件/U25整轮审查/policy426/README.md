# 发货政策与订单承诺八正文详细设计

MEM-0426，2026-10-18；只方案，不运行SQL，不发货、发布实际规则或修改旧MES。141模型仍854表13208列7725FK/13张按月分区载荷表；本轮不增表、不放宽CHECK。

## 阅读顺序与组成

先读363完整发货、342承诺及501的141当前归属，再读本页。[候选包](发货政策承诺八正文与141来源精确候选包.json)列11结构契约、46依赖资源和精确角色；[归约与准入程序](八正文受控政策发布与全承诺归约程序.json)是详细计算/权限/时序；[四选择完整141目标](四稳定选择全部141正文与35条件端口接续.json)承接425已核的准确路径。四个选择都有141内容目标，不表示整个入口的35条件来源/守卫/used正文已统一。

## 八个位置分别补了什么

|原位置|新正文|必须核对的实际关系|
|---|---|---|
|policy.scopeAndPublishedAuthority|实际definition/revision/binding、专用profile采用/签署及当前权源|完整展开来源scopeUnits，不只第一条item；同选定发布版、实际法人/范围和当前控制|
|policy.shipmentKindsAndSourceEligibility|notice/direct及stock/custody许可参数|实际模式受准，direct仍有真实独立scope|
|policy.customerCreditAndQualityRequirements|客户、信用及质量义务/让步的固定修订|本次shipment_post用途和各实际源，不造质量/客户权利|
|policy.stockCustodyAndPhysicalSelectionRequirements|库存/保管/群组、片数与实测的固定要求|native正量与件数/实物独立，不能比例编kg|
|policy.commitmentAllocationAndToleranceDefinition|当前承诺、整命令聚合、通知容差/真实退回重开规则|容差不增加订单、质量、物量、信用或directScope额度|
|policy.eventDedupAndCorrectionDefinition|事件命名空间、真实生产者、防重及受准纠正|换command key不等新物理事件；unknown查原key|
|commitment.originalAuthorityAndEvidence|原承诺/实际receipt/真实证据文档及验证程序|档案原事实不被当前head替代，原批准不授今天发货权|
|commitment.actualRevisionAndUomIdentity|实际当前series/head/单位及完整履约/关闭归约|旧版可完整归档但不用于当前新发货；按整命令同series聚合|

11结构为8正文、2个141父体和1个严格参数契约。父体实际使用141原始行/raw与scope，六政策分项中的已解码参数必须逐字段等选定business_rule_revision.parameter_payload.jsonValue；SQL NULL、JSON NULL、缺资料不当默认允许。完整发布digest仍用既有发布canonical规范，不拿某section摘要代全政策摘要。

## 可配置与不可配置

配置内容包括允许的发货/来源类型、客户/信用/质量固定规则版、通知容差（无、明确原单位绝对量或百分比）、是否允许有真实依据的合同退回重开、受控实际事件命名空间。用户企业规则要经草稿、算例、模拟、独立批准、发布、范围绑定及当前治理核验；AI只能辅助起草/说明，不能自行放行、改历史或自动审批。

租户隔离、同一领域效力/回执、完整物量预算、实物证据、质量不造物、已知群组不能冒普通料、未知只查原key和禁止任意SQL/脚本均为产品约束，参数不能关闭。没有企业正式策略时留待编制，不把旧公司的常数填成新产品默认值。

## 与141实际规则约束对应

141的rule_kind枚举没有shipment，binding purpose_code也不接受shipment_post。本方案把发货政策作为inventory族的专用能力profile：inventory.shipment-admission.design.426.1，参数contractKind=inventory.shipment_admission，matching_date_basis=event_date；具体profile实际签署、schema注册及采用仍是未来真实事实，不能现在伪造UUID。

沿既有generic inventory binding使用purpose_code SQL NULL，但必须固定同一个专用profile/definition/revision，且legal_entity_id实际非空并匹配请求。NULL不代表所有库存规则都可发货；其他定义/任意宽范围binding不能竞争。另一种增加shipment枚举/专用物理purpose的方案需要连同所有规则编制/发布/镜像合同改版，本轮选择在已有库存规则能力内专门定义，不以非法枚举假装可保存。

多物料/多physical pick时逐scopeUnit核实际法人、工厂、客户、物料、规格及真实matching binding。相同优先级冲突报ambiguous，不能靠首行或UUID排序选一条。参数按真实shippedAt的event_date与法人工厂时区匹配，当前IAM、profile/publisher key撤销与规则控制在提交时另核；旧日期不复活当前权限。已发生的迟到事实沿记录与独立准入，不用正常发货重做已发生物理效果。

## 订单承诺的完整计算

Q为当前选择承诺的原quantity；F=实际shipment−有据reverse_shipment−实际且政策允许的return_reopen；C=实际close−引用原close的有界reopen；可发=Q−F−C。按真实series/order/UOM和各原parent/receipt/有效时点归约，不能只看head状态或当前退货总数；旧commitment/evidence原件完整保留。

同一原shipment的reverse_shipment与return_reopen共享累计可撤上限，不能各用一次整笔原量。发40、反向35后再重开10会超40；客户实际退回未允许reopen不自动减F。关闭重开只改合同义务，不生成物料；新Q不能小于已履约与仍有效关闭量。原量、质量、通知、合同与信用均有自己的约束，任何一方不足都不能发。

同一命令多个实际来源30+21都引用series Q100/F40/C10，必须合并51>余50，不能逐行各自看50而放行。已知负余额显示违例，未知保NULL，不裁0。旧head变更应source_changed/重准备，不能静默把用户选择替换成新版。

## 岗位、Wiki及入口边界

发货岗展示所选承诺/政策、获权可发量、物理/质量资格和安全阻断原因；规则编制岗看到本参数版本及算例，批准发布分岗。完整raw、IAM、别人的客户/报价不因DocRef可定位就公开。AI域岗位Wiki说明政策依据、受信时点、适用范围和未知，并链接真实来源；它不替审批或正式余额查询。

本轮只定义专用发货参数/profile及其读取；当前592里没有专用发货政策createDraft/reviseDraft。需补拟议rule.shipmentPolicy.createDraft/reviseDraft完整编制合同和复用既有发布/采用的准确映射，当前不谎称能通过某个通用JSON编辑器随便修改。该编制缺项与35来源/guard/used统一、全部必要根/批准/事务、独立计件及其他领域收口一起保留。

## 自审和证据边界

精确8原定义位置有类型去向，剩余原1423→1415、物流80→72；这些是定义位置，不是业务缺口或完成率。11新结构、46资源4980普通引用可解析；6精确算术、2累计拒绝算术及12正常/冲突/unknown/权限设计见证。自审修正了非法模型枚举假设、多来源只核第一binding和两类反向重复使用原上限。

当前本机及内置Python均无可用jsonschema库，未安装依赖；本轮没有完整Schema引擎、SQL、真实profile签发/业务/企业验收。模型原字节与旧资料保持。普通引用核查及以上算术只能证明对应有限关系，不能宣布整入口或全平台完成。
