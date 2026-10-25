# MOLD-02 借还、位置与返修交接：有界视觉实现

默认组件 `交互原型/src/domains/toolingCustody/ToolingCustodyWorkspace.jsx`，无props，需冻结WorkspaceSessionProvider。局部custodyModel.js、custody.css自行引入，类名前缀custody-。未改MOLD01/MOLD03、公共样式/路由/记忆/Git；无网络、真实运输、接收签认或后端。

## 准确范围与来源

按memory10当前516/517及page.actualActions交集确认为MOLD-02《借还位置与返修交接》6身份：prepareCustodyTransfer、dispatchCustodyTransfer、receiveCustodyTransfer、cancelPreparedCustodyTransfer、correctCustodyRecord、reconcileCustody。**不含mold.recordUse**，使用/寿命归MOLD03；工作区名称或全程导航不扩大准确写动作范围。

回读模具准备包关键两腿结构、489公众B/R和§2/保管职责、493new联合§1—3/渠道与原key，原六B/R及当前logical。逐6项选定、详细、B/R、logical30节点实际读源及SHA解析，见 `6准确身份来源与覆盖.json` / `实际读源节点记录.json`。receive渠道定位精确到 `/$defs/logical.AV458-e96ca56eb0d97c0de8a0/properties/originContext/properties/submissionChannel`，enum只有interactive_desktop。

## 实际代表任务

5个独立任务：内部移库/借出归还、预期接收责任缺证、原receive UNKNOWN、既有control记录有据纠正/核对、旧资料control不可证。四个工作要点贯穿全路线、父级概要提示/键盘提示、工作面与右侧详情，不把六动作做成一个“交接完成”。

1. prepare只形成prepared任务；位置/control head保持，原R eventId/eventKind为NULL；sourceNamespace/sourceKey和预期接收责任原件独立。internal_move的partner为NULL；loan的toLocation为NULL；loan_return的fromLocation为NULL。维修方向另需真实maintenanceRequestId，本包不造维修。
2. dispatch另需同transfer/version、expected control/head/mold、真实发生时间/实际经手人与事实证据，产生custody_dispatched并在途，不当目标收到。本例仅预置赵工实际经手材料；不凭手输姓名构造任意人事实。
3. receive必须同transfer/originalDispatchEventId、已核实际内/外位置、真实受领人/时间、独立确认及必要例外。角色选择器不授本人身份；王工视图还要核预置本人绑定/实际受领材料，本包不提供同发出人责任例外。接收时间不早于原发出；归还新发出不早于原当前位置事件。
4. 接收后可另筹备loan_return，再有新的dispatch+receive，保借出原两腿/原transfer，不覆盖。prepared可有据取消，取消仍无实物event；已发出/已收不得取消抹腿。
5. correct以原event/原错误/更正证据追加custody_corrected；existing reconcile按原control/head、现场观察和独立材料追加custody_reconciled，均不是再运输。本包不以纠正绕未决transfer。
6. absence案例只表示control不可证，不等真零行。bootstrap必须服务核真实absence/全部未决/现场与mold父，本包显式未实现，不补version0/1初始化。
7. 原receive UNKNOWN固定DEMO-RECEIVE-UNKNOWN-503、输入、loan_return transfer和originalDispatch；只查原回执仍未知，不修改原输入/再签收，最后可证位置与本次效力待核分开。

所有步骤technicalEligibilityEffect=unchanged、financialEffect=false；保管位置不推ready/生产许可、不清现实占用/hold、不记寿命或费用。寿命缺期初不补0；使用次数不能按运输事件数算。固定DEMO版本/事件/人员/材料只是本地合成数据，不是Schema有效UUID、运行receipt或授权。

## 端与本人硬边界

receive仅interactive_desktop。当前浏览器展示原型不意味浏览器就是该渠道，也不将Web/触摸/移动视为别名。其它五动作的authorized_assistant候选不等任意代理授权；真实账号/委派/本人/独立责任与例外原件仍完整核。AI/管理员不能代签。

本地selfProof、sourceRead及绑定(action+control/head/transfer/form)的confirmation只是看过预置原资料，不生成真实认证、批准或ACL。编辑/换角色清确认及本人核对，跨根路由重挂清全部任务这三类旗标，保原transfer/两腿/head/历史/原key与编制输入。应用内会话非真实持久化。

## 未覆盖与核查

六身份均局部分支：未覆盖送修/返厂维护申请接合、完整external_person/责任例外、bootstrap真absence、原unknown最终证明/未决transfer核对、全部typed位置/历史影响/独立批准/服务器来源与锁内final、实际设备/人员准入。完整正式来源由原方案承担，不由UI勾选代替。

`有限业务核查.mjs` 覆盖筹备/取消无实物、实际两腿、loan到loan_return四事件、仅角色不能受领、缺证/unknown/absence不补control、existing纠正/核对、版本变化拒旧确认、重挂清临时旗标保原事实。代码内存联编、冻结Provider首屏SSR、CSS解析通过；未开浏览器、未公共build或Git。实际浏览器/键盘/布局/跨路由核查交协调者。


## 协调者局部集成复核

2026-10-26 MOLD02/FIN02局部集成：模具保管接#tooling-custody；根读组件/模型和6准确B/R节点。浏览器筹备位置仍A01→赵工实际发出仍在途→仅切王工视图不能受领→核预置本人材料和本步原件后实际收到B02；保原两腿，技术资格不变，占用/寿命待核。切到MOLD01返回仍v9/B02。提高字号、主文中文及路线连接箭头；旧记录任务不再误标待筹备。FIN02接#invoicing；根读主组件/期间组件/定点工具及4准确B/R。发现并修复场景切换清原税票/期间状态；拆分价税相容与剩余额度判断，避免登记后把已用额度误报成价税错误。浏览器登记160kg/净400税52总452CNY→原票外部作废证据追加保历史→应收/应付分别关闭（应付水位真0）→应收原链restricted重开；登记依旧阻断，切缺源再返回仍受限。未调用税务/银行/真实服务，不减债、不退款、不核销。以上仅有限主线，借还/纠正/unknown全部浏览器、进项/多行/跨币/全部期间、键盘/窄屏及六端仍待。
