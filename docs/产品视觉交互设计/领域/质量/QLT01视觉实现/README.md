# QLT-01 标准、方法与检验准备：有界视觉实现

默认组件 `交互原型/src/domains/inspectionStandards/InspectionStandardsWorkspace.jsx`，无props；局部模型standardsModel.js、样式standards.css由组件自行引入，新增类均standard-前缀。使用协调者冻结的WorkspaceSessionProvider，不改App/路由/共享组件。五个工作面按对象职责组织15个准确身份，不是十五个孤立页面或一键“标准通过”。

## 准确范围与读源

按memory/10的现行516选择，以及产品QLT-01的actualActions实际相交，得15/15身份：计划create/revise/publish3、检验准备create/revise/open3、方法create/revise/publish3、方法可用性create/revise/apply3、特性字典create/revise/publish3。前12为主任务，后3为独立受权字典子任务；不是所有检验员都授15动作。

回读10明确当前516/517、岗位07、系统07、317 QLT01正文和515§6/7/10。实际展开15项所选516、原详细入口、原B和R，共60准确节点，并核原文件SHA及pointer。精确映射见 `15准确身份来源与覆盖.json` 和 `实际读源节点记录.json`。并非重新通读全部613领域或全部深层来源/治理；结构核查不能代正文或运行证明。

## 用户办理路线与工作面

四个独立案例为正常编制并固定采用、客户证据未齐、当前来源变化、原开立结果未知。每个案例有完整五步路线、父级概要提示/键盘提示、详细责任和完成证据、返回原任务；队列状态由实际草稿/正式/开立结果派生。

- 标准集按engineering.quality.workflow-set.4组织：本例published_spec、published_route、一个inspect工序组，客户numeric lower_only及企业record_only两独立来源，必检和采样要求、方法引用、覆盖与解析政策分别解释。可编制下限/样本/来源说明、保存新草稿或修订，发布需查看本修订原校验与范围资料。非平铺表格随手改现行阈值。
- 方法有自己的SOP、破坏性/共享、numeric需要仪器、完整仪器成员映射职责；发布新方法不自动替换计划里的旧方法引用。当前可用性另在METHOD-v3/control轴按suspend/resume/retire草稿及apply办理，不把原方法内容改写。
- 特性定义为另授字典子任务。定义的code/name/valueKind/uom/testMethod/证据政策，与某计划的标准阈值不同；新定义不自动回写已发布计划。
- 检验准备先选明确正式PLAN-v3或新PLAN-v4、site/lot/用途、预定人和时间；草稿创建/修订与openInspection物化分开。预定人不冒实际测量人。
- 原PLAN-v3与历史DEMO-HIST-INSP-09始终保留，本次候选、新正式版与新检验固定采用并排对照；新发布不回写过去，方法今天停用不抹当时事实。新使用仍另核当前条件。

特别保真：`quality.openInspection` 原R已经给真实inspectionId，但 `state` 常量是 **draft**，不能按“待检”岗位用途猜成pending。“检验准备草稿”与“已物化inspection自身state=draft”是两种对象。原R还带lineMappings、hasMore及条件nextCursor；本首版仅一个合成任务，不伪完整分页结果/全来源待检队列。

`quality.publishDraftPlan` 原B是draft/contentDigest/validationReportId/scopePolicyRevisionId/effectiveAt，**没有approvalBinding**，不因界面审阅而额外造字段；服务仍核原必要权限/批准。方法发布及可用性apply的原B确有approvalBinding/validationReportId，特性发布则有dependencySnapshotId/validationReportId。各自预置材料只作本次查看，不按公共“批准”样板偷换。

## 分支与状态边界

缺源案例可保编制/草稿，但不正式发布/开立。当前来源变化回完整准备，既有固定历史保留；不会把suspended当内容被删除。原openInspection UNKNOWN固定DEMO-OPEN-INSPECTION-UNKNOWN-304、原草稿与PLAN-v3，仅查原回执仍未知；不编辑原输入/换key另开。当前final计划不能借选择其它用途偷开来料/过程/复检。

本轮sourceRead和confirmation（绑定具体resource+draftRevision）是临时查阅，不是批准事实。编辑草稿、切角色清确认；跨根路由重挂layout effect清全部案例sourceRead/confirmation。真实已记录的合成草稿、修订、正式结果、固定采用、方法控制、原unknown key、历史和未提交编制输入保留。当前应用会话内状态不是数据库持久化，刷新/重启不冒真实恢复。

## 有限覆盖与未覆盖

15身份均仅有限合成分支，完整B/R由原方案承担；不计全15动作所有分支、整质量域、六端或P11完成。未制作工程bundle_spec/route整包联发、exempt组、全部typed判据/NA、多来源冲突自动解析和全适用窗、相容共享、全部仪器/校准治理、多轮方法控制周期、全特性治理、完整待检投影/映射分页、真实IAM/设备绑定或服务器来源守卫。详细逐项见覆盖JSON。

全部DEMO码、阈值0.88/0.90、政策、人物、时间、仪器、批准及报告为合成；不是Schema有效UUID/真实摘要，不发网络、真实标准、仪器指令、审批或库存写入。后继QLT02只是责任交接说明，未修改或植入该独立工作区事实。

## 已做有限核查

有限业务脚本覆盖：草稿与正式分离；保存修订清旧确认；发布不自动开立；开立后固定版/原R draft保真；当前方法控制不改过去；破坏性不能共享；新方法不自动替计划引用；字典另授视图；缺源/变化/unknown阻断；用途不匹配；控制版本变化拒旧准备；重挂清临时确认保原事实/草稿。内存联编、冻结Provider首屏SSR、CSS解析另记录；均不替代协调者浏览器验收。无浏览器、公共build、Git或公共文件修改。
