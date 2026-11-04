# EQ-02 报障派工维修与备件：有限正式交互稿

2026-11-04 AM呈现整理（43bbad6a）：正常画布显示当前办理人和签认渠道，模拟责任/渠道选择移既有设计验证面板，原回调、资格与本人签认条件不变。独立128核原邀约803、陈工触摸渠道在来源已查后仍拒签认，未实际接受；390宽仅任务队列有限观察。未核全表单窄屏、更多历史与完整跨岗链，仍是各工作区独立合成案例。详执行记录AM，不能以此冒EQ02全量验收。

本包沿选定产品视觉家族，交付默认无props的 `EquipmentMaintenanceWorkspace.jsx`、独占模型与局部 `maint-` 样式。组件需公共 `WorkspaceSessionProvider`。全部人物、来源、批准、对象及结果为本地合成；不发网络、不控制设备、不写真实数据库，不代真实签认或验收。

## 准确范围

从记忆10明确采用516、当前产品目录page.actualActions核定EQ-02《报障派工维修与备件》15身份。13个设备动作B/R准确选equipment484，材料事实recordPartUse与纠正correctRecord另选integration465，不能机械套equipment487结果。逐Unit/AV/caller、采用与详细来源、原B/R/logical、渠道和覆盖见《15准确身份来源与覆盖.json》。本包是15身份的有限可操作代表，不等全部Schema/六端或设备域完成。

八件具体任务：正常直接首报、草稿正式登记、新邀约本人答复、已开工部分维修/停止、真实未使用误记纠正、已有独立验收的结案、材料缺源、原完工未知。正常路径预置完整合成来源与受准政策，能实际从首报走到完工，不拿缺源阻断替代正常办理。

## 主流程和独立效力

办理前五步路线、每步条件/责任/证据、父节点概要提示，连接报障与现场观察、邀约本人承责、实际作业/材料、完工/停止、后继验收与结案。正文是输入表单、任务队列、当前各轴、动作同版资料、独立确认和原结果历史，非通用介绍卡片。

1. **报障/草稿**：草稿故障细类可NULL；同真实发生sourceNamespace/key稳定，revision不另分发生身份。register从真T/依赖/摘要/完整校验一次转换为首report，不再直接report，正式工单与restricted一起产生。直接report另有准确路线。经营日、报障登记时刻、现场确定时刻/当地日期/未知分别保；日级/未知不补午夜或停机started_at。
2. **邀约/本人答复**：assign只生成offer，新offer不清旧currentAssignmentId。accept/decline只有interactive_desktop，本人真实账号/employee及自签原件由服务核。演示视图或切到桌面字符串不构成实际身份授权。decline保旧责任，accept才更新当前责任。
3. **实际开工**：计划与实际时刻分开；真实crew/现场安全/措施、actualWork.started。重复开始阻断。退回原完工后必须新的实际开工时刻不早于原完成，不能借原started假重开。
4. **材料**：本例native已知原量100kg、件数NULL；安装40后旧holder60，在役40。真拆出10后旧holder仍60、新holder10、在役30；再损耗10后旧50+新10+在役30+损耗10=100。拆出须选原尚在役安装，损耗不能拆出。新holder由实际张师傅在B点受领原件支撑，已使用/待再检，不继承旧许可；不产生二次领料或退仓。两个动作B引用已登记结构化文档，本模型是该原件输入的有限合成投影，不宣称生成全部受准文档/服务实现。
5. **完工**：repaired/failed/incomplete逐值保。材料scope=all_registered_for_this_order，服务读取全writer/全部材料，不凭空首屏或前端声明证完整。trial pass/fail/incomplete/not_performed及原件/unknown分开；not_performed时actualTrialAt=NULL、产品inspection=NULL，不造not_required绕策略。完工仍awaiting_acceptance/restricted，不自动idle、解hold、解除停机、恢复资格或排程。
6. **退回/停止/取消/结案**：reject保旧completion并回in_progress，physicalWorkRestarted=false；后继新completion.previousCompletionId接原失败。停止真实stopped与风险/材料，unresolved责任NULL不伪转交；缺真实接收原件的“已受领转交”阻断。取消须完整可信源未实际工作；实际已开工不能取消。结案例有同basis独立验收与义务处置来源，close只是order_closed_only，资格仍restricted。
7. **纠正**：fact_only只追加说明，不变source/kind/量/件/受领。独立误记任务原错记安装10但实物未用、完整下游处置有据，可反向回原holder100，再可选新受准安装6为holder94/在役6。原10记录及反向事件保留，不重复反向。实际安装/真实拆出不能冒误记撤销。

## 当前、原结果与恢复

原事件保动作、输入快照、原观察精度和阶段结果投影；编辑当前表单不覆盖原值。当前资格、现实占用unknown、原hold、物量与费用分轴。费用来源未读显示未读，不补0元。任务队列从实际工单/完成/停止/未知状态派生。

原完工unknown固定DEMO-COMPLETION-UNKNOWN-808及原输入/assignment/真实完成时刻/结果，只查询原回执；query仍unknown，不新key重交、不补成功。会话缓存保合成事实、输入草稿/原值/unknown，工作区重挂清本轮sourceRead/confirmation；切角色/改输入旧确认失效。

## 有限边界和后继

EQ03独立验收/测试映射/有限恢复、明确停机结束由后继页面承接，本页没有假复验/开机按钮。材料原量unknown、known0带正件预算、多源/多件/分类组、外部多人/所有维修策略与停止后重新派工作业、完整反向下游、真实批准/锁/ACL及全部Schema校验未在本代表完成。渠道未声明的两材料logical不擅加originContext，更不推全端许可。

《有限业务核查.mjs》覆盖15身份与主要正常/负例；内存打包、公共Provider内SSR与CSS解析通过。来源指纹和节点核对不代语义/浏览器/运行验收。协调者依操作脚本实际浏览器验收；本子任务未开浏览器、未改公共入口/共享/记忆/费用/导航/Git。


## 2026-10-26 EQ02报障本人承责实际维修主线集成

接入#equipment-maintenance与设备子导航，现24个部分工作区，非完整24工作区/六端。根阅读README/脚本/模型守卫与关键事实；回读484 acceptAssignment/startWork/submitCompletion B/R及465 recordPartUse/correctRecord B/R根，457真实物料职责§1—5和partUse outcome全部字段；未冒15项全部深层原件/私有source/writer已读透或运行验收。材料两身份不套equipment484泛结果。

实际浏览器直接首报→reported/资格restricted；主管offer后本人责任仍NULL；切陈工触摸签认，最终记录按钮因准确仅interactive_desktop阻断；回桌面本人accept才取得原offer责任；实际10:05开工。原holder100安装40→旧60/在役40，再沿原安装拆出10→旧60/新holder10/在役30，旧许可不随拆出复生、无再次领料/退仓。实际repaired/试机pass/14:00完工→awaiting_acceptance(v7)/restricted，hold与未知占用保留，无开停机指令。截图maintenance-completed-awaiting-acceptance.jpg，控制台警告/错误空。

将EQ01真实日期校验抽到shared/calendarTime.js，EQ01保持timeValid别名，EQ02带时区时刻和当地日级观察复用真日历。拒不存在日期、24点归一化和缺时区，闰日/毫秒/UTC正常；新verify-calendar与EQ01/02有限脚本通过，最终公共build通过。局部小字号升12。

草稿转换、邀约拒绝、真实损耗、退回重开、停止/取消/结案、误记反向/全部unknown等其余分支尚未根浏览器验证；全原件/金额成本/并发/权限与六端不因有限模型通过关闭。下一根审EQ03独立双类验收及有限恢复、HR01，再继续SHOP02正式转换更正/SHOP03、销售工程/平台运营/统一上下文和全六端。goal active。
