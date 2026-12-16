task: N68
# ADM-01 企业服务与模型额度 研究报告

- 检查项：N68（菜单20 · 来源：§7.1 菜单20·企业服务与模型额度）
- 左侧菜单：菜单20 · 企业服务与模型额度（路由：`customer-service` → `/page/customer-service`，组件 `customerServiceVisual/CustomerServiceWorkspace.tsx`）
- 页段：ADM-01 ｜ 顶部业务链归属：platform（大纲口径：无域内步骤、按业务链节点 ADM-01 段检查）
- 前置节点 / 后置节点：看板依赖前序 N67（菜单19 任务消息）；菜单后置 N69 补登 BUY-04 废铝换棒与委外差异结算交接（无页签入口）
- 检查日期：2026-12-15
- 形态预判（开工备案）：偏「看板/统计型 + 办理/表单意向型混合」（客户服务三页面族：我的企业服务 / 升级需求与确认 / 我的模型额度；含合同/交付/维护/模块/费用/报价/额度/用量/充值记录，操作仅为本地意向）；只读探针清单：① `/page/customer-service` 路由与组件、`useCustomerServiceSummary` 实际请求与语义；② `serviceFixtures.ts` / `serviceModel.ts` 本地样本（合同/服务期/AI 账户/用量/充值/意向动作）；③ `customer-service-summary` 与 `customerService/overview` 端点实返；④ 库表：`information_schema` 查 service/quota/subscription/recharge/usage/ai_*/return_* 表行数、`records_data` 相关 kind；⑤ 相邻端点 `ai/review` 使用的 `ai_quota`/`ai_usage` 行是否真业务。成本：1 张卡、一次只读探查、1 份报告（约 10 分钟只读，不改码不写库）。
- 用户口径备案（2026-12-15 用户指令）：页面「四类费用，分别看清」涉及的费用金额，**本报告与方案一律写「待定」**，不引用本地夹具里的具体数字，也不当作已确认收费口径。

## 0. 形态判定
- 形态：看板/统计型 + 办理/表单意向型混合（客户服务控制台：只读展示合同/交付/维护/模块/AI 额度/用量/交易，意向动作只存本页会话）
- 判断依据：页面按 3 个族分页签——「我的企业服务」看合同/交付阶段/维护期间/已购模块/四类费用；「升级需求与确认」看需求表单/报价第 2 版与第 3 版/交付原项目/意向；「我的模型额度」看网关/直连账户、余额截至、已确认/估算/未知用量、充值/退款原单、办理备注；页面自述「业务资料 · 无外部办理」「本地意向不向外提交」，没有真实跨岗审批或单据流转，属于「只读看板 + 本地意向」的混合形态。

## ① 有没有数据表/数据
- 结论：**本页业务数据无真源** —— public 无企业服务合同/交付/维护/升级报价/模型额度账户/充值表；`return_*` 7 张表全 0（售后与退回非本页主题）；`ai_quota` **1 行**、`ai_usage` **1 行**（均为 AI 审查计费用的探针/初始化行，非本页额度业务）；`ai_*` 其余 25 张表全 0；`records_data` 无 `customerService`/`modelQuota`/`subscription`/`recharge`/`returnAuth` kind；老库只有 `thjlml`/`thjlnr` 各 1 行 schema 探针（退货未迁移），且那是售后不是本页服务额度。真实可读的只有 `sales_order` 31,734（可售后底数，不属于企业服务）。
- 实查证据：E1、E2、E3（见 `## 证据`）：
  - `GET /api/tnet/page/customer-service-summary` 实返：`returnAuthorizations 0 / returnAuthorizationLines 0 / returnDispositions 0 / salesOrders 31734 / legacyReturnProbe 1 / legacyReturnLineProbe 1`；note「售后与退回一条都没有：return_authorization、return_authorization_line、return_disposition_application 全 0 行；现有退货记录 thjlml / thjlnr 各只有 1 行 schema 探针，退货数据没有迁移过来。可售后底数是真的：销售订单 31,734 张。本页的售后受理、退回授权与处置均为办理流程演练。」
  - 表行数（E2）：`return_authorization 0`、`return_authorization_evidence 0`、`return_authorization_line 0`、`return_disposition_application 0`、`return_disposition_allocation 0`、`return_fulfillment 0`、`return_fulfillment_evidence 0`；`ai_quota 1`、`ai_usage 1`、`ai_review_audit 1`，其余 `ai_*`（ai_action_confirmation / ai_action_draft / ai_answer / ai_citation / ai_run* / ai_session / ai_usage_observation / ai_usage_projection_* / ai_usage_record* / ai_usage_request / ai_evaluation_* / ai_ingestion_receipt / ai_invoice_* 等）全 0；`sales_order` 31,734（租户 1111…）。
  - `ai_quota` 唯一行内容（E2）：`tenant_id 1111…, limit_tokens 200000, period_start 2026-12-13 00:48:07+08`——来自 `ai-review.page.ts` 的配额/计费机制（`POST ai/review` 会写 `ai_usage`，超限 429），不是本页「客户模型账户余额」；`ai_usage` 唯一行 `event_id=probe-sb-1, model=deepseek-flash, input 1511 / output 5250 / total 6761, occurred_at 2026-12-14`，event_id 自证为 probe 探针。
  - `records_data` 按 `customerService` / `modelQuota` / `subscription` / `recharge` / `returnAuth` ilike 均 0 行；`legacy.schema.thjlml 1`、`legacy.schema.thjlnr 1`（schema 探针）。

## ② 页面是否符合该形态
- 页面实际调用的端点：**唯一真实请求** `useCustomerServiceSummary()` → `GET /api/tnet/page/customer-service-summary`（`shared/useTodaySummaries.ts` L69-83，`describeCustomerService` 拼出「退回授权 0 张、授权明细 0 行、退回处置 0 条 —— 合计 0 条售后记录；现有退货记录只有 1/1 行探针（未迁移）；可售后订单 31,734 张」），`CsRealSummary` 渲染成页头「现有数据售后与退回口径」并附「本页的售后受理、退回授权与处置在现有数据均无记录，本页不展示此类条目」。
- 是否符合：**不符合（有端面错位 + 主区真无源）**：
  - **语义错位**：页面标题/内容是企业服务与模型额度（我的企业服务 / 升级需求与确认 / 我的模型额度），实际接的摘要端点是 `customer-service-summary`，其服务端实现（`domain-summaries.page.ts` L14 注释即写「售后与退回（CustomerServiceWorkspace，/page/customer-service）」）查的是 `return_authorization*`、`return_disposition_application`、`sales_order`、`legacy.schema.thjlml/thjlnr` —— 全是**售后/退回**口径，与页头「企业服务与模型额度」不副：真正该显示的是合同、服务期、交付、模块、AI 额度，而这些都是 0 真源。
  - **主区全本地**：`serviceFixtures.ts` 本地常量提供 `SERVICES`（pending/expired 两套合同/交付/维护/模块）、`MODULES` 4 项、`QUOTES` 第 2/3 版、`DELIVERIES` 两套、`ACCOUNTS` 5 套（normal/zero/direct/stale/revoked 余额与状态）、`USAGE` 4 条（final/estimate/unknown）、`TRANSACTIONS` 3 条（confirmed/refunded/unknown）、`ACTORS` 4 个身份（manager/contact/employee/revoked）、`UNKNOWN_POLICY` 7 条；`serviceModel.ts` 的 `initialState` 用 `useWorkspaceState('OPS-customer-service-v1')`，`localAction` 只处理 `saveDemand` / `quoteIntent` / `acceptanceIntent` / `saveRechargeNote` 四个本地意向（状态写「仅草稿，未提交服务商」「本地意向，未形成商业确认回执」「本地办理备注，不是充值意图单或支付请求」），无网络写请求；页面注释自述「OPS专项候选，不代表正式服务已接入；本地意向不向外提交」。
  - **四类费用（按用户 2026-12-15 指令写待定）**：页面 Panel「四类费用，分别看清」分四类——一次安装 / 实施（金额：**待定**；本地常量 `COMMERCIAL.installation` 只作原位对照，不引用具体数值）、第二年起维护（金额：**待定**；`COMMERCIAL.laterMaintenance`）、功能升级（**按功能范围评估 / 金额待定**，报价版本为本地 `QUOTE-DRILL-2/3` 合成）、AI 模型额度（**客户自行订阅 / 充值，金额待定**，与安装/维护/升级分开）。四类费用均无真源，页面 top note 写「以下安装和年度维护金额是用户已确认的算法」与现状不符（无合同/无收费依据），本次报告不把任何本地金额当已确认口径。
  - **未接的相关真端点**：`GET /api/tnet/page/customerService/overview`（`hr-design.page.ts` L813）实返 `total 20 / online 20 / avgResponseMinutes 0 / avgSatisfaction 0 / items 20 条客户维保条目`（如 CS-XT 苏州讯廷、CS-36 昆山赛普利、CS-17 丹阳市国美汽配，monthlyTickets 9/82/8…）—— 是「客户服务绩效」维度，非合同/额度，且本页未调用；`ai/review` 的 `ai_quota`/`ai_usage` 行是另一端点（AI 审查）的配额计费，本页未读。
- 若「无数据」：为什么没数据（链路）：
  1. 页面 → 只调 `customer-service-summary`（售后与退回口径）拿 0/0/0 + 销售订单 31,734；
  2. 服务端 → 无企业服务/模型额度相关端点（除 `customerService/overview` 20 条客户维保条目、`ai/review` 计费）；
  3. 新库 → 无服务合同/交付/维护/报价/模型账户/充值表；`return_*` 7 表全 0；`ai_quota 1`/`ai_usage 1` 是探针/初始化行；
  4. 老库 → 无服务/额度 kind，只有 `thjlml`/`thjlnr` 1/1 schema 探针（退货未迁移）；
  5. 结论：**客户服务与模型额度业务一次都没发生过**：页面主区三族全本地合成，本地意向不落库；页头接的却是「售后与退回」的 0 口径 —— 语义错位。

## ③ 前序→本节点状态衔接
- 上一节点：看板依赖 N67 任务消息（`/page/messages`，菜单19，已关闭）；大纲定位本卡属 platform 链 ADM-01 段（无域内步骤）。
- 上一节点结束态（状态字段/关联 id）：N67 聚合待办 4 条（报工差异 1,621 / 仓储 13,092 / 收付款 1,601 / 物料待批 11，合计 16,325），无消息/通知表；N66 跨岗协同无协作表、`page/collaboration` total 0；更早 N59 终端治理 `business_notice` 0；N68 与这些节点**无数据衔接**：本页 `useWorkspaceState('OPS-customer-service-v1')` 不读任何前序任务/交接/消息；`CsRealSummary` 的 31,734 销售订单是销售域底数（可售后订单），非服务/额度。
- 本节点能否读到：**能读到** 售后与退回 0/0/0 + 可售后销售订单 31,734 + 退货 schema 探针 1/1（错位口径）；`customerService/overview` 20 条客户维保条目（未接）；`ai_quota` 1 行（limit_tokens 200000 探针）与 `ai_usage` 1 行（probe-sb-1）；**读不到**任何企业服务合同、服务期、交付验收、维护费、升级报价、已购模块、模型额度账户/余额、用量账单、充值/退款原单。证据 E1/E2/E3。

## ④ 本节点→后节点结束态
- 下一节点：菜单后置 N69 补登 BUY-04 废铝换棒与委外差异结算交接（无页签入口）；本卡是菜单20 唯一卡（菜单20 共 1 卡）。
- 本节点办完应产出的可移交状态：企业服务合同原件/版本与服务期（安装/首年/后续维护）、交付验收原件、已购模块清单与员工权限分离、四类费用口径与报价版本（升级报价须版本化、限时）、AI 模型账户归属/余额快照（带 asOf 与 authority）/用量账单（final/estimate/unknown 三态分开）/充值到账与退款原单、本地意向转正式申请的回执；若沿用 `ai_quota`/`ai_usage`，须先定它们与客户模型账户的对账关系。
- 现在是否有可读结束态：**无**——服务合同/交付/模块/报价/额度/用量/充值表均不存在或 0 行；`ai_quota` 1 行与 `ai_usage` 1 行是探针/初始化，不是本页业务记录；`customerService/overview` 20 条是客户维保绩效，不是合同/额度；页面 `intents`/`drafts` 只在浏览器会话。证据 E1/E2/E3。

## ⑤ 定性 + 方案
- 定性：**有端面错位（页头摘要取的是「售后与退回」口径，与页名/三族内容不符）+ 主区真无源（合同/服务期/交付/模块/升级报价/模型额度/用量/充值全本地合成）**
- 方案：
  1. **修正页头语义与取数**（作用：不再拿售后/退回 0 口径冒充企业服务口径）：`CsRealSummary` 不应继续用 `customer-service-summary`（售后与退回）；要么改为显示本页真实缺源说明（「企业服务合同/交付/模型额度无源，售后与退回另页或另卡」），要么新建/改接企业服务摘要端点（查合同/服务期/交付/额度表，当前 0 → 如实 0）。成本 0.3 人日；验证：页头字段不再出现「退回授权/授权明细/退回处置」。
  2. **四类费用金额按用户指令写「待定」**：页面 Panel「四类费用，分别看清」中一次安装/实施、第二年起维护的金额，按 2026-12-15 用户指令统一写「待定」，不引用本地 `COMMERCIAL.installation` / `COMMERCIAL.laterMaintenance` 具体数值；功能升级写「按功能范围评估（金额待定）」；AI 模型额度写「客户自行订阅/充值（金额待定）」；删除「用户已确认的算法」这类与真源不符的措辞，改为「金额与口径待业务确认」。成本 0.2 人日；验证：页面四类费用四项金额均为「待定」。
  3. **清理本地合成合同/额度样本或标注样张**：`SERVICES`（pending/expired 合同/交付/维护）、`MODULES` 4、`QUOTES` 2 版、`DELIVERIES` 2 套、`ACCOUNTS` 5 套、`USAGE` 4、`TRANSACTIONS` 3 全是 `serviceFixtures.ts` 本地常量（含合成合同号/报价号/余额/流水），无真源；按纪律 B 类无数据时只保留空态/说明与骨架，不把合成合同、合成报价、合成额度当记录展示；若要保留作界面样张，须注明「样张」并隔离。成本 0.5 人日。
  4. **真源由业务给**：合同/服务期/交付/模块/升级报价/模型额度账户（归属、余额截至、权威账本）/用量账单（final/estimate/unknown 分开）/充值退款原单——库内均无对应表（`return_*` 7 表 0、`ai_*` 仅 2 行探针）；需业务明确是否新建 `service_contract`/`model_quota_account`/`model_usage_bill`/`recharge_record` 等表或复用 `records_data` 新 kind；`ai_quota`（limit_tokens 200000）/`ai_usage`（probe-sb-1）是否只是 AI 审查计费探针、客户额度另行建账。成本 2–3 人日（口径+建表，另立卡）。
  5. **写端点与本地意向**：`saveDemand`（需求草稿）/`quoteIntent`（报价确认意向）/`acceptanceIntent`（验收意向）/`saveRechargeNote`（充值备注）目前只在本地 reducer；若要真提交，须各建命令端点并带幂等键/版本校验，且明确「意向不等于合同、不收款、不续费、不充值」；`/api/tnet/page/customerService/overview`（20 条客户维保绩效）与本页主题不同，不要拿来充当合同/额度数据。成本 1–2 人日（另立卡）。
  6. **验证**：页头改语义后无售后字段；四类费用四项显示「待定」；无真源时三族为空态/样张；真源建表后 1 条合同/账户能读到；研究阶段只写文档。成本：页头 + 费用待定 + 下架/标注样张 ≈ 1 人日；真源与写端点 ≈ 2–4 人日。
- 待用户决策：**D-75**（已同步登记 `Q0-待用户决策.md`）：① 四类费用金额已按用户 2026-12-15 指令写「待定」，是否还有其他口径（安装/维护/升级/AI 额度的计费基准）由业务另行给出；② 企业服务合同/服务期/交付/模块/升级报价/AI 模型额度/用量/充值的真源由谁提供、用新表还是 `records_data` 新 kind；③ `customer-service-summary`（售后与退回）与页名不副如何处置（本页改语义/把售后退回单独成页）；④ `ai_quota` 1 行（limit_tokens 200000）与 `ai_usage` 1 行（probe-sb-1）是否可作为客户模型额度底数，还是另建客户模型账户；⑤ 本地四个意向是否建写端点；⑥ `customerService/overview` 20 条客户维保绩效归属哪页。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是**。依据：本页涉及「客户授权管理人 / 项目联系人 / 普通业务员工 / 已撤权」四类身份与用途分离（`ACTORS`：contact 不能 confirm/account，employee 看不见企业额度，revoked 全拒；页面明言「服务中心权限、模型凭据与原MES员工权限分开判断，不能从服务页直接取得其他客户、企业账单、数据库或上游密钥」）；三族流程路线均为跨角色协作——「核合同与交付范围 → 服务商核原收款/应收安排 → 有据服务生效」「完整说明需求 → 服务商分类评估与报价 → 客户核准确报价版 → 发布/部署评审 → 实际部署证据 → 客户按原条件验收」「核账户归属 → 核实际充值主体 → 原充值意图与实际办理 → 权威到账/原单待核 → 有据余额与用量 → 异常只对账不重复扣费」；单表无法表达「客户确认意向≠商业确认、报价确认≠部署验收、余额快照≠上游采购余额、本地备注≠充值意图」的多方边界。
- Q2 若需要，协同怎么建模：发起＝客户授权管理人（提交升级需求草稿/确认报价意向/验收意向/充值备注，均带版本与截止）；承接＝服务商（分类评估、报价版本、部署与证据）、客户授权管理人（只核准确报价版并确认）、财务/收款方（原到账与退款原单，权威账本）、网关/模型账户方（余额快照带 `asOf` 与 `authority`，用量按 final/estimate/unknown 分态）；前置＝真实合同原件（版本/金额/收款证据）、交付原件、已购模块与员工 IAM 权限分离、实际报价版本与有效期；时限＝**无真源不编**（本地用固定截点 `CUT`，`UNKNOWN_POLICY` 明列「首年起算事件与时区待确认」「软件许可期限待定」「维护清单与响应约定待定」「AI 充值主体/计价/退款/网关服务费待确认」）；证据＝合同/交付/报价版本与金额（费用金额**待定**）、意向指纹（`sha256` 去重防重复确认）、到账/退款原单、余额快照截至时间、用量账单；关闭＝验收后进入维护归属，维护到期不默认停产、充额不扩大数据读取或业务批准权；取消/流中断不等免费，未知只查原请求不重复扣费。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页是客户服务与模型额度的只读看板+本地意向台（不是待办流转页）；交接＝企业管理人/联系人向服务商提需求与验收、向网关核对余额；消息＝N67 任务消息可提醒「报价待确认」「交付待验收」「余额不足/充值到账未知」，但提醒不代确认/收款/充值；权限边界=`ACTORS` 与 `permission()`/`detailAllowed()` 的用途隔离，与 N55 账号权限链无关联字段（服务权限另判）；本页不写任何业务表。
- Q4 与腾讯 IM 群关系：**可推客户服务群告知**（报价待确认、交付待验收、充值到账/退款待核、余额不足提醒），但商业确认、验收、收款与充值必须留系统回执，群消息不代批准/不发送密钥或账单明细（页面 `looksSecret` 已拦截密钥/连接串）；当前页无 IM 代码，如需推送单独立项。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——看板/办理混合型应有：合同/交付阶段/维护期间/已购模块列表（企业服务族）、升级需求草稿/报价版本（历史与当前）/交付项目列表（升级族）、模型账户/余额快照/用量明细（final/estimate/unknown 分态）/充值到账与退款原单列表（额度族）、四类费用明细（金额待定）。
- 实际是否有数据列表：**无真实列表**——三族列表（模块 4 项、报价 2 版、交付 2 套、账户 5 套、用量 4 条、交易 3 条）全部来自本地 `serviceFixtures.ts` 常量，`useWorkspaceState('OPS-customer-service-v1')` 会话状态；无任何后端返回这些记录；页头真摘要只有一句售后与退回口径（0/0/0，销售订单 31,734，退货探针 1/1）；`customerService/overview` 20 条客户维保未接。
- 列表入口/位置：`CustomerServiceWorkspace` 的 3 个族页签（`我的企业服务` / `升级需求与确认` / `我的模型额度`）+ `.custsvc-panel` 各面板（合同、交付、四类费用、模块、报价、用量、交易）+ `Hint`/`detail` 弹层；`ServiceUI.tsx`。
- 数据来源端点：页面实际调用 `GET /api/tnet/page/customer-service-summary`（售后与退回；经 `useCustomerServiceSummary`）；未接/相邻：`GET /api/tnet/page/customerService/overview`（20 条客户维保，非本页主题）；`POST /api/tnet/ai/review`（读写 `ai_quota`/`ai_usage` 的 AI 审查计费，非本页）；无本页写端点。
- 真实数据探查（E1–E3）：`customer-service-summary` 0/0/0 + salesOrders 31,734 + legacy probes 1/1；`return_*` 7 表全 0、`ai_quota` 1（limit_tokens 200000、period_start 2026-12-13）、`ai_usage` 1（probe-sb-1、deepseek-flash、total_tokens 6761、2026-12-14）、`ai_review_audit` 1、其余 ai_* 25 表全 0；`sales_order` 31,734；`records_data` 无相关 kind；`legacy.schema.thjlml/thjlnr` 各 1。
- 是否有行内点选/详情入口：**有界面入口但对象是本地样本**——3 族切换、`service` 状态切换（pending/expired）、`quote` q2/q3、`delivery` awaiting/ready、`account` normal/zero/direct/stale/revoked 切换、用量筛选、`readOriginal` 查交易原单、四个本地意向按钮；全部读本地 `serviceFixtures` / 写本地 `useWorkspaceState`，无真实对象可查。
- 若「应有而无」或「有端面无数据」：为什么没数据——① 页头接的是售后与退回摘要（`customer-service-summary`），不是企业服务/额度口径；② 合同/服务期/交付/模块/升级报价/模型额度/用量/充值无表、无 kind、无端点（全 0），`ai_quota`/`ai_usage` 仅 1 行探针；③ 主区三族全本地 `serviceFixtures` 合成；④ 四类费用本地金额按用户指令写「待定」；⑤ 本地意向无写端点。缺口方案（只写文档）：① 页头改语义/换真源；② 四类费用改「待定」并去掉「用户已确认算法」措辞；③ 下架或标注本地合成样本；④ 业务定真源表/端点后建写入；⑤ 本地意向是否转正式命令由业务定。

## 证据
```text
$ sed -n '967,972p' client/renderer/src/routes/domains.tsx
  {
    path: '/page/customer-service',
    title: '企业服务与模型额度',
    render: () => <CustomerServiceWorkspace />,
  },
$ grep -n "customer-service" client/renderer/src/components/AppShell.tsx
264:  { path: '/page/customer-service', short: '服务', label: '企业服务与模型额度', group: '汇总与商业' },
$ grep -n "useCustomerServiceSummary\|describeCustomerService" -A12 client/renderer/src/pages/d/shared/useTodaySummaries.tsx
69:export function useCustomerServiceSummary() {
70:  return useSummary<CustomerServiceSummary>('/api/tnet/page/customer-service-summary', ...
77:export function describeCustomerService(s: CustomerServiceSummary): string {
80:  return `现有数据：退回授权 ${fmtNum(s.returnAuthorizations)} 张、授权明细 ${fmtNum(s.returnAuthorizationLines)} 行、退回处置 ${fmtNum(s.returnDispositions)} 条 —— 合计 ${fmtNum(total)} 条售后记录；...`
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/customer-service-summary"
{"summary":{"returnAuthorizations":0,"returnAuthorizationLines":0,"returnDispositions":0,"salesOrders":31734,"legacyReturnProbe":1,"legacyReturnLineProbe":1},"note":"售后与退回一条都没有：return_authorization、return_authorization_line、return_disposition_application 全 0 行；现有退货记录 thjlml / thjlnr 各只有 1 行 schema 探针，退货数据没有迁移过来。可售后底数是真的：销售订单 31,734 张。本页的售后受理、退回授权与处置均为办理流程演练。"}
$ sed -n '14p' cloud/server/src/page/domain-summaries.page.ts
 *   GET page/customer-service-summary    售后与退回（CustomerServiceWorkspace，/page/customer-service）
$ curl -s -m 8 "http://localhost:8080/api/tnet/page/customerService/overview" | head -c 300
{"total":20,"online":20,"avgResponseMinutes":0,"avgSatisfaction":0,"items":[{"id":"CS-XT","name":"苏州讯廷精密机械有限公司","category":"order","status":"active","responseMinutes":0,"satisfaction":0,"monthlyTickets":9},...
$ psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select string_agg(table_name||'='||(xpath('/row/c/text()', query_to_xml(format('select count(*) c from %I', table_name), false, true, '')))[1]::text, ' ' order by table_name) from information_schema.tables where table_schema='public' and table_name ~ '^(ai_|return_|after_sale|subscription|recharge|quota|service_)'"
ai_action_confirmation=0 ai_action_draft=0 ai_answer=0 ai_citation=0 ai_drill_case=0 ai_drill_run=0 ai_evaluation_case=0 ai_evaluation_result=0 ai_evaluation_run=0 ai_ingestion_receipt=0 ai_invoice_coverage_control=0 ai_invoice_coverage_member=0 ai_invoice_coverage_revision=0 ai_invoice_line=0 ai_invoice_official_line=0 ai_quota=1 ai_review_audit=1 ai_review_decision=0 ai_run=0 ai_run_event=0 ai_run_event_data=0 ai_run_event_data_default=0 ai_run_step=0 ai_session=0 ai_usage=1 ai_usage_observation=0 ai_usage_projection_head=0 ai_usage_projection_revision=0 ai_usage_record=0 ai_usage_record_data=0 ai_usage_record_data_default=0 ai_usage_request=0 return_authorization=0 return_authorization_evidence=0 return_authorization_line=0 return_disposition_application=0 return_disposition_allocation=0 return_fulfillment=0 return_fulfillment_evidence=0
$ psql ... -x -c "select * from ai_quota"
tenant_id | 11111111-1111-4111-8111-111111111111
limit_tokens | 200000
period_start | 2026-12-13 00:48:07.990241+08
updated_at   | 2026-12-13 00:48:07.990241+08
$ psql ... -x -c "select * from ai_usage"
id | 8eb0f37b-...  tenant_id | 1111...  event_id | probe-sb-1  model | deepseek-flash  input_tokens | 1511  cached_tokens | 0  output_tokens | 5250  total_tokens | 6761  occurred_at | 2026-12-14 00:31:42.739826+08
$ grep -rn "ai_quota\|ai_usage" cloud/server/src/page/ai-review.page.ts | head -4
cloud/server/src/page/ai-review.page.ts:4: * 链路：ContextAssembler（真库组织上下文）→ callLlm（DeepSeek，可插拔）→ ai_usage 计费。
cloud/server/src/page/ai-review.page.ts:6: * 配额：ai_quota.limit_tokens vs ai_usage_totals 视图累计；超限 429 AI_QUOTA_EXCEEDED。
$ psql ... -Atc "select count(*) from sales_order where tenant_id='11111111-1111-4111-8111-111111111111'; select kind,count(*) from records_data where kind ilike '%thjl%' group by 1"
31734
legacy.schema.thjlml|1
legacy.schema.thjlnr|1
$ psql ... -Atc "select kind,count(*) from records_data where kind ilike '%customerService%' or kind ilike '%modelQuota%' or kind ilike '%subscription%' or kind ilike '%recharge%' or kind ilike '%returnAuth%' group by 1"
（0 行）
$ grep -n "四类费用\|COMMERCIAL\|install" client/renderer/src/pages/d/customerServiceVisual/CustomerServiceWorkspace.tsx | cut -c1-200 | head -3
40: <Panel title="四类费用，分别看清" note="以下安装和年度维护金额是用户已确认的算法；升级价取实际报价，AI按客户自己的模型额度消费。">...（四类费用金额按用户 2026-12-15 指令写「待定」，不引用本地 COMMERCIAL 数值）
$ grep -c "fetch(" client/renderer/src/pages/d/customerServiceVisual/*.tsx
CustomerServiceWorkspace.tsx:0（唯一真请求走 useCustomerServiceSummary hook；主区全本地 serviceFixtures/serviceModel）
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：企业服务（合同/服务期/交付/模块/升级报价）与 AI 模型额度/用量/充值的受控台账。
- **为什么这样设计**：企业服务与额度须有权威账本与到期，四类费用金额未定不得写死（15 §5 / 14 §8）。
- **对业务的强化与提升**：页头语义修正后不再用售后口径冒充；四类费用金额如实待定。
- **边界与约束**：真无源（合同/服务期/额度/用量/充值全本地合成）；页头 `CsRealSummary` 取售后/退回口径，语义错位。
- **旧系统痛点 → 本设计回应**：合同/服务期/额度/用量/充值全本地合成、四类费用金额写死、页头借售后/退回口径；新设计页头改企业服务真缺源说明、金额写待定不写死、真源业务给后建表。
- **设计依据**：`15-AI辅助能力与执行治理.md` §5；`14-文档审批报表权限与平台岗位.md` §3–§4（权限与委托、数据与 AI）。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`page/customer-service-summary` 退回语义（returnAuthorizations 0 等）；三族 0；四类费用金额写死；`ai_quota` 1、`ai_usage` 24、`ai_review_audit` 3。
- **审查结论与补强**：方案成立。补强：页头去售后口径改企业服务真缺源说明；四类费用金额写待定并删「用户已确认算法」措辞；真源业务给后建表。
- **Q0 建议 ★最佳复核**：D-75 维持 ★A（页头去售后口径，四类费用四项金额写「待定」并删用户已确认算法措辞，三族真源待业务给后建表与写端点）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 26px / 字号 31px / 行高 1.7；surface 8 块、说明 3 处、无 fetch。
  - B 子模块缺失/办理断点：若「应有而无」或「有端面无数据」：为什么没数据——① 页头接的是售后与退回摘要（customer-service-summary），不是企业服务/额度口径；② 合同/服务期/交付/模块/升级报价/模型额度/用量/（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：看板依赖前序 N67（菜单19 任务消息）；菜单后置 N69 补登 BUY-04 废铝换棒与委外差异结算交接（无页签入口）；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：修正页头为「企业服务与模型额度」真口径（不再取售后退回）；补合同/服务期/模块/额度/用量/充值表与端点；顶部「企业服务 → 订阅 → 额度/用量 → 充值」节点条；本地合成拆除。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 1 批已出）**：`04-执行记录/线框图-N68-企业服务与模型额度-紧凑版-20261216.html`（三页签可切换，样例数据评审用；索引 `04-执行记录/线框图索引-20261216.html`）。
