# 在手原量归属完整141模型评审候选

MEM-0423，2026-10-18。只设计，不建库、不运行SQL；未获用户业务采纳，未完成全部原生读写采用。

## 读法与范围

先读数据库02现行入口、系统501的MEM-0422语义分流与MEM-0423整合结果，再看本页新增字段和模型JSON；完整854表字段查[全字段字典](141全字段字典13208列.csv)，物理路由见[逐表路由简表](分区路由/854表分区路由简表.csv)。全模型141为854表13208列7725FK、13个月分区载荷；140的852表定义逐项保持，不把历史候选当已运行数据库。

新两表是同原issue、lot、UOM的当前在手保管节点之间的不可变净零归属事实。不是实物移动、库存增加、件数调整或销售发货；不用它修补已耗、安装、已退或已发运账户。独立计件发运仍须另设计量纲、质量覆盖、订单履约、计价/成本和双量谱系。

## 新增43列与键

以下取自本候选实际模型，不复写旧852表。公共字段一并列出；NULL不冒已知0。numeric(38,6)用于归约前后量，单次delta为numeric(20,6)，线上表示均为十进制字符串，不能经浮点转换。

### material_native_attribution_set

|字段|类型|可空|含义|
|---|---|---|---|
|id|uuid|否|不可变正式事实ID|
|tenant_id|uuid|否|同租户|
|created_at|timestamptz|否|真实追加时间|
|created_by|uuid|否|实际登记身份|
|origin_issue_line_id|uuid|否|原发料锚|
|origin_issue_line_created_at|timestamptz|否|原锚真实分区时间|
|lot_id|uuid|否|原批次|
|uom_id|uuid|否|原issue计量单位，禁止跨单位借量|
|set_no|bigint|否|同原issue连续不可变组序号，不是可改行CAS|
|previous_set_id|uuid|是|同原issue前次正式组|
|previous_set_no|bigint|是|前次组固定序号|
|component_count|integer|否|实际非零分量数，2至1000|
|policy_revision_id|uuid|否|固定解析/守恒/独立性规则版|
|approval_binding_id|uuid|否|本计划和当前依赖的真实独立批准|
|source_schema_revision_id|uuid|否|完整来源观察正文类型|
|source_document_revision_id|uuid|否|完整来源观察原件|
|source_digest|varchar(64)|否|原观察正文摘要|
|plan_schema_revision_id|uuid|否|冻结纠正计划类型|
|plan_document_revision_id|uuid|否|已审冻结计划原件|
|plan_digest|varchar(64)|否|完整冻结计划摘要|
|before_projection_digest|varchar(64)|否|同原issue全部在手节点前投影|
|after_projection_digest|varchar(64)|否|相同节点全集后投影|
|reason_code|varchar(32)|否|evidence_completed或allocation_error_corrected|
|receipt_id|uuid|否|本次正式应用唯一回执|

主键：`id`。实际非局部唯一键及强父复合外键见model-proposal.json该表；全部新增20外键已逐项核对真实非局部唯一目标，同租户、同物理分片，删除/更新RESTRICT。

### material_native_attribution_component

|字段|类型|可空|含义|
|---|---|---|---|
|id|uuid|否|不可变正式事实ID|
|tenant_id|uuid|否|同租户|
|created_at|timestamptz|否|真实追加时间|
|created_by|uuid|否|实际登记身份|
|set_id|uuid|否|同原子纠正组|
|origin_issue_line_id|uuid|否|强父原issue|
|origin_issue_line_created_at|timestamptz|否|同锚真实分区时间|
|lot_id|uuid|否|原批次|
|uom_id|uuid|否|同原issue单位|
|custody_event_id|uuid|否|真实不可变在手接收账户|
|line_no|integer|否|同组真实分量序号|
|delta_native_quantity|numeric(20,6)|否|非零有符号归属变化，整组SUM0|
|before_effective_native_quantity|numeric(38,6)|否|完整归约的该节点当前原量|
|after_effective_native_quantity|numeric(38,6)|否|前量+分量，不允许负量|
|selection_schema_revision_id|uuid|否|实际实物选择类型|
|selection_document_revision_id|uuid|否|实际选择/前后归属说明原件|
|selection_digest|varchar(64)|否|选择正文规范摘要|
|evidence_document_revision_id|uuid|否|独立实际测量/归属纠错证据|
|receipt_id|uuid|否|同父组正式回执|

主键：`id`。实际非局部唯一键及强父复合外键见model-proposal.json该表；全部新增20外键已逐项核对真实非局部唯一目标，同租户、同物理分片，删除/更新RESTRICT。

## 归约、访问与一致性责任

1. 当前节点有效原量＝原完整417归约余额＋该节点所有正式归属分量delta。读取全部组/前后继，不能只读最新组、当前receipt或调用者提供的组列表；查无记录须有完整范围的不存在证据，未接入不能当delta0。
2. 同issue/lot/UOM的全部分量精确SUM0，逐节点after=before+delta且after非负；完整物理选择及独立测量证据证明归属，不能按根数比例编重量或造未分配池。SUM0是跨行事务不变量，不伪装成行级CHECK。
3. 新事实继承真实原issue与custody的受限业务归属，不新增通用business_subject槽或伪CAS。强FK不能代权限：准备与读取须核原issue、每个实际custody节点及所有成员涉及的工厂/仓库/岗位权限；无权完整读取时不得给出可执行余额，面向岗位的摘要只能按明确授权投影。
4. 原issue根及所有受影响custody根依既有50重要根/23类固定顺序保护；保持完整当前头、前次号、前量/全量证据和独立批准。发现更早根或源改变，释放并重准备；不可持锁补前序、静默重算批准或借新事实id提前构造证明。
5. prepare冻结真实草稿计划，apply只选择既有计划；正式组及分量id在正式同一事务产生。只追加header/全部component/回执/快照/outbox，unknown按原幂等键查询，不换键重做。连续set_no是不可变链序号，非可改row_version。
6. 新两表普通全时间tenant_shard存储，created_at是审计保留字段，不按月切断同issue链/唯一后继与防重。原13月载荷及所有852表物理/分区决策保持；新来源范围按原issue真实id+created_at+lot+UOM选择，与现有真实issue锚及载荷强引用对应。

## 来源契约与采用边界

423另建完整854表行/raw/chunk/结果对象及范围、加载、准备候选。原852行codec逐项保持，两新表无独立CAS。新严格selector按完整原issue链读取，禁止新set/component id作预输入。原四类专题delta协议保持自身32表范围，绝非全部854表变更订阅或新归属发布协议。

结构层依赖包含既有权限向量、权限entry与原件引用契约。4,391普通引用可解析只说明依赖可定位，不证明权限向量真实或全Schema业务逻辑通过。

尚未把417—421全部余额/质量/物理/装配、完整writer、可退/可用/成本/报表/Wiki读取编译到141；原592提交选择和139/140原生角色未变。激活前须逐项补采用与准确根配方；若不采用必须明确排除该能力，不能把缺读新表当0。字段、索引和来源候选完成不是全系统完成。

有限核查：旧852定义与codec一致，13208字段逐项、7725FK真实唯一目标及同物理面、854路由、13分区、50根/23类、16资源4391引用及8大精度类型样例。继承两处varchar宽度差异保留披露；未执行完整Schema引擎、DDL、PG锁或企业案例。不把后续实际执行验证作为本阶段设计不能结束的借口，但尚未写清的采用责任必须补齐。
