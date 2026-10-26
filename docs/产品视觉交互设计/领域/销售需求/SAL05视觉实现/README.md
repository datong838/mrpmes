# SAL-05 客户工程确认协同 · 独立视觉交互包

本包按memory10选择的161-integrated516、516入口、517工作区/字段定位，`product.json /pages/4`交集为**10准确身份、4字段**。提供36个独立具名合成事项的动态React工作面，非新MES后端、真实客户签署服务、全部协议或六端验收。默认导出`CustomerEngineeringWorkspace.jsx`，无props要求，需根既有WorkspaceSessionProvider；公共路由由根集成。

## 工作面与整件事

窄栏待办分“确认案件/客户权源”，按任务名、责任岗和实际办理状态查看。主面固定客户、法人、产品和工程目标，分别显示原话主张、已接受决定、待处置不利信号、本次用途仍未放行。四个当前字段均有具体承接：原声称、原资料接收时刻、已接受决定和只读不利信号。

完整路线为：确认对象与责任→固定送审内容→登记原话与原件→独立核验/条件评价→准确采用/逐条限制→具体业务重核。办理前能展开各步含义、条件与后继；父级节点有hover/focus说明。源、当前条件、独立审查和原始完整记录可展开，正常业务摘要中文优先。原技术字段在可展开详情保留原码并附中文含义，未把整页JSON当结果说明。

每个事项有自己的已有原件、对象/版本、报告及批准边界，**不是把36事项冒成同一客户案件顺序执行**。新冻结、观察或声明只记录本步；新输入不自动产生独立批准。后续真实跨岗串联、工程正式应用及统一业务导航由根另行设计和验收。

## 10身份实际范围

|准确动作|可操作代表|边界/尚未覆盖|
|---|---|---|
|customerConfirmation.freezePackage|正式规格第四版、图纸与包装两附件；确认种类/期限输入；缺附件、非法日期、无原件政策支持的持续至撤销阻断|本代表spec_formal＋product；spec_draft、engineering_bundle、order范围及全部附件策略未做完整编辑器；不发邮件|
|customerConfirmation.recordResponse|邮件原话、渠道/原事件/声称决定/时点；含义不清和NULL时点；接收时刻只读|六原渠道可表达，不等六种渠道真实采集与验签均已实现；未做真实事件去重服务|
|customerConfirmation.verifyResponse|具名算法/政策/原件，passed/failed/incomplete；已证撤销同事务追加hold，旧accepted保留|不让用户选通过；不验证真实数字签名或执行企业算法；来源选择改变可保存不完整报告，不强制通过|
|customerConfirmation.evaluateCondition|两原条件、固定正式目标；尺寸满足/不满足、后续认可缺证；逐项评价不改case|未做全部field_compare/attachment/registered_predicate规则解释器；客观值取具名fixture，不固化平台公差算法|
|customerConfirmation.applyVerifiedDecision|既存独立批准的同意/附条件；管理冻结保留；新意图/旧版本/撤销批准/不利信号/缺源/UNKNOWN阻断|原R保fact/sequence/decision/conditionCount/case及resolutionId/closedHold；本代表无对应待闭合客户信号时closedHold为NULL，不造未来application。当前纯B只case与verificationId，原capture/批准仍由私有证明负责|
|customerConfirmation.changeCaseAvailability|六原action各一个独立源任务：suspend、release_hold、invalidate_verification、supersede、expire、discharge_all_conditions|解除/纠错只闭合指定原因；保另一管理hold。后继及更正来源具名，未实现完整影响对象逐域处置服务|
|customerAuthority.recordClaim|contact/organization_channel、spec/customer_wide、confirm/revoke、三期限的原声明；只pending|item/order及qualifiers结构已有准确原B但未做全编辑；不因声明范围更宽自动核证|
|customerAuthority.verifyClaim|grant_binding通过、期限未知incomplete、切目的无对应证据incomplete|真实authority_revocation/replacement核验算法未实现，管理任务用独立已有报告，不拿grant报告顶替|
|customerAuthority.activate|原grant_binding通过报告＋独立批准，另一步active；错目的阻断|权源启用不等客户接受工程包，不授企业IAM或全部用途|
|customerAuthority.changeAvailability|六原action各代表：suspend、release_hold、revoke、supersede、expire、reject|各用自己源/报告/后继；历史响应时授权不覆写。真实传播到全部消费者与当前权限服务未实现|

10项身份/原B/R/分支required/caller和指纹见`10准确身份来源与覆盖.json`；它是定位，不代正文和逐业务语义审查。

## 批准、当前依据与原历史

`engineeringApprovals.js`为19份**预先固定的独立合成原件**；UI不提供签发、批准开关或“查阅即通过”。每份保存完整命令/业务日/原因/业务内容、业务SHA、依赖SHA、对象原版本、原源快照、原报告和独立审查人/时点。model按完整意图及具体依赖逐值核对，不单凭布尔、名称或摘要字符串宣称批准成立。新增稿/新观察没有批准；改原因、版本、所选冻结原因、条件集合、报告或依赖后不能复用旧批准。独立审查原件是合成，不冒真实签名/审批服务。

当前pureB与原native明确分开：客户apply的capture/acceptanceApproval是私有当前证明；权源activate的当前logical仍含expectedCaptureDigest/acceptanceApproval。案件/权源受控分支（除expire）保governingApproval；本地提交投影自动引用对应固定原件，不要求用户手填证明。批准意图排除这些证明以免自引用，但不排除对象/版本/范围/时点/条件/原件。

completed只说明本任务本步有记录；客户决定、案件限制、权源、工程发布、具体消费者用途不混。核验失败/不完整可作为实际报告保存；评价三态保原；NULL不补0。UNKNOWN固定原key、对象版本和原核验，仅查询，未获确定结果不重发。Provider保结果、原件、草稿编辑和原key；重挂/换责任岗/输入改变清临时查阅与确认。

## 已核与诚实剩余

有限模型脚本覆盖10身份、36任务、19固定批准SHA和失配、原决定/限制、各六分支、日期合法性、UNKNOWN和重挂。内存bundle/Provider SSR、结果摘要SSR与CSS检查见源映射validation；浏览器由根负责。本包未开浏览器、未改App/共享/原Schema/模型/其它包/记忆/导航/Git，也未调用任何真实采集、发送、审批或数据库。

未覆盖：全部typed深层分支、真实Schema引擎/UUID合法投影、可信collector/签名/对象存在/全集与absence证明、重复事件键与并发、真实权限撤销传播/锁/回执/outbox、客户附件逐字等价比较、所有规则/qualifier/义务、真实正式application、跨域工程发布/订单/生产/发运、全六端适配、浏览器键盘和530px几何验收。DEMO编号/部分摘要是教学投影，不能提交真实合同。

161观察claimed_decision说明写unresolved，但当前CHECK和B实际枚举均为unknown；本包保实际B/CHECK，不修改模型说明或另造枚举。446修复的branch0…branch5仅设计标签，实际输入使用action及/case等真实字段。

最终有限验证：Provider SSR 7499字符，29个实际可提交代表结果中文摘要SSR通过；29结果顶层字段/required与现行实际R定位对照通过（不是完整Schema验证）。CSS解析、显式最小字号12px、无整页横向隐藏裁剪检查通过。七个预期阻断任务保原事实，未假报操作成功。

交稿前逐字段对照曾发现本地apply投影漏resolutionId/closedHold，已按现行实际R补齐并重跑29结果对照通过，未改原合同。该核查仅顶层字段/required，不冒完整Schema校验。
