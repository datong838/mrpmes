# FIN07 费用与员工报销控制台：有限交互端面

2026-10-26，C组独占包。组件 `交互原型/src/domains/expenses/ExpensesWorkspace.jsx` 默认导出、无props，需由协调者接现有WorkspaceSessionProvider。其余ExpenseUI.jsx、expenseModel.js、identities.js、expenses.css均只在本目录，样式expense前缀。未修改App/shared/旧域、项目记忆/导航/Git，未开浏览器或真实请求。

## 准确范围与任务面

当前M10明确采用516/517，page.actualActions实际交集9身份：7费用主动作（create/revise/approvePost、restrict/restoreApproved/reverseApproved/replaceApproved）、1个mold.recordMaintenanceExpense三分支身份、1个interest.calculateDaily人工customer子身份。不是FIN06共享期间，不因“费用”名称新增expense.submit/approve等命令，不造ROLE-ID或六端许可。

办理前路线：核发生主体、业务来源和实际用途 → expense.main完整草稿/修订 → 平台独立审核准确修订 → 正式费用及适用实际债务 → 双版本与六占用 → 独立资金/成本及更正接力。路线、来源/原件、草稿修订、六用途、原回执均有父层hover/focus提示再下钻；结果/错误/未知定位稳定结果区，详情关闭返回原触发点（失效则稳定结果标题）。

主面是具体草稿表单＋草稿/正式费用对象表＋六占用核对与四控制动作＋右指南。另有实际维护费用基准/分配/反向表单、逐日利息政策/来源及run历史，不用一套通用成功卡片代表9身份。

## 草稿、正式费用与双版本

三性质严格分责任：外部partner、员工受益人、内部预提；内部人工依据可无附件，预提成本版为独立既有原件；普通费用costScope/transportContext=NULL，运输上下文不在此伪造。charge非负幅度；credit严格正幅度、正式负效力，只同法人/币/性质/当事方原charge，不credit-of-credit/取ABS/重复整笔反向。

预置独立受准内部/外部/员工/credit草稿及准确修订批准，正常能力可操作；新自由填写稿、修订后的新正文未有既有批准时才交平台审核。真实合成create/revise返回draft版/control=NULL；未提交时不预造草稿，草稿阶段不预造expense/control或债务。修订留新revision、旧批准失效；已物化稿不能二次出生。

源B中reviseDraft.contentDigest指替代新正文摘要，本包未实现受准canonical producer或真实摘要生成；模型originalDigest仅做当前原稿只读并发比较，绝不把它当新B的contentDigest。界面与所有具名ID/摘要均为代表意图/结果，不是可直接发送的完整B/R或DocRef。

依现成准确批准post可唯一物化，原expense实体/主体ID分别保留，实际适用财务行才列financial_document_line；内部无外债。正式出生after版本1是本合成实际post结果，之前没有虚构before=0。当前正式读取摘要另列费用号/实体ID、冻结draft revision/实际转换、当事方/预提依据、债务单号/类型，24核心字段沿517逐位置核过，不从字段数推全读取实现。

expense_document.row_version是内容/子集合水位，expense_lifecycle_control.version是资格链版本；模具归属只推进前者，当前预期仍旧则必须冲突。重读当前原件不会补造批准；原批准仅适用于预置准确对象/双版本/动作，不凭勾选产生。

## 六占用与四控制动作

六栏按direct_cost、energy_derived、mold_attribution、opening_wip、financial_and_payment、other_registered_dependencies分别读真实当前grain，不平铺JOIN、不跨币、不把金融/计划当多份成本。本例含活跃、真实0、有据NA、未知；计划draft/history不当活跃claim，commission无准反向producer时继续阻断。

- restrict保已有活跃/未知占用与历史，限制未来新用途，不要求清零。
- restore仅restricted且当前来源/影响/独立批准齐备，保现有贡献；不复活reversed/superseded。
- reverse/replace仅本例六占用已为真实0/NA的内部预提可完成；活跃成本/能源/模具/期初/提成不允许用未来重算或勾选清零。
- replace必须原根专用获准草稿、准确revision/摘要及独立转换批准，同事务返回真实合成替代根/转换；旧根与历史保留。

当前代表金融模式：内部none_internal、有既有债务retain_unchanged；reverse_unpaid和issue_credit_and_replacement原模式只说明，不冒已制作。physicalPaymentOrRefundSent=false、secondCommandDispatched=false；不因费用控制发送付款退款，不按同额配原款，不把差额说成银行已退。

## 模具费用和客户日息

维护已经存在，本页不创建/完成维修或代复验。set_basis：unknown金额NULL且法人/币可未知；no_charge有独立免费据且金额精确字符串0；estimated是非负numeric(20,4)，包括0，仍标estimated。治理policy为approvalDelegation，不冒换汇政策。

allocate/reverse均严格正4位原币金额；同币1:1具名原转换、原反向证据与当前版批准样例可完成。原费用800总额不变，费用集合水位随归属推进、control版不乱加；反向核原分配全部既有反向后的净余，不换今日汇率。净额归零仍是actual_source，不删除历史，不解冻法人/成本币。异币/尾差及有正式历史后基准更正未制作。本页维护是独立合成案例，不假装已与MOLD03共享真实状态；实际按同维护/费用身份接合归协调者。

日息只customer scope，两个受准独立客户分别有正/贷余额资料，不把不同客户或用途互相supersede。固定10月1—3日，管理观察/合同草算、两受准365/360政策、结算日分支，保逐日余额、raw10位/rounded4位、原inputSnapshot/knowledgeCutoff/同完整范围前run。负余额不钳0，年率/舍入只是合成受准政策，不写成平台唯一公式。计算不收费、不建发票/债务或付款。

## 恢复、权限与验证边界

四资料夹为受控样例：齐备、缺源、期间关闭、无当前目的读取权，不是权限开关。九命令/三模具分支均可演示原键未知：保存准确command/AV/Unit与原输入，首次查仍未知，第二次只返回原冻结结果，无成功R前没有未来ID，不换键重发。模具unknown意图不携隐藏估算框旧金额。

模型仅应用内存生命周期持久，跨根路由保表单/真实合成事实/原结果/未知；草稿、post、控制动作的查阅彼此独立，另两子任务独立；重挂首绘前及改字段/对象/任务后清查阅，勾选不当批准/六占用证明。无本地存储/网络/生产操作。

专业桌面为本代表布局；Web/移动本人或获授代办/触摸/经营/同步均不得据此开放整页命令或私人明细。AI只解释受准缺项、准备意图，不猜当事方/金额/原源、不签批准或发银行请求。

见[9身份来源](9身份准确来源与覆盖.json)、[逐项覆盖与剩余](9身份覆盖与剩余.csv)、[24字段读取映射](24字段与端面读取映射.csv)、[操作脚本及有限核查](操作脚本与读源记录.md)。协调者负责源审、集成/browser、公共期间/批准/后继安全路由、导航记忆与Git；本组静态检查不等完整产品验收。


## 2026-10-26 FIN07协调者集成有限核查

接入#expenses与财务子导航，现21个工作区的部分代表场景，非完整21工作区/六端。根回读README、工作面/关键模型、510四生命周期B/R、post B/R与create/revise字段/required/三性质分支、日息B/R，432与513六占用关键段；create/revise长结构曾截断，未冒全部深层字段/writer读透。

实际浏览器：员工300草稿版1/control=NULL；既有获准员工300稿唯一物化，R摘要有费用实体和适用financial_document_line两映射，主体ID与实体ID分开；未付款。EX-ACTIVE限制11/8→12/9，重读后恢复13/10，六贡献保留。root将原按宽版本列表拼任意动作批准改为有限确切动作/双版本资料表，新版本不自动生批准；初始有据反向仍受活跃六占用阻断。费用小字号11升12。

模具独立任务estimated0仍估计0.0000，EX-MOLD800分配100/反40净60，费用集合4→5→6、控制仍2，维护1→基准2→分配3→反向4；不发付款、不代维护验收。客户日息正raw2.3000000000/round2.3000，另一客户负raw-0.3000000000/round-0.3000，各自首次supersedes=NULL。两截图expenses-active-restored.jpg、expenses-interest-two-customers.jpg。有限根模型核查及最终公共build exit0；整份九身份所有分支、credit/替代/unknown完整浏览器、窄屏键盘/全部DocRef与真实服务仍待。

WH05二十身份、EQ02十五身份完整有限包已交，均待根审/集成；EQ01九身份仍待集成，四类契约差异不擅改原件。HR01十四身份正在独占目录制作，保存点为未交稿累计快照。根继续报工完整转换/更正与SHOP03、上述审稿、平台运营/统一跨域上下文及六端。goal active；不因本地波次提交暂停或冒整体完成。

2026-11-04 AY：现有主入口#expenses仅更新视觉/交互呈现；来源情形及五未知注入归设计面板，原查询保正文，五步路线可展开。独立143核正常三任务、未保存金额切换及390；144核noRight遮蔽、草稿原EXP-ORIGINAL-1第一次查询仍未知，原键/输入保留、不换键重做。模型、身份、60事件属性未改，不代表9身份/付款/六端验收；详原执行记录AY。
