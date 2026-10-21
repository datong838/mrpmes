# P1 票据与日息完整模型差异

MEM-0509候选；承508完整专题及追加长键勘误。只写此目录，原156、502、151及旧资料只读；不编码、SQL、银行或真实经济操作。原187完整候选/426待闭合保持。本包可供主代理联合整合，不代表已经替换模型或采用准确契约。

## 交付入口与基线

1. [基线指纹与共享父表依赖](基线指纹与共享父表依赖.json)：实际156模型path/SHA，每个替换表原定义指纹/数组位置，root独写共享日期/唯一依赖。
2. [新增表完整描述](新增表完整描述.json)：14表197列，完整type/nullable/default/description及PK/unique/CHECK/FK/分片/分区/不可变职责。
3. [既有表完整替换描述](既有表完整替换描述.json)：7个完整表，非仅零散增量。
4. [新旧字段约束精确差异](新旧字段约束精确差异.json)：新增、移除、变更列及新旧约束/FK。
5. [19原入口准确契约差异清单](19原入口准确契约差异清单.json)：原unit/AV/page/B/R和原指纹逐入口保持，不分配新AV。
6. [有限结构自审](有限结构自审.json)：实际字段/键/类型/FK目标检查，4条目标唯一需root共享装配后成立；不冒原156已经具备。

表定义摘要采用UTF8、ensure_ascii=false、sort_keys=true、紧凑逗号冒号的固定JSON；模型文件SHA为实际原字节，两者不是相同哈希口径。

## 票据模型边界

收票441/503 instrument.billNumber与身份canonical号本来max64；拆票native489/503 childBillNumber/clientChildKey才是2000。509取代508“宽化共用bill_no”的初步物理建议：完整号码唯一权威在commercial_bill_identity.canonical_bill_number/raw_bill_number（均2000）；commercial_bill删除冗余bill_no，以UUID身份关联读取。**收票契约仍64、拆票仍2000，不自动扩大输入**。成熟观察source_system128/source_key2000准确保留，不能套付款128/200；成熟观察保原128/2000列不扩，取消长原串组合唯一，改真实source_event_id固定身份唯一；完整原namespace/event仍保在source_event并逐值核。双向record/bill/receipt强关联FK明确deferrable，不能改成先独立提交一边。

新bill_identity_authority、bill_issuer_identity、commercial_bill_identity和commercial_bill_source_event分别承机构/真实出票人/全时间自然票/真实来源事件。partner可空仍需真实issuer稳定根。跨真实issuer同号允许，同issuer同号码体系完整号同一身份；保前导零，不按actor、draft、扫描、模式、政策或保管法人重新开票。

完整原元组存2000列，固定域长度分帧后摘要只定位。唯一摘要命中后同事务逐完整字节比较；同前像是同原件/原结果，不同前像按碰撞/规范冲突拒绝，不能加盐或换键。authority/issuer改名或partner映射变更不改稳定票身份，算法升级也不能重生额度。真实票元组issuer/号码及票面证据不同应冲突，不借可空partner放行。

收票草稿create/revise只草稿，publish才物化。actual_receive、首次verified_opening、已有verify_existing_custody保原事实差别；核实不再receive。拆分区分实际重发行和有真实机构key的合法分片，新profile须另准确注册。一次外部拆分整事件可由全部子成员共享，不给每个子成员复制一笔整额事件；所有child identity/原clientKey/原件及父控制同事务。全成员不是只比count/hash，正额/同币/完整集合/父子不双花仍为final不变量。

## 日息：范围、算法、时间与冻结

### 精确范围和可配置档

receivable_interest_scope严格分customer（真实partner、salesperson为空、用途management/contractual_charge）与salesperson_portfolio（真实salesperson、partner为空、用途salesperson_assessment）。这些NULL是严格CHECK互斥分支，不是“随便空就可落表”。STORED scope_subject_id和完整scope tuple复合FK将run的主体、法人、币、区间、purpose全钉在同一真实scope，不能只有kind相等却换客户。

scope仅协调/接续元数据，准备阶段以真天然范围与版本创建，不计息、不产生经济事实；它是已存在真实元数据后才能捕获snapshot，不把未来run UUID交用户。范围首次插入仍需完整天然谓词/unique竞争与受准根保护。last_revision_no初始0只表示尚无run，不伪一个业务version0；完成run后按scope CAS分配严格版本。

policy旧两个率列移出，单一typed receivable_interest_rate_tier承任意受准有限档，包含正/负/零分支、幅度区间、实际日比例；原两档作为配置实例完整表达，不把历史企业公式或两档写死。发布校验器按实际algorithm_schema_revision_id核档区间全覆盖、无重叠、credit_limit、负余额和marginal/whole_balance含义，禁任意SQL/代码。上界NULL只表示明确无上界，不表示未知；policy.credit_limit NULL须由具名政策明确不设信用阈值而非源缺失。归一日率不再除365，actual365/360作为真实合同日历必须与固定算法约定一致；年化率要另typed算法，不偷改当前比例含义。

每day仍保存真实日总本金/raw/display；day_customer保存逐客户本金，day_tier引用真policy_tier并保该档本金/日率/raw。per_customer与whole_scope严格分支，后者不会给每个客户再分一份整体信用额度。tier的实际率/区间/计息金额由固定reducer对不可变policy核，列存在不代表客户端可自填率。两舍入模式sum_raw_then_round和round_daily_then_sum均保留，未知不能补0后发布。

### 本金解释投影不是新债务，且不能由计算器自签日期

receivable_interest_balance_event是**原财务单/核销/反向的不可变计息解释投影**。它不新增债务/核销/付款，不改变原经济事实，不按run生成一次就加一次。NULLS NOT DISTINCT稳定源tuple（source_kind/document/allocation/reversal）全时间唯一，重试同源不重复登记。原客户应收direction及kind/partner/法人/币通过真实复合FK钉原financial_document；员工或应付不能混进来。

投影只能由原领域writer在原事实同事务写，客户本金signed delta由准确document kind/核销方向/原五维固定映射，不ABS，不复制本位币当原债务币。payment.registerActual本身未核销，不直接减少应收本金。正式financial_document状态后变settled不使原起始债务消失；新贷项/实际调整是另有真实原始身份的域事实，不UPDATE旧投影金额。

allocation/reversal的balance_effective_on和effective_date_basis由root补到共享父表，本包只列依赖。投影有精确日期FK：allocation分支STORED allocation_effective_on/date_basis只指原核销真实日期；reversal分支指**该真实reversal自己的获准日**，不能错强制等原allocation日期。反向的original_source_kind STORED为allocation，再用真实FK指原allocation投影及同document/payment，避免把另一条反向误当原清偿。

source_value_date/contractual_effective_date/current_period_correction/authorized_prior_period_restatement是固定合法路径，不是调用者任选日期许可证。追溯必须有实际独立approval binding，准确date_basis文档按typed Schema及真实发行/范围/期间/原关系加载；原业务日期不明或没有原权源就不能写一条“服务自己说的”日期事件。root补强parent字段本身也必须绑定真正来源/独立批准和受准有限重开，不是字段存在就许可追溯。日期依据可为真实受准人工说明，但不能强迫空附件或伪造上传。

当前日纠正从获准当日恢复原净本金；追溯重述从获准原经济日恢复，源投影仍不覆盖；真实退款是新incoming原事实并按原资金/工资协议解释，不释放旧outgoing额度，也不能一律拿退款当核销反向。

### 双时间轴、旧贡献与重算

created_at是记录时间，balance_effective_on是经济生效日。snapshot知识截点是原MVCC已提交可见事实集合，knowledge_cutoff_at只是可读描述，不靠created_at<=T就声称完整；来源档保实际read_view_token、typed成员与原件摘要，固定collector同时核所有相关源writer水位与范围。包含开始日前仍影响本金的事件，不只本期创建记录。

每个日余额在冻结成员中按真实生效日与原关系归约：原债务+原净核销+真实反向；不根据当前status丢历史，不因later-reversal存在而既删掉原allocation又再加反向。原有100/-50，真实有界反向+20后净70；反向只恢复真实原分量，最后尾差仍按原五维，不再复制-50产生第二份核销。

迟到事实/获准重述只进入新知识截点的新snapshot/run，原run/day/source成员/报告保原值。supersedes_run_id须同真实scope且非自引，原run替代链与版本先后由固定reducer核。新run可以解释“当时不知道/今天已获准重述”，但不静默改旧已批准账单：旧费用/债务采用该run的责任需另一真实影响/调整批准。金融源的原贡献通过真实反向/贷项新事实抵销，不是把旧投影UPDATE为inactive或让policy换版重生它。

销售员组合用真实不可变assignment_revision及冻结member片段，supersedes强同客户/法人；当前有效集需沿全部历史替代链求值，不只取今天客户经理，避免两版归属同时入组。客户scope无销售员默认，组合scope缺归属证据必须不完整。跨期间由run_period覆盖全部真实会计期间与同法人FK，完整无重无漏由固定校验器核；不能用单period_id静默截区间。

## 装配顺序、共享依赖与未决

- 新authority/issuer须有真实来源资格和已有原件；identity/bill按完整自然tuple先定位，真实来源事件在同事务与业务事实/控制/草稿claim/回执完成，后置真实回执及成熟观察/source_event双向装配采用明确deferrable FK，提交时全部存在。
- 计息源投影在源领域事实与真实回执的同事务生成。计算只读此前已提交投影/归属；scope准备元数据→完整快照及两类成员→run/期间/day/customer/tier。不会读取本次未来run、回执、批准proof。
- 新scope/root/source不存在不能仅锁命中行。可信已有父根、完整固定谓词、SERIALIZABLE与天然唯一共同保护；范围扩大释放后按主全局序重取，不在P1自行分配rank。
- 共享settlement_allocation/reversal的typed日期及精确可引用unique，以及financial_document含direction的unique由root独写。有限报告的4条FK依赖仅虚拟应用这些提案核过；不冒156已具备。其它writer/source/角色、组合新profile及迁移/受控发布仍待root联合设计采用。
- 本包默认全表普通表，保全时间自然身份/源唯一及真FK；若未来高量日明细按时间分区，必须同步完整键、FK和唯一，不能只给created_at分区而破坏本模型身份。分片仍同tenant共址，不构造跨库FK。

当前7替换表及14新表都是候选，不要求为旧候选草稿建立运行自动兼容。旧设计原件只作历史证据；改purpose/粒度/多档读取须明确新版本接口与准确选择，不能改头假兼容。普通UI/AI/Wiki取当前授权安全投影，不接收原source_archive、request_json、银行/工资PII或内部完整锁计划。

## 有限自审与下一交付

实际检查586项通过；检查列元数据、PK/unique、FK两端真实字段类型与可引用目标（4条须root共享父表提案）。不等DDL编译、完整Schema引擎/谓词算法、真实权限/批准、SQL并发、银行、法律或企业结果验收。

自审修正：成熟观察复合FK原真实唯一顺序是tenant/bill/id，未凭同字段集合猜另序；scope完整subject/日期/法人/币已加复合FK；snapshot知识截点及input_digest也真实绑定run。所有新日期FK区分allocation本身与reversal自己的生效日，不误将追溯/当期反向锁成原日。

待root决定：共享parent差异如何与其它两专题统一；新销售员组合/拆分profile正式身份；领域作者/治理与source loader/最终writer根的准确采用；多档发布校验器及原企业算法案例。以上不减少426或财务54。

## 末审补充：规范化票号与读模型影响

本包7替换表的准确removedColumn已含commercial_bill.bill_no。它取代508初步宽化该列建议，完整规范/原号单一权威在identity；所有实际入向FK目标均复验（27条），没有把长号放到另一组合unique。成熟观察仍128/2000原宽，改固定source事件身份唯一，双向record/bill/receipt同事务deferrable装配。

[票号读模型与原315投影影响](票号读模型查询与原315投影影响.json)列8个实际入口×表投影受影响，及F441-9a161fe4975f/FIN-04逻辑字段的真实新join路径。授权显示原完整业务号，不把hash当票号、不截断；同号跨issuer是多根集合。151→pricing474→procurement472→agreement469→integration462的实际旧body仍有bill_no max64，原151来源并未自动兼容新模型。

[追加核查](原模型入向FK与约束字段追加核查.json)115项通过，含27条原入向FK与CHECK/生成列字段。另[长原串唯一和接口字段元结构](长原串唯一及接口字段元结构核查.json)核所有提议unique/NND无宽原串，以及40个字段Schema元结构；它不把新字段候选冒完整接口引擎/真实业务通过。
