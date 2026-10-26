# ADM03-ROOT-1：岗位、读取与导航核查

2026-10-27。C仅为本轮ADM03接入核现行517岗位/读取选择、516准确入口及原25岗矩阵，未做其它领域泛盘点；只新增本目录ADM03前缀文件，未修改App/共享/记忆/导航/Git，未开浏览器或服务。

**ADM03两入口当前都组织在KBV-24（ROLE-24系统管理员）的工作区视图；这不是岗位ACL或产品端许可。** 可把“审计恢复与安全诊断”接到本岗熟手入口，并保任务/对象来源进入方式。不能因归属管理员便默认授工资、银行、原始档案或更正执行权；也不能把组织视图硬编码成“其他真实获权人永远不可访问”。

## 两个准确入口

|任务|准确身份|现行组织与入口类型|本轮接入判断|
|---|---|---|---|
|执行受准更正|UNIT515-daf10adcb59e27e53380d376／AV458-c5dfa2adb8381257445e／correction.executeApproved|ADM-03、KBV-24，interactive_main|在工作区主任务里办理原已批更正；当前领域对象、固定批准和本步范围分别核|
|恢复临时占用|UNIT515-10b6919f9004bc27e0337ecf／AV460-60a929d25b12b9cc3087／businessLock.release|ADM-03、KBV-24，interactive_subtask|同工作区有原对象上下文的子任务；不升级为新的main身份，不把“释放临时占用”说成全系统解锁|

准确517位置：`docs/system/新MES系统设计/全波次设计附件/U25整轮审查/finalReview517/主代理集中采用/56工作区613原单元22输出39知识库现行联合选择517.json#/pages/51`，两动作是`/actualActions/0`及`/actualActions/1`，岗位在`/roleViews`。516全局入口位置分别是`/entries/375`与`/entries/413`，均`runtimePermissionIssued=false`。

当前25岗矩阵中只有ROLE-24的熟手工作区集合含ADM-03。它只是三入口组织证据，不是该岗位真实动作许可表。两动作的已查准确logical/transport/execution根没有明确submissionChannel；本轮只复读这些根，不另做深层全闭包核定。不能从interactive_main/subtask、KBV24、菜单可见或浏览器原型推出Web/触摸/移动/设备正式准入。

## FIN06不能借来授权ADM03

517另有FIN-06“结账栅栏与受控恢复”，岗位视图KBV-19；它的同code更正是UNIT515-a38228ee449b79811a6b1e05／AV458-16a99289bc9c0fedc541。准确位置`/pages/37/actualActions`。不能把财务主管/成本会计的这个入口、原批准或独立原件复制给ADM03外层；ADM03内层涉及工程、劳动、盘点、付款、工资的11目标，也不因此自动给这些领域岗位新增ADM03导航/执行权。

## 读取与菜单提示不授执行

当前517 `/pages/51/domainSpecificReview`要求具名purpose最小投影：管理员不看完整工资/银行/全raw；unknown按原key对账；临时释放不解期间/租户数据库栅栏。`/commonPermission517`逐次核员工/组织/法人/目的/动作/字段与独立责任，25视图不是授权。

页根是`audit_event_data`，两个现行读取字段为F405-085 before_digest和F405-086 after_digest，均varchar(64)、可NULL。准确绑定在当前517读取选择`现行583字段374外键及3目录解析读取设计517.json#/fields/539`及`/fields/540`；完整PK包含tenant_id、id、created_at。可见NULL、masked、unknown、unavailable分别呈现，不能补假摘要或据摘要读取工资银行原文。

页当前沿用511原读角色：

- 请求：`product511/readers-reports-139.bundle.schema.json#/$defs/f385c81f1f24211e6b5e9c6c`，purpose=current_workbench，scope/readerBinding与完整sourceIdentity、asOf均保。
- 响应：同文件`#/$defs/f0cac8b43ba8f159597314bb`，根`executionAuthorized=false`。
- 该响应`/properties/actionHints`只列ADM03外层更正AV458-c5dfa2adb8381257445e，且hint也固定`executionAuthorized=false`。这解释主动作提示，不是临时释放已有主提示；子任务仍按准确上下文和当前许可另核。

511文件的139/modelSha原常量是历史wire事实；当前517/161读取绑定与其原Schema兼容性不能靠改SHA冒闭合。本核查只用它证明读取形状/提示边界，没有宣称已实现正式读取接口。

## root本轮可用的中文导航

|位置|建议显示|说明|
|---|---|---|
|完整工作区名|审计恢复与安全诊断|保当前517原名称，方便文档与熟手工作区对应|
|图标窄栏短名|审计恢复|展开后用完整名；父提示说明对象/用途/范围|
|上级组织候选|平台治理|仅本轮UI分组建议，不是新权限组|
|主任务|执行受准更正|核准确计划、原载荷和scope、固定批准及当前来源，结果回原任务|
|子任务|恢复临时占用|核原观察版、会话结束、原命令终态、当前守卫与精确比较释放|

可直接用的工作区说明：**“按原对象和用途核对审计、执行受准更正，或在确认原会话与命令终态后恢复临时占用。”**

父hover/focus提示：**“查看获权原件与原结果，按固定批准办理更正或临时占用恢复；结果未知只查原尝试。”**

办理后回原任务/原对象，保真实本步结果、未完责任与后继岗位；只进入页面、读提示或勾选确认不能显示已更正/已恢复。无权/对象不可披露时不返回隐藏标题、计数、原key或薪资银行原文。导航展示本身不产生批准，不自动选择domain调用人。

## 有限核验

`ADM03-ROOT-1-核查.py`从当前memory10选择定位，核两Unit/AV/caller、KBV24唯一组织、FIN06分责、页根/主hint不授权、子任务身份及两摘要nullable/完整PK。生成结果和`--check`只读比较见[结构化建议](ADM03-ROOT-1-岗位读取与导航建议.json)。没有运行权限、全部业务分支、六端或浏览器验收；没有把作者ADM03模型/SSR通过重新算作本独立核验。
