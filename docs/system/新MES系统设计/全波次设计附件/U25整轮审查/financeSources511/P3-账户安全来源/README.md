# P3 原7账户与20专用关户操作的来源、事务和政策消费

本轮 Rules：中文、先方案、只设计；只写本目录，旧资料、封定510与共享模型只读。共享模型/记忆/导航由root单写。这里无数据库/KMS/银行调用、无正式新AV、无426/54扣减。

## 阅读与入口

本目录补MEM0511准确来源，不复制510的102定义。原7准确unit/AV/page/B/R指针保留在[7入口目录](7原身份来源事务精确目录511.json)，其当前、历史、条件来源由[50个投影](实际字段固定谓词与stage投影511.json)解释；[七治理职责](七治理与阶段共享职责.json)限定阶段。20技术操作独立见[阶段补充](20技术操作阶段来源与当前历史职责511.json)，不算原7，也未注册。

物理字段基线完整158=911表14216列8222FK/13月载荷，真实元数据及字段存在性核查不证明来源服务已采用。现金政策新增kind/family/timebasis建议依root独立159候选；158未被本目录修改。159扩3CHECK仍不代政策作者、算法、profile/模拟采纳或正式消费者注册。

510原91字段来源映射和本次7来源目录互补：前者解释准确B/R每个叶，本次解释从哪里以哪个固定谓词、何时、完整集合和缺行如何消费。不把文件数量当全读；范围见阅读pins。普通collector只能拿本入口本阶段必要投影，50组只是许可候选词汇目录，并非全7读全集。

## 正确的来源DAG与缺行

纯B冻结在capture前；当前/已提交历史/条件分支同一可信read view捕获，私有比较/具名文档按专门组件消费；编译全根prepared plan不代表已持锁。获取真实全序根后再即时重读当前控制、完整依赖和权限；领域事实、批准消费、当前CAS、真实结果、签收/outbox同租户分片事务。KMS、对象IO、扫描、银行和等待人均在PG锁外，不声称外部对象与PG原子提交。

所有投影都带可信tenant、真实PK及实际列。固定in集合由真实已读父FK或准确B现有ID产生；不存在的请求路径不作模糊候选。required缺行/无权/截断/未知均阻断，不转NA或空集。只有固定条件已有确证（例如closure旧ownership确为SQL NULL）才NA。新生成bank/vault/task/assessment/member/document/claim/receipt/result ID是结果，不提前要求为来源。

银行create自然码真实唯一是(tenant,account_code)，不是法人内；安全identity与number各独立全时间唯一，关闭不释放。自然号码指纹仅定位，完整私有号码/规则代际比较由受权安全组件执行；alias整表私有，普通raw不含号码、cipher、fingerprint/代际、KMS/对象ref。当前number control已bound或erased不能凭旧版号可读重用。

现金create自然码是(tenant,legal,currency,code)，源身份是完整受控system/register/value元组；digest只定位，冲突实值比较不相等即拒。cash_opening_source_identity真实row_version是原源CAS，必须registered；claim全时间unique(tenant,source_identity_id)且真零也占用。claim为空不是“没查到就能写”，需完整原源谓词、原源根/自然唯一保护。同事务新vault/opening/正式主体/初始保管/claim真实相互绑定，命名/日期/文件变动不能重复纳入。source登记原文完整值不进入普通AI。

交接由cash_vault真实row_version和current_custody_event_id控制，不能MAX(created_at)猜head。原/新受领人按真实员工身份分离。盘点、原责任人交出确认、新责任人受领确认和完整watermark各有真实已签发具名文档；AI不能替任一方确认。初始受领/期初事实、全部movement/reversal/payment归属、流水水位后补录/回填都要重核。已有CashCustodyWatermark.v1是证据，不等当前权限或天然完备。

## 全writer、根与final

受同一账户守卫约束的writer包含payment状态/款项建立、payment_bank_event、cash_account_opening/修订、cash_account_movement/反向/双边、ledger binding、bank生命周期、number/control/evidence资格、cash custody及现金源登记/claim。声明一个account CAS不覆盖这些writer。所有影响依赖必须共享根顺序及完整变化观察；未完成全writer采用前本方案不可称并发守恒已成立。

真实不可变payment_bank_event/movement/opening/assessment不伪造可递增CAS。查询payment需其真实row_version及账号守卫；只读历史应以真实不可变PK、对应账户根和完整集合保护。源集合不按成功status或created_at裁去unknown、在途、失败后的真实银行事实与反向。银行事件不第二次加经济金额；以ledger_basis选择一次真实期初并逐movement归约。

root132原身份/顺序保持；cash_vault、cash_opening_source_identity等缺失的财务根仍需root登记真实resource class/顺序和所有writer。本目录准确根候选只给真实PK/版本，不编rank、version0/1或未来ID。不把新对象当已存在根。自然缺行用已存在scope/原源祖先守卫+实际唯一+必要SERIALIZABLE防phantom；若有writer不参与同协议，不能仅CHECK证明无竞态。发现更早顺序根须释放重编，不锁内补早根。

final取锁后新read view的完整集合/当前policy/IAM/route/fence、真实CAS和已提交历史；绑定本次纯B与已核依赖摘要，实际写集一起计入守恒。安全控制面/路由和外部KMS状态不假装PG同行锁，需有界当前资格及失败关闭。全writer同序/新根注册/完整捕获与七治理正式服务仍待联合采用。

suspend/close对新用途失败关闭，不让真实已外部发生的迟到资金“因为closed而消失”。有据补录既有外部事实需独立准确权限/原来源及专用例外profile；不能借补录发送新付款。当前close仍是有据外部关闭，不擅加draft无证本地退役。原专用关户task可以completed；可空旧ownership有值才核同账号/号码历史，本次专用task/grant强父始终独立。rejected不能发verified摘要或激活账户。

## 原key恢复、留存和秘密

同tenant/原actor/准确operation/原稳定key查询实际secure_account_operation_receipt；仅在确有实际原签收时返回真实ID。unknown/not_found不预造reconciliationTaskId，也不换key重发。lookup按原Schema和冻结原结果解码，不把158头或今天current状态改写原结果；current GET另核今天权限；真实新执行另有独立意图与准入，三者不同。

同readKey authorized/sent/delivery_unknown只返回原状态，不自动重复字节。每个新真实块独立重核当前grant/task/evidence/留存/墓碑/撤销和范围；原完成task可原键对账及生产真实历史摘要，不重开旧task取得新字节。撤销无法撤回已发字节，不伪“取消后未发生”。erase_requested/failed/unknown不是erased；实际erase_confirmed后才标墓碑。恢复需先恢复撤销/墓碑/密钥状态，之后才允许新读。

KMS/对象秘密仅专用角色分stage必要访问；metadata ID不是bearer。外部关闭原件为bank_closure_confirmation，普通财务仅取BankClosureVerifiedSummary.v1真实摘要。不能将新kind或5政策Schema的constant checks当实际核验、ownership verified、activate资格或AI读取许可。

## 五银行政策与任务派生

1. evidence_intake：收件方当前身份、确切closure类别/目的、大小/期限与上传profile，begin与每块的职责独立。
2. scanner_profile：可信scanner身份、实际算法slot/IO/manifest和字节摘要；历史结果不可由上传者自签。
3. scan_admission：从真实sealed manifest和扫描结果决定clean/blocked/error；clean不代表ownership verified。
4. ownership_verification：专用closure profile及真实当前读/核验资格；名称沿既有族但IO/输出角色不能回落老ownership成功输出。
5. account_lifecycle：本次准确账户动作与当前范围/批准；TaskCreate读取其真实settings.ownershipVerificationPolicyRevisionId派生实际核验政策，task.policy_revision_id存派生ID，grant.verificationPolicyRevisionId严格等该ID。存lifecycle UUID是错误角色。

每项沿完整真实binding/definition/kind/leaf/body/current control/profile采纳/模拟采纳/真实算法与access-policy核。候选binding读取全真实scope维度，NULL全局有语义，更高/同优先冲突不能被B.policyId过滤。此7入口无operation/item/spec/partner/employee/team业务条件上下文，此类非NULL绑定不适用，不能忽略。site=NULL全站，现金真实site精确核；银行无SQL site列，没有真实site上下文时不适用非NULL站点。currency来自typed leaf，不造binding币种列。

旧17 Schema/消费沿510精确拒绝矩阵；类别/purpose硬限及UUID-only资源引用语义都要核，新20独立技术角色未注册。仅扩DB CHECK不使旧begin/grant/read/recordVerification自动支持closure。

## 两现金政策的新产品候选

[两现金叶Schema](两现金政策具名候选.schema.json)与[3CHECK差异](现金政策共享CHECK差异与消费提案.json)保企业可配置和平台守恒分开。cash_creation管登记/首次装配；cash_custody_handover管完整盘点交接。固定责任、一次claim、真零、完整反向/水位、当前许可不可关闭。企业可选获权scope、证据profile、受准算法、时间窗口及独立已记账差异处置。无任何通用默认可拿去直接签发。

算法仅提案4槽：cash.source_identity.v1从真实受控登记元组/证据和当前源版本得到固定比较/冲突结论；cash.opening.validate.v1从具名三证/完整实际范围和准入事实得到期初金额/接收确认合格性；cash.custody.watermark.v1从真实全期初/全部movement及反向/原head与稳定捕获边界得到完整manifest；cash.custody.balance.v1在选定ledger_basis与完整成员上精确numeric(20,4)归约并核实际盘点差异。未知/截断绝不生成0或成功。4槽的正式IO Schema/profile/算法manifest/注册与模拟采纳仍待root联合，Schema中的UUID只是结构值。

完整native作者体应存business_rule_revision.parameter_payload，单叶内容在.parameters；source jsonValue仅codec。rule_kind=cash_account/family=cashAccount/date=cash_admission_at依root159后装配，不能借银行九叶/approval代称。两叶准确profile应各自允许唯一policyKind，校验完整作者输入Schema并独立模拟/当前issuer信任；同名kind不是注册证明。

## 核查与待决

两完整合成现金政策已通过独立引擎，错银行槽/错现金槽/摘要末尾换行/非法币种/未知当零/禁守卫均拒。合成正例只是结构可满足性。有限报告列实际字段、谓词列、引用、原7与20独立身份、私有字段拒投影，未执行真实来源采集、锁、字节、银行或企业验收。

未全采用：source151、七治理服务、全部writer/根/final、五角色七岗、现金新作者与4算法正式IO/manifest/profile/模拟采纳、实际current authorization/scope正文解码、approval完整step/route/命令绑定与当前消费。root还需将本7与P1/P2合并、选定准确scope/新根recipe和正式消费者，再更新共享记忆/导航；本目录不自行宣称完成整组财务或关闭426。
