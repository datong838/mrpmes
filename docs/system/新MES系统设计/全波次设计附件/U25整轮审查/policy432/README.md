# 企业发货政策编制、验证、批准与发布

MEM-0432，2026-10-18。只方案、旧MES只读，不签发真实规则、修改数据库或开发服务。先读97受控规则、292原生编制、289/326生命周期及426参数，再读本页。

## 本波交付与阅读顺序

[编制与发布候选包](发货政策编制发布与参数族差异候选包432.json) → [模型一CHECK差异](../../../../../dbmodule/新MES数据库模型方案/模型差异提案/发货政策参数族432/唯一参数族CHECK扩展与完整原值保留提案.json) → [两个作者及准确治理绑定](两作者九生命周期与签发采纳场景治理准确复用.json) → [完整处理程序](发货政策编制评估批准发布Scope与参数读取完整程序.json) → [参数与字段对应](编制参数Scope双CAS与模型精确映射.json) → [形状模板/业务判据](十四参数形状模板与独立业务判据.json) → [自审纠正](432自审参数族存储层次算法与治理边界纠正.json)。

## 不能把盘点容差当发货政策编辑器

inventory是SQL规则大类，现有26个parameter_family中没有shipmentPolicy；当前592也没有rule.inventory.createDraft。countVariance作者参数固定盘点容差，与426发货参数不同，不能只改profile标签复用。两新候选是rule.shipmentPolicy.createDraft/reviseDraft，使用426严格参数，不接受任意JSON编辑器、SQL或脚本。

物理差异只扩rule_capability_profile_revision.parameter_family的一个CHECK：原26值完整保留，增加shipmentPolicy。rule_kind仍inventory，profile用途validation，发货消费用途shipment_post，business_rule_binding.purpose_code仍SQL NULL；不写不存在的shipment枚举或非法purpose。全模型核对没有第二个参数族封闭CHECK。无新表/列/FK/分区，完整141仍当前评审模型，432独立提案待集中整合；不要保留旧CHECK同时新增新CHECK，否则新族仍被旧约束拒绝。

## 两个作者与真实保存

create请求固定definition真实CAS、validation profileAdoptionId、独立simulationAdoptionId、engineAlgorithmRevisionId、426参数、完整Scope和受权证据，可选已知baseline。新字段明确engineAlgorithmRevisionId指product_algorithm_revision.id，核实际code/version/manifest，definition.engine_version是符号版；不能拿请求名像manifest就虚构表或ID。

create在同definition锁下分配revision_no，同事务native revision/control/subject/唯一receipt/outbox出生。revise核native rule.row_version和control.lifecycle_version双CAS，限draft/validated/returned/withdrawn/rejected且无活动审批；完整替换并回draft，失效当前验证模拟批准资格，原报告留存。released/retired/cancelled不可改正文。两个动作都只保存草稿，不生效、不发货。

出生origin是direct_native，真实出生command/schema/receipt不可变；该族没有domain materialize设计，不接受假的materialized_domain。当前和出生的作者/回执分别记录，固定采纳不在发布时悄换成definition今天的导航。

## 正文、参数、源codec三层明确分开

物理business_rule_revision.parameter_payload保存完整新native.authoring.body，含parameters、Scope、采纳、算法及来源。发货政策参数是完整体.parameters；原始捕获行codec另包装SQL JSON，故读取路径为parameter_payload.jsonValue.parameters。jsonValue是源codec标记，不是数据库实际额外存储键。

426早期“parameter_payload.jsonValue直接是参数”的表述在本新作者方案下改为上述明确子路径。SQL NULL、JSON NULL、缺完整体或未知Schema均不能当默认允许；参数section逐字段等已发布.parameters对应分项，完整content_digest仍核整版正文/契约既有canonical，不能拿子体hash冒完整发布摘要。旧真实原件若将来存在仍按其实际注册Schema解释，不改写旧字节。

## 企业可配置与产品底线

编制岗选择通知/直发、库存/在手来源、客户信用质量固定规则版、通知容差、真实退回是否允许重开承诺、实际事件命名空间及适用范围。表单用业务名称、规则版本、范围和生效日表达，显示变更对比与原依据；产品底线显示说明，不做可关闭开关。

租户隔离、单效力/原key对账、完整物量守恒、真实测量、质量不造物量、已知群组不冒普通料、未知不填0不能被配置关闭。AI可以整理制度、起草说明和准备案例，不能造原测量/签名/来源、代独立审批或自动发布。没有企业正式政策时走完整编制流程，不用旧公司的固定常数当默认。

Scope要求实际法人非空，支持site/item/partner/spec；operationType/employee/team明确空数组，本能力不支持这些维度，不能悄悄忽略。只按真实关联展开<=500合法组合，不截断、不任意笛卡尔积；空维表示不限制该维也必须获准全范围。按真实shippedAt及主体日历匹配event_date，提交时仍核今天权源和完整预算。同优先级冲突显式拒绝，不取第一条/最后一条/UUID最小者。

## 验证、模拟、批准、发布分别负责什么

|阶段|实际证明|不能据此推导|
|---|---|---|
|产品签发validation能力|固定参数Schema、结构校验算法、必需形状模板和真实签名/公钥|企业已采纳、业务算法正确|
|企业固定validation采纳|同definition的真实profile、案例/Schema镜像与批准|业务simulation采纳已存在|
|参数结构验证|严格JSON、426结构、不可变底线字段形状正确|客户/规则引用真实可用或发货业务安全|
|独立业务模拟|固定business_simulation能力、业务案例IO、算法/比较器/runner和完整必需案例|真实库存、质量或信用已经获准/发生|
|送审与独立批准|同内容/Scope/采纳/原报告/精确publish意图；partial/all/reject分明|部分批准等于全部批准，或AI可自批|
|发布|当前权源/issuer/key/profile/报告/完整冲突重核，消费原限定批准一次；rule/control/binding/历史同提交|已发生发货物量|
|实际发货|再逐实际来源核政策、客户、承诺、质量、实物与完整预算|仅旧报告passed就能跳本次检查|

九生命周期复用289/326，但新族正文解码要显式选择本body，不能让旧25族oneOf自动接受。publisherKey.registerTrusted保信任治理原职责，不加载规则正文；validation registerSigned读专用issuer体，profileAdoption只采纳validation profile。scenarioSuite按purpose区分结构input/result与业务input/result，不混用。

另查出323已有9个业务模拟治理候选尚未进入当前592选择。本文明确依赖它们的独立登记/撤销/采纳，不拿validation-only接口冒业务模拟治理。594只表示592加本两作者的局部扩展，不能称全治理覆盖；后续集中整合须把这9个既有候选一并纳入审查。

## 输出、岗位与知识

ADM-02以编制/审核/批准发布分岗；新作者禁止通用行导入。发货岗只看到获权当前政策名称/版本/适用范围、实际阻断和有权原依据，完整source/签名/内部case不因文档可定位就公开。平台治理与库存域岗位Wiki解释“草稿/验证/模拟/批准/发布/本次实际采用”，不把保存成功、索引ready或AI建议说成生效。

正式发货/欠交输出仍按462冻结Dataset和真实履约归约，政策发布本身不增加出货、合同或质量额度。历史按原采用版解释；撤销权限后原key查询也不能越过今天内容访问授权。

## 本轮核查与剩余

19新结构、29直接引用、17实际来源表、一CHECK原26值保留差异、两作者十个五角色、九生命周期和8既有治理绑定，14形状模板与12业务判据。只执行3个正向JSON解析及3个重复键/NaN/语法反例；未运行完整Schema引擎、业务模拟、SQL、签发或企业验收。12业务判据与两个业务IO Schema不冒实际已发布Suite或run。

本波补齐政策编制的明确设计，不宣称完整提案/全部生命周期私有正文已统一采用。剩模型集中整合、既有模拟治理纳入、归属prepare/apply、独立计件及全域writer/深层正文/十四要求审查继续；当前完整141、旧592与原1415/物流72位置不变。
