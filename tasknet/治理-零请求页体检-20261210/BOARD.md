# BOARD（自动生成，勿手改）

> 由 `gate.py render` 生成于 2026-12-11T16:14:18。**唯一执行入口是 `board.json`**，本文件只是视图。

进度（分两类，别混着看）：

- **机制**（GOV-*）：**0/0** done
- **开发**（其余）：**109/109** done —— 历史已办 0 项，本次待办 0 项，0 进行中

> 合计 109/109。机制做完不等于业务做完。

| id | 批次 | 状态 | 标题 | 下一步 | 依赖 |
|---|---|---|---|---|---|
| H1 | 体检 | done | 209 页分母核查（静态）：155 页是 <80 行转发壳，最短 3 行 → 分母虚高；浏览器不可用，体检降级 | — | — |
| H2 | 补端点 | done | 委外单端点升级为「表头+表体」：补 billDate/docBillNo/makerName，金额改用表头 totalAmount | — | — |
| H3 | 补端点 | done | 委外业务链核查 + 成本视图：入库侧 1,985 单全量对账通过，加工费可按产品/工序拆（156 组合 / 910.68 万） | — | — |
| H4 | 补端点 | done | 客户往来余额台账 temp_yfkqc（844 行 / 136 客户 / 6,373 万）→ 新端点；并查出 fundPlanCompare 的 wjsye 全 0 = 废数 | — | — |
| H5 | 收口 | done | 委外链三段全接入（stage=receipt/issue）+ 6 张未读大表判定不做 → 「按数据建端点」到边界 | 等业务确认：委外三段/往来余额/出入库 三组端点接哪个页面 | — |
| H6 | 补端点 | done | 岗位目录端点 job-station（39 岗位 / 12 部门 / 1,276 在岗记录）；fixSalary 全 0 → 返回 null 不假报 0 元 | 等点头：把 job-station 接到 /page/review-role-browse（页面结构不动，只换数据源） | — |
| H7 | 收口 | done | 新增端点清单自动生成器：每次跑都实测 10 条端点，数字全部来自接口而非手写（10/10 通过） | — | — |
| P1 | 补页面(v2纪律) | done | [改判·不接] review-role-browse 与 job-station 是两套岗位体系：前者 25 个系统角色导航，后者 39 个人事岗位档案 | 读 ReviewRoleBrowse 组件 → 找到数据来源 → 换成 /api/tnet/page/job-station | — |
| P2 | 补页面(v2纪律) | done | [B类] 补页面：材料出库单（clckdml 8,482 单 / 1.67 亿） | 挂路由 + 挂侧栏(仓储域) + 复用列表详情版式 + 字段全来自端点 | — |
| P3 | 补页面(v2纪律) | done | [B类] 补页面：材料入库单（clrkdml 4,610 单 / 1.98 亿） | 挂路由 + 挂侧栏(仓储域) + 复用列表详情版式 + 支持 ?inboundNo= 看明细 | — |
| P4 | 补页面(v2纪律) | done | [B类] 补页面：委外单（加工 1,296 / 入库 1,985 / 出库 1,697） | 挂路由 + 挂侧栏(委外/生产域) + 三视图切换(stage) + 成本视图(view=cost) | — |
| P5 | 补页面(v2纪律) | done | [B类] 补页面：客户往来余额（844 行 / 136 客户 / 6,373 万） | 口径已定（证据）：无当期源，最新数据 2025-09-09；temp_yfkqc 是三金额字段全填充的唯一台账，yfkqcye 的 wjsye 全 0 不可用 → 按台账建页并在页面写明期间 | — |
| P6 | 补页面(v2纪律) | done | [B类] 补页面：岗位档案（pubJobStation 39 岗位 / employeeStation 1,276 在岗） | 挂路由 + 挂侧栏(人事域) + 复用列表版式 + 字段全来自端点 | — |
| P7 | 补分页 | done | 11 个页面 pageSize=200 静默截断真数据（最严重 EngineeringTaskRoute 19,959→200，99% 看不到） | 逐个改：后端真分页 + 翻页控件 + 筛选下推；先做 EngineeringTaskRoute（丢 99%） | — |
| Q1 | 抽检缺口 | done | 客户需求页办理区为何是样张：4 条 demand 命令全部 NOT_IMPLEMENTED（页面能修的「假」只有真人姓名） | 页面可修部分已做；剩余 fixture（客户选择器 MY-001 / 规格 SPEC-MY-6063-R6 / 订单 MY-SO-026 / 价政策 PRICE-MY-R4 / 文件 MY-4ROWS-R2 / 伙伴主档「明远门窗有限公司」）全部挂在未实现的 4 条命令上，移交 Q4 | — |
| Q3 | 抽检缺口 | done | 两处数据空洞必须显性化：product_yield_standard 0 行、yfkqcye.wjsye 90 行全 0 | 写一个只读核查脚本，把两张表的真实状态（行数/非空列/值域）打成可复跑的结论，登记处置意见 | — |
| Q2 | 抽检缺口 | done | 运行时验收降级为「vite 编译 200」：本机 Chrome 全崩，真实渲染一次都没验过 | 先做一次可复现的浏览器可用性探测（记录退出码与错误原文），据结论决定：能跑就补 CDP 截图验收，跑不了就明确把验收口径降级写进纪律 | — |
| Q4 | 抽检缺口 | done | convertToOrder 契约化（不写库）：返回转换计划与派生单号，真正落单另立 Q11 | 重写为契约形状（复用 demandContractCore），nativeResponse 给 orderRef/planDigest/persisted:false；补 manifest、重启、实测 | Q6 |
| Q5 | 抽检缺口 | done | 全站 400 条路由没做过真实渲染扫：已知 1 个崩溃页（customer-demand），其余未验 | 全站扫完 400/400 OK；只剩 Q4（后端 demand 命令）待用户定范围 | — |
| Q6 | 抽检缺口 | done | demand 4 条命令的落点核查：契约在哪、要写哪张表、最小闭环要动什么 | 查契约 schema 文件 + information_schema 真实表 + production/demands 端点实现，出成本与最小闭环建议 | — |
| Q7 | 抽检缺口 | done | 客户需求页「客户需求列表」名不副实：780 条其实是 khddnr 订单行聚合，不是 demand_request | 把页面与端点的口径改准：标注为「客户订单未派工（按产品×客户聚合）」，或改读真实 demand 表（0 行则空态） | — |
| Q8 | 抽检缺口 | done | demand.createDraft 已按冻结契约实现（501 → 400/201/409，不写业务表） | createDraft 已通；reviseDraft / importPreview 同法（Q10），convertToOrder 仍等 Q4 范围决策 | Q6 |
| Q9 | 抽检缺口 | done | 决策已执行（A：以冻结契约为准）：createDraft 已落地，其余 4 条同法待做 | reviseDraft / importPreview / authorizeDraft 见 Q10；convertToOrder 见 Q4 | Q8 |
| Q10 | 抽检缺口 | done | importPreview / reviseDraft / authorizeDraft 三条已按冻结契约实现（501 → 400/201/409） | 三条已通；只剩 Q4 convertToOrder（是否真落单，等你定） | Q8 |
| Q11 | 抽检缺口 | done | convertToOrder 落单写入路径：四表事务已真库验证（写后读回 + 回滚零残留），HTTP 默认仍不落单 | 写入路径与验证已就绪；要真正开写只需在 handler 注入 writeConversion（需业务点头） | Q4 |
| Q12 | 抽检缺口 | done | 客户需求页办理区改调真命令：把 dispatch 本地假结果换成 5 条 demand 命令的真实返回 | 加 cmdResult/cmdBusy 状态 → 提交时按动作调对应命令 → 结果面板优先显示真实返回或真实错误码 | Q10 |
| Q13 | 抽检缺口 | done | 体检器双盲区已补：非 /page/ 端点没扫 + 「有翻页控件≠真分页」→ 修掉 5 处真截断 | ① 体检器正则改成 /api/tnet/ 全前缀（含 page/ 与非 page/）② 修 production/demands 的两处调用（真分页或后端聚合）③ 修 material-requisition（后端真分页 + 下推） | — |
| Q14 | 抽检缺口 | done | 服务端分页收口：4 页全部改数据库层分页（stock-ledger 是唯一后端债，已改 SQL limit/offset） | 四页已收口；production/demands 780 条仍由客户需求页全量取（后端是聚合视图），已立 Q15 | Q13 |
| Q15 | 抽检缺口 | done | production/demands 780 条仍由页面全量取：后端是聚合视图，没做服务端分页 | 给 production/demands 加 page/pageSize（聚合下推 SQL limit/offset）+ 前端改真分页，与 Q14 同型 | Q14 |
| Q16 | 抽检缺口 | done | 办理区仍是 fixture：客户身份「明远门窗有限公司 MY-001」、原需求量「300 支」、净可转「200 支」都不是库里的数 | 办理区六数已真；伙伴主档/导入预览/草稿工作区的 DEMO-* 用例见 Q17 | Q15 |
| Q17 | 抽检缺口 | done | 客户需求页次级工作区去 fixture（第一部分已完成：伙伴主档接 business_partner 648 行） | done | Q16 |
| Q18 | 抽检缺口 | done | 全站假数据体检：120 个页面目录含 6,192 处假数据标记，其中 65 个页面 0 请求（整页样例） | 按标记数倒序分批，A 类优先；每页固定三步：①查该域有无真端点（没有就建，无源则空态）②业务数字/条目改接真接口、结构不动 ③清可见样例字面量 | — |
| Q19 | 抽检缺口 | done | A 类第 1 名 productionRemainderVisual：2,326 处 fixture，真端点 11,149 行只用于页头一句话 | done | Q18 |
| Q20 | 抽检缺口 | done | A 类第 2 名 orderLifecycleVisual：2,011 处 fixture、0 请求，订单生命周期没有一个真端点 | done | Q19 |
| Q21 | 抽检缺口 | done | A 类第 3 名 customerEngineeringVisual：696 处 fixture、0 请求；真确认单 22 条且「已确认=0、客户字段全缺」 | done | Q20 |
| Q22 | 抽检缺口 | done | A 类第 4 名 salesOrdersVisual：128 处 fixture、0 请求，但真订单 31,734 单就在库里 | done | Q21 |
| Q23 | 抽检缺口 | done | 用户抽检：成品率页变空白（你说 1000 多条）—— 四处叠加故障，根因是 useEffect 依赖写成 [] | done | — |
| Q24 | 抽检缺口 | done | A 类第 5 名 subcontractingVisual：12 个工作区 0 请求全是 fixture，真台账 1,296 加工单没用上 | done | — |
| Q25 | 抽检缺口 | done | A 类第 6 名 recoveryVisual：两个恢复工作区 0 请求，真口径只有余量 11,149/欠料 41/派工 0 | done | — |
| Q26 | 抽检缺口 | done | A 类第 7 名 materialConversionVisual：0 请求全 fixture，材料流水 8,482/4,610/4,328 有真数据 | done | — |
| Q27 | 抽检缺口 | done | A 类第 8 名 quotationVisual：94 处 fixture、0 请求；库里只有价格表（temp_pmPrice 3,036 / Pass 15,933 / sailprice 74），没有报价单 | done | — |
| Q28 | 抽检缺口 | done | A 类第 9 名 periodCloseVisual：61 处 fixture、0 请求；真库 84 个会计期间全未结账，新库关账动作 0 次 | done | — |
| Q29 | 抽检缺口 | done | 体检器口径校准：把「已经接了服务」的页面从 A 类里剔出去（65 → 21 真待办） | done | — |
| Q30 | 抽检缺口 | done | A 类第 1 名 correctionRecoveryVisual：0 请求；14 张更正/恢复契约表全 0 行，可更正底数 459,860 报工是真的 | done | — |
| Q31 | 抽检缺口 | done | 体检器把 JSON 数据源算进来：假数据总量 5,933 → 9,439，漏掉的整页样例回到榜单 | done | — |
| Q32 | 抽检缺口 | done | A 类新第 1 名 accountAccessVisual：2,100 处标记（2,096 在 JSON）、0 请求；账号 466/权限点 162 是真的，治理动作 0 次 | done | — |
| Q33 | 抽检缺口 | done | A 类新第 2 名 configurationGovernanceVisual：545 处标记全在 JSON、0 请求；规则定义 1/版本 1/绑定 0（无规则生效） | done | — |
| Q34 | 抽检缺口 | done | A 类新第 3 名 qualityCaseVisual：533 处标记（514 在 JSON）、0 请求；客诉/质量案件全 0 行，老库检验台账仅 1 行探针 | done | — |
| Q35 | 抽检缺口 | done | A 类第 4 名 qualityFull（隔离品用途与处置）：39 处标记、0 请求；处置/观察/测量全 0，只 1 条质量特性 | done | — |
| Q36 | 抽检缺口 | done | 【已核实·无需补迁】老库检验台账 jcyzl/qaItem/qaItemRecorder 源表本身 0 行（Q50 证据） | none — 源表 empty:true，不执行导入 | — |
| Q37 | 抽检缺口 | done | A 类第 5 名 engineeringChangeVisual：13 处标记、0 请求；工程变更 0 条（一次未发起），可变更底数 spec 10,473/路线 16,661 | done | — |
| Q38 | 抽检缺口 | done | A 类第 6 名 executionVisual：13 处标记、0 请求；工单 39,035 / 报工 290,635 真，执行段落（占用/资源/阶段）全 0 | done | — |
| Q39 | 抽检缺口 | done | A 类第 7 名 salesSettlementVisual：12 处标记、0 请求；结算单新 0/老 2 张，但账单明细 102,699、回款 1,601 是真 | done | — |
| Q40 | 抽检缺口 | done | A 类第 8 名 expensesVisual：10 处标记、0 请求；费用域 6 张表全 0，老库费用目录仅探针 | done | — |
| Q41 | 抽检缺口 | done | A 类第 9 名 productionSourcesVisual：8 处标记、0 请求；订单 31,734/工单 39,035/规格 10,473 真，来源追溯 0 条 | done | — |
| Q42 | 抽检缺口 | done | A 类第 10 名 terminalGovernanceVisual：7 处标记、0 请求；终端身份/绑定全 0，老库设备 100 台、账号 466 是真 | done | — |
| Q43 | 抽检缺口 | done | A 类第 11 名 invoicingVisual：5 处标记、0 请求；税票 0 张、期间关账 0 次，账单明细 102,699 是真的 | done | — |
| Q44 | 抽检缺口 | done | A 类第 12 名 transportDeliveryVisual：4 处标记、0 请求；发货 7,359 张真，运输/签收/退回/运费全 0 | done | — |
| Q45 | 抽检缺口 | done | 一卡三页（模具生命周期 3/报表输出 3/售后退回 3）：模具 10,924 副真，验收/报表/售后全 0 | done | — |
| Q46 | 抽检缺口 | done | A 类最后 7 页清零（里程碑 65→0）：收货 4,610/批次 6,413/工时 95,486/模具 10,924 真，库存账与工资为空 | done | — |
| Q47 | 抽检缺口 | done | B 类可见假数据（DOM 口径）：innerText 假干净，改扫 DOM 后暴露 3 页 10 处（明远×2 + 示例法人×8） | done | — |
| Q48 | 抽检缺口 | done | B 类 23 个路由 DOM 可见假数据清零：修 3 页 65 处（材料转换 63 + 瑞景 1 + 华辰 1），李四海是真人名的假阳性 | done | — |
| Q49 | 抽检缺口 | done | 全站假公司名清零（源码层覆盖深层内容）：约 330 处 / 97 文件，含 2 处 placeholder 假人名 | done | — |
| Q50 | 抽检缺口 | done | 更正错误结论：老库检验台账源表本身 0 行（不是迁移丢失），Q36 补迁取消 | done | — |
| Q51 | 抽检缺口 | done | 查实检验数据真实载体：完工明细 qaState（307,199 行 / =1 3,509 / =2 26,070 / =0 277,620），inspection_result 尚未承接 | done | — |
| Q52 | 抽检缺口 | done | 规则改口：不存在演练数据，静态假数据一律删（第一批：21 处演练声明 + 37 处台词假单号 + 期间关账假金额） | 下一批：planningScheduling/scheduleScenarios.ts（151 处演示场景）删除并让排产对比页显示空态；随后 openingConfigs(33)/PayableImport(15)/Payments(14) 逐页删条目。 | — |
| Q53 | 抽检缺口 | done | 删除排产演示场景库（1,490 行 / 151 处假单号 + 假产线 + 13 个假员工），三页改空态 | 下一批：openingConfigs.ts(33) → PayableImport(15) → PaymentsWorkspace(14) | — |
| Q54 | 抽检缺口 | done | 删期初四类静态样例（openingConfigs.ts 46 处假单号/假批次/假库存行）+ 页面走空态 | 读 openingConfigs.ts 结构，分离列定义与样例行 | — |
| Q55 | 抽检缺口 | done | 删应付导入样例行（CG-2026 假单号/宏泰等假供应商）+ 收付款假单号假公司假金额改中性指代 | 下一批：MesAssistantChat(17) → orderHandoffVisual(8) → subcontractJourneyVisual(7) → scanFallbackVisual(7) | — |
| Q57 | 抽检缺口 | done | 订单旅程页（/page/order-journey）仍是整页假订单：XS-2026-018 · 20 吨 · 4 条异常分支 · 演练客户甲 | 读 pages/d/orderJourneyVisual 结构，分清 fixture 与真端点 | — |
| Q56 | 抽检缺口 | done | AI 协同对话的预设剧本不再编造业务事实（8 条剧本 + 7 个小微功能 + 12 群兜底 + 任务卡） | done | — |
| Q58 | 抽检缺口 | done | 登录人与协作群成员用的是编造的 28 人名单（employee 表 0 命中），牵连 8 个文件 | 读 employee.department_id 的部门分布与 user_role 5 行内容，确认能否按部门分群 | — |
| Q59 | 抽检缺口 | done | 19 个旅程页的「AI 核对·卡在哪」配置全是编的（journeyStuck.ts：假单号 FG/MJ/KS/DB-2026、假人名、假吨数） | 逐条读 139 行，按链路分四批改（订单/仓储/质检/采购 → 计划/生产/委外/模具 → 设备/能源/客诉 → 改进/更正/其余） | — |
| Q60 | 抽检缺口 | done | 19 个旅程页的页面体仍是整页样例（MJ-2026-031 / JY-2026-036 / 何静…），外加 orderLifecycleVisual 8,403 行合成请求响应 | 先扫 19 个旅程页目录的假标识与行数，排优先级（工具/能源/客诉优先，因为它们已被 Q59 抽检暴露） | — |
| Q61 | 抽检缺口 | done | 旅程页第二批：能源（DB-2026 假表号）/ 质量（JY-2026-036 · MJ-2026-006 · KS-2026-021）+ orderLifecycleVisual 8,403 行合成请求响应 | 先读 energyJourneyVisual/EnergyJourney.tsx 的 221 行，确认数据从哪来（0 请求说明是常量） | — |
| Q62 | 抽检缺口 | done | orderLifecycleVisual 是整页工作流模拟器（8,403 行合成请求/响应），要重写内核而不是删列表 | 先读 lifecycleFixtures.ts 58 行与 lifecycleModel.ts 41 行，列出「哪些是规则文案（可留）、哪些是合成业务数据（必须走）」 | — |
| Q63 | 抽检缺口 | done | 第一批：customerEngineeringVisual 的合成审批 payload（2,658 行 + 27 案例状态机）删除，改规则说明 + 真确认单口径 | 先看 customerEngineeringVisual 页面怎么用 engineeringApprovals | — |
| Q64 | 抽检缺口 | done | 合成审批/发布 payload 下线（规格发布 579 行 + 订单批准 306 行） | 已读 specificationModel.ts：publicationFixtures 只服务「采用既存已批」这条发布路径（publicationCandidates/selectedPublication），另 baseline/units/conversionCases 是 validate() 的基准数据。下一步：删 JSON + 摘掉 existing 路径，页面改「只编草稿 + 本地校验」，并说明规格 10,473 行/路线 16,661 个来自真库 | — |
| Q65 | 未分组 | done | 恢复计划页仍是合成产能/审批沙盒：recoveryPlanningModel.ts 153 行 + recoveryPlanningApproval.json 56 行 | — | — |
| Q66 | 未分组 | done | 销售订单页仍是预烘焙结果模拟器：订单/批次/条款全在 fixture 里（DEMO- 58 处、假角色陈宁/林岚/周涵/赵程、假客户单 MY-PO-202610-027） | — | — |
| Q67 | 未分组 | done | 假实体名清零：演练客户甲～辛 / 演练主体 / 演练样例·法人A 这类占位客户名（75 文件 206 处） | — | — |
| Q68 | 未分组 | done | 上屏的假业务值还剩 129 文件 458 处（假单号 BJ/XS/CG-2026-* + 假金额 ¥）：报价录入页 10 吨×20000=¥290,000 仍在上屏 | 逐页推进中：已完成 30 页（6 套单页 verify 全过），剩 96（清单状态=待处理）。刚做完 p023 移动检验（接 outputHistory 307,199，只显 qaState 原值）、p024 移动采购申请（采购申请 0 / 领料申请 4,328，两条链不互替）、p025 设计总览（状态语义保留，单号降级单据类型、人名降级岗位）、p026 发货拣配（接 warehouseJourney 1,289）。taskSearch 已拆 Q73（依赖协作 handoffs 5 条编造）。下一批候选：reportOutputReview 3 / qualityExemption 3 / productionShortageReview 3 / mobileInbound? / taskHandoffTimeline 3。做法：读整页→查真表→手写改（禁止批量替换）→tsc→首屏+点按钮点行→单页 verify→记账。 | — |
| Q69 | 未分组 | done | 剩余 200 处「演练」话术（86 文件）：多是把本机交互说成演练的说明文字，要逐处改写而不是删词 | 继续改 Q69 剩余 136 处「演练」话术（85→85 文件）：按语义分三类处理——①「演练库/演练编号」指演示环境→改“库里/本地对照编号（未落库）”（首批 10 处已改，双端 tsc 0）；②「演练为不可达/演练原人工派工」是误命中，语义是“视为/沿用”，只换词不改义；③inspectionVisual 下「演练」按钮文案与 PhysicalBirth/CancelZero 系列旅程页的办法说明，按“本机对照办理、不发送设备指令”的口径逐处重写，禁止整批 sed | — |
| Q70 | 未分组 | done | 经营总览页 9 个指标全是合成样本（overviewModel：未结/产出/质量/库存/逾期/成本/能耗/停机/风险），要逐域接真数 | — | — |
| Q71 | 未分组 | done | 报表预览页的 RPT 目录全是虚构行（extraReportsA/B/C 三个数据文件 + ReportPreview 内联 stock 表，含 SC/CG-2026 单号与 ¥ 金额） | — | — |
| Q72 | 未分组 | done | 质量隔离品处置页（qualityFull）是合成批次状态机：GL/JY/NG-2026-203、600 kg、0.86mm、林工/周工 | Q72 调研已完成（本轮）：qualityFull 目录 50+ 文件里有 8 个 *ReadFixture.json（sameOrder 采样/测量准备/测量开始/测量结果/检验任务/检验结果 + sameOrderInspectionReadFixture），被 7 个模型引用（sameOrderSamplingModel / sameOrderMeasurementModel / sameOrderMeasurementStartModel / sameOrderMeasurementOutcomeModel / sameOrderInspectionModel / sameOrderInspectionResultSource / useQualityDispositionSummary），每处用法很轻：主要用于 fixture.actor.mayRecord 这类权限位与合成事实校验。下一步唯一动作：按 orderLifecycle 的办法——①逐个删掉 8 个 ReadFixture.json 的合成内容（保留空壳或删文件并改 import 为本地空常量）；②把引用处的 fixture.actor.* 权限位改为「无授权 → 页面走空态/阻断」；③每个模型改完立即点测对应路由（/page/quality 下的隔离品处置与 same-order 各个旅程），确认白屏为零；④8 个模型都改完后跑一次双端 tsc 与 verify_q72_*.sh。禁止一次性 sed 全目录，必须逐模型改+逐页点测。 | — |
| Q73 | 未分组 | done | 协作交接事项 5 条全是编造（CO-101~105：生产单 SC-2026-101 / 需求 XQ-2026-028 / 收货批次 SH-2026-036 / 报价单 / 订单 XS-2026-018 20吨已发12吨） | — | — |
| Q74 | 未分组 | done | 发货通知工作区（shippingVisual）是整套合成会话：初始态写死合同 100kg / 库存 100 / 预约 100 / 客户「华源制造」/ 订单 XS-2026-020 / 交期 2026-10-30 | — | — |
| Q75 | 未分组 | done | 派工承诺与运输回款两块是整套合成模型（dispatchFixtures 3 页引用 + transportDeliveryVisual 2 个模型）：要重写内核而不是清列表 | — | — |
| Q76 | 未分组 | done | 设备验收与能源分摊两个设计对照模型是整套合成数据（qualificationModel 45 处 / allocationModel 38 处编造编号与运行链）：要重写内核而不是清字符串 | — | — |
| Q77 | 未分组 | done | App 根部 seedProductionChain 在启动时把 pln01~pln07 合成链播种进会话（sourcesInitial→模拟排序→模拟放行→pln04 执行→pln05 生命周期→quality.offer），6 个 sameOrder*ReadFixture.json 就是这条链的原料：要整卡处理而不是逐页清 | 调研已完成（2026-12-11）：这不是清字符串能解决的，是全局行为改动，需先定方向再逐页改。

【事实】
- 播种入口唯一：App.tsx:23 seedProductionChain(workspaceSeedAdapter())，put-if-absent，启动一次。
- 播种内容：sourcesInitial()（productionSourcesVisual/sourcesModel.ts 的合成本地来源）→ 本地 simulateLocally 排序 → 冻结仿真/独立评审/放行 → pln03 交接与领料 → pln04 执行 → pln05 生命周期 → pln06 产出计划 → pln07 报工 → pln08 余料退库 → pln09 待检任务；另把 5 个 source-mode 键写成 same-order（inventory/quality/shop02/quality.sampling）。
- 消费面（按会话键统计引用文件数）：pln01 11、pln02-inputs 5、pln02-release 6、pln02-simulation 5、pln03-released-handoffs 4、pln04-execution 8、pln05-lifecycle 8、pln06-output-plan 3、pln07-actual-report 10、pln08-material-return 6、pln09-inspection-task 6 → 去重后约 50 个页面文件。
- 关联原料：6 个 sameOrder*ReadFixture.json（采样/测量准备/测量开始/测量结果/检验任务/检验结果）+ sameOrderInspectionModel 的 confirmedInspectionTask。

【为什么不能直接删播种】
删掉后这 50 个页面会同时从「已发布/已排程/已报工」掉成未确认态；必须逐页确认是「读真端点」还是「显性空态」，一次改完才能保证不白屏、不静默变成另一种假象。

【建议方案（四步，逐组推进，每组改完跑该组页面验收）】
① 先加开关：seedProductionChain 增加 enabled 参数，默认 false；App.tsx 只在 URL 带 ?seed=1（或 dev 显式开关）时播种 → 生产路径不再有任何合成链。
② 按消费组改造（每组 1 张子任务、独立 verify）：
   G1 pln01 生产来源 11 页 → 改读 page/production-source-reality（生产单 39,035 全 draft、来源行）
   G2 pln02 冻结/仿真/评审/放行 16 页 → 排程相关表全 0 → 空态 + 「先发布排程」阻断
   G3 pln03/pln04/pln05 交接/领料/执行/生命周期 20 页 → schedule_assignment 0、库存 0 → 空态阻断
   G4 pln06/pln07/pln08/pln09 产出/报工/退库/待检 25 页 → 报工 290,635 行是真的，改读 test 真端点（production_report / labor_entry / material_lot）
③ 每组的验收：该组页面首屏必须出现真底数或显性空态，且 --absent 掉合成单号；同时全局 smoke 一遍全部路由不白屏。
④ 收口：删掉 6 个 sameOrder*ReadFixture.json 与 simulateLocally，最后跑全量 verify + 双端 tsc。

【风险】G2–G4 会同时改变 40+ 页面的首屏，需一次性做完并全量 smoke；不建议在用户未确认前动。 | — |
| Q78 | 未分组 | done | 关掉合成链播种后，pln01→pln09 各消费页的空态要按真端点补齐端面（真库有数据：生产单 39,035 全 draft、报工 290,635、发货 21,063、批次 6,413） | 调研已完成（2026-12-11，证据 tasknet/治理-零请求页体检-20261210/Q77-全量smoke-关播种-20261211.md）：关播种后 344 条路由 0 白屏，但部分页面「本会话来源」端面变空态，而真库有数据 → 按「有服务有数据但缺端面必须补齐」，分组接真端点。

【分组】
G1 生产来源 pln01（11 文件，/page/production-sources、/page/production-plan-intake）：真库 production_order 39,035（全 draft）/ sales_order 31,734 / product_spec 10,473 / route_revision 16,661；来源追溯 0、排程占用 0 → 展示真生产单列表 + 明写无来源追溯。
G2 冻结仿真/评审/放行 pln02（16 文件）：schedule_candidate_* / change / closure 全 0 → 保持空态，把「本会话」措辞改「本批」并给真库 0 条与入口。
G3 交接/领料/执行/生命周期 pln03–05（20 文件）：schedule_assignment 0、inventory_reservation 0 → 空态；但 material_requisition 4,328 是真的，可展示真领用单。
G4 产出/报工/退库/待检 pln06–09（25 文件）：production_report 290,635、labor_entry 455,534、material_lot 6,413 都真 → 必须展示真单。

【做法】每组：①建 *-reality 只读端点（参照 page/dispatch-commitment-reality）②页面把「本会话快照」分支换真端点，UI 不动，无数据分支写明真库计数与责任岗 ③组内逐页 render_click + 写 verify_q78_gN_*.sh ④四组完成后再删 6 个 sameOrder*ReadFixture.json 与 simulateLocally。
【顺序】G4 → G1 → G3 → G2。
【风险】每组改 11–25 个文件首屏，组内必须跑 tasknet/scripts/smoke_all_routes.py 全量 smoke。 | — |
| Q79 | 未分组 | done | /page/production-sources 编制区仍在用 fixtures.json 合成教学原件（label：独立合成教学原件，非真实UUID/服务回执）：一厂·6063型材 / 规格第7版·路线第4版·用料第6版 / 计划主量 100 支 / 已分配 80 支 / 2026-10-26 时点 / 「已发布，查原回执」 | 调研已完成（2026-12-11，证据：/page/production-sources 正文 + productionSourcesVisual/fixtures.json）：
① 事实：该页编制区整套读 fixtures.json（localOnly:true，label「独立合成教学原件，非真实UUID/服务回执」），上屏值包括 一厂·6063型材 / 规格第7版 / 路线第4版 / 用料第6版 / 计划主量 100 支 / 已分配 80 支·未分配 40 支 / 当前办理时点 2026-10-26 10:00 / 「已登记生产来源·已发布，查原回执」。页面顶部虽已有「真库需求与生产来源口径」块（销售订单 31,734 / 生产工单 39,035 / 规格 10,473 / 路线 16,661 / 来源追溯 0 / 排程占用 0），但主体仍是合成草稿。
② 真库可用：production_order 39,035（全 draft）、sales_order 31,734 + line 29,701、product_spec 10,473、route_revision 16,661；来源追溯（production_order_sales_source 类）0 条 —— 即真单存在但「从哪张订单来」没有记录，这正是本页要表达的核心。
③ 做法（下一步唯一动作，按顺序）：a) 建 page/production-source-reality（只读：真生产单最近 N 张 + 各单的订单/规格/路线/用料引用有没有 + 来源追溯缺失计数）；b) 页面把「合成草稿」区改为：真生产单列表（可点选）→ 选中后展示该单的 status/计划量/产品/交期 + 「来源追溯未建立」+ 责任岗；原来的编制表单保留但默认禁用，阻断原因写「真库没有来源追溯与齐套依据，不能发布」；c) routeReadFixture.json 一并删除（改成显性未取得）；d) 点测 /page/production-sources 首屏与点行联动，写 verify_q79_*.sh，最后跑 tasknet/scripts/smoke_all_routes.py。
④ 纪律：UI 结构不动，只换数据来源与禁用态；不许留任何合成值上屏。 | — |
| Q80 | 未分组 | done | /page/quality-policy-materials 整页读 sourcePackage.json（20,325 行合成教学租户）：真实法人「独立合成质量政策企业主体」、工厂「独立合成质量一厂」、工序「独立合成包装检验工序」直接上屏，页面 0 请求 | 调研已完成（2026-12-11 03:40，证据：/page/quality-policy-materials 正文 + sources/sourcePackage.json + 真库逐表 count）：
① 事实：页面 0 次 fetch，全部来源由 sources/sourcePackage.json（20,325 行）→ sourceReader.verifySourcePackage 自证；上屏值含 租户「质量政策独立合成教学租户」、法人「独立合成质量政策企业主体」(QPOL-ENTITY)、工厂「独立合成质量一厂」(QPOL-SITE)、工序「独立合成包装检验工序」(QPOL-PACK)、单位「千克（合成单位记录）」、证据「企业检验义务原文 · 第1版」。
② 真库：legal_entity 1 条（张家港旭德铝制品有限公司 / XIDE）、site 1 条（旭德铝制品 / XIDE-01）、operation_type 87 条（铝挤/CNC/冲压…真名）、department 46、employee 4,030；而本族前置来源全 0 —— rule_capability_profile_revision 0、rule_definition_profile_adoption 0、rule_publisher_key_revision 0、contract_schema_revision 0、quality_plan_item 0、quality_exemption_basis_revision 0、quality_evidence_policy_revision 0；business_rule_definition 仅 1 条 LEGACY_DEFAULT（rule_kind=cutting，与本族无关）；quality_plan_revision 1 条 draft、quality_characteristic 1 条 LEGACY_DEFAULT。
③ 做法（按顺序）：a) 建 page/quality-policy-materials-reality（只读：本族 6 张前置来源表计数 + business_rule_definition 本族计数 + 真主数据 legal_entity/site/operation_type/qe 计数与样例 + authoringAvailable:false + blockedReason）；b) 重写 sources/sourceReader.readQualityPolicySources：先读真端点，本族前置来源为 0 → 返回 status:'incomplete' + authorSourcesComplete:false + 真库 issues，options 用真 legal_entity/site/operation_type（下拉显示真名）；删掉 verifySourcePackage/exactExecution 等合成包自证链；c) 删 sourcePackage.json（20,325 行）与 trustAnchors.json；d) 页面首屏加真库口径块（沿用现有 heading 结构，不改布局）；e) 点测 + verify_q80_*.sh + 全量 smoke。
④ 纪律：UI 结构不动；不许留任何合成主体/工序/单位上屏；无源就是「未取得 + 不能编制」。 | — |
| Q81 | 未分组 | done | 经营指标与风险表（/page/management-overview 与 /page/reports 共用）上屏 9 个编造指标编号 JY-2026-021~029 与 9 个编造人名（林岚/周航/邱明/孙岚/何静/邓琳/赵工/王秉坤/吴敏）；真库无指标登记、老库岗位目录 39 条里也没有这些管理岗 | 调研已完成（2026-12-11 04:2x，证据：/page/management-overview 与 /page/reports 正文 + ManagementOverviewWorkspace.tsx:47-57 + 真库逐表 count）：
① 事实：两页共用 ManagementOverviewWorkspace；mgovTodoMeta 硬编码 9 条 {no:'JY-2026-021'…'JY-2026-029', owner:'销售履约岗 林岚'…'风险管理岗 吴敏'}，表格「编号」「责任岗」两列直接上屏；数值已是 Q70 接的真数（0.073 吨等），只有编号与人名是编的。文件内 JY-2026 共 10 处、9 个人名各 1 处。
② 真库：improvement_metric_comparison 0 行（全库唯一指标登记表，无经营指标编号）；新库无 job_station 类表；老库 records_data kind='legacy.full.pubJobStation' 39 条（车间主任等班组岗），没有「销售履约岗/生产报工岗/质量处置岗/仓储货权岗/财务应收岗/成本核算岗/能源计量岗/设备运行岗/风险管理岗」。
③ 做法：a) mgovTodoMeta 的 no 全部置空，渲染处 `meta.no||'—'`，搜索过滤用 `meta.no||''`；b) owner 全部改「待指定责任岗」，不写人名；c) 表下 note 补真库口径（指标登记 0 行、老库岗位目录 39 条无对应管理岗，编号列不填编造值）；d) 点测两页 + verify_q81_*.sh + 全量 smoke。
④ 纪律：表格结构与列不改；数值不动；只删编造值并补来源说明。 | — |
| Q82 | 未分组 | done | 日历四页整页是伪随机生成器（calendarVisual/calendarData.ts）：order/production/material 三个 axis 用 seed()+TARGET 摊出 30 天负荷，单号按公式编（XS-2026-0xx / MO-2026-0xx），客户假（金鹏门窗/恒达铝业），材质色质假；真库 sales_order 31,734（due_on 全有值，2026-11 到期 308）、production_report 290,635（2026-11 报工 9,470）、production_report_line_data 290,531 都能按日聚合 | 调研已完成（2026-12-11 05:15，证据：calendarVisual/calendarData.ts:1-81 + /page/order-calendar 正文 + 真库逐表 count）：
① 事实：calendarData.ts 用 `seed(n)=sin(n*12.9898)*43758.5453 取小数` 生成 30 天权重，再按 TARGET={order:18.2,output:39.5,material:46.2} 摊开；单号 `XS-2026-${40+((d+i)%30)}` / `MO-2026-...` 按公式编；客户 CUSTOMERS=['客户（未接入主数据）','金鹏门窗','恒达铝业']；MATS=['6063','6061','6005']、COLORS 五色也是常量。文件注释自称「三个数分别来自订单页、流转平衡表、消耗页」，实际是常量摊开，不是真聚合。
② 真库可行：sales_order 31,734（due_on 31734 全有值，2026-11 到期 308 张）+ sales_order_line(ordered_qty/ordered_weight_kg)；production_report 290,635（2026-11 报工 9,470 条）+ production_report_line_data 290,531（output_qty/weight_kg/quality_status）；product_spec_revision 有 alloy_grade/surface_code/color_code 可做材质色质维度；production_order 39,035（due_at + spec_revision_id）可做按日排产。
③ 做法：a) 建 page/calendar-reality?axis=order|output|material&month=YYYY-MM：order 按 sales_order.due_on 聚合单数与吨位，output 按 production_report.business_date 聚合完工吨位与达成，material 按 production_order.due_at + product_spec_revision.alloy_grade/surface_code 聚合排产吨位；b) calendarData.monthOf 改成异步读端点（保留 30 格结构、tone/cap/label 不变），去掉 seed/TARGET/CUSTOMERS/MATS/COLORS 常量；c) CalendarPage 的加载/空态沿用现有 class；d) 点测三页（order/production/material）+ verify_q82_*.sh + 全量 smoke。
④ 纪律：UI 结构（30 格、格子标题、明细弹层）不动；无数据就空态，不补随机数。 | — |
| Q83 | 未分组 | done | 剩余 10 处上屏编造单号清零（Q82 扫描 344 份正文得出）：productionProgress(S66-026) / scheduleStore(SC-20261117-01 种子方案) / InspectionSamplingArrangement(JY-2026-ARR-01+SH-2026-ARR-01+6063铝棒) / MobileTaskHandoffDraft+BlindStocktake(SH-2026-016) / DeviceSyncWorkspace(SH-2026-026) / EnergySharing(DB-2026-03A/02B) / PriceRiskPlan(ZJ-2026-036) / InspectionMeasurementReview(JY-2026-REVIEW-01) / PurchaseArrivalDifference(CG-2026-021+华源材料) | 调研已完成（2026-12-11 05:5x，证据：/tmp/q77-smoke 344 份正文 grep 假单号模式 + 各源文件定位）：
① productionProgress.ts：两处 `order || 'SC-2026-026'` 回落假单号（无单时用它顶上）。
② scheduleStore.ts：`seedPlans()` 造一条 id='SC-20261117-01' 的「已通过样例方案」，注释明说「一进派工页就能演示已通过→直接生成派工任务这条路径」。
③ InspectionSamplingArrangement.tsx：摘要写死「检验批次 JY-2026-ARR-01 / 6063 铝棒 · 来料单 SH-2026-ARR-01 / 待检数量 1,000 千克」。
④ MobileTaskHandoffDraft.tsx：「收货单 SH-2026-016 / 来料 6063 铝棒 · 1,000 千克」（两处）。
⑤ BlindStocktake.tsx：items 两条假盘点行（原料 A-01/6063 铝棒/批次 SH-2026-016、辅料 B-02/包装材料 A/批次 SH-2026-018）。
⑥ DeviceSyncWorkspace.tsx：receipts 第三条 ['SH-2026-026','到货数量核对',...]。
⑦ EnergySharing.tsx：关联计量点写「0 个在用表、DB-2026-03A、DB-2026-02B」。
⑧ PriceRiskPlanWorkspace.tsx：资金计划项 no='ZJ-2026-036'、amount='4040.000000 元'、比较额度 5000。
⑨ InspectionMeasurementReview.tsx：摘要「检验批次 JY-2026-REVIEW-01 / 检验物料 6063 铝棒 / 2 件待复核」。
⑩ PurchaseArrivalDifferenceWorkspace.tsx：摘要「采购单 CG-2026-021 / 华源材料 / 物料 6063 铝棒」。
注：TaskFilterRecoveryWorkspace.tsx 的 JY-2026-036 只在 Q68 说明注释里，不上屏，不动；InterfaceStates.tsx 已无该串。
做法：逐页把上述值改成与真库口径一致的中性指代（如「未取得」「待核」）或去掉该字段，必要时保留 6063 作为合金牌号但不加数量与客户；每页改完立刻 render_click 点测；最后统一全量 smoke。 | — |
| Q84 | 未分组 | done | /page/futures-book 期货账本是整套硬编码流水（BASE 3 条 + TRADES 7 条：AL2612/AL2701、32 手、¥21,240~21,980、手续费、11-20 结算价恒定 21,860），真库 commodity_trade 只有 1 条 LEGACY_DEFAULT 占位（0 手 0 价 draft）、trade_settlement 0、settlement_allocation 0 | 【2026-12-11 更正】原卡把三页都写成编造金额，复核后两项撤回：
· /page/aluminium-price 的 ¥23,970/23,990 来自真库 cjAlPrice 2,931 行（端点 /api/tnet/page/aluminiumPrice 实测 2026-08-07 平台 2 topPrice=23990 downPrice=23970），不是假数据。
· /page/supplier-comparison 的「南通龙亿电镀设备有限公司 ¥360,000」来自真端点 /api/tnet/supplier-comparison（107 个物料真实报价，电泳生产线 1 套 360,000），供应商在 business_partner 也确有 1 条，不是假数据。
· 只有 /page/futures-book 成立：FuturesBook.tsx 里 BASE(3 条)+TRADES(7 条) 是写死的期货流水，页面还按写死的 11-20 结算价算浮动、按 8% 估保证金、写死「10 月开 32 平 10 = 22」的结转故事。
真库：commodity_trade 1 条且是 LEGACY_DEFAULT（0 手/0 价/draft）、有效成交 0；trade_settlement 0；settlement_allocation 0 —— 期货账本没有可接的真成交。
做法（下一步唯一动作）：a) 建 page/futures-book-reality（commodity_trade 有效行 + 三张结算表计数 + available:false + reason）；b) 页面删 BASE/TRADES，改读端点；无成交时摘要显示「未取得」、台账与流水表给空态行、aside 用空对象兜底、去掉「按 11 月 20 日结算价」与「10 月开 32 平 10」这类写死故事；c) 点测 + verify_q84 + 全量 smoke。 | — |
| Q85 | 未分组 | done | /page/master-imports 的审计表说明是替换残句「待导入法人两行是（示例已移除） / 分公司A），不是真库中的法人。」（括号未闭合），同页 MIMP_TODO 5 条带 DR-2026-211~215 假编号与「2 个法人单元」「100 千克 / 2,600.00 元」等假数量金额 | 已调研（2026-12-11 07:3x，证据：/tmp/q77-smoke/master-imports.txt + masterImportsVisual/MasterImportsWorkspace.tsx:17,21）：
① 第 17 行 `<p>本页审计表里的「待导入法人」两行是（示例已移除） / 分公司A），不是真库中的法人。</p>` —— 括号未闭合、句子断裂；
② 第 21 行 MIMP_TODO 5 条：no='DR-2026-211'~'DR-2026-215'，amount 分别 '2 个法人单元' / '1 个法人主体' / '1 个场地' / '100 千克 / 2,600.00 元' / 退役条；
③ 该页已接 1 次 fetch，real.legalEntities / partners / employees / labelTemplates 等真口径已在显示，只有待办表是硬编码。
注：/page/production-remainder 的「（示例已移除）」那行不在本卡，已并入 Q86（同一页整页重做）。
做法：a) 第 17 行改成完整句（真库法人主体只有 1 个，本页审计表不列具体法人）；b) MIMP_TODO 的 no 置空、假数量金额改「待核」，保留 name/note/owner/status；c) 点测 + verify_q85 + 全量 smoke。 | — |
| Q86 | 未分组 | done | /page/production-remainder 整页是合成 fixture（remainderFixtures.ts 48 行，注释自称 Independent named synthetic PLN-04 sources）：苏芮/方衡/周谨三个假人名、CG-60挤压工序、原计划100支、关闭10支、DRILL-* 编号，页头还把「（示例已移除）」当业务标签上屏；页面 0 次 fetch；真库 schedule_assignment/change/closure/action_snapshot/candidate 全 0 | 已调研（2026-12-11 07:3x，证据：remainderFixtures.ts + 真库 count）：
① 该页 0 次 fetch，数据全部来自 productionRemainderVisual/remainderFixtures.ts（48 行）：roles=[['planner','苏芮 · 计划编制岗'],['executor','方衡 · 排程执行岗'],['manager','周谨 · 余量责任岗']]；defs 里「关闭原余量中的10支」；fixture 里 plan='100'、label='CG-60挤压工序 · 原派工'、全部 DRILL-* 编号、NOW='2026-10-26'。
② 真库：schedule_assignment 0、schedule_change 0、schedule_closure 0、schedule_action_snapshot 0、schedule_candidate_assignment 0、schedule_booking_disposition 0 —— 没有任何已派工作业，也就没有余量可处理。
做法：a) 建 page/production-remainder-reality（六张排程表计数 + 可用于余量的生产单数 + available:false + reason）；b) 页面改读端点：无数据时列表空态、对象区显示「未取得」、五步口径说明保留（那是流程文字不是数据）；c) 删 remainderFixtures.ts 的假人名/假单/假数量，保留 commands/labels 等纯文案常量；d) 点测 + verify_q86 + 全量 smoke。 | — |
| Q87 | 未分组 | done | /page/master-imports 的 fixtures.json（943 行、synthetic:true、DRILL-* 203 处）仍是整套合成主资料包：法人/场地名称被批量替换成「（示例已移除）」（22 处，部分还带双括号「（示例已移除））」），期初批次 DRILL-ADM02-OPENING-PREVIEW 写死 100 千克与 2026-10-25 截点；点开「查看原记录和技术标识」会展开这整套假原件 | 已调研（2026-12-11 07:4x，证据：masterImportsVisual/fixtures.json + MasterImportsWorkspace.tsx 的 Original 调用）：
① fixtures.json 943 行，顶层 key：synthetic/tenant/actor/approver/effectiveAt/day/reason/scope/policy/evidence/sourceRead/masters/bindings/importTemplate/csv/importWHOLE/importUNITS/opening/retirement；synthetic=true；DRILL-* 共 203 处；「示例已移除」22 处（其中若干写成「（示例已移除））」，是上一轮批量替换留下的双括号）。
② opening 写死 DRILL-ADM02-OPENING-PREVIEW v4、asOf 2026-10-25T23:59:59+08:00、rows[0].quantity='100'；importWHOLE/importUNITS 各带 DRILL-ADM02-WHOLE-ROOT1-* 批次与摘要。
③ 页面通过 `<Original value={{current:formal,selectedDraft:draft,sourceEvidence:F.evidence,policyRevisionId:F.policy}}/>` 与 `<Original value={{batch:F.opening,binding:F.bindings.opening,read:F.sourceRead}}/>` 两处展开它 —— 默认折叠不上屏（Q85 的 absent 已通过），但点开即见。
做法：a) 判断真库能否给等价原件（legal_entity 1 / site 1 / import template 0 / opening batch 无表）；b) 大概率整包下线：fixtures 改空壳（保留 key 结构）、Original 面板显示「真库没有对应原件」；c) 同页 ImportPreviewBasis.tsx（0 次 fetch）一并核；d) 点测展开面板 + verify + 全量 smoke。 | Q85 |
| Q88 | 未分组 | done | /page/document-revision-draft 的「我的修订待办」是 3 条硬编码（DOC-2026-008 挤压作业指导书 / DOC-2026-012 来料检验记录模板 / DOC-2026-021 设备点检异常处置流程，含假人名吴敏·郑昊、假版本 V2/V1/V4），初始草稿也写死「补充交班检查要求」；探针：真库 document 仅 2 行（1 行 LEGACY_DEFAULT + 1 行 code/title 均为 2023050001 的 draft）、document_revision 1 行，EMP-/DOC-/SB- 前缀在真库全部 0 命中 | 调研完成（2026-12-11 09:3x，源码 + 真库探针）：
① DocumentRevisionDraft.tsx:6-10 revisionTodos 三条写死；:15 drafts 初始值写死 title='补充交班检查要求'；:27 例外说明写死「DOC-2026-008 的 V2 仍是当前生效版本」。
② 真库探针：document 2 行（LEGACY_DEFAULT_document + 2023050001，title 与 code 相同，status=draft）、document_revision 1 行；document 表字段 code/title/document_kind/department_id/visibility/status 齐全。
③ 同族还有一批同类页（KB-2026-021 知识库、BF-2026-014 设备故障、EMP-2026-024 人员、IMP-2026-0442 导入、SB-2026-701 设备、WX-2026-801 维修、DEL-2026-501 结算、TR-1022 改进案例），共 276 个编号；本卡先做文档修订页作样板，其余逐页另立。
做法：a) 建 page/document-revision-reality（document 列表排除 LEGACY_DEFAULT + revision 计数 + available + reason）；b) 页面 revisionTodos 改 state 从端点读（no=code、name=title 或「标题未填」、status=document.status、版本「未取得」、责任人「未指定」），drafts 初始 {}；c) 例外说明去掉具体编号；d) 点测 + verify + 全量 smoke。 | — |
| Q89 | 未分组 | done | 知识库族三页「待办/范围」是硬编码 KB-2026-018/021/023（/page/knowledge-article-draft、/page/wiki-draft、/page/knowledge-scope 各 4 处），真库 kb_article 0 行、kb_article_revision 0 行 —— 没有任何知识库文章，页面应走空态并说明 | 调研完成（2026-12-11 09:5x，源码 + 真库探针）：
① KnowledgeArticleDraft.tsx / WikiDraft.tsx / KnowledgeScope.tsx 各含 4 处 KB-2026-0xx；knowledgeWikiVisual/domainKnowledgeBases.ts 还有 WX-2026-801 一处。
② 真库探针：kb_article 0 行、kb_article_revision 0 行；表字段 id/version/status/code/title/kind/owner_role_id/current_revision_id 齐全，只是没数据。
③ 同族知识维度页 /page/knowledge 的 KnowledgeWikiWorkspace 也要核（approvalBindings / KnowledgeReadingBasis 是否硬编码）。
做法：a) 建 page/knowledge-reality（kb_article 计数 + 列表 + available + reason）；b) 三页待办列表改读端点，空态显示「真库没有知识库文章（kb_article 0 行）」；c) 清掉 KB-2026 编号与假作者；d) 点测三页 + verify + 全量 smoke。 | Q88 |
| Q90 | 未分组 | done | /page/equipment-maintenance 整页 8 条编造维修工单（WX-2026-801~808、李师傅/周工/陈工/赵工/张师傅、停机 4.5h、2026-10-26 时点、HOLD-2026-SAFETY-08、LL-2026-100 领料、SB-2026-008 v4 / GC-2026-001 v3 / RL-2026-008 v9）：maintenanceModel.ts 211 行全部由 make() 合成；探针真库 maintenance_order 仅 1 行 LEGACY_DEFAULT（open）、equipment_maintenance_event/control/completion/assignment/downtime/operation 全 0、mold_maintenance 0、maintenance_part 0，而 equipment 有 102 台真设备 | 调研完成（2026-12-11 11:2x，源码 + 真库探针 + 344 份正文）：\n① maintenanceModel.ts:3 roles 四个人名；:5 tasks 八条 WX-2026-801~808；:17-20 make() 给每条填 description/failureCode/reportedAt=2026-10-26T09:10+08:00/停机/measures/partQuantity=40/holder=100/hold=HOLD-2026-SAFETY-08；:3 还有 OFFER-2026-NEW / ASSIGN-2026-OLD / PUSE-2026-WRONG-10 / ORD-2026-* / DRAFT-2026-REPAIR-*。\n② Workspace:20 maintTodoMeta 写死停机 4.5 h / 在手 40 kg / 已领 100 kg / 维修员 周敏 / 仓储 林安；:105 写死经营日 2026-10-26；:123 写死 LL-2026-100 / 原保管点B / 张师傅；:127 Notices 写 WX-2026-801/807/805；:130 写 SB-2026-008 v4 / GC-2026-001 v3 / RL-2026-008 v9。\n③ 真库实测：maintenance_order 1 行 = LEGACY_DEFAULT_maintenance_order（status=open，equipment_id 挂 1 台真设备）；equipment_maintenance_event/control/completion/assignment=0、equipment_downtime=0、equipment_operation=0、mold_maintenance=0、maintenance_part=0；equipment=102 台（code 001/002/1001…，kind=press，status=active）。\n做法：a) 建 page/equipment-maintenance-reality（八表计数 + maintenance_order 有效行 + equipment 真清单 + available + reason）；b) maintenanceModel 的 tasks 清空、initialMaintenanceState 返回空 cases、current() 给 EMPTY_CASE 兜底（保留 route/actions/issue 等流程逻辑，不动状态机）；c) Workspace 的摘要/队列/焦点区/Notices/来源面板全部改「未取得」或真数，加 MaintRealNote 显示 102 台真设备；d) 动作按钮一律阻断（无来源可读）；e) 点测 + verify + 全量 smoke。\n纪律：五步流程说明与页面结构不动；合成案例一律下线。 | — |
| Q91 | 未分组 | done | /page/equipment 设备能力与预防维护准备整页 6 条编造任务（SB-2026-701~706、时效炉、6 料框位、2026-10-27 08:00—16:00 窗口、林工/周工/王工/陈工/周敏/林安、ZH-2026-008 限制、ZZ-2026-004/ZC-2026-002/TY-2026-012 原件）：探针真库 production_resource 0、resource_capacity_revision 0、resource_calendar_revision 0、resource_capacity_pool 0、resource_live_hold 0、resource_actual_state 0、equipment_qualification_control 0、equipment_commissioning 0、equipment_acceptance 0，而 equipment 有 101 台真设备（code 001/002/1001…、kind 全 press、status 全 active、capacity_per_hour 全 NULL） | 调研完成（2026-12-11 12:1x，源码 + 真库探针）：\n① equipmentCareModel.ts:3 tasks 六条 SB-2026-701~706；:4 roles 林工/周工/王工；:9-11 makeTask 逐条填 name='时效炉'、capacity/workCapacity='6'、holdCapacity='2'、from/until=2026-10-27T08:00~16:00+08:00、actualAt=2026-10-26T13:00、poolName='料框容量池'、activeHold='ZH-2026-008'、baseline id EQ-2026-70x / DEF-2026-04、resource ZR-2026-70x、unknown key RC-2026-706。\n② Workspace:19 careTodoMeta 写死「设备台账 102 台」「限制 1 项」「设备主管 陈工」「设备岗 周敏」「计划岗 林安」；:120 摘要、:121 设备与日历表、:124 「6 项」、:131 「所属工厂：一厂 · 所属部门：热处理部」、:135 「crew陈工」「TY-2026-012」、:141 Notices「SB-2026-701」、:152 「ZZ-2026-004、ZC-2026-002」。\n③ 真库：production_resource 0 / resource_capacity_revision 0 / resource_calendar_revision 0 / resource_capacity_pool 0 / resource_live_hold 0 / resource_actual_state 0 / equipment_qualification_control 0 / equipment_qualification_event 0 / equipment_commissioning 0 / equipment_acceptance 0；equipment 101（capacity_per_hour 全 NULL、name=code）。\n做法：a) 建 page/equipment-care-reality（七表计数 + equipment 真清单 + available + reason）；b) model 的 tasks 清空、roles 去人名、删 makeTask、initialEquipmentCareState 返回空 cases、加 EMPTY_CASE + currentCase 兜底、issue() 首行阻断、内部 id 前缀中性化；c) Workspace 摘要/日历表/队列/工程信息全部改真数或未取得，新增 CareRealNote 显示 101 台设备；d) 点测六个页签 + verify + 全量 smoke。\n纪律：页面结构与五步流程说明不动。 | Q90 |
| Q92 | 未分组 | done | 设备故障两页（/page/equipment-fault-draft、/page/equipment-fault-journey）各 3 条编造报障单（BF-2026-009/010/011/013/014/015、挤压机 EX-04/EX-01、时效炉 RL-03、生产单 MO-2026-1188 12 t、现场班组长李贵、维修员周敏），表单预填设备与现象，两页均 0 次 fetch；真库 maintenance_order 仅 1 行 LEGACY 占位、equipment 101 台真设备（code 001/002/1001…，无 EX-04/RL-03） | 调研完成（2026-12-11 13:2x，源码 + 真库探针 + 正文）：\n① EquipmentFaultDraft.tsx:6-10 mine 三条（BF-2026-014/013/010，挤压机 EX-04、时效炉 RL-03、李贵、周敏、MO-2026-1188、停机 2.5h）；:14-20 form 预填 device='挤压机 EX-04（EQ-2026-004）'、at=2026-11-14T06:55、detail 等；:22 draftNo='BF-2026-015'；:52 设备下拉四个编造选项；:91 'MO-2026-1188 挂起'；:100 'BF-2026-013 与 BF-2026-011'。\n② EquipmentFaultJourney.tsx:6-10 faults 三条（BF-2026-014/011/009）；:26 active='bf014'；:27 notes 预填 06:55 观察；:33 meta '挤压机 EX-04（EQ-2026-004）/ 李贵 / BF-2026-014'；:36-41 summary 写死 1 单/1 单/1 张 MO-2026-1188 12 t/1 台 RL-03。\n③ 真库：maintenance_order 1 行 = LEGACY_DEFAULT；equipment 101 台（001/002/1001/JD01/XD-02…，kind 全 press），无 EX-04/EX-01/RL-03/CNC-07。\n做法：a) 复用 GET page/equipment-maintenance-reality（已含 orders + equipments + available）；b) 两页把静态数组改 useState+useEffect 读端点，orders 为空 → 队列空态「真库 0 条报障单」，设备下拉改用真设备 code；c) 表单初始值清空、draftNo 改「未编号」、summary 改真数（0 单 / 101 台设备）；d) Notices 去具体单号；e) 点测两页 + verify + 全量 smoke。\n纪律：页面结构与四阶段流程说明（stages 是流程定义不是数据）不动。 | Q90 |
| Q93 | 未分组 | done | 设备维修族最后两页：/page/equipment-repair（WX-2026-038/036/041、挤压机 EX-02/03/01、复验员赵岩/维修员周敏/陈磊、停机 17.8h、MO-2026-1187、SP-2026-0431、复验值预填 4.2/6℃）与 /page/equipment-task-route（待办表 SB-2026-701/WX-2026-038/DL-2026-1005/TC-2026-044、周敏/赵岩/赵工/吴敏、产能 800kg/h·12 料框位）均 0 次 fetch；真库 maintenance_order 仅 1 行 LEGACY 占位、equipment 101 台真设备（无 EX-0x） | 调研完成（2026-12-11 14:2x，源码 + 真库探针 + 正文）：\n① EquipmentRepair.tsx:6-10 queue 三条（WX-2026-038/036/041、EX-02/03/01、停机 17.8h/5.5h、赵岩/周敏）；:28-40 表单预填 heatUp=4.2、deltaT=6、remark 含 IR-2026-07；:76 meta「复验员 赵岩」；:88-93 Facts 写死「挤压机 EX-02 · 二车间 3 号位」「SP-2026-0431 × 2」「维修员 陈磊 / 复验员 赵岩」；:100-104 summary 写死已完修/17.8h/MO-2026-1187；:126-130 Notices 带 WX-2026-038/036、EX-05、42CrMo。\n② EquipmentTaskRoute.tsx:14-19 routeTodos 四条（SB-2026-701 产能 800 kg/h · 容量 12 料框位 · 设备岗周敏；WX-2026-038 复验员赵岩；DL-2026-1005 计量复核赵工；TC-2026-044 终端运维吴敏），全表上屏。\n③ maintenance-journey 与 mold-repair 已在 Q68 修过（正文 grep 假值 = 0），本轮不动。\n④ 真库：maintenance_order 1 行 LEGACY；equipment 101 台（001/002/1001/JD01/XD-02…，无 EX-01/02/03/05）；mold 已在前卡处理。\n做法：a) 复用 GET page/equipment-maintenance-reality；b) equipment-repair：queue 改读端点（空）、表单清空、Facts/summary 改「未取得」、无工单时 conclusion 固定「无法判定 · 真库没有待复验工单」、Notices 去编号；c) equipment-task-route：routeTodos 改读端点 maps（空）+ 表下说明真库设备台数与维修工单数，四步工作入口（导航）保留；d) 点测两页 + verify + 全量 smoke。 | Q92 |
| Q94 | 未分组 | done | 人事两页编造员工与草算编号：/page/personnel-change（当前任职 ZY-2026-0098 / 张明 RY-2026-016 / 检验员 / 质量一班 / 人事专员林薇，草稿编号 ZY-2026-0126，表单预填质检员·质量二班）、/page/payroll-sources（员工 李明 · EMP-2026-024 · 挤压班组、草算编号 GZ-2026-0132、草算期间 2026 年 11 月）；真库 employee 4,030 行（真名真编号，如 140101001 刘海峰）、employment_assignment 1,039 行、employment_contract 115 行、position 80、department 46 —— 有真数据但页面用编造 EMP-/ZY-/RY- 编号 | 调研完成（2026-12-11 14:5x，源码 + 真库探针 + 正文）：\n① PersonnelChange.tsx:6 currentAssignment={code:'ZY-2026-0098',employee:'张明 · RY-2026-016',position:'检验员',team:'质量一班',period:'2025 年 3 月 1 日至今',owner:'人事专员 · 林薇'}；:15 表单预填 position='质检员'、team='质量二班'；预览区写死「草稿编号：ZY-2026-0126」「ZY-2026-0126 · 变更草稿预览」「责任岗：人事专员 · 林薇」。\n② PayrollSources.tsx 第 31 行起 summary 写死「员工 李明 · EMP-2026-024 / 挤压班组」「草算期间 2026 年 11 月」「草算编号 GZ-2026-0132」（Q68 已把金额类改未取得，员工与编号残留）。\n③ 真库：employee 4,030（code 140101001 刘海峰 / 140201002 肖大柱 / 140201003 庞聚亚，status active/left）；employment_assignment 1,039（employee_id/department_id/valid_from/valid_to/position_id/assignment_kind）；employment_contract 115（contract_no/starts_on/ends_on/status）；position 80、department 46；employment_contract_renewal 0、operator_qualification 0；payroll_run/payroll_line 各 1 行 LEGACY。\n做法：a) 建 page/people-reality（employee 总数/在册/离职 + assignment/contract/position/department 计数 + 最近 10 条真任职（员工名/编号/部门/起止）+ 最近 10 条真合同（合同号/员工/起止/状态）+ available）；b) personnel-change：当前任职块改读端点第一条真任职（无 → 未取得），表单初始空，草稿编号与责任岗改「未取得」；c) payroll-sources：员工/班组/草算期间/草算编号按端点与 payroll_run 真值显示，无则未取得；d) 点测两页 + verify + 全量 smoke。 | Q93 |
| Q95 | 未分组 | done | /page/people（PeopleQualificationsWorkspace + PersonAttachments）上屏编造人事待办与员工：待办 ZY-2026-0102 / ZG-2026-0118 / HT-2026-0114 / ZY-2026-0126、员工「陈晓 · EMP-2026-018 · 挤压操作员/生产一部」、责任岗「人事专员 · 林薇」；表格数据来自 peopleModel.initial().objects 合成对象；PersonAttachments 3 名编造员工（EMP-2026-018/024/031 陈晓/李明/周敏）+ 9 份编造附件（DOC-ROOT-2026-A、CERT-EMP1-REV2、1.8 MB 等）；真库 employee 4,030 / employment_assignment 1,039 / employment_contract 115 全是真的 | 调研完成（2026-12-11 15:3x，源码 + 真库探针 + 正文）：\n① PeopleQualificationsWorkspace.tsx:25 reviewData=initial().objects（peopleModel 合成对象），reviewPeople 来自它；:30 flow 视图待办四条写死（ZY-2026-0102 当前任职 陈晓 EMP-2026-018 挤压操作员/生产一部 2026-06-01 至今 责任岗 人事专员林薇；ZG-2026-0118 待复核 挤压设备操作培训 L2；HT-2026-0114 待续签 合同期 2027-01-01~12-31；ZY-2026-0126 草稿未提交 张明 RY-2026-016）；表格列 员工编号/员工/部门/岗位/资格，部门用 reviewData.department 查名，岗位与资格已是「待核对」。\n② PersonAttachments.tsx:14-29 PEOPLE 三名编造员工（EMP-2026-018 陈晓 / EMP-2026-024 李明 / EMP-2026-031 周敏）+ FILES 九份编造附件（DOC-ROOT-2026-A/B、DOC-ID-EMP1/2、CERT-EMP1-REV2、CERT-FK-EMP1-V1、CERT-EMP3-L1、1.8 MB/420 KB 等，经办人全部「人事 林薇」）。\n③ 真库：employee 4,030（真编号真名）、employment_assignment 1,039、employment_contract 115（contract_no/starts_on/ends_on/status/document_id）、operator_qualification 0、employment_contract_renewal 0 → 合同是真原件，证件与证书类附件无对应表。\n做法：a) 复用 GET page/people-reality（已有 employees/assignments/contracts）；b) PeopleQualificationsWorkspace：reviewData 改为端点员工映射（department 留空 → 单元格显示「待核对」），待办四条改由 assignments[0..1] 与 contracts[0..1] 派生、无源显示未取得；c) PersonAttachments：PEOPLE 改端点员工，FILES 改端点合同（kind=合同、name=合同号、from=startsOn、to=endsOn），证件/证书类改空态说明「真库没有该员工证件与证书原件」；d) 点测两处 + verify + 全量 smoke。\n纪律：页面结构与表格列不动，只换数据源。 | Q94 |

## 停滞

- 无

## 最近事件

- 2026-12-11T14:42:41 · Q94 · add
- 2026-12-11T14:42:41 · Q94 · start
- 2026-12-11T15:05:07 · Q94 · update
- 2026-12-11T15:25:28 · Q94 · check · pass=True
- 2026-12-11T15:25:30 · Q94 · close
- 2026-12-11T15:25:54 · Q95 · add
- 2026-12-11T15:25:54 · Q95 · start
- 2026-12-11T15:53:33 · Q95 · update
- 2026-12-11T16:14:16 · Q95 · check · pass=True
- 2026-12-11T16:14:18 · Q95 · close
