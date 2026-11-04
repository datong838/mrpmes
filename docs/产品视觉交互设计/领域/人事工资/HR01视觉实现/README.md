# HR01 人员任职合同与资格：有限交互端面

2026-10-26。独占默认组件 `交互原型/src/domains/peopleQualifications/PeopleQualificationsWorkspace.jsx`（无props），本目录PeopleUI.jsx、peopleModel.js、identities.js、people.css（people前缀）需由协调者接现有WorkspaceSessionProvider。没有修改公共/expenses/旧域/模型、记忆/导航/Git，无浏览器、真实请求或人员操作。

## 准确任务及办理路线

现行M10→516准确相交HR01 14身份/28显示字段：员工档案3、部门3、行政班组3；任职登记/原任职resolution两个同code不同AV；续签、资格批准、资源成员resolution各1。不按command名合并身份，不把行政team与production_resource成员混为一层。

四个实质任务区：档案/组织草稿表单、原修订及发布对象表；任职时态登记/关闭/更正/未来取消及原登记/当前完整帧；合同真签署与续签链；日资格认证与资源成员退出/复归。办理前五步路线、右侧指南、父节点hover/focus提示和下钻/返回、错误/结果定位均已制作。

员工≠账号≠自然人≠partner；行政department只是归口，真实雇主/任职/资格/工资各有依据。ROLE-20组织视图不授全工资/银行或独立批准。本例经办目的可办14任务，本人EMP1和有限代办EMP2只见本人白名单摘要；不返其他人数量或worker回执。当前noRight连本人/代办摘要、旧历史/下钻一起隐藏，来源缺页仅展示已载摘要、不称当前完整且禁止正式提交。

## 主数据与批准

员工/部门/班组分别create/revise/publish，有无target的create/amend和完整新revision保持；新草稿没有正式员工/control未来ID。独立具名现成原稿覆盖正常发布与amend；自由新稿或改后新revision无原批准时交既有平台，不造新approve命令、不靠查阅勾选。原B要求的新正文contentDigest真实producer尚未实现，显示别名不冒64位真实摘要/完整wire。

发布按原修订、target版本/代码唯一和部门完整祖先防环，真实合成对象返回后才有ID/版。员工结果明确assignmentControlCreated、employmentAssignmentsChanged、historicalLaborOrPayrollRewritten、accountOrQualificationGranted均false。行政更名/归口保已有left_on/status等本动作不写的字段；员工入/离职date和行政状态仅读，不新增离职/账号回收命令。班组发布不插资源member。

28当前字段沿517逐位置核，合同文件根document_id与真签署revision分开，旧合同/新合同/renewal.previous/new/signedRevision分列，控制version/constraints_epoch/current_event及原assignment/scope/雇主/组织/岗位/site/team/完整时窗分别呈现。

## 任职时态与合同

register AV458-36e838ff3b457c700b52与resolve AV458-8460028c393f71c2f110各留command/AV/Unit及原键。已有control使用真实CAS/current_event/epoch；EMP2独立案例具完整合同、旧集合及确证缺行bootstrap，之前control/版本为NULL，不填0或预造未来ID。结果里的新根版本1只是本预置成功结果，不对unknown缺行补1。

任职为明确时区半开timestamptz，本地比较用BigInt微秒保六位，不让Date截断微秒导致邻接/重叠误判。同员工/同真实雇主主岗互斥，合法邻接、跨雇主独立范围/合同及兼岗政策分责；本例合同按固定厂区+08日历覆盖任职窗，不按浏览器本地日历。开放任职终点原B允许，但本包有限固定期合同例需有范围证据，未制作无期限合同策略。

close/cancel的correctionBody=NULL；correct仅具名A1完整组织更正原件（保原时间/法人、部门B/岗位2/team=NULL），核全帧/影响，不任意rowpatch。已有resolution后原更正正文不套新帧，不能反开已关闭时段。只追加resolution和完整当前reducer，原永久登记、原劳动/工资及旧帧截点保留。

续签只用EMP1/法人A/2027完整真签署文档Schema/digest与合同号，上传完成单独阻断；原合同不覆盖，新合同/renewal真实结果后给ID。合同原B号宽2000、现行161列varchar64，本包具体签署号均短于64，输入超64拒绝不截断；未宣称任意2000长号可存或擅改原Schema。该边界交协调者评估统一合同号策略。

## 资格与资源成员

当前D515-HR-01覆盖已合读：资格严格date、date或NULL有效终日、终日包含、同日合法，等级1—64及受准等级册；不把原489早期date-time/2000当当前能力。现行161 operator_qualification及快照valid_to已可NULL，无需重造第二精度实体。NULL无期限不等缺源；时刻输入拒绝，不按浏览器截日。自然唯一employee+operation+valid_from防重复身份，已有起点返回读取/阻断，不换key再建。本例资格R只有qualificationId，不造源版本或推已可开工。

资源成员对team类型production_resource/member按原CAS与完整影响办close/restore/cancel_before_start，和行政master.team发布不同。序列是同member真实连续链：首条sequence1/前序NULL，另一member首次也是1，不借resource全局尾号。退出10日、复归15日保[1,10)、[15,31)，原member不覆写；未来取消不抹已发生范围。真实资源版/epoch各推进，原booking/live hold不自动恢复，工资/付款不变。

## 恢复和有限验证

14身份均保原command/AV/Unit/key的未知尝试：首查仍unknown、第二查只回原冻结摘要，无成功R前没有未来对象/事件/合同/资格ID；不换key再执行。应用会话保表单/实际合成事实/原结果/未知，重挂首绘前、改字段/对象/任务及会话清独立临时查阅。草稿/发布/任职/合同/资格/成员查阅各自独立。

本包已内存语法解析5文件0 warning、纯模型14身份/时段/合同/资格自然键/同member序列反例，另隔离SSR检查noRight与本人/worker历史遮蔽。SSR用虚拟hook注入场景，仅核组件分支，不冒实际共享会话/browser或真实权限/事务验收。

见[14身份来源](14身份准确来源与覆盖.json)、[逐项有限与剩余](14身份覆盖与剩余.csv)、[28字段映射](28字段与端面读取映射.csv)、[操作脚本与诚实读源](操作脚本与读源记录.md)。所有具名原件/批准/ID/DocRef是独立合成代表资料，不是已签发真实协议或新API。共享身份/自然人独立批准、完整源producer/时态reducer、所有雇主/认证策略、六端准入、工资/资源/账号后继和实际集成由协调者继续，不称整个HR或全产品完成。

2026-11-04 BD：七人事任务入口仅补通用职责说明与提示，行政班组/实际任职/资格/生产资源成员分开；原动作/模型/74事件属性不改。最终独立152核390提示穿透、等目标状态后切换、默认共享提示与本页未保存输入保留；原150/151不能由该证据恢复。共享默认行为不改，全部端岗/业务未全验，未跟踪peopleFlow.css不整体采用。详原执行记录BD。
