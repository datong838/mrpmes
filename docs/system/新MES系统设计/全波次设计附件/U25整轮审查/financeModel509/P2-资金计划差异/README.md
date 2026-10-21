# P2：资金计划生命周期完整模型差异及14准确入口

MEM-0509 独立专题候选，承 MEM-0508。Rules：纯设计，不写产品代码、执行SQL或部署；本目录独占；156与正式选择/来源不改，注册、记忆、导航由root串行合并。本包不减少426待办或财务54。

## 1. 交付和范围

- [完整模型差异](资金计划七新表五替换表完整差异509.json)：7张拟新增表完整定义＋5张既有表完整替换定义，107个新表字段、23个既有表新增字段；12张表合计185字段、76条FK。每列保 name/type/nullable/default_sql/description/ref，明确业务意义与实际来源，完整列出PK、唯一、CHECK、索引、FK、路由与读写者。
- [14准确入口字段变更](14准确AV单元原新BR字段变更509.json)：沿原unit/AV/page，逐路径给503原B/R到509候选差异，不注册新AV或悄悄替换当前native角色。
- [完整B/R候选](14准确资金计划业务结果候选509.bundle.schema.json)：14B＋14R与11原支持定义，39定义局部引用闭合；当前只是独立设计结构。
- [有限自审](有限自审与结构边界核查509.json)：745项有限检查通过，含37个合成Schema正反例；无PostgreSQL执行、DDL编译、真实锁竞争或企业验收。
- [基线与来源](baseline-pins.json)：完整156原SHA、508提案及503/500原依据；每替换表另给规范定义摘要，旧值不凭文件名猜。

所有表先普通表，以全时间tenant/法人/自然身份唯一为准；不把稳定计划身份、当前头或原关闭事件按月份切碎。后续物理分区需完整键和所有入向FK独立差异。

## 2. 推荐决定

1. 计划编号64字符、法人内唯一 `(tenant_id,legal_entity_id,code)`。按C精确比较；拒控制字符、首尾ASCII空格，不静默trim、截断或折叠大小写；允许符合规范的中文编号。取消旧tenant+code唯一，否则双法人同号仍会被误拒。
2. 稳定行和来源技术键128字符ASCII、有界规范、C比较。它们不是人类业务自然值；旧候选2000字符改为新候选协议，不冒真实运行接口已兼容。
3. 单一 `fund_plan_control` 显式当前修订/发布事件，修订发布状态部分唯一辅助防双当前。禁止MAX(revision_no)选头。
4. 每版独立真实line，line_identity保逻辑延续，lineage说明前后关系；原allocation永久保原line，不因复制/发布/关闭/重开搬移或复制。
5. 逐行close/reopen不可变事实＋availability_control净量CAS；不把closeEventId当receipt UUID。预测6位，实际match/reverse4位，同法人/方向/币，不能跨币直接匹配。

## 3. 拟新增七表及既有五表

|表|性质|业务职责|
|---|---|---|
|fund_plan_control|新可变头|plan内唯一当前发布资格与真实CAS|
|fund_plan_publication_event|新不可变事实|精确新修订、原发布头、被替代版、批准、政策与实际回执|
|fund_plan_line_identity|新稳定身份|同plan内clientLineKey唯一，不按行号猜身份|
|fund_plan_line_lineage|新不可变关系|冻结时物化前后真实line；两端identity用复合FK绑定，continuation同身份，其余不同身份|
|fund_plan_line_availability_control|新可变控制|真实行限额、净匹配4位/净关闭6位及最后事实定位|
|fund_plan_line_close_event|新不可变事实|一行一次真实正关闭额、理由、源/批准与实际前后CAS|
|fund_plan_line_reopen_event|新不可变事实|明确原close、同scope正重开额、真实批准及前后CAS|
|fund_plan|既有替换|改法人内编号唯一；保真实稳定身份|
|fund_plan_revision|既有替换|发布/替代状态、冻结时刻、实际政策/正文Schema/文档与处置回执承载|
|fund_plan_line|既有替换|补plan/法人/稳定identity强父；currency由char(3)改varchar(3)|
|fund_plan_source|既有替换|补同line完整scope与稳定来源键；原五选一及6位预测仍保|
|fund_plan_allocation|既有替换|正match/反match强父与4位实际额；同法人同币，保原line|

全部185字段的描述、来源和物理类型见完整JSON；没有用一个自由JSONB代替关闭事实、稳定行、来源或当前控制。

## 4. 引用目标与NULL分支

payment已存在真实可引用唯一 `(tenant_id,id,legal_entity_id,currency_code)`，allocation按该列序映射；**不需要新增同列不同序索引，不替换payment**。共享父表依赖均在sharedDependencies中列existing_satisfied，并附原表摘要。计划币字段统一与payment的varchar(3)一致，line保原列名currency，其它新增列为currency_code。

新头 current_revision_id/current_publication_event_id 全空或全非空；previous_publication_event_id/superseded_revision_id 同样成对。reverse的reverses_id/original_allocation_kind严格成对并固定原match，禁止NULL绕MATCH SIMPLE或反向反向。正式close/reopen所需父、批准、源、金额均NOT NULL；control.last_close/reopen可以在尚无历史时NULL，但净关闭量>0必须有close头，有reopen定位必须保close定位。

复合目标均由完整非deferrable主键/唯一承担，不能引用可延迟唯一当FK目标。所有76条引用逐条核准确目标唯一、字段、类型和元组长度；三条business_subject原入向FK保持可引用及型别一致。这里是结构审查，尚未编译SQL。

## 5. 立即FK与实际装配顺序

### 初始计划与草稿

可信tenant/法人/自然码范围 → 新plan → 初始control双NULL → 完整typed正文真实Schema/文档 → revision → 稳定identity → 真实line → availability_control(净额0、双事实头NULL) → sources → 同一canonical receipt/实际快照/结果。FK到回执的行须按全局回执协议在同事务有真实父，不把回执UUID预填为已执行证明。

正文原件若用外部对象存储，先完成受权不可变字节准备与真实上传确认，再在业务事务登记真实document_revision并引用；对象上传与PG不宣称分布式原子事务。业务提交失败的未引用字节按保留/清理协议处理；未知只查原key，不重传/重建第二计划。

### 发布及替代

按受准全局序取得真实plan/control、旧/新修订、批准及源 → 精确比较empty/current预期 → 核新批准、原当前头与冻结digest → 原当前状态先改superseded → 插真实publication_event → 新版published → control双字段指新修订/事件并CAS → 同一事实/回执/结果/outbox提交。部分唯一每次语句都可成立；control引用的事件已插入，不要求未来对象提前存在。

### close/reopen与事件回指

control初始存在且last事件头可NULL。先锁availability_control及原close完整集合，核真实B/权源/净额 → 插本次close或reopen事实（回指已存在control）→ 更新control净量与last事实头、实际CAS → 必要revision/plan_control状态变更 → 同一回执结果提交。因事件先存在再切头，control-last-event环不需要伪造可提前满足的NOT NULL引用，也不需要把所有FK改可延迟。

### 唯一一条可延迟FK

`availability_control` 的复制限额强FK包含line.expected_amount，准确声明 **DEFERRABLE INITIALLY DEFERRED / ON UPDATE NO ACTION / ON DELETE NO ACTION**。仅未冻结且无正式引用的draft完整替换时，line与其control复制限额需同事务一起更新；提交前必须一致。目标line的供引用唯一本身仍非deferrable。其它FK保持立即约束。

不能把“deferrable=true”配RESTRICT后声称动作也能延迟；本包明确写NO ACTION与initially_deferred，仍待后续真实DDL验证。

## 6. 净余量和固定事务守卫

可用预测额 = expected_amount − net_matched_amount − net_closed_amount。控制行CHECK保证均有限、非负且净匹配＋净关闭不超预测额；净匹配物理20,4，净关闭20,6。余额由完整原事实＋本事务写集得到，不开放页面/AI或管理员任意改数值。

match沿真实line/current plan资格及payment已证分量，完整求同payment跨所有plan/修订的净匹配；它与债务核销是不同维度，不叠加成已付款。reverse只原match净未反额，不能对反向行反向。原allocation永不搬新行，原支付退款也不自动释放跟踪或债务用途。

close每个line本次恰一项正额；reopen允许同line的不同原close，但每个(line,originalClose)本次恰一次。可信编译器先按availability_control归组，要求同组expectedVersion一致，完整校验每个原close净剩余、合计本次重开，再**每控制根一次CAS更新**；组内事实可共享同一真实before/after版本。不要每个子事件机械进版造成第二条预期必然过期，也不能只检查合计而漏某原close上限。

当前版所有行可用预测额为0且依赖均处理，才可整体closed；局部关闭保持published。superseded版不能靠reopen夺回当前资格。原close金额可6位，但match最小4位单位，剩余0.000001不能被当成可匹配0.000001。

lineage只在submit冻结时从新typed predecessorLines与真实前链解析物化；fork/revise草稿先保typed正文，不早插不可变来历后又任意修改。from实际在to.supersedes允许祖先链，校验完整前链与组，不用仅revision_no大小证明无环；continuation只有同identity且最多一直接延续，split/merge/replacement必须新identity；混合组、重复边、跨plan或跨法人拒绝。lineage没有资金匹配效力。

所有writer（含导入/修复/特权维护）按root最终发布的全局资源序和完整谓词协议。新协调资源尚未正式纳入现行132根，不发明局部先plan后payment顺序。新自然键、空head、原close新增reopen、payment新增匹配均不能仅锁命中行证明安全；需同根所有writer、真实唯一及SERIALIZABLE完整谓词保护。影响扩大释放重取，事务不等网络/人。

## 7. 十四准确B/R的调整边界

create/revise/fork统一128行键和clientSourceKey、真实结果lineMappings/lineIdentity/availability；predecessorLines显式完整提交，create必须空，不要求未来目标line/identity ID。发布用明确expectedPlanHead取代可选supersededRevision双重断言；match/close/reopen等期望current head，锁内仍核当前真实权源。

close/reopen新R逐行给close/reopen事件与原close映射，不能一个含糊UUID覆盖多行。reopenApprovalBinding明确是实际approval_command_binding与其lifecycle_version；原permissionId删除，不把期间grant借给计划行为。validUntil只请求上界，不能延长真实expires_at；一次执行内active→consumed，不能虚构该表有max_uses。

撤审/退回/撤批/取消原候选R中的resolutionEventId或revocationEventId在156及本七新表没有专用计划事件承载。本包明确改为resolutionKind＋revisionVersion，并在revision.last_resolution_receipt_id保真实原执行；canonical envelope保同一回执与输入档。不是把receipt改个名字当领域事件，也不暗增第八张表。

新B/R均新候选版本，未改正式AV/unit、502选择或原native角色。全字段差异包含严格正额、64码规范和所有正则末尾严格终止 `$(?![\s\S])`；输入expectedVersion与结果实际version分开命名，BIGINT精确上界9223372036854775807。

## 8. 验证与root合并事项

745项有限检查覆盖字段业务描述与来源、真实PK/唯一/76FK、入向引用、唯一一条延迟装配、14准确身份、39定义元结构与37合成结构案例。原临时环境没有date-time checker，最初非法日期例实际失败，不能据FormatChecker=true报告日期已校验；只在`/tmp/mrpmes-doc-schema-validator`补rfc3339-validator 0.1.4后重跑，非法2026-02-30日期/时刻、非法时区及B/R版本/金额/键/币尾随换行均实际拒绝。项目依赖和产品代码未变。

root后续须：

1. 合并7新表＋5替换表与其它专题共享父表，核稳定全模型差异及全部writer/读取/报表影响，不根据本局部通过直接闭合财务54。
2. 决定新管理码和技术键的版本承诺；新产品不是自动受旧设计候选接口运行兼容约束，但既有真实旧MES能力仍须完整覆盖。
3. 将新准确B/R、来源当前/必要历史、七治理、完整根final、原key恢复、事件/响应及全部岗位报表一起采用；当前39定义不能替原完整writer语义。
4. 明确将current头、availability根及payment池协调纳入一个受准总锁序；重核单当前状态与头/事件一致、跨plan净匹配、原close逐分量、lineage前链无环及批准一次消费。
5. 后续实现前再做真实DDL、deferred事务、并发和企业案例验证。本轮只完成设计自洽与独立结构检查，不将未来验证当作当前设计缺口可省略的理由。
