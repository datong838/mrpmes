# MOLD-03 使用寿命、维护与受控复用：有界视觉实现

默认组件 `交互原型/src/domains/toolingLifecycle/ToolingLifecycleWorkspace.jsx`，无props，需冻结WorkspaceSessionProvider。局部lifecycleModel.js/lifecycle.css自引，新增类lifecycle-前缀。仅此独占目录与本说明目录，不改MOLD01/02、公共文件、模型、记忆或Git。

## 准确身份与读源

按memory10现行516/517及MOLD-03 page.actualActions精确相交，原名《使用寿命维护与受控复用》，13身份：8维修动作（create/revise/approve/start/complete/cancel/stop/correct）、recordUse、restoreQualified、retire、recordMaintenanceExpense、reinstateRetired。后者为准确494新增身份，不按旧22目录漏掉。逐项Unit/AV/caller/原B/R/logical指针与SHA见 `13准确身份来源与覆盖.json`。

本次回读当前模具准备包/08/489维护、验收与恢复分责/493new来源、原key和岗位责任；沿13项准确B/R，主数据/使用与再评估叶的488原ref及494当前逻辑追溯。实际读取67个选定/detail/B/R/logical节点，另实际展开work.statement、material.statement、stop.statement和reactivation.assessment.input。没有重新通读其它613域或全部深层来源/writer；指纹/解析不是全文理解或运行验收。

重要原枚举：create/revise的request.requestState原R为 **draft**，不是自行编requested；批准为approved且execution=NULL；start后真实execution为open；complete保存completed及succeeded/failed/incomplete；stop保存cancelled/stopped/aborted。完工后mold仍repair或retired，technicalEligibility=restricted_pending_verification。所有状态中文解释为主，保原码。

## 六个独立代表任务

1. 维修申请到实际完工：内部repair/service/clean单周期。申请保存/版本修订/批准与实际开工分开，真实计划原件和批准不冒domainDraft T。start核原request/批准/expectedCustody、实际worker/时点；外修供应商未真实收到不能开始。本例只内部作业。
2. 失败/中止/更正：complete可成功、失败、不完整，都保真实结束并仍待复验；未开工cancel不抹工作，已开工须stop(aborted)。结束后correct只追加有据终点更正和原head，不把afterState改open重开，不覆盖原开始/结束结果。
3. 使用与寿命：new_use/metric_only、单cycles或kg、observed或estimated原量，保source/实际workOperation。outputWeight空白是NULL，真0保持0；billetCount=NULL不当次数，geometryEvidence=NULL不冒几何推算。原期初NULL，保存一条使用后lifeCompleteness仍incomplete，不凭新增条数补全终身累计。
4. 独立恢复：另一个任务预置**已提交的同maintenance/current event独立复验与验收**，本页不造MOLD01 accept。restore须厂内真实位置及当前Scope无冲突hold等完整条件；只恢复技术ready，不清现实占用/hold、不宣称整体设备idle、不发开机/派工。没有同维修验收的刚完工案例会阻断恢复，交MOLD01真实承接。
5. 退役与再评估：先有真实native退役，保原记录、残余责任、位置、寿命与费用，再用受准身份/实况/权属/Scope/评估政策资料办理reassessment_for_reuse；retirement_record_error另需预置原错误证据。结果仅pending_qualification/technicalReady=false，后继reactivation basis验收另办，不能直接ready或虚造维修。
6. 缺源/UNKNOWN：在途且冲突hold案例可编制/批准申请，但start受阻，不能拿批准补到位。原complete UNKNOWN保DEMO-COMPLETE-UNKNOWN-606、原request/maintenance/head/input；仅查仍未知，不再完成、中止、恢复或换key；界面以原最后可证事实解释，不冒当前已完成。

费用工作面在真实maintenance上仅实现set_basis：unknown/NULL、no_charge/真实0、estimated/非负估计金额（numeric20,4，16位整数4位小数，允许估计0），法人/币种与原依据另核；估计不当实际分配，不生成付款。allocate/reverse不在本首版。费用0与缺源/无权不能合并。

## 全程与各轴

五步办理前全路线、父级概要提示/键盘提示、各岗前提/完成证据/返回，五个专业工作面按任务组织。技术资格、真实位置、现实占用、寿命和维护独立；费用另独立职责。实际材料statement保全部本维护已登记范围，无材料需explicitNoMaterialEvidence；剩余风险/未交还未知不补空数组“通过”，完工不自动领退材料/返库。

本地历史为动作/原事件摘要，**不是完整canonical响应序列化**；DEMO身份/版本/typed原件/摘要/批准/金额均合成，不是可发真实请求。无网络、真实作业/批准/验收/库存/设备或金融效力。来源真实准备、外层意图/依赖/批准、当前岗位资格与锁内final仍沿原方案。

sourceRead和confirmation(action+版本/request/execution/head/位置/hold/编制输入)只是本挂载周期查阅。编辑/换角色清确认；跨根路由重挂清全部案例查阅，保原事实、草稿、request/execution、原key、寿命腿、退役/评估和费用记录。不因会话保留宣称数据库持久化或刷新恢复。

## 有限边界与验证

13项均仅有限分支，不计完整13动作、整模具域或六端完成。未覆盖外修真实接收/全材料/全部风险与责任声明、全部计划NULL窗、多维修周期/复杂更正、use既有复用/reversal/geometry、费用allocate/reverse/多币种源预算、legacy基线再评估、完整复验/当前资源/IAM/端渠道准入及服务器source/final。其它端可见不扩正式调用权限。

`有限业务核查.mjs` 覆盖13项局部分支、草稿/批准/作业/资格分层，失败/中止与更正保原、NULL/真0与BigInt定点原量、恢复不清hold、再评估待资格、费用依据、缺源/UNKNOWN和重挂清确认。代码内存联编、冻结Provider首屏SSR、CSS解析通过；原交稿时未浏览器/公共build；根后续核查见下文，不据此扩大全部分支完成范围。


## 2026-10-26 MOLD03协调者集成有限核查

接入#tooling-lifecycle及模具子导航，现20个工作区的部分代表场景，不代表完整工作区或六端完成。根回读489维护/复验恢复分责及create/approve/complete/restore准确B/R，退役再评估R与费用estimated B；未声称13项全部深层writer读透。修正费用为numeric20,4非负16整数4小数，允许估计0但不变成no_charge或付款；数量仍6位，另阻止不存在的日历日期。提高小字号并加工作面箭头。

实际浏览器：601申请draft→批准approved且execution=NULL→开工→failed结束，仍repair且恢复受阻；603已有同维修独立复验验收资料→仅技术ready，现实占用未知、寿命期初NULL保持；费用1.00001受阻、估计0可保存并保持估计/非已付；604退役→再评估仅pending_qualification。截图tooling-lifecycle-restored-estimated-zero.jpg。有限模型脚本及公共build exit0。未验证全部13分支、窄屏/键盘/完整DocRef/外修与全材料，不代真实业务验收。

独立下一包快照：EQ01设备维修首包已交待根审；WH05运输9项阶段稿及费用/返仓继续中；FIN07费用代码继续中，均未接公共入口、未算本波完成。根继续SHOP02草稿兼容/更正、SHOP03、平台运营与统一跨域任务上下文。goal active；本地提交不自动push。
