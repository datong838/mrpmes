# FIN-01销售结算：四准确身份代表端面

2026-10-26；MEM-0518，按10明确516/517选择。实际FIN-01为4身份（3主任务＋1commercial.approveAllowance子任务），没有独立createDraft/publish命令；本地核对意图不是domain_draft/revision或正式业务草稿。正式确认对应settlement.confirmSources，不因为用户泛称“草稿/发布”新增命令。

组件：`交互原型/src/domains/salesSettlement/SalesSettlementWorkspace.jsx`默认无props，自己import settlement.css；新增CSS全settlement-前缀，复用surface/button/facts/inline-note/link。WorkspaceSession键fin01-sales-settlement-v1；需要根Provider（SSR也需包Provider）。根负责公共壳/路由、浏览器、记忆/费用/导航/Git。本包无网络、模型、银行或真实业务操作。

## 当前实质端面

1. 来源/价税确认：五步全程、正式来源表/逐源下钻、主体客户/应收、source计量与billingMode分离、三pricingOrigin互斥、原价税单位币/日期依据/原因及完整本地核对清单。DEL-501原1,000kg、历史已结300、可结700，默认本次200kg；本例不含税单位价2.50000000USD/kg，净500、税65、总565。固定总额DEL-502仍真实10件，金额型unitPrice不适用（真实NULL），仅完整含税1,200USD分量，部分固定总额分摊禁成功。销售退货独立贷项，折让批准后可人工选择其真实allowance+sourceReceipt作后续贷项确认。
2. 接受容量绑定：既有财务行/原price snapshot与order真实量或service_debt原basis分别表单；服务真实0可一次绑定，不能换key重建0桥；只append来源桥/容量，不开第二债务、不按今日价重算。确认、后绑定、释放三示例各自不同真实acceptance snapshot，不共用一个余额重复占量。
3. 原分配释放：独立原allocation/接受capacity/真实贷项capacity，order正数量与service正basis分开，原商业取消/返还完成回执不缺；分次上界同时核原200kg/贷项100kg或原200USD basis/贷项100USD basis。原五维预览按本例冻结basis/净税，不用今天税率；只恢复来源责任，不退款、不自动reverseAcceptance或恢复retired报价。真实0服务释放关闭未制作。
4. 折让批准：原财务行、客户证据与额度，最多本例剩余800USD。结果严格allowance_approved_only / adjustmentDocumentId=NULL / debtAdjustmentCreated=false / balanceProjectionCreated=false。若要应用，必须人工转来源页再准备并独立confirmSources，不自动减债/退款/生本金事件。

原币USD与主体本位CNY分开；当前本位估值结果未模拟，不能补0或乘今天汇率。客户原到款300USD仅独立资金参考，未读取本次已核销/开票，不显示0或已结清。下一责任分发票/应收/出纳，未模拟真实受领。

## 精度与明确演示口径

金额4位、真实量6位、原单位价8位，金额运算/比较/格式化用BigInt。数量价按本例受准不含税单价×量四位舍入；金额型固定总额和折让按本例原含税basis拆净税，总额不得超固定总额/折让批准。税率13%、舍入半入等仅合成已准政策示例，不是产品企业硬编码规则或真实会计引擎。原值与计算口径需未来准确服务替代。

本地准备缓存可见的源身份/固定版、真实计量、互斥价格依据、单位币税、分量、日期和原因；字段实改清准备，必须重新查阅。初次准备后清查阅，再确认只读合成结果，不代责任岗核验/独立批准。useLayoutEffect在根重挂首绘前清查阅；页签切换同样清，正文/原结果保留，历史合成结果可单独读取不再执行。

## 未覆盖

逐身份coverage/remaining见CSV/JSON，不能只按4按钮称全合同完成。其余源完整对象选择、多行、不同价口径分拆、多接受和全部并发、应付、跨币转换、本位/本金/利息完整R、全部日期/关闭期有界重开、真实IAM及独立批准/权限/六端均未实现。只有confirmSources原key未知代表，其他3动作全部未知分支待扩；缺价/源版本容量变化/期间scope阻断保缺项和责任，不编假新来源或批准放行。

完整B/R生产wire、私有source/writer证明和真实Schema快照没有伪造；DEMO标识仅展示别名，不能直接当UUID调用合同。原方案所有能力仍保留在准确来源与待项，不靠本代表端面删除旧能力。

根审返修：绑定与释放分别选目标；order/service对应不同原财务行/接受snapshot/原allocation/credit，独立保存绑定及释放用量、次数、结果。切换只清临时查阅，不恢复原余额；旧session不明归属阻断待核，不以清零迁移绕预算。见追加操作脚本。
