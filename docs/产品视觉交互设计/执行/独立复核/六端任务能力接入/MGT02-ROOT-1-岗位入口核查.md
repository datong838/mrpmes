# MGT02-ROOT-1：改进入口、岗位与原域读取

2026-10-27。C聚焦本轮MGT02接入，核当前517页53／13字段、516准确15入口及其G10详细采用、ROLE25矩阵、511四读取与417/418/425有关正文。只新增本目录MGT02前缀文件；未改源码、共享、记忆、导航、Git，未开浏览器或真实服务。

**MGT02“跨域决策与改进闭环”当前15个入口全部为interactive_main，0个interactive_subtask，当前本页也没有登记composed_internal_stage入口。** ROLE25／KBV25是工作区组织，不给经营人自动接责、自验、审批或执行原质量、维修、工资、资金等领域动作的权利。

## 当前准确来源与15入口

当前517 `finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json#/pages/53`，岗位`/roleViews=[KBV-25]`，15动作`/actualActions/0—14`。当前516全局准确入口是`domainReview516/主代理集中合并/213准确采用及全613身份候选516.json#/entries/376—390`，每项均runtimePermissionIssued=false。

对应当前详细采用是`domainReview516/P1-企业规则风险改进22/22准确入口业务来源写者岗位精简目录516.json#/entries/0—14`。逐Unit/AV及其页面/全局/详细采用pointer均在[结构化建议](MGT02-ROOT-1-岗位读取与导航建议.json)，不是按commandCode猜身份。

|序号|准确命令|可用中文办理名|
|---|---|---|
|1|improvement.register|登记改进事项|
|2|improvement.createPlanDraft|新建完整计划草稿|
|3|improvement.revisePlanDraft|修订完整计划草稿|
|4|improvement.publishPlan|发布已批准计划|
|5|improvement.offerResponsibility|提出责任邀约|
|6|improvement.acceptResponsibility|本人接受责任|
|7|improvement.declineResponsibility|本人拒绝邀约|
|8|improvement.submitMeasureResult|提交实际措施结果|
|9|improvement.linkDomainResult|关联已发生的领域结果|
|10|improvement.recordMetricComparison|记录同口径指标比较|
|11|improvement.submitForVerification|完整提交独立验证|
|12|improvement.verify|独立人员验证|
|13|improvement.close|按当前验证与批准关闭|
|14|improvement.cancel|有据取消并承接未完义务|
|15|improvement.reopen|有据开启新周期|

不能因为表单分成步骤就把这些main改名为新subtask身份，也不把“15已覆盖代表”推成任意企业计划、八域全decoder或六端全分支已验。

原418§3/§6与425§5说明`improvement.markEvidenceStale`是有真实依据的受准服务失效职责，当前15人工入口没有它。本包不注册第16个AV，不给普通用户“标证据失效”按钮；普通查看者缺读权只显示masked/unknown，不能据此把全局已关闭任务改成失效。受准内部producer可按当前源和真实事件CAS置review_required，保已关闭历史，不自动反向原域或开启实际作业。

当前G10目录`/shared514Rule`还明确：`originalFiveRoles`保历史追溯，当前共同Transport／Logical字段按514覆盖；不能把旧envelope根存在或缺submissionChannel当最新完整wire已生成或端许可。ROLE25、interactive_main和菜单／知识视图都不是桌面/Web/触摸/移动/经营大屏/设备的运行准入证明。

## 13字段和四读取的准确职责

当前517读取绑定`现行583字段374外键及3目录解析读取设计517.json#/fields/543—555`：

- 543／F405-089：quality_case.status；544／F405-090：maintenance_order.status。它们是当前受权原域状态读取，不是原域写按钮。当前车次代表不涉及这两域时不能造一个质量/维修状态。
- 545—553：improvement_task的id、task_no、version、cycle_no、state、current_plan_revision_id、current_assignment_id、current_verification_id、review_required。三个current头可NULL；registered、新周期或未通过时的真实空头，不等缺权/unknown。
- 554—555：improvement_domain_result_link.domain_receipt_snapshot_id及result_key，指向真实原回执快照与稳定原子结果身份，不是未来结果/数组ordinal或可随意填的JSON路径。

当前根是已有专用improvement_task，不能借本轮另造通用跨域执行器、各域第二套账或预设未来task/plan/assignment/原域结果ID。首次注册sourceSubject必须已真实存在；发布生成本步真实措施后才有其IDs。

四读角色在`product511/readers-reports-139.bundle.schema.json`：

|角色|准确pointer|含义|
|---|---|---|
|主request|`/$defs/b33ccccf116518becf8842a9`|purpose=current_workbench，固定scope／readerBinding、asOf、过滤与分页，不给自由SQL|
|主response|`/$defs/12a960cf22311f1822c95f31`|13字段及原source/readView、双截止/完整性/权限代次；15动作hint逐项固定executionAuthorized=false，页根及readerBindingDecision也不授权|
|relatedRequest|`/$defs/fea29dbe742980f4b127d356/$defs/MGT-02`|四固定程序，以真实improvement_task为根、scope／readerBinding／asOf和游标；没有单独purpose字段，不擅加wire字段|
|relatedResponse|`/$defs/255f7be65bd2f3a1f6369e00/$defs/MGT-02`|四visible程序＋一安全状态分支。逐行源身份/字段与complete、countKnown/count、cursor、sourceUsed分列；masked/unknown/not_applicable/unavailable不返原值|

四关联程序分别是：

1. `REL461-2f3bebb0726dac5e499d`：质量状态。当前真正FK是task→business_subject，后续为固定kind=quality_case的目录读取，**不是旧390直接FK**。当前typed定位在517读取绑定`/typedDirectoryLookups/0`。
2. `REL461-3d3364a359380e35d3bd`：维修状态。同样先真实主体，后固定kind=maintenance_order目录读取，位置`/typedDirectoryLookups/1`。错kind、缺真实目标或无权不造结果。
3. `REL461-1ceafeaeb9a3b515dcd4`：已存在的领域原结果link；保持同task及tenant的真实关联、原snapshot与result_key。
4. `REL461-self-MGT-02-improvement_task`：本任务九项当前身份／头／复核字段。

511的139旧wire与当前517/161绑定分别保留，不是只换modelSha即可宣称完整新读取服务已实现。页面能看、hint=candidate、知道对象ID、文章或原receipt可见，都不能授正式提交和原源全文权。

## 原结果、当前有效与独立验证不互相替代

417/418/425明确三种独立结论：原回执证明当时发生；当前proof证明相对冻结标准/真实scope现在是否仍满足；独立verification证明全部mandatory及比较/义务齐且由真实独立人验证。不能因原响应completed就verified/closed。

- 关联仅引用已发生的准确原receipt snapshot、command revision/code、原响应Schema/摘要和稳定子结果键，同真实subject及当前目的；关联失败只处理关联原key，不重做原车次、库存、工资、付款或设备业务。
- 质量／维修读取不等质量放行、客诉关闭、完修或复机。关闭改进事项也不关闭其来源业务；RPT008只是关联导航，不自动JOIN客诉或冒全量完成率。
- 邀约offered、通知已发、已读不等本人accepted；本人真实employee与代录／协调人分开，换账号不换人。交接后旧实际主责仍参与本周期独立性排除。
- 措施claimed_complete/partial/blocked/unknown是申报，不是原域成功。手工证据和analysis不能代domain receipt；全mandatory/准确当前结果和同口径比较齐后才送验。
- 独立pass/fail/inconclusive分别保存；新pass还须本意图独立关闭批准，不能借另一事项的批准。取消不计成功、不回滚原域。重开是有据新周期，清当前计划/责任/验证三头，保旧事实、旧期限和旧pass。

原稿当前只选IMP-DOM-01具名车次关闭代表，未涉质量维修状态明确不补造。八域/十profile目录不表示全decoder、全当前producer、真实382表collector或各端已验；不因是经营协同页就取得工资原响应／银行／安全全图。

## root可直接用的导航

|位置|建议中文|
|---|---|
|完整名|跨域决策与改进闭环（保517原名）|
|窄栏候选|改进（2字）|
|说明|把已知问题按计划、责任、措施和独立验证逐步跟进，关联已发生的领域结果并保留原历史。|
|父hover/focus提示|邀约、接责、措施、原结果和验证分开；关联只引用真实原件，不替代质量、维修、工资或资金办理。|
|分区候选|计划与责任／措施与原结果／独立验证／关闭与新周期／原结果历史|

知识挂KB-D11、KB-R25及通用库，只组织平台治理/岗位解释，不改成“经营页所以全套财务制度/权限”。AI只可受权解释、拟草案和模拟，不能代本人接责、独立验证/批准或重发unknown。任务返回保原task/cycle/plan、真实当前结果、目的/范围和原key；具体hash与跨域上下文由root核App决定。

## 有限核验

`MGT02-ROOT-1-核查.py`按Unit/AV核当前15全main、13字段与三空头、四读取/四关联程序、全部hint不授执行、当前typed目录与原域分责，并保存当前514覆盖规则及正文出处。生成与`--check`结果见结构化建议。未跑作者模型/SSR、浏览器、真实IAM/当前collector或原域业务，不报告这些范围通过；只交本轮root接入组织依据。
