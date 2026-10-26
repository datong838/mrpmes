# SAL-01 客户与需求池 · 有限视觉交互稿

默认无props `CustomerDemandWorkspace.jsx`，局部 `demandModel.js` / `customerDemand.css`；全部类cdemand-前缀，使用公共WorkspaceSessionProvider与calendarTime。仅新增独占目录，未改公共App、旧域、原Schema/模型、记忆/导航/Git；无网络、真实客户/审批/订单/数据库操作。

## 准确范围与原合同

按记忆10明确选择516/当前源516/岗位读取517，实际page.actualActions交集8身份：需求createDraft/reviseDraft/importPreview/authorizeDraft/convertToOrder（interactive_main），伙伴createDraft/publishDraft/reviseDraft（interactive_subtask）。当前9字段，非按标题扩动作。准确Unit/AV、B/R及来源指针/SHA见《8准确身份来源与覆盖.json》。

关键区别：需求5项现行logical.business指向chain436纯业务Schema，原native489内层还包含当前证明端口；convert原信用批准/转正授权已移交可信准备，不是岗位业务表单输入，责任没有删除。伙伴3项现行logical.properties.business是准确封闭结构，也不允许塞入approvalRef/source/guard。原件/草稿/报告/依赖留其真实位置；本原型展示具名投影，不制造服务端签名或可信证明。

convert业务的existingOrder必填且非NULL；existingOrderLine可省略。本稿只向真实既有MY-SO-026转入，可选原行或本事务实际新行；不展示无原B支持的首次新订单分支，不把高级文字描述替代当前输入条件。

## 11件独立任务

|任务|本次可操作内容|实际边界|
|---|---|---|
|整理明远十月预测|可缺客户/规格的草稿保存；改300→320完整修订|原item/quantity/UOM/source/policy必需；只草稿，不凭空生成批准|
|授权已核齐300支需求|独立既有草稿R7、原完整报告/依赖及孟远独立批准，林岚办理授权|返回正式demand及真实lineMappings；不是订单承诺；不要求先建未来ID|
|分批转入正式订单|既有300支需求、全正反腿/关闭；120再80，既有/事务新行|customer/spec/UOM/价政策/信用及源授权当前核；不调用order.confirm|
|四行导入预览|固定文件/模板/原摘要与两种duplicatePolicy、两页冻结结果|valid/invalid/duplicate_identical/duplicate_conflict，hasMore与游标不丢；不生正式单|
|新增伙伴|完整字段、用途角色、真实0账期；create/revise|无target保存不造正式root；未批草稿不直接发布|
|已批准伙伴变更|明远原30天→获准R3的45天，独立批准后发布|amend目标和原CAS保留，不改原交易条款，不授信用/客户权源|
|旧批准/草稿变化|R8对旧R7批准阻断|不改标签、摘要或勾出passed|
|源授权到期|既有需求净剩余仍真实存在，但禁止新增转正|不把已到期授权当永久额度|
|来源缺页|当前净量未知，阻断正式转单|不是空集/0，不按首屏估余量|
|原转单UNKNOWN|保原key/原120支输入查询；不改表单、不新转换|当前净量/额度未知，原已知腿仅作历史，不冒今天仍可转200|
|伙伴编码冲突|原批准仍在但当前编码唯一性变化阻断|不合并客户身份，不消费旧批准|

全部案例独立合成，不依其它页面状态；名称、ID、摘要、报告、批准与结果均为演示标签。没有真实canonical UUID/摘要/完整信任链，不可直接作为HTTP请求。

## 真实办理路线与量的保真

办理前展开五步：辨明用途/身份→完整草稿与来源→原批准形成需求→按净剩余分批转单→订单岗接责。专业按钮、任务、tab、流程节点均有hover/focus概要。用户可直接到具体表单，同时知道前后责任。

原需求300支，正向转80、反向原腿20、关闭40，净可转200。转120后净已转180、关闭40、剩80，总量仍300；再转80后剩真0。不是原300与转180叠成480。原腿不删，反向只关联原事实；本页没有额外发明关闭/反向写按钮。数量14位整数/6位小数用BigInt，余量真0与缺源/UNKNOWN分别显示。

需求授权、源授权、客户身份/代表权源、信用、内部工程、订单批次承诺各有实际效力；一个“通过”不代全部。授权新生正式需求后转单另办，结果保存原对象映射；普通草稿修订不覆已转换量。源/审批/锁的完整实时验证由服务做，本地查阅不是准入。

伙伴字段按code/name/taxNo/customerEnabled/supplierEnabled/subcontractorEnabled/currencyCode/paymentTermsDays；taxNo可不提供，至少一种角色，账期0至2147483647精确整数。未来生效/任意币种等不擅以本案例默认值扩准。身份发布不自动授客户工程权源、供应资格或信用额度，集团归账也不合并法律主体。

## 交互、会话与权限

沿已选窄栏协同家族；显式最小12px，任务队列与长表局部滚动，窄屏重排。提示Portal固定定位防队列裁切；Esc先撤提示再关详情；详情内容切换重新初始化焦点，返回仍存在的原触发点。静态检查不能代浏览器键盘/窄屏验收。

本轮read/confirmation在重挂、换演示责任和内容修改时清；原合成事实、草稿、历史、原unknown key保留。只读跟单不提供可编辑字段或正式准入；切角色只显示合成职责，不是权限授予。原logical未声明具体submissionChannel，不自扩触摸/移动/Web许可。

## 有限验证与诚实剩余

有限模型核查包含8动作代表、独立批准、净量两次转单至0、三类订单相容性、非法日历、导入四状态/冻结翻页/变内容、新伙伴草稿与已有amend发布、旧批准/编码冲突、范围到期、缺源、原keyunknown和重挂清确认；内存bundle、Provider SSR及CSS/12px检查通过。未浏览器、公共build/Git。

尚未覆盖：完整8协议所有分支/真实签发/并发锁/claim、全部typed编译、完整原件ACL与六端、任意导入模板及大型游标数据、复杂换算/多规格多单位、全部需求kind政策、伙伴未来生效/跨币/全部amend字段限制和重复冲突解决。新保存任意草稿后生成报告/独立批准不在本页新增动作，不伪造该能力；授权和发布用独立具名已完成原件任务展示正常路径。全部对象跨页上下文由根统一衔接，本稿不消费其它页面会话。
