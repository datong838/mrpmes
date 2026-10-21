# P1 结算、资金、票据逐入口来源与事务复核

MEM-0508 并行专题候选；基于 MEM-0507。用户授权主代理与三个专题并行，本专题独占此目录；主代理统一整合、维护 58 记忆、索引、费用与导航。本包不改变当前 156 模型、502 选择、151 全局来源和 187/426 状态，不宣称领域已采用或业务验收。

## 结论与交付

本组为 **19 个原领域单元、19 个原 AV、18 个命令名**，不是估算。`bill.reconcileMaturity` 的 observation_record 与 current_admission 保留两个准确 AV；三收票草稿阶段也不合并效力。完整逐入口记录见 [review.json](review.json)，每条保原 unit、AV、页面、caller、503 B/R、原 native 路径/SHA、504 位置、实际投影、谓词步骤、守卫、根候选、未知恢复和未采用状态。

对 78 个实际物理表形成 315 个“入口×表”投影位置，保实际 PK/分区 metadata/租户路由。它们不是 78 表全租户扫描，也不意味着每分支都读全部表。`proposalPhysicalSources` 是有界许可范围；谓词步骤按分支选 required、真实已证 NA 或排除，固定编译器和 source156 正文尚待主合并。当前151来源不能通过换 SHA 自动变156。

[实际表列与复合FK证据](实际表列与复合FK证据.json)记录这 78 表的模型原定义及 311 条其间真实 FK。该附件只保存模型定义，未取得任何真实企业数据。普通页面/AI/Wiki不取得原始银行、薪资、当前证明或锁计划；银行账户仅读受权安全身份与版本/状态，不读账号明文/密文。原回执 request_json/response_json 不进普通物理投影。利息生效时间若须原请求正文，只能另用准确受保护 typed decoder，不能以这一禁投影附件声称已支持。

## 业务主线复核

1. 结算来源按九种 typed FK 取真实源；计量与计价独立，quantity 不因为 amount_only 计价就丢失实物数量占用。order_terms 与 accepted_quote 是独立来源分支，须取真实条款/接受快照/容量以及全部分配和释放，不能只检查当前选中行。
2. 发票登记分别核外部来源和出票人/票号自然身份，红票逐行真原票；蓝红关联不再次生成原债务。作废保原行、原分量和真实外部证据，不自动撤销核销或银行退款。
3. 付款读取真实原款、稳定成功明细和当前确认头。所有确认版共享同一额度，不因修订重生；根与成功行双级预算，跨一般员工债务、工资和其他真实用途完整归约。计划匹配保真实关系但不被机械加成第二份经济扣款。
4. `direct_use` 与 `settlement_mirror` 不能双计。取消核销而真实用途仍在，需要 mirror→direct，不能误放额度。原款100/报销60/工资30余10；取消30但用途仍在后，净核销30+direct30+工资30，仍余10。
5. 两原币、两方原账面本位额和汇差五维沿原估值；部分反向保所有历史反向及最后尾差。employee 真实退款为新 incoming，不释放旧 outgoing 使用；公司收到失败批次回款也不冒员工工资退款。
6. 背书/撤背书/拆票核真实 control/head、全部后继、到期观察与父子责任。拆票完整成员一次提交，至少两子、正额同币守恒、父子不可双用；不存在通用硬置 held 或一键清债。
7. 到期 observation 只记录银行事实，不需要未来 payment/admission。已知未准入观察仍约束正式票据 writer。admission 才结合独立批准、完整观察与真实 payment 预算产生分量；create 分支未来 scope/use ID 保 NULL，bind_existing 分支核实际已有关系。received 的已证净0须独立 zeroSettlementBasis，dishonoured0与unknown不冒兑清。
8. 三收票模式按 actual_receive、verified_opening、verify_existing_custody 保原含义。create/revise 只有草稿效力，publish 才唯一物化；已有保管再次核实不能重复 receive。冻结503纯T不直接塞回旧producer441；新decoder/来源/角色仍待主整合。
9. 商业折让、贷项应用、实退、税票冲红与银行退款分开；paid100批准credit20不表示退了20。利息先完整重建区间前余额和逐日真实变动，再按固定信用阈值/负余额/日率/舍入规则求值；不能只查本期created_at或当前unsettled状态，旧企业公式只是可配置案例。

## 准确入口与效力

|页面|命令|原 AV|真实效力|
|---|---|---|---|
|FIN-01|`settlement.confirmSources`|`AV458-7ed712f1e937cfca8766`|新正式债务/贷项及来源、价税快照、回执同事务，不产生税务平台开票或实收实付。|
|FIN-01|`settlement.bindAcceptanceProvenance`|`AV458-46774880e1eb9f871bdc`|追加真实价税快照到接受来源的分配，双方容量同事务推进。|
|FIN-01|`settlement.releaseAcceptanceAllocation`|`AV458-a1750c13ea0a2f65c017`|追加release及其已有解决依据并原子更新两容量，不产生物理退货、退款或新银行事实。|
|FIN-02|`invoice.registerIssued`|`AV458-b39c7d61c37938449b93`|登记实际税票、行和关联/冲红事实及证据，不改变银行或原债务实际清偿。|
|FIN-02|`invoice.recordVoid`|`AV458-ce8354588b16bae2b56e`|追加作废事实及证据并推进真实税票状态；不删原行/原分量、不自动反核销或退款。|
|FIN-03|`payment.allocate`|`AV458-63433c9e155a12dc1973`|追加一般债务核销及原估值，必要direct→mirror同一事务，不发送银行款。|
|FIN-03|`payment.cancelAllocation`|`AV458-428b6b1170d98dba2de6`|追加原核销的有界反向及用途head变更，不实际退款或覆盖原allocation。|
|FIN-04|`payment.registerActual`|`AV458-6a45e8c56c534f98bc31`|只登记真实已发生原款、真实成功行/确认及银行或现金分量，不向银行发送付款。|
|FIN-04|`payment.recordCorrection`|`AV458-dca981ddb31cf8eb8538`|记录真实纠正/新退款事实及确认修订，原款/原成功确认字节保留；不发银行指令。|
|FIN-04|`bill.endorse`|`AV458-08aebceba7a605ea50d7`|追加真实背书transition/control与受准经济关系；不自动清偿债务或付款。|
|FIN-04|`bill.cancelEndorsement`|`AV458-439f45a2dc1276e86eeb`|追加对原背书的有界撤销及控制后继，不删原背书、不自动取消银行付款。|
|FIN-04|`bill.split`|`AV458-bc342d40aae81d5f2a31`|同事务生成父split transition、batch完整子成员/子票与控制，不能父子双用。|
|FIN-04|`bill.reconcileMaturity`|`AV458-2bc6da05921cd82d157b`|bank_observation_recorded；admissionId=NULL/fundsAllocationCreated=false，不授用户后续admit。|
|FIN-04|`bill.reconcileMaturity`|`AV458-8cb5ff5c6fedee65535d`|同事务产生真实admission/transition/全部allocation及scope/use映射；失败保原已发生观察，不自动调用allocate核销。|
|FIN-04|`bill.reception.createDraft`|`AV458-685ed647d12657efc908`|登记纯业务草稿/新修订，不生正式票。|
|FIN-04|`bill.reception.reviseDraft`|`AV458-0f18be8ede0fc71f5f14`|登记纯业务草稿/新修订，不生正式票。|
|FIN-04|`bill.reception.publishDraft`|`AV458-8e8359314839c8aa49ec`|唯一物化已批准准确修订；verify_existing_custody仅当前核实，不能再receive或双经济收票。|
|FIN-01|`commercial.approveAllowance`|`AV460-81214e97149b71221444`|批准真实商业折让及其责任；是否同事务形成正式credit按准确处理器定，不新增无据refund或物理退货。|
|FIN-07|`interest.calculateDaily`|`AV460-78c16b1ed45cb565a322`|生成可追溯逐日计算候选及原输入/政策/粒度，不收银行款、不自动正式计费。|

## 对 504 的修正提案与仍待闭合项

以下是供主代理合并的差异，不回写或覆盖 504 原件。不能以这份表将 19 个入口从 426 中扣除。

### P1-01 · SOURCE_SCOPE_OMISSION_PROPOSAL

涉及：`settlement.confirmSources`, `settlement.bindAcceptanceProvenance`, `settlement.releaseAcceptanceAllocation`。

依据：503 business payload pricingOrigin含order_terms/accepted_quote；504 confirm conditional未含订单条款/接受容量，bind/release部分表仅conditional或无acceptance根。

提案：依分支增加真实order_commercial_terms_revision/sales_order_line/quote接受快照与容量；全净分配/释放双侧读。不得每分支强求这些表。

### P1-02 · SOURCE_SCOPE_OMISSION_PROPOSAL

涉及：`payment.cancelAllocation`, `payment.registerActual`, `payment.recordCorrection`。

依据：504 cancel history不含debt_valuation_snapshot；register/correction缺原付款/债务/核销估值链及实际银行现金关联部分。433/494/499要求五维原档和同款全部使用。

提案：以profile/角色需要增读原估值及真实资金关系；register初次无旧原档可为空，不强求未来估值；correction按真实分支而非全history均mandatory。

### P1-03 · DRAFT_PHASE_SCOPE_CORRECTION_PROPOSAL

涉及：`bill.reception.createDraft`, `bill.reception.reviseDraft`, `bill.reception.publishDraft`。

依据：504三入口共用finalInvariant含publish原子物化；503各B/R明确create/revise仅草稿，publish才转换。

提案：拆三效力及所需来源，草稿不要求已存在正式票/control/转换；保三收票模式和自然源防重。

### P1-04 · UNRESOLVED_EXACT_CODEC_AND_MODEL_IDENTITY

涉及：`bill.reception.*`, `bill.split`。

依据：156 commercial_bill.bill_no varchar(64)，unique tenant/bill_no；503支持body沿441长出票人稳定身份与票号，产品语义以出票人及票号自然来源。

提案：主合并明确受信自然键编译与完整原元组存档、跨出票人同号规则及physical unique差异；不可只按title或SHA改头宣称完备；本专题未改模型。

### P1-05 · UNRESOLVED_EFFECTIVE_TIME_SOURCE

涉及：`interest.calculateDaily`。

依据：156 settlement_allocation_reversal只有created_at，无effective_on/business_date；command_receipt_snapshot有原request_json但本专题普通投影禁止裸读。503利息B无legalEntityId/periodId而run按period关联。

提案：可信岗位范围固定真实法人与period；反向业务生效日需具名原回执typed decoder/原request Schema，或另出typed生效字段差异；不拿created_at代经济生效日。未知则不可出完整日息。

### P1-06 · UNRESOLVED_REQUIRED_SALESPERSON_SOURCE

涉及：`interest.calculateDaily`。

依据：156 receivable_interest_run.salesperson_id nullable=false，且有该列参加的普通unique及nulls_not_distinct_uniques；本命令B不含salesperson。

提案：主合并明确真实销售责任来源、逐日归属变更和完整计算粒度：受信岗位不等任意默认salesperson。若目标是纯客户级无销售员计息，另出允许无销售员的模型/唯一粒度差异，当前不能假称该分支已可落表。

### P1-07 · ROOT_REGISTRATION_PENDING_NOT_FAKE_CAS

涉及：`settlement.*`, `invoice.*`, `bill.*`, `payment.*`。

依据：156现行132根注册中部分财务容量/control/成功行/用途scope不在root表；payment注册为不可变锚而非CAS。

提案：逐profile具名补全新增根实际身份/版本类别和全局rank及所有writer；旧132的已注册顺序不可因本专题任意更排。

### P1-08 · OBSERVATION_CONTROL_WRITER_SENSITIVITY

涉及：`bill.reconcileMaturity:observation`, `bill.endorse`, `bill.cancelEndorsement`, `bill.split`。

依据：504 observation current仅commercial_bill，440/499明确银行record虽不准入，但所有control writer须感知已知观察。

提案：观察按bill真实row_version/来源水位保护，其它writer final按bill全观察集合重核；必要control条件读，不把观察本身改成准入或强造control。

### P1-09 · PROVEN_REQUEST_MODEL_PURPOSE_CONFLICT

涉及：`interest.calculateDaily`。

依据：原native/$defs/a887b70b41ae191eedb36ea5及503 B purpose均management|contractual_charge；156 receivable_interest_run.check_constraints将purpose限制为salesperson_assessment|customer_charge，实际CHECK并非仅列注释。

提案：客户计息与销售员组合考核分scope_kind，calculation_purpose保持明确产品语义；不自动把management映成salesperson_assessment，不能只改header或选默认销售员。详细提案见模型与契约差异建议.md。

## 根、事务与未知结果

完整来源只证明受信读视图，不授写许可。七治理由主代理整合：路由/write_fence、IAM/字段目的、期间scope/fence、规则实际发布、独立批准、全部writer、根序及固定缺行谓词。所有资金/票据正式变更与真实回执/outbox在同一业务事务，事务内不等银行、网络或审批人。扩大根集合要释放并按完整全序重取。

本专题区分已注册根与尚未注册的根提案。payment 在现行目录为不可变预算锚，不伪造可推进CAS；稳定成功行、当前control、用途scope、容量按真实版本/head保护。部分14类所需根不在现行132根注册内，本包不自定rank，也不把父根行锁或字符串哈希锁冒全体新子行保护。主合并必须证明对应写者统一采用完整谓词和真实父锚/串行化/天然唯一协议，才算 final 可采用。

所有新对象不需要预知未来 UUID。无行不等version0；同自然键竞争须由真实唯一与正确业务根保护。提交未知沿原actor/tenant/command/wire/key和规范自然来源查原结果，不能换key重发；原回执按原Schema/原字节解码，不用今天余额重拼。当下来源unknown、无权masked、已证0和有据NA各自保留。

## 有限核查范围

[核查记录](有限核查记录.json)共 **674 项通过**：19身份及B/R定义、两个到期AV分列、315投影的实际列/PK、311 FK两端实际列、账号/回执raw禁投影、模型原SHA及不改采用计数。它不验证谓词编译、实际权限/批准、全Schema业务等价、SQL并发、银行或企业案例。

本专题自审曾把日息 run.salesperson_id 的可空性作为待核假设；实际字段为非空且已有 NULLS NOT DISTINCT 目录，因此没有发布“缺少NULL唯一”结论。真实缺口是503 B未提供salesperson，须明确受准真实责任来源/粒度。该区别已经反映到 P1-06 和实际证据，不能沿最初假设修模型。

本包依赖文件的 path/SHA/阅读范围在 review.json 的 sources 和各 originalSources 中，摘要只是定位；完整 58 收尾、共享状态与导航由主代理完成。

新增[模型与契约差异建议](模型与契约差异建议.md)及[日息准确证据](日息差异准确证据.json)，对客户/销售员范围、purpose实际CHECK、双时间轴、反向生效日、跨期间与重算冻结提出字段/约束/接口成组差异，尚未写入模型。
