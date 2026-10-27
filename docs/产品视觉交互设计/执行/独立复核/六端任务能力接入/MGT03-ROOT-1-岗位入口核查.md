# MGT03-ROOT-1 岗位、端与读取组织核查

本包只支持根本轮接入 MGT-03。按 memory10 的 `current_candidate_product_read_unification_key` 与 `current_candidate_submission_selection_key` 取准确517/516，不按编号猜选。机器清单保存每个路径、JSON Pointer 和指纹；本包没有运行 IAM、日历服务、交易、银行、浏览器或原领域操作。根及原作者的后续修复由其另核，本包不冒后续验收。

## 根可直接采用的决策

|项目|准确结论|本次接入含义|
|---|---|---|
|全名|517 `/pages/54/name` 为 **价格敞口套保与资金计划**|“价格风险与套保计划”可以解释主题，但不是当前选定全名；导航全名沿517|
|导航|建议经营组接 MGT01、MGT02 后，窄栏“套保”|说明：核对市场观察、完整敞口与已发生成交，分清独立核准、逐腿匹配和资金预测|
|岗位|`/pages/54/roleViews` 为 KBV-25、KBV-19，原矩阵 `/roles/24` 厂长/经营管理、`/roles/18` 财务主管/成本会计|可以组织两个岗位入口；ROLE25/19、知识视图和菜单不是 ACL，不默认经营可看所有个人成交|
|准确任务|5 interactive_main；0 interactive_subtask；本页无另登记内部阶段|六个任务页签中的资金建议为只读比较，不能变第六个正式动作|
|当前许可|516 五身份 `runtimePermissionIssued=false`；主读取和五 actionHints 的 `executionAuthorized=false`|按钮候选/查阅/岗位选择不能签发运行权；实际本人/独立性、源和用途另核|
|字段|3 核心字段＋517 另选的3个交易归属/合约字段|不能按“3字段”遗漏个人/企业 owner 与冻结合约修订|
|渠道|原25岗六端矩阵是 UI 适用建议；五身份限定历史角色根未见明确渠道标签|未声明不能一概禁或全开；interactive_main 也不是 Web 或经营端运行许可|
|日历|372/373明确发布业务日由 scope 经营日历及 asOf 推定，客户端日期只是声明|修复前合成 asOf23/date26 没有主体日历映射证明，不能称合法映射已核实|

hover 可用：“价格观察供分析；登记与匹配不下单、不付款。个人归属、双截止、完整性及原批准分别核对。” 具体路由由根按现有 `priceRiskPlan` 入口裁定；本包不改 App 或注册新 hash。

## 五项职责与准确落点

共同选择文件：`docs/system/新MES系统设计/全波次设计附件/U25整轮审查/domainReview516/主代理集中合并/213准确采用及全613身份候选516.json`。当前详细源：同级 `P1-企业规则风险改进22/22准确入口业务来源写者岗位精简目录516.json`。

|主任务|516 entries → 详细源 entries|Unit / AV|效力与责任|
|---|---|---|---|
|核准市场观察 `price.approveObservation`|391 → 15|UNIT515-6c5090684fa10a0057eab75c / AV458-f642d2e7b6374507243a|核原观察/版本/序列/交易日/原资料、均价算法、单位币种时区日历及批准权；仅批准观察供分析，不改成交/结算价，不补缺日|
|发布完整敞口 `exposure.publishSnapshot`|392 → 16|UNIT515-912a0d967e658a2f0109bbcb / AV458-470a3583733d21b6ede7|按373现代源/政策/双截止/真实经济根及后继迁移、持仓与旧覆盖完整集；新 snapshot/context/root/view 原子，不写订单库存交易资金|
|登记已发生成交 `hedge.recordTrade`|393 → 17|UNIT515-94bb5cd30fb26b7fc9bb9bd0 / AV458-27e2063ef9830d8d3f25|受控经纪原件、自然来源完整防重、真实 owner/冻结合约/整数手；生成待核准记录，不发下单或付款|
|独立核准成交 `hedge.approveTrade`|394 → 18|UNIT515-0af4f05701f8002ac364e3c5 / AV458-59530d3af4e17e5d2326|核原成交版本/经纪确认、风险政策、保证金证据、法人归属及批准独立性；保证金证据不等新付款|
|登记逐腿匹配 `hedge.allocateCloseLegs`|395 → 19|UNIT515-a2698970940ea4c97ce23853 / AV458-5d7ac81f86ab4d1c2e0a|同 owner/合约/单位币种/相反合法方向；重读全部分配、反向、撤审和余量，有界记录；收益不等银行到账|

详细源 `/shared514Rule` 明确当前 Transport typed 完整 business、Logical 外层准确身份与 business，复用真实 snapshotId/responseSchemaId/responseDigest、单 R/receipt/snapshot/outbox。`originalFiveRoles` 是历史追溯，当前字段受514共同协议覆盖；本包没有生成每入口完整新 wire，也没有用旧标签替代当前准入。对五身份仅复核原矩阵列出的 logical/transport/execution 根与内联，保留外部引用未追列表；不能把有限范围“未见”说成全闭包永无渠道条件。

## 字段和四读取

当前517字段绑定文件：`docs/system/新MES系统设计/全波次设计附件/U25整轮审查/finalReview517/主代理集中采用/现行583字段374外键及3目录解析读取设计517.json`。

|绑定 Pointer|字段|含义边界|
|---|---|---|
|`/fields/556`|F405-091 commodity_trade.quantity_per_lot|每手量 numeric(20,6)，不等整企业风险吨数|
|`/fields/557`|F405-092 exposure_coverage_view.row_version|当前视图 bigint 版本，不等全部来源水位|
|`/fields/558`|F405-093 fund_plan_line.expected_amount|资金预测 numeric(20,6)，不等可支银行余额或付款许可|
|517 `/pages/54/supplementalTradeFields/0`|commodity_trade.owner_kind|不可空；真实经济归属类别|
|同 `/1`|commodity_trade.owner_employee_id|可空；个人 owner 的真实员工关系，不靠姓名猜|
|同 `/2`|commodity_trade.contract_revision_id|不可空；冻结合约修订，不自由沿今天合约替换历史|

后3字段仅 recordTrade 按真实 actor 权限与已有员工/合约采集；approve/allocate只读已存归属。个人仅本人或获权审核范围；经营汇总、筛选、计数、导出和 AI 同权，不能在显示时才遮名字。

四角色均在 `docs/system/新MES系统设计/全波次设计附件/U25整轮审查/product511/readers-reports-139.bundle.schema.json`：

|角色|准确 URI / Pointer|用途与边界|
|---|---|---|
|request|`urn:mrpmes:product511:ab0b1f23f921f8094f8d68d9`，`/$defs/ab0b1f23f921f8094f8d68d9`|固定 current_workbench、scope/readerBinding/asOf、3字段过滤与准确关联程序选择；不是交易指令|
|response|`urn:mrpmes:product511:5fd50fd673234526672c7dfa`，`/$defs/5fd50fd673234526672c7dfa`|readViewId/asOf/knowledgeCut、complete/consistency/missingReasons/permissionGeneration/readerBindingDecision；页面及五 hints 全 false|
|relatedRequest|`urn:mrpmes:product511:fea29dbe742980f4b127d356#/$defs/MGT-03`|3个固定程序，不是4条后继动作；无独立purpose字段，不可自行塞用途或扩 JOIN|
|relatedResponse|`urn:mrpmes:product511:255f7be65bd2f3a1f6369e00#/$defs/MGT-03`|3 visible 分支＋1整体不可见分支；完整性/计数/游标/sourceUsed 保留，不可用零掩盖 unknown|

程序依次为 `REL461-ec507f0908da8ab750e1`（exposure_coverage_view 出发关联每手量）、`REL461-self-MGT-03-exposure_coverage_view`（当前视图版本）、`REL461-self-MGT-03-fund_plan_line`（资金预测）。每个给 asOf/readViewId 和完整性控制。整体不可见 masked/unknown/not_applicable/unavailable 仅给 safeReasonCode，不泄露 root/行/数量；countKnown=false 必须 count=NULL。主读关联摘要隐藏分支为 masked/unavailable；具体 cell 支持更细 unknown 等状态，不混为已知零。

511读139布局仍带其旧模型指纹，与517当前161字段绑定分别保留。不能换 SHA 冒已实现当前服务。RPT-018 与五知识库是有权解释/固定口径输出组织，不是生成报告或原交易/资金执行权。

资金接力只读已有计划和有限比较；FIN04实际收付另核。经济来源登记、覆盖及反向、风险规则编制签发采纳、撤审更正、日终损益与企业公式不在这五入口里，但能力责任保留，不能伪造后继结果或借历史 REAL16/现代20摘要键声称全域验收。

## 业务日：事实、推断与未证

1. **设计事实**：372正文第29行要求 publish businessDate 按 scope经营日历与 asOf 推定，来源登记按 effectiveAt，coverage沿原context政策；服务必须核实客户端声明。373第25行及配置 `/scopeCompiler/matchingDateBasis` 重申该规则。当前516详细源 `/entries/16` 明确采用373现代候选，没有发现本次选定源将它改成“按今天办理日”。
2. **修复前观察事实**：`riskFixtures.js` 原读取截点 NOW=2026-10-26T09:00+08、asOf=2026-10-23T17:00+08、knowledgeCutAt=23日18:00、全局 businessDate=26日；`riskModel.js` 原固定敞口批准 date26。观察来源写着“中国工作日历-原修订3”和 Asia/Shanghai，但这是市场序列日历名称，不是 scope经营日历的时段/切日/修订或23→26映射原件。原型JS/本域说明由根及作者并行修复；本包保存的是修复前观察，`--check`不验证后来 UI 字节仍相同。
3. **合理推断但非既有事实**：若另明确采用 Asia/Shanghai 的自然日经营规则，本例23日17时归属23日。不能在没有规则前默认它，更不能因为周末就默认为周一26日。
4. **未证结论**：限定读取范围（372/373正文及配置、516此动作目录、原型两个 JS 与本域说明）没有证明23→26映射；没有穷尽全部仓库或企业真实日历。日差本身不证明所有动作错误：26日办理/捕获23日已有事实可以成立，发布的政策匹配业务日仍须另核。
5. **最小忠实可读选择**：原作者补具名、独立固定修订的合成 scope经营日历，明示时区/本例日期归属，敞口依日历推23，对应固定批准也应23；保 NOW26 为捕获/办理时间，其他四动作26日办理意图与23日原观察/成交日分列。日期篡改须拒绝，未知原键恢复保原意图和原结果。无需更改原Schema或重写历史回执。本包只给依据和建议，后续修复由根独立核。

## 有限机器核查

运行 `python3 docs/产品视觉交互设计/执行/独立复核/六端任务能力接入/MGT03-ROOT-1-核查.py --check`，按 memory10 重新选择并核页54、5 Unit/AV、岗位矩阵、3核心＋3补字段、4读角色/3程序、5 hint=false、有限根渠道证据及日历原文。生成及 `--check` 已通过。

核查不证明实际渠道准入、真实日历映射、当前IAM、37表完整采集、完整原始Schema/私有闭包、企业公式或根后续修复；本包交稿后只读。
