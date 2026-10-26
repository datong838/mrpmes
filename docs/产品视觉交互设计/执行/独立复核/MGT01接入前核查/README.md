# MGT01接入前：经营读取语义的独立核查

2026-10-27。仅在本目录新增证据，未改managementOverview、ADM03、公共代码、原Schema/模型、记忆、导航或Git，未操作浏览器/服务。结论供根主审，不把“尚未接App”当缺陷，也不把本报告当浏览器或完整经营数据验收。

现包有真实可读的九类独立代表、范围/币种/双截止、不完整和撤权表达。原作者有限模型及SSR/隐私脚本本次只读原样重跑都通过。新增独立反例发现**两个应先修的语义问题**：子范围的文字解释串带被排除的全集数量；独立前期比较没有核原件身份和时间有效性。

## 当前准确范围

memory10的current_candidate_product_read_unification_key选择517，pages52为MGT-01：actualActions为空，原核心字段F405-087/F405-088，分别映射161 exposure_snapshot_context `/tables/686/columns/14` as_of及`/columns/15` knowledge_cut_at，均timestamptz非空；report_dataset_revision为表190。九指标是各输出族的有界合成阅读代表，不是给MGT新建九物理字段或正式KPI。

517 commonPermission明确先裁当前范围/字段再筛选、计数、聚合、导出和AI；commonOutput保固定cut+knowledgeCut、完整来源和原粒度，辅助子集独立核权。405的MGT-01行粒度是“指标定义×主体×窗口×单位币种”，同粒度同口径方可比较。462§5—6保固定双截止、不可变原件，缺源不以complete布尔或同名指标代替。

准确517页面/两字段/共性、161两表及原511 reader请求/响应节点保存于[准确517与161及源码定位.json](准确517与161及源码定位.json)，含19项来源pin及实际源码行。旧139 reader头没有被本包伪换成161完整wire，不能把原型界面当真实collector/聚合或IAM。

## P2-M01 子范围解释仍显示已排除的全集代管30吨

位置：`交互原型/src/domains/managementOverview/overviewModel.js:20` 的inventory行；同文件26行将source.scope统一改为受准子范围。组件13行直接渲染`m.explanation`，18行详情又展示当前子范围和parts。

不需要变异底层对象的复现：选择scope=subset、库存阅读轴，打开“自有库存实物”。parts明确“自有20吨”“代管实物：未纳入本子范围”；source.scope和scopeNote说明只读有权子集。但同卡文字始终是“另有30吨代管实物，不能计入企业自有资产”。30来自plant样本，并未随本子范围移除。

[子范围解释SSR复现.mjs](子范围解释SSR复现.mjs)隔离注入正常subset选择，静态输出同时确认`excludedFromSubsetLabelVisible=true`与`plantConsignedThirtyExplanationVisible=true`。独立预期断言失败，完整stdout/stderr保在[独立复现证据.json](独立复现证据.json)。未开浏览器，当前均合成数据，**不是声称真实企业数据已泄露**；它反证当前界面“子范围未包含该集合”的声明与解释字段不一致。

建议最小修复：subset用不携全集量的解释，例如“代管部分未纳入本有权子范围，不能据此推企业全集”；plant继续保独立30吨及货权说明。解释/提示/AI可用文本与表格数据同范围裁剪，不能只遮parts而把完整数写在说明里。不要删掉合法自有20吨或完整范围的100/30代表。

## P2-M02 “同口径前期”未核独立来源身份与实际时间

位置：`overviewModel.js:29` comparison。已经核当前known/complete和前期context的scope、unit、metricRevision、definition、grain、basis、windowKind；这些守卫应保留。但后续直接按priorValue计算差额，完全不读取comparison.sourceSnapshot、asOf或knowledgeCutAt。组件18行只要state=comparable就显示“原前期…本次…差额”。

独立受控变异：以默认合法逾期指标为基准，分别删除`comparison.sourceSnapshot`、将前期asOf改为2026-10-30（本期是2026-10-23）、或将前期asOf改为NOT-A-TIME且knowledgeCutAt清空。三者仍返回comparable和−10000.0000 CNY。一个没有原件定位、未来期或无合法双截止的对象，不应仅靠同名定义/complete标签被描述成“原前期”。

这三个反例在[独立语义反例.test.mjs](独立语义反例.test.mjs)预期拒绝，当前均失败。**默认固定前期原件的2026-10-16→2026-10-23路径是合法并实际通过的**；变异不是普通UI当前自然生成，而是对比较函数在来源失真时的有界数据守卫回归，不能据此宣称正常默认差额错误。

建议最小修复：保现独立原件，检查其来源身份非空、两个时间字段可解释且绑定该原件，当前指标也有合法双截止；本页mode=prior的时点债务比较须确认原期确实早于当前asOf。缺身份/时点无效返回unknown/unavailable或明确incomparable，不填0、不自动换原件、不关闭全部比较。未来若支持重述前期或同期间异知识截点比较，须有显式模式/原件口径，不能偷沿“前期”标签。CNY−10000与USD−500等合法比较继续保留。

## 本次未发现反例和不能扩大结论的部分

- denied/unknown当前不返回指标值或readView；零承诺与零分母分开；CNY/USD不合计，成本USD缺源不填零，管理草算不冒发布或付款，晚报195不回写旧200，现有限正常代表保持正确边界。
- incomplete保已知诊断分量并明确不作为完整总计；stale不给当前完整值。不能只因诊断中仍有已知数就笼统判泄露或“全源已知”。本轮没有证明全部实际源集合/隐私抑制引擎完整，但不把未实现的后端当本次视觉不可用。
- 同一个固定Dataset可含多币种/多范围；本轮未把不同选择复用datasetRevision/sourceSnapshot单独当作错误，也未将subset停机值与plant恰同120直接判错，缺少真实成员资料时保持边界。
- AI仅有受准解释边界文案，未实际模型调用；不能因没有调用模型报缺陷。原输出22类目录不冒已生成artifact，独立hash导航也明确不传本页上下文。

## 实际检查与未读范围

已实读managementOverview四源码、README/操作说明、作者模型与SSR核查，当前517精确页/共性/两字段，161两表列与规则，405经营/读取权限段、511全文、462双截止/辅助子集/完整性段。未重读全部22输出/180私有源/九族全部深层codec，也未做浏览器、真实IAM、SQL、指标服务或AI运行。机器pin/节点存在不代上述全文已读透。

本次独立5项：默认正常与denied/unknown基线1通过，四个语义预期失败（子范围1、比较3）；子范围SSR另失败。作者原模型和SSR脚本均退出0。失败与原代码SHA和完整输出均已保档，不将作者原绿当独立红已消除；源变化后另记复核，不覆写此截点。

复跑 `python3 docs/产品视觉交互设计/执行/独立复核/MGT01接入前核查/提取定位.py` 会只读原源，写本目录证据；原源码、作者脚本与其它包保持只读。
