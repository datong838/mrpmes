# ENE-02《能源分摊异常与成本交接》有限交互稿

默认无props `EnergyAllocationWorkspace.jsx`、独占allocationModel与ealloc-局部CSS。使用公共WorkspaceSessionProvider与calendarTime，不改公共模块。全部来源、已完成原件、T/批准、人员/对象与结果为本地独立合成fixture，不读取ENE01会话；无网络、真实仪器/资金/数据库写入。

## 准确身份与职责

按记忆10当前516/source516/product517、产品目录page.actualActions核8身份：allocateApproved、boundary.publishDecomposition、charge.confirm、charge.restrict、valuation.record、allocation.reverse、allocation.releaseUnallocated、allocation.adjustValuation。B/R准确energy496，logical/source/typed沿energy499/energySource498。usage三项仍ENE01，不添加付款/退款/成本发布或新分摊API。准确Unit/AV/path/pointer/SHA与未覆盖见映射。

15独立任务含完整T的priced/quantity_only、互斥分解、唯一expense/估值、真实priced0、首次计价、原priced反向/释放/重估、物理/分量/边界不足、全基数0、经济谱系重叠、关期、缺页与unknown。全部8动作有可操作有限代表；正常已准备真T/原件/批准，不因无后端只有阻断。

## 任务式端面

办理前五阶段路线与每步责任/前提/结果，父任务/节点/标签/动作hover/focus概要，具体表单、原份额和原结果/净效力分层。局部显式最小字号12px；长表局部横滚、窄屏重排。提示用本组件Portal定位，避免队列滚动容器裁切；Esc优先撤提示、再关详情，详情初始化/内容变化焦点及返回仍存在触发点。

“部门”分支是只读本部门已提交量的独立裁剪：不返回其他部门、全源预算/费用/金额，redacted不冒0/NULL事实；无正式动作。切演示角色不是真实授权，换用途清本轮原源和确认。真实IAM/字段与内容用途仍由服务负责。

## 完整业务保护

- **互斥来源**：独立分解任务同窗父100、子40/50。parent_direct只有父100；children_direct只40/50=90、差10仅核对；disjoint_components才是40/50/有完整排除原件的残差10=100，不是200。新boundary之前无假ID/版本。模式变更/旧净占迁转未在本有限任务自动实现。其它任务显示其实际当前边界，不混用演示分解图；分量不足任务为真实源父100排除子30的稳定残差70。
- **四数量预算**：物理interval、稳定component跨版、边界全部分量、run/source/line/未分摊守恒分别核。正常源100已有20，本次承接60含未分摊10，净占80/可用20，不能再减10。分量/边界不足任务有独立当前已占投影，不能拿物理余量替代；完整读取不代表所有门通过。
- **完整T与目标**：真实捕获前T-R5/摘要/依赖/完整报告/独立批准，完整来源/目标/linePlan/未分摊与舍入原件。默认正源60、保留10，其余50按真实工时1:2与12位0.333333333333/0.666666666667。改内容须另真实T/批准，不本地编一张passed；全基数0不平均凑平。
- **量额双尾差**：本演示受准舍入原件规定量6位尾差给稳定A、额4位尾差给稳定B，非UI顺序/企业通用常数。正常A量16.666667/额16.6666，B量33.333333/额33.3334，分别加保留10守恒60。原量/金额各自精度用BigInt，权重不截六位。原基数、归一方法/单位与受准规则仍须真实服务核。
- **唯一费用谱系**：expense是真实唯一根，confirmed能源份额200有原币/实际版/价税/覆盖；直入20、既有能源20、本次60为已知净归属100，估值面额100不再额外加成本。source/use派生分量若已直入，lineage任务拒绝，不把“原费用+派生”计两份。估值可独立登记但不耗量/新增成本，必须指真实charge/usage与previousValuation。
- **NA与0**：quantity_only原source/line/unallocated金额与币种NA；真实零价任务先确认真实0 expense、登记0估值，再正量priced0，不能把缺价变0。charge限制当前金额NULL，原expense/已确认事件和估值留历史，不退款。
- **原份额反向**：reverse只原line_source/use，release只原use封存未分摊且originalLineSourceId=NULL；量/额非负至少一维真正正，累计不超净剩。只金额反向5不返量，量反向或释放保留量5才增加相应物理可用。原run/line量价不覆盖，不造假line或新run预算。
- **首次计价/重估**：first_price只原未计价份额；原NA不回写，只netValuation出现真实价。reprice必须已有真实新valuation ID及正确previousAdjustment；按原净份额、新估值和当前净额算有符号价差。例原A30，真实新估值90/100，则-3；下一同价0差也保真实依据/前链。quantityDelta没有输入，R为真实生成0；价差与反向均不自动付款退款。
- **部分计价**：原量only的A首次价30后，原sourceAmount/line.amount仍NA，物量60/可用20不变；B和未分摊尚未计价显式保留，不把已知净经济占用上限当全部价格已知或执行权。
- **期间/时间/权限**：from/until先公共合法日历再顺序/原同窗核，非法2/29拒绝。原期已关的正式分摊/反向/调价需有界重开，不换period/key；即时charge限制与正式纠正分开。部门投影不能作为全源，缺页/无权不是0行/NA。

## 历史、UNKNOWN与会话

原结果与当前净效力分栏，历史保原input/R及办理前净余额。unknown固定DEMO-ALLOC-UNKNOWN-1115与原T/interval/component/完整目标/输入，只查询原回执；仍unknown不换key/run/价版重做。会话保合成事实/草稿/原值/unknown；重挂清sourceRead/confirmation，换角色或输入使旧确认失效。

## 有限范围与未覆盖

这是8身份的有限代表，不是完整8协议/六端或能源域验收。复杂多源/多目标/多币种、任意基数归一和舍入政策、全部typed编译/审批/预算锁与共享writer、原期有界重开及真实成本发布未实现。原量only首次计价后的全部混合金额反向/未计价保留处置分支未覆盖，不据本代表阻断删除这些能力。金额/预算显示为本地投影，不伪完整canonical结果或真实批准。R引用在本原型作具名投影，完整DocRef字节/Schema/ACL另核。

有限脚本验证8动作与关键异常，内存打包/Provider SSR/CSS解析、最小12px及来源指纹有限核对；未开浏览器/公共build/Git。协调者按操作脚本验收，不以静态检查冒产品运行/全部协议验收。
