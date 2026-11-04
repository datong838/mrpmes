# EQ-03《复验复机与资源影响》有限交互稿

2026-11-04 AM呈现整理（43bbad6a）：身份、读取截点与来源变化模拟条件移设计面板；测试显示中文名称并保原编号，数值原精度/布尔/未知原因分开，判定及有效期使用业务用语。独立127有限核安全/功能与有效期，128核同自然人不独立、原恢复未知锁定；390宽测试项截图及宽度有限观察。未新增验收/恢复事实，模型与办理逻辑不变；未来窗、产品试产、更多原结果与全端仍未验，不当EQ02同单后继原结果。详执行记录AM。

本包仅制作准确EQ-03工作区，默认无props `EquipmentQualificationWorkspace.jsx`，配独占模型与qual-局部CSS，须置于公共WorkspaceSessionProvider。沿现选视觉家族，全部为独立合成对象/原件/人员/已完成来源/批准，不依赖EQ02、模具或其它页面的状态。不发网络，不签发真实授权，不控制机器或写数据库。

## 准确身份与有限范围

按记忆10明确采用516、当前产品目录page.actualActions交集仅3身份：

|原动作|Unit|AV|
|---|---|---|
|equipment.restoreAccepted|UNIT515-cbb218e2829096b4d3837da8|AV458-bd5cf9663521e270cf45|
|maintenance.recordAcceptance|UNIT515-55c7f0f1192b2581a45ff655|AV458-44df60c880a602b82396|
|equipment.restrictQualification|UNIT515-c83216a09962076ababa68e6|AV458-bc9a40893dab647ecc61|

三个B/R均选equipment484，完整logical/原key及角色选equipment487，来源与真实阶段责任回486。此处限制AV不同于EQ01同code，保同真实资格根和幂等规则，不新增独立accept_work API。精确路径/pointer/SHA、字段/结果和未覆盖见映射。

九任务分别是维修双类正常验收、投用验收、已有两类通过的未来窗口、已恢复依据复验失败/不确定、无关历史basis复验、本Scope真实hold、尚无资格头的有据限制、必要原件/自然人缺源、原恢复unknown。正常有完整独立合成来源可实际办理；未用缺源表单代正常。

## 交互与业务分层

- 办理前五阶段路线可展开条件/责任/本步结果/边界，父节点和动作hover/focus有概要。中央实际测试表单、双类结果、所选验收/Scope/窗、停机逐条选择、当前效力和历史映射分开。
- maintenance basis外层与实际acceptance/restoration内层保持同order/completion；commissioning使用真实commissioningId，不造维修单。uninitialized限制任务没有验收basis/工单，也不预造资格control/版本。
- 独立性核全部维修自然人/完工提交人/验收人；陈工另一账号仍同employee，不能独立验收。原logical渠道三项均interactive_desktop/authorized_assistant；后者不等任意代理或代实际试验，不推Web/触摸/移动许可。
- 测试numeric(30,12)保精确文本并用BigInt12位有限比较，text/boolean/unknown各自真实；false合法。未知保原因且不pass。合成安全profile要求绝缘≥1MΩ/未发现漏电，功能profile要求指定运行原文/漂移0—0.1℃；这是演示受准方法，不硬写为企业通用阈值。
- 每条真实验收产生不可变test和完整inputIndex→lineNo→testCode→acceptanceTestId映射。原值不被后续表单/判定覆盖。产品试产关联真实产品inspection，但不替代安全/功能、不解除产品质量锁。
- 第一类安全pass仅验收事实，维修orderControl不因未来accept_work提前推进；同basis必要双类pass及本任务完整来源齐，第二类记录才实际产生accept_work事件并使工单accepted。commissioning两类记录的orderControl/orderAcceptanceEventId始终NULL。验收不自动恢复资格。
- restore必须选同basis安全/功能两个pass并核最新相关结论，真实equipment→production_resource、受准typed Scope/窗、准确binding和全部当前门。R为本Scope有限恢复/limited_ready，本次结果不等永久开工权。future尚未起效、finite过期、until_revoked仍受当前约束分别显示，不造额外业务事件。
- downtimeEndObservations默认空数组，不结束任何停机。选主停机才保原id/v3/真实结束原件，必须严格晚于开始并推进真实版；另一Scope停机仍NULL。不自动idle、清hold、发机器命令、解产品质量或重排。
- 同当前restoration真实basis的新fail/inconclusive记录后同本次合成效果限制相关资格，affectedCurrentRestorationIds保实际相关旧ID，旧restoration不可变。无关历史basis失败不无差别撤当前资格。独立限制只本Scope，未解决限制不能再沿旧pass覆盖恢复。

## 原结果、未知与会话

历史保存原输入/原值/映射、实际R字段投影与当前资格分栏，原结果不是当前fresh许可。当前读取截点与来源变化是教学观察，不是新MES命令。来源变化撤旧确认并阻正式动作；旧事实仍保。

unknown固定DEMO-RESTORE-UNKNOWN-909与原输入、basis、两验收、Scope、起止，只查询原回执；仍unknown不补成功/新key恢复。会话保合成事实/草稿/输入/unknown，重挂清本轮sourceRead/confirmation，换责任/改输入使旧确认失效。

## 未覆盖与验证

三个动作有有限正常/异常合成代表，非完整3协议验收。完整1—1000规模真实映射原件/sha256、全部typed Scope/profile编译、外部自然人身份、所有停止/故障/质量/材料/批准门及并发/运行ACL、全部停机多行/全部资格策略与ready范围未实现。本R是有限投影，不伪完整canonical业务回执或未来事件。无真实网络/机器/数据库。

有限业务脚本验证三身份关键语义；内存打包、公共Provider内SSR、CSS解析与准确来源指纹核对通过。未开浏览器或公共build，待协调者按脚本实际验收，不冒全部端面/设备域完成。其它目录与公共/记忆/费用/导航/Git未改。


## 2026-10-26 EQ03独立验收与有限恢复主线集成

接#equipment-qualification与设备子导航，现25个部分工作区，非25完整工作区或六端。根读README/模型守卫与结果，回读484三个准确B/R根及原详细正文§3—6；未冒全部acceptance/restoration/typed Scope深层Schema或source/writer全读透。EQ03 restrict AV不同EQ01同code，原身份保留。

浏览器维修同basis：安全通过后工单仍待验收v7；功能通过后工单必要验收v8，资格仍restricted/v8；另选同basis两个真实pass，恢复责任单独办理有限Scope/15—18窗口，才limited_ready/v9，现实占用unknown。未勾downtime结束，主停机v3及另一Scope停机v6均endedAt=NULL。另独立future任务已具双类原件，登记明日8—16恢复后当前仍“尚未到有效起点”，不冒当前开工。截图equipment-qualified-downtimes-remain-open.jpg。

EQ03时间复用shared/calendarTime.js，补当前读取截点非法日历时返回无法判定，不能因NaN比较落入可用解释；有限脚本加入并通过。小字号升12，测量值标签及机器/领料效力改通俗文字，保原协议在来源/历史。最终公共build通过。

尚未根浏览器覆盖投用验收order两字段NULL、相关/无关basis失败、同自然人另一账号、限制初始化、逐停机显式结束/过期/全部unknown、窄屏键盘及全部test映射原件；有限模型不代完整三协议或真实验收。下一根审HR01，再推进SHOP02完整转换更正/SHOP03、销售工程/平台运营/统一上下文、输出知识AI及六端和已有剩余分支。goal active。
