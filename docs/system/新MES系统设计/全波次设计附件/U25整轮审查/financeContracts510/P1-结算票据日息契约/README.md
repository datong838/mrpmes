# P1 结算、资金、票据与日息完整契约候选（MEM0510）

本目录仅供主代理联合评审，绑定财务模型157候选，不修改现行模型、151来源、502选择器、正式AV或原503响应。19个原身份分别保留，覆盖18个commandCode；同一command的不同入口不合并。不是新增产品代码，不执行数据库、银行或业务写入。187/426及54入口工作总账不在此调整。

## 阅读顺序与产物

1. `19原入口完整BR映射.json`：精确unit/AV/page/caller与每个完整B/R地址。
2. `19完整业务结果及票据读取.bundle.schema.json`：38份完整原入口B/R和传递依赖，另含票据list/detail、来源身份新codec与原键查询候选；共66个定义，71个本地引用。
3. `相对503完整断言及509提案精确差异.json`：逐原定义、逐字段前后差异，未替代的503金额、NULL、模式和条件保留；旧版本响应仍按原Schema解码，不以新Schema重解释历史。
4. `字段真实物理出处与19具名服务职责.json`：1008个字段位置及19个具名服务职责。位置数不等于独立物理列数；物理候选不是同名即同义，不代表已有正式来源collector。保留508历史谓词、守卫与根候选，明确需按157及新治理复核。
5. `商业票list-detail与八投影准确映射.json`：原315投影中8处精确影响、完整号码读源与新查询边界。
6. `不可变折让来源版本槽最小模型差异.json`：精确、尚未采用的共享模型变更建议。
7. `成熟准入原意图与服务证明证据.json`：原create/bind输入与499服务准备证明的准确证据，供主代理逐分支核定。
8. `独立Schema及合成边界核查.json`、`有限静态自审核对.json`与`P1交接封定清单.json`：有限验证范围及文件指纹。

## 业务输入、服务来源与真实效力

完整B是本次纯业务意图，不接收未来回执、未来source_event/input_snapshot作为当前来源证明。既有id/DocRef、模式、caller声明或Schema通过不能代替真实源读取、全部集合谓词、当前资格、预算及独立批准。来源分为当前真实行、先前已经提交的历史事实、条件所需事实及prepare产物；prepare产物不倒放为business_preflight的既有证明。

付款预算必须固定真实付款根及稳定成功行，覆盖普通核销、direct、mirror、工资和其他全部有效用途；mirror不得双计，换修订不得重新打开额度。原付款/原债务估值、币种、两侧金额及原尾差不能用本次汇率重算。反向仍沿原scope与用途归约；真实新incoming不自动释放旧outgoing。税票登记/作废不新增债务或退款。

`payment.recordCorrection`以原B correctionKind和真实效力决定结果分支：registration_correction只修原成功行及确认修订，correctionPaymentId明确NULL；refund等new_money_fact必须是真实已成立新款才返回新paymentId。公司银行回流与员工退款不可互相替代，不改原不可变付款金额、归属或估值。

本包只对真实BIGINT版本/水位使用正整数字符串，不把数量、分页totalCount、dayCount等计数改成字符串。不可变payment技术版本不是可变预算CAS；当前控制/用途根和首次缺行保护仍是独立最终义务。

## 票据身份、三模式与读取

157的commercial_bill已删除bill_no；完整号码唯一权威来自identity.canonical_bill_number，raw/canonical最大2000。bill只保存固定身份FK，跨出票人同号按真实issuer身份及instrument type分开。所有完整号比较保留原字符与前导零，不截断，不单靠hash判同，不按可空partner推出票人。成熟观察仍保source_system128/source_key2000，不能套付款200限制。

actual_receive与verified_opening号码输入仍至多64；verify_existing_custody必须具有真实targetBill、当前expectedControl及既有identity，可核对完整2000号，不能因此换根、改原号或跳资格。原64输入在此分支仍可验证。新增bill-source-identity510.1内容codec准确承载条件，旧441v1只解析其旧档，不能用旧max64解新长号码。split本组原入口固定reissued_instruments；真实子票独立身份和来源防重不能由父票复制猜出，模型legal_fragments枚举不自动成为本AV能力。

成熟观察不等于入账准入；received且金额已知为0仍不等于paid或可自动核销。草稿、来源观察、成熟记录、实际准入具有各自真实效力，不返回未生成的未来bill/identity/source_event。

list/detail是新读取候选，按授权输出完整billNumber而非截断或hash；精确号或号码集合过滤必须绑定真实issuerIdentityId和instrumentTypeCode。控制/观察/分票的masked、unknown、not_initialized与已知0明确区分；分页总数只能是当前授权范围真实总数或NULL，不暴露隐藏记录数量。普通投影不自动公开原JSON、原证据、issuer stable key、authority key或PII给UI、AI和Wiki。旧151来源与502选择器没有自动适配。

## 经济日与日息冻结

日期申请及真实typed依据进入settlement确认、allowance批准、allocation和reversal等准确源writer。申请不是当前批准；源writer独立核期间、真实来源日期与追溯重述批准，把实际经济日、精确源父及一次性余额贡献同事务成立。businessDate、created_at不能默认充当经济日，利息计算器不能事后自签日期以填来源缺口。

余额事件是对既有经济事实的解释投影，不另造债务/清偿，不得每次run复制再计。原始与纠正分量具有稳定真实源身份，双时间轴与重述替换原贡献遵从157候选的精确父关系。客户原AV固定customer，scope与purpose分开，不伪注册salesperson/portfolio入口。prepare冻结真实输入快照、知识截点和政策版本；final独立核真实水位与所有writer，生成新run而不改旧归档或旧正式收费。分档算法保受控具名政策及有限任意档，不硬编码原企业两档。

## 明确待主代理决定的边界

不可变commercial_allowance没有可用row_version，不准制造版本1。B的allowance来源改为真实id+sourceReceiptId；其他八源仍用真实expectedVersion。共享billing_source建议新增source_version_kind、可空source_version及immutable_source_receipt_id，并为真实allowance回执增加强父唯一/FK；完整九源互斥与原预算约束保留。该差异尚不在157，候选B不得冒称可直接落当前模型。历史观察版本不得FK到会变化的当前row_version。

D510-P1-PURPOSE-PLAN：bill成熟准入原purposeBinding.sourceAndPurposePlan暂保留原完整字段/分支；433/499的先前纯业务意图与本次可信服务来源证明，由主代理逐正文分支核定。用户DocRef不能直接作为本次预算/批准。此处既不无据删除义务，也不宣称来源治理已完成。

根final、完整来源七治理、所有写者收敛和正式注册不是本包全部采用范围。独立Schema仅验证元结构和53个列明合成案例，不能证明真实预算/公式等价、人员授权、企业票据身份、银行事实、数据库事务或并发。后续真实案例与统一契约整合仍由主代理推进。
