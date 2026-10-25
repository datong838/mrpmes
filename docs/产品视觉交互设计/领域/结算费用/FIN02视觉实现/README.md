# FIN-02税票登记与期间审核：四身份代表端面

2026-10-26；按10准确MEM-0518/516/517。当前page.actualActions恰4：invoice.registerIssued、invoice.recordVoid、FIN02自己的period.close与period.reopenApproved。没有独立invoice.create/approve/税务issue或红冲API；冲红是registerIssued的invoiceKind=credit真实原票/原行分支。与FIN06同期间事实、不同unit/AV，不能按code合并授权/恢复。

默认无props组件`交互原型/src/domains/invoicing/InvoicingWorkspace.jsx`；私有InvoicePeriodPanel/UI与invoicing.css同目录，全部新类invoice-前缀，复用surface/button/facts/inline-note/link。需根WorkspaceSessionProvider（SSR同样包装）；session键fin02-invoicing-v1及fin02-period-v1。公共集成/六端/浏览器/记忆/导航/费用/Git归根。本包无网络、税务、银行或真实业务请求。

## 代表任务与分支

- 正票/冲红×quantity/amount_only各有独立表单及真实原金融行/原票额度；来源身份与量纲不混用。数量保kg六位，金额型不提供quantity，不造1件/0数量。净税金额四位、原价八位，以BigInt精确校核/显示；正票和红票都不过本例当前原金融行上界，红票还不过原票/原行净余。原票号/源键/issuer按完整值保留，历史身份不因作废重用。
- 只登记已开具外部税票，保存taxDocument/line与实际债务关系；不重建债务、不调用税局、不收款或核销。R本身无currencyCode，CNY来自本例受权主对象，不伪增R字段。原债10,000CNY/原收款300CNY各为独立参考，核销及完整未票汇总未读取，不显示0或结清。
- 作废从真实原票与外部已作废证据/日期/政策进入，仅追加void事件与允许状态变化；原登记历史冻结，当前作废另显示。本例无不相容后继且允许全部税务来源额度恢复；真实部分/后继处置尚未制作。R没有金额，不补“冲减0”，不取消债务、退款或本金变化。
- FIN02期间：仅本例应收/应付获权摘要，其他4scope未读取不以0替。关闭逐scope存原closeRun/fence/sourceWatermark，应付水位0为真实初始；expectedBlockerCount=0不是自证预检成功。资料缺失/有阻断/fence变化均保阻断。关闭不是过账或清债。
- 有限重开保原closeRun，状态restricted、recloseRequired=true；starts/validUntil/maxUses/原subject/影响报告定义版限定，准确5白名单不扩。当前仅选择有原对象的settlement.confirmSources，其他4仅保元数据不提交；invoice登记/作废、成本重算发布不在名单，关闭后即使有限重开，本页税票动作仍阻断。再关闭保原grant历史并显示例外已处置，不执行白名单业务。

四种任务都可从各自页签切入独立unknown样例（登记/作废/关闭/重开），原准确AV/原key固定，查询仍未确认、not_found不授权重做；未知时不换页签重解释原命令。根路由/页签/角色切换清临时查阅，useLayoutEffect首绘前清；税票/作废/逐scope/历史结果保留。页面内详情聚焦滚到展开处，返回原入口或稳定结果按钮。

## 合成口径与有限范围

本例销项CNY、原数量行净价2.50000000CNY/kg、原税13%及四位半入是已准合成来源，不能硬编码企业税规则。金额型本例只净税分量，不拿不适用quantity补0。零票/进项/跨币/更多税口径及多行批量未做；选择进项禁成功。

关闭/重开当前只有两个scope与一个限定命令/subject代表；真实完整预检、独立自然人批准、当前IAM/对象/字段/目的、真实fence/watermark、grant消费/过期/撤销、与FIN06统一事实呈现由后继基线/根负责。不称完整R真实注册、全部财务/全部终端或运行验收完成。DEMO只是展示别名，不是可以调用合同的真实UUID。

准确源与逐身份remaining见JSON/CSV，操作脚本和实际读源见同目录文档。


## 协调者局部集成复核

2026-10-26 MOLD02/FIN02局部集成：模具保管接#tooling-custody；根读组件/模型和6准确B/R节点。浏览器筹备位置仍A01→赵工实际发出仍在途→仅切王工视图不能受领→核预置本人材料和本步原件后实际收到B02；保原两腿，技术资格不变，占用/寿命待核。切到MOLD01返回仍v9/B02。提高字号、主文中文及路线连接箭头；旧记录任务不再误标待筹备。FIN02接#invoicing；根读主组件/期间组件/定点工具及4准确B/R。发现并修复场景切换清原税票/期间状态；拆分价税相容与剩余额度判断，避免登记后把已用额度误报成价税错误。浏览器登记160kg/净400税52总452CNY→原票外部作废证据追加保历史→应收/应付分别关闭（应付水位真0）→应收原链restricted重开；登记依旧阻断，切缺源再返回仍受限。未调用税务/银行/真实服务，不减债、不退款、不核销。以上仅有限主线，借还/纠正/unknown全部浏览器、进项/多行/跨币/全部期间、键盘/窄屏及六端仍待。
