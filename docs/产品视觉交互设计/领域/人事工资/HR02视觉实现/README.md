# HR02 工资来源草算与差异：有限交互端面

2026-10-26，C组独占包。默认无props组件 `交互原型/src/domains/payrollCalculation/PayrollCalculationWorkspace.jsx`，另CalculationUI.jsx、calculationModel.js、calculation.css，样式calc前缀、复用现WorkspaceSessionProvider及shared/calendarTime.js。未改公共/HR01/expenses/旧域、原Schema/模型、记忆/费用记录/导航/Git，无浏览器、真实HR/资金请求。

## 准确范围与办理路线

M10当前516/page.actualActions交集2身份/30字段：payroll.calculateDraft（AV458-5bfe7d4f5b44bfc77cd8，UNIT515-e6a720a0534a45eec78a90bf）；commission.calculateDraft（AV458-0e2564119f3b3380bafa，UNIT515-7ffff5be4f805dc02d07d296）。不是仅两按钮：分别有完整范围/政策和原源、逐项差异/缺项、草算、冻结版本、重算对照与后继。

办理前5步：先核目的和范围 → 完整原劳动/出勤/历史任职/政策 → 项目符号及逐源贡献/共享/尾差 → 完整结果或带异常草算/缺源阻断 → 交HR03独立复核发布/责任/实付/申诉。所有下钻父节点有hover/focus概要，详情返回原触发点（失效回稳定结果区），错误/未知/结果定位。

## 工资正常与异常分层

正常具名独立源包固定法人A/CNY/2026年10月、两个受准员工，8项目line：固定、实际工时与共享、计件、获准手工、非负扣项、not_net统计项。实际劳动有anchor＋月载荷＋created_at，历史任职frame和knowledge cut分别保留；EMP2今天离职不抹10月15日原earning。无需HR01当前状态或今天有操作资格才能保旧劳动。

本已发布样例政策允许不同原劳动报告的工时/计件来源；不是同一物量默认双计。component修订决定add/subtract/not_net及signed/nonnegative：DEDUCT存50按subtract减一次；EMPLOYER-STAT80不入员工净汇总。固定/手工/尾差使用347准确reasonCode：approved_fixed_component、approved_manual_component、approved_rounding_residual；不为固定项伪labor。

共享组实际60分钟分40/20，原金额20，源分13.3333/6.6666，独立受准尾差0.0001；算术守恒不代源/任职完整性。成功后真实合成payrollSourceId逐line匹配不重复，预览只有原源定位，不预造run/line/source ID。calculation_snapshot只展示受限元数据与本目的解释，不整包输出；schemaVersion u24-payroll-calculation.design.1及algorithm/input/output别名不是已生成完整DocRef。

样例总额2790.0000按本组件规则得到，不写成全部企业唯一公式：劳动独立更正新增300分钟后2890，另一已发布时薪政策V4为2892。signed手工项为负时可得-330，保符号不裁0或发负款；完整出勤/报工差异可保存hasExceptions=true，不等获准发布。缺劳动月载荷/原任职帧则完整total=NULL、逐项未知保NULL，已知小计另标；原R没有可空total分支，所以本次不造成功R/run，不删人凑总额。

## 提成独立来源与用途

真实commission_line.source_financial_line→financial_document解析法人/币/方向，不造commission_run.legal_entity_id。具名正常成交与负退货各保带符号重量6位、收入/材料/加工/运费/费用/利润基数及提成4位；负反冲不ABS、不按同姓名/金额配源。

费用A900/费用B100各沿真实expense_document与原分配粒度，absolute_weight/monthly和flat/once分列。固定日息INTEREST-COM-REV2/version2、原经济日/knowledge cut另列：日息草算不是费用文档，不伪造commission_expense_allocation.expense_document_id，也不取今天余额。

本受准合成政策的提成利润基数26950包含固定日息估计50；它是提成估算口径，不是新增实际费用或公司财务利润过账。收入提成1000＋利润提成2695，退货-380，计提3315。预计兑现按原真实净清偿链对正行取80%，得2576，仍不发款、不自动工资basis。费用修订增加200后分别3295/2560。category_factor=1、guarantee=0为本已知政策分支，不冒所有阶梯/封顶/保底或全企业算法。

缺日息、跨币缺换算或原费用限制新用途时不补0/不跨币总和/不隐去真实历史，当前完整total=NULL并禁止成功草算。新来源/规则/用途变更后须“读取当前来源与依赖”再准备，不沿旧水位继续计算。

## 版本、未知与目的权限

工资/提成各保存原run、revision、原期间/CAS/币/规则/来源/原因/逐行及结果；新草算不覆盖原版。只比同范围/币/用途：工资源/政策差异可明确对照，提成accrual与payout_estimate不冒同口径差额。不把所有run相加，也不将新差额自动补发。

两个准确command/AV/Unit及原key分别保未知：首查仍未知，二查只返回原冻结结果，成功R前无未来ID，不换key重算；原结果读取按当前目的。会话保表单/真实合成run/历史/未知，重挂首绘前及改字段/任务/目的清各任务临时查阅。

工资经办与提成经办目的不互授；人事仅资料接力说明、本人正式薪资/申诉由HR03受准白名单，不从内部草算worker投递本人。无权/异目的不返人数、金额、runID、旧worker历史、pending或消息。SSR只核条件分支，不代真实IAM/后端逐字段授权。个人薪资/利润、组员他人明细及私有快照不进通用通知、Wiki/AI；AI不猜0、签批准或发送款项。

## 验证与未覆盖

可复跑[有限模型核查](有限模型核查.mjs)已验证两正常命令、来源/异常分离、逐line贡献与共享、冻结重算/跨用途拒绝、符号/精度与共享日期。四源码内存解析0 warning；隔离SSR已核本人/人事/异目的/撤权不泄run/员工/金额/worker消息或pending，获权正常工资可呈原结果；使用虚拟hook，仅核分支，不冒真实Provider/browser验证。

见[2身份来源](2身份准确来源与覆盖.json)、[覆盖与剩余](2身份覆盖与剩余.csv)、[30字段读取映射](30字段与端面读取映射.csv)、[操作与读源记录](操作脚本与读源记录.md)。真实canonical/source/完整typed五角色、算法签发/全部员工/时期/策略、多币/全归属纠正、真实独立批准/锁事务/旧Schema解码和HR03效力未制作。共享总导航、自然人/IAM/后继路由及最终集成/browser归协调者，本包不称HR或全端完成。

2026-11-04 BA：当前原生PayrollCasePanel/CommissionCasePanel仅做视觉呈现，四用途/缺源演示与响应丢失开关归DesignTool；默认响应情境仍明示。工资原额/净效力分卡、原责任/已付/余额保留；146原未知经查询取冻结结果，147提成本人遮蔽/响应及390有限核过。模型/来源和16/18事件属性未改，不代发布、发薪或HR02全验；旧代表稿与技术术语仍待整理。详原执行记录BA。

BA提交边界纠正：提成组件/CSS是既有未跟踪WIP，入口包装也是混合WIP；本批仅归档提成呈现精确补丁，不整体采用这些业务源码或宣称clean HEAD已接入。工资两已跟踪文件只提交自身视觉差异。
