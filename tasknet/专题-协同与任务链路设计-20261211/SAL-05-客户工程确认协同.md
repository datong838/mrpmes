task: N06
# SAL-05 客户工程确认 研究报告

- 检查项：N06（菜单02·客户与需求 第5步；来源：§7.1）
- 左侧菜单：2. 客户与需求（路由：`customer-engineering`；页面 `/page/customer-engineering` → `CustomerEngineeringWorkspace`）
- 页段：SAL-05 ｜ 顶部业务链归属：main/sales（SAL-05「客户工程确认协同」）
- 前置节点 / 后置节点：前置 SAL-01 客户与需求 / SAL-02 报价；后置 SAL-03 订单与批次交付
- 检查日期：2026-12-15
- 开工前预判备案：办理/表单型（10 步链路办理）+ 台账/清单型（客户产品资料清单）；重点查 wlmz 905 清单、10 步动作角色、事件留痕表与列表分页缺口

## 0. 形态判定
- 形态：办理/表单型（10 步确认链路办理，列表仅作选对象入口）+ 台账/清单型（客户产品资料清单）
- 判断依据：页面左侧/上方为客户产品资料清单（905 条，点行选中），下方为所选资料的 10 步轨迹条与办理表单，另有「每个动作各自能做什么 / 路线 / 26 规则」三个解析 tab。

## ① 有没有数据表/数据
- 结论：**有老库 wlmz 905 条资料可读；确认/授权过程表当前全空（链路从本端点起记，尚未办理）**。
- 实查证据（E1–E3）：
  - `records_data` 中 `legacy.full.wlmz` 905 行（客户产品资料，docId=型号码，如 `:XD-01-0444`、`XD-01-0001`）。
  - 真端点 `GET /api/tnet/page/customerEngagement/list?pageSize=200` 实返 total=905、items=3（取样），items 字段含 docId/caption/product/customer/material/color/stepsDone/lastAction/nextAction/complete；note 明说「链路对象=客户产品资料（wlmz 905 条，docId=型号码）。老库只有资料本身，没有任何确认/授权过程记录——链路从本端点起记，append-only」。
  - 过程表实查（核心 5 张）：`customer_engineering_confirmation_case` 0、`customer_engineering_authority_control` 0、`customer_engineering_confirmation_application` 0、`customer_engineering_verification` 0、`customer_engineering_package_document` 0（10 步链路当前尚未产生办理事件）；`GET customerEngagement/XD-01-0001/timeline` 返回 events=[]、stepsDone=0、complete=false。
  - 动作定义（接口返回 actions 10 条）：freeze 技术岗 → response 销售 → verify 技术岗 → evaluate 销售 → apply 销售 → caseControl 销售 → activate 技术岗 → authorityControl 销售 → claim 销售 → qualify 技术岗。

## ② 页面是否符合该形态
- 页面真实调用（源码 E4）：`/api/tnet/page/customerEngagement/list?pageSize=200`（列表，useEngagementChain.ts:81 与 useConfirmDocSummary.ts:59）、`/api/tnet/page/customerEngagement/{docId}/timeline`（:106）、`POST /api/tnet/page/customerEngagement/{docId}/action`（:142）；另有 `POST /api/tnet/page/customerConfirm/confirm`（CustomerEngineeringWorkspace.tsx:69）。
- 是否符合：**符合办理/表单型**——客户产品资料清单（905 条，显示型号码/型号名/客户产品/材质/颜色/客户/链路进度）→ 点行选中 → 10 步轨迹条（横向紧凑，节点显示角色/状态，可点开办理表单）→ 行动解析 3 tab（默认「每个动作各自能做什么」，另有路线与 26 规则）。
- 缺口（见设备/列表探查）：列表请求 `pageSize=200` 但 total=905，页面无分页/搜索控件，仅前 200 条进入表格（应显示 905 条或分页/关键字下推）；其余表单/轨迹逻辑完整。

## ③ 前序→本节点状态衔接
- 上一节点：SAL-01 客户与需求 / SAL-02 报价编制与审价。
- 应读到的前序结束态：正式需求/客户条件/报价结果；实际 `demand_request` 0、`customer_quote` 0（N02/N03 已查实），本页不依赖前序单据，直接从 `legacy.full.wlmz` 905 条客户产品资料进入。
- 可读衔接：每份资料按型号码建立 10 步链路（docId=型号码），与客户工程确认本身自洽；跨前序断点为无正式需求/报价可引用（同 N02/N03）。
- 页面自述「老库无确认/授权过程记录，本资料的 10 步链路从下方轨迹条起走」——初始 stepsDone=0、nextAction=freeze（技术岗）。

## ④ 本节点→后节点结束态
- 下一节点：SAL-03 订单与批次交付（客户工程确认通过后才形成订单承诺/批次）。
- 应产出的可移交结束态：10 步走完 `complete=true`、qualify 独立核验通过、每次办理动作产生 append-only 事件（含 role/prev/责任声明）供后节点读取。
- 现在是否有可读结束态：**无办理事件**（timeline events=[]；5 张过程表 0 行）；但链路契约完整：每步有 key/label/role/prev，接口 `timeline` 返回 stepsDone/nextAction/complete，办理走 `/action`。
- 断点：尚无真实客户工程确认办理记录（不是缺端面/缺表，是还没有办理数据）；完成后按 API 输出可交由 SAL-03。

## ⑤ 定性 + 方案
- 定性：**符合形态**（SAL-05 是本轮已接得最完整的节点：wlmz 905 清单 + 10 步角色链 + timeline/action 真端点；办理过程表为 0 是尚无办理事件，非缺表）。另有列表分页缺口（pageSize=200 vs total=905）。
- 方案：
  1. 列表分页：后端 `/customerEngagement/list` 接受 pageSize（已返回 total=905），前端请求 `pageSize=200` 且无分页/搜索；方案 A（★建议）前端接分页或把 pageSize 提到覆盖 905 并加关键字筛选下推；方案 B 后端加搜索/分页参数（另立卡；验证：页面可见 905 条或分页 total=905）。
  2. 10 步链已具备 append-only 端点（action 带 role/prev，跳步需责任声明 E_NEED_RESPONSIBILITY 走真实返回）；真实办理数据由业务办理自然产生，不预置假事件（验证：办理后 timeline events>0、5 张过程表行数>0）。
  3. 与前后节点：完成态 complete=true 供 SAL-03 读型号码/确认结果；报价/需求正式链未通前，本页按型号码独立工作，不伪造 SAL-01/02 单据。
  4. 本阶段只写方案，不改代码不写库。
- 待用户决策（汇总至 `Q0-待用户决策.md`）：如后续业务要求「10 步链路某步时限/逾期提醒」，无真源需业务给 SLA；列表 905 是否要全量展示还是分页。

## 6. 协同设计思考（Q1–Q4）
- Q1 本节点是否必须走协同：**是（本专题最典型的协同链）**。10 步动作在技术岗与销售之间交替（freeze 技术 → response 销售 → verify 技术 → evaluate 销售 → apply 销售 → caseControl 销售 → activate 技术 → authorityControl 销售 → claim 销售 → qualify 技术），每步有 prev 前序、可人工跳步但需责任声明（E_NEED_RESPONSIBILITY）；这就是「新系统设计」的协同步骤样板。
- Q2 若需要，协同怎么建模：发起=技术岗（freeze 冻结送审资料包）；承接=按 actions 的 role 交替（销售：response/evaluate/apply/caseControl/authorityControl/claim；技术岗：freeze/verify/activate/qualify）；前置=上一步 prev 完成（或跳步责任声明）；时限=**无真源不编**；证据=append-only timeline 事件（docId=型号码，每步动作/角色/时间/责任声明）；关闭=qualify 独立核验通过 complete=true。
- Q3 与协同 / 交接 / 消息 / 待办的关系：本页是「协同」完整落地样板：nextAction 即「待办」（带角色），prev/role 即「交接」约束，timeline 即证据链；「消息」未接（页面不调 messageCenter）；边界：待办=下一步动作，协同=10 步带角色/前置/证据的过程，交接=角色间移转，消息=提醒。
- Q4 与腾讯 IM 群关系：本页无 IM 群调用/推送；10 步链路是否需要超时提醒/群内认领，待 Q4 统一设计并写 Q0。

## 7. 数据列表与探查
- 本页按形态应有数据列表：**是**——客户产品资料清单（选对象入口，应有 905 行列表/筛选/分页），以及所选资料的 10 步链路与事件时间线。
- 实际是否有数据列表：**有，但只显示前 200 条**——`customerEngagement/list?pageSize=200` 返回 total=905、items 为前 200（取样 3 条：`:XD-01-0444 封盖式边条 / XD-01-0001 RK124A(CH011)内管 皇田 AL6063 坯料 / XD-01-0002 外管`）；页面表头显示总条数 905，但无分页/搜索控件。
- 列表入口/位置：`CustomerEngineeringWorkspace` 「客户产品资料清单」表（列：型号码/型号名/客户产品/材质/颜色/客户/链路 0/10·下一步）；点行选中下方「所选资料 · 型号」+ 10 步轨迹条 + 行动/路线/26 规则 3 tab。
- 数据来源端点：`GET /api/tnet/page/customerEngagement/list`（清单+actions 定义）、`GET /api/tnet/page/customerEngagement/{docId}/timeline`（轨迹/进度）、`POST /api/tnet/page/customerEngagement/{docId}/action`（办理一步，写 append-only）、`POST /api/tnet/page/customerConfirm/confirm`（客户确认联动）。
- 真实数据探查：list total=905，5 张过程表全 0；timeline `XD-01-0001` events=[]、stepsDone=0、nextAction=freeze（技术岗）、complete=false；`records_data legacy.full.wlmz` 905。
- 是否有行内点选/详情入口：**有**——整行可点（`.ceng-row` is-on 高亮）+ `.ceng-pick` 按钮；选中后下方显示资料详情与 10 步轨迹，轨迹节点可点开办理表单；无行内批量操作。
- 若「应有而无」或「有端面无数据」：**办理事件 0 条**（正常，尚无业务办理；老库无过程记录，链路从本端点起记）；**列表只露 200/905** 属前端取数缺口（应有分页/搜索）；方案见 §⑤ 第 1 步（只写文档，不改代码）。

## 证据
```text
$ curl -s "http://localhost:8080/api/tnet/page/customerEngagement/list?pageSize=1" | python3 -c ...
total 905
note 客户工程 10 步链路（freeze→…→qualify），链路对象=客户产品资料（wlmz 905 条，docId=型号码）。老库只有资料本身，没有任何确认/授权过程记录——链路从本端点起记，append-only。
actions [('freeze', '冻结送审资料包', '技术岗'), ('response', '登记客户原回复', '销售'), ('verify', '核验客户响应', '技术岗'), ('evaluate', '评价一项客户条件', '销售'), ('apply', '采用已核证决定', '销售'), ('caseControl', '办理案件限制', '销售'), ('activate', '启用已核证授权', '技术岗'), ('authorityControl', '办理授权限制', '销售'), ('claim', '登记客户授权声明', '销售'), ('qualify', '独立核验客户授权', '技术岗')]

$ curl -s "http://localhost:8080/api/tnet/page/customerEngagement/XD-01-0001/timeline" | python3 -c ...
{"docId": "XD-01-0001", "caption": "RK124A(CH011)内管（皇田）", "product": "RK124A(CH011)内管", "events": [], "stepsDone": 0, "nextAction": {"key": "freeze", "label": "冻结送审资料包", "role": "技术岗"}, "complete": false}

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select kind,count(*) from records_data where kind='legacy.full.wlmz' group by 1"
legacy.full.wlmz|905

$ /Users/ddt/pgenv18/bin/psql "postgres://mrpmes@127.0.0.1:5432/mes_shard_01" -Atc "select 'case',count(*) from customer_engineering_confirmation_case union all select 'authority_control',count(*) from customer_engineering_authority_control union all select 'application',count(*) from customer_engineering_confirmation_application union all select 'verification',count(*) from customer_engineering_verification union all select 'package_document',count(*) from customer_engineering_package_document"
case|0
authority_control|0
application|0
verification|0
package_document|0

$ grep -rn "fetch(" client/renderer/src/pages/d/customerEngineeringVisual
useEngagementChain.ts:81: fetch('/api/tnet/page/customerEngagement/list?pageSize=200', ...)
useEngagementChain.ts:106: fetch(`/api/tnet/page/customerEngagement/${encodeURIComponent(docId)}/timeline`, ...)
useEngagementChain.ts:142: fetch(`/api/tnet/page/customerEngagement/${encodeURIComponent(req.docId)}/action`, ...)
useConfirmDocSummary.ts:59: fetch(API, ...)  // API='/api/tnet/page/customerEngagement/list?pageSize=200'
CustomerEngineeringWorkspace.tsx:69: fetch('/api/tnet/page/customerConfirm/confirm', ...)

$ grep -n "path:" cloud/server/src/page/customer-engagement.page.ts
46: { path: 'page/customerEngagement/list', method: 'GET', kind: 'query' },
47: { path: 'page/customerEngagement/{}/timeline', method: 'GET', kind: 'query' },
48: { path: 'page/customerEngagement/{}/action', method: 'POST', kind: 'command' },
```

## 页面设计意图（新 MES 为何这样设计）

> 2026-12-16 逐节点方案审查补写（只读核验源头，不改代码、不写库）。

- **设计目标**：客户工程确认以 10 步技术岗/销售岗交替链办理，客户资料包逐步落实，过程只追加不覆盖。
- **为什么这样设计**：冻结→客户响应→核验→评估→应用→案例控制→激活→权源控制→认领→资格确认，每步有前序约束（prev），跳步必须写责任声明（03 U3 协同样板）。
- **对业务的强化与提升**：905 条客户产品资料可逐条追溯办理人与时间；避免口头确认无据；角色交接与责任声明可查。
- **边界与约束**：不预置办理事件；时限无真源不编；列表 total=905 必须分页或下推检索。
- **旧系统痛点 → 本设计回应**：customerEngagement 905、5 张过程表 0、pageSize=200 一次取；旧页全量拉且仅本地推进；新设计分页/关键字下推、跳步责任声明服务端校验、complete=true 才供 SAL-03 读。
- **设计依据**：`04-销售客户报价订单与交付承诺.md` §2；`岗位与域详细设计/04-销售订单岗位流程页面字段细化.md`。

## ⑥ 方案审查与源头复核（2026-12-16）

- **源头复核（真数据/真端点/代码）**：`customerEngagement` total=905、10 步 timeline/action 端点存在；5 张过程表仍 0。
- **审查结论与补强**：方案成立；补强：前端 `pageSize=200` 改分页/关键字下推；跳步责任声明的服务端校验保持；完成态 `complete=true` 才供 SAL-03 读。
- **Q0 建议 ★最佳复核**：D-10 保持 ★A（接分页或下推检索，不一次取全量 905）；D-11 保持 ★A（时限不设默认，办理人自填/业务给 SLA）。

---

## 页面整改（2026-12-16 11:14 全站专项：紧凑化 · 节点锚定 · 子模块补位）

- **三症判定**：A 松弛、B 子模块缺失/办理断点、C 节点定位不清。
  - A 松弛：CSS padding 最大 24px / 字号 29px / 行高 15；surface 2 块、说明 1 处、fetch 2。
  - B 子模块缺失/办理断点：断点：尚无真实客户工程确认办理记录（不是缺端面/缺表，是还没有办理数据）；完成后按 API 输出可交由 SAL-03。（详见本报告 §⑤/§⑦）。
  - C 节点定位不清：有页签/步骤块但无顶部常驻路线节点条。
- **链路锚定（顶部一行 stepper）**：前置 SAL-01 客户与需求 / SAL-02 报价；后置 SAL-03 订单与批次交付；本页高亮当前节点，前/后节点只读跳转。
- **整改要点**：已接真数据，保留 10 步角色链并压成顶部 stepper；办理区与时间线合并为左办理右时间线两栏；删多余说明块，紧凑到排程台基线。
- **端面与验证（R22）**：读接口 / 写接口 / 页面入口 / 服务端校验 / 状态流转（草稿→校验→审核→发布）/ 读回验证按本报告 §⑤ 方案与 §⑦ 端面清单补齐；空数据照开发，数据只用于验证功能，不编假数据。
- **紧凑规范**：对齐排程台基线（12px 字号、gap 8、padding 12、密集表格、左选右办、动作条吸底、长说明收进抽屉）；全站清单与模板见 `00-全站页面紧凑度与链路节点整改清单-20261216.md`。
- **线框图（2026-12-16 第 2 批已出）**：`04-执行记录/线框图-N06-客户工程确认协同-紧凑版-20261216.html`（三页签可切换，样例数据评审用；全量索引 `04-执行记录/线框图索引-20261216.html`）。
