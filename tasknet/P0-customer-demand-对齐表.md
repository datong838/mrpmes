# P0 对齐表 · /page/customer-demand（2026-12-09 20:40）

> P0 第一步产物，**不写代码**。目的：把页面区块和端点字段一一对上，对不上的先记清楚，避免硬接成空表。

## 一、页面真实结构（读 `CustomerDemandWorkspace.tsx` 493 行）

三页签由 `sectab` 控制：

| 页签 | key | 内容 | 数据来源（现状） |
|---|---|---|---|
| 本岗具体任务 | `work` | 左侧任务队列（11 项）+ 右侧办理区（表单/动作/AI/历史） | `demandModel.ts` 的 `tasks` 常量 + `fixture()` 演示状态 |
| 客户需求列表 | `list` | `DemandList`：筛选（状态/客户/交期/负责人）+ 排序 + 分页 10 | **组件内 `demandExamples` 60 条写死**（`CustomerDemandWorkspace.tsx:160-201`） |
| 核对资料与办理全程 | `basis` | 5 项核对资料表 + 5 步办理路线 | 纯静态文案 |

**写死值（要清）**：
- `demandModel.ts:26` `fixedDemand`（客户 MY-001 明远、300 支、SPEC-MY-6063-R6）
- `demandModel.ts:27` `partnerFields`（明远、`DEMO-TAX-MY-001`、账期 45）
- `demandModel.ts:28` `initialDemandForm`（convertQuantity 120、dueOn 2026-11-15）
- 组件 `:160-201` `demandExamples` 60 条（华辰/恒达/金鹏…）
- 组件 `:203-207` `CUSTOMER_OWNER` 客户-销售归属写死

## 二、端点实测（20:36，curl 真实返回）

| 端点 | 结果 | 关键字段 |
|---|---|---|
| **`demand-conversion/list`** | `{"items":[],"total":0}` | 结构有、**0 条** |
| `production/demands` | `total: 7`，1 条示例：`XD-03-0029 / CS001外管 / 1159 / kg / 2022-08-03 / overdueDays 1589 / status PENDING` | `id, productCode, productName, moldNo, quantity, unit, dueDate, overdueDays, orderLineCount, customerCode, allocatedQty, allocatedRemain, status` |
| `page/customerConfirm/list` | 真数据，1 条：`2023050001#22 / 综合检测能力分析表 / A0 / DRAFT / 待审` | `id, customerCode, customerName, projectCode, projectName, docType, docNo, version, status, confirmedBy, confirmedAt, reviewState` |

> **路径纠错**：此前文档写的 `page/demand-conversion/list` **是错的**，实测 404；真实注册是 `demand-conversion/list`（`demand-conversion.page.ts:26`，无 `page/` 前缀）。

## 三、逐区块对齐

### 3.1 页签 `list` 客户需求列表 ← `production/demands`

| 页面列 | 端点字段 | 能否对应 | 处置 |
|---|---|---|---|
| 需求单 / 客户 | `id` / `customerCode` | 部分 | 单号用 `id`；**customerCode 实测为空**，客户名显示"—"（不编） |
| 产品 | `productName`（+`productCode`） | ✅ | 名称+编码 |
| 数量 | `quantity` + `unit` | ✅ | 直接映射 |
| 交期 | `dueDate` | ✅ | 直接映射（注意有逾期 1589 天的历史单） |
| 状态 | `status`（PENDING…） | ✅ 但需字典 | 原码直出，先不翻译（避免猜） |
| 金额 | 无 | ❌ | **该列隐藏**，不用估算值填充 |
| 负责人 | 无 | ❌ | 客户归属筛选失去数据源，**不展示**该筛选（或保留控件但提示无归属数据） |

**数据量差**：页面演示 60 条 vs 端点 7 条 —— 接真后是 7 条，属真实情况，不补假数。

### 3.2 页签 `work` 本岗具体任务 ← `demand-conversion/list`

| 页面区块 | 端点 | 能否对应 | 处置 |
|---|---|---|---|
| 任务队列（11 项固定任务） | 0 条 | ❌ | 端点空。**保留版式**，队列改为"暂无待办任务"空态；服务照调 |
| 右侧办理区（表单/动作） | 无对应命令数据 | ❌ | 保留表单与动作入口，提交时打真端点（`demand-conversion/convert` 已存在） |
| AI 助手 | 无 | — | 本地逻辑，不涉及 |

> 这一页是"新能力尚未产生登记记录"（业务侧还没在系统里建需求），不是没服务。按纪律：**服务必调、无数据不展示、不加提示条**。

### 3.3 页签 `basis` 核对资料 ← `page/customerConfirm/list`

| 页面区块 | 端点 | 能否对应 | 处置 |
|---|---|---|---|
| 5 项核对资料（数量核对/授权转单/客户资料/文件预览/需求草稿） | 客户确认单列表 | ❌ 模型不同 | 页面是"5 类事项"，端点是"确认单"。**保留 5 项清单**，另加一块"客户确认单"真实列表（docNo/version/reviewState），两者并存不混 |
| 5 步办理路线 | 无 | — | 纯文案，保留 |

## 四、结论（改代码时的边界）

1. **只改数据层**：JSX 骨架、CSS 类、交互、文案一律不动；
2. `list` 页签：`demandExamples` → `production/demands`（7 条），列按上述重排，缺列隐藏；
3. `work` 页签：调 `demand-conversion/list`，空则显示空态，不写死 11 项任务为"数据"（11 项是业务动作清单，可留作导航，但要与"真实任务数 0"区分）；
4. `basis` 页签：调 `page/customerConfirm/list`，新增真实确认单列表；
5. 写死值（明远/300 支/DEMO-*）从渲染中移除，改由端点或空态驱动；
6. 每页签都要有：请求证据、空态、错误态。

## 五、验收（close 前必须过）

```bash
# 1) 三个端点都在页面上被调用（grep）
grep -q 'production/demands' client/renderer/src/pages/d/customerDemand/
grep -q 'demand-conversion/list' client/renderer/src/pages/d/customerDemand/
grep -q 'customerConfirm/list' client/renderer/src/pages/d/customerDemand/
# 2) 运行时真实请求（close 时 runtime_gate 读验收 CSV，要求 /page/customer-demand 请求数 > 0）
#    需先跑：node cloud/server/scripts/verify-pages.cjs --base=http://localhost:5173（需 9223 Chrome）
# 3) tsc 0
cd client && npx tsc --noEmit
```

## 六、待确认（1 个）

`list` 页签的"客户归属筛选"（按销售看自己客户）：端点没有负责人字段，接真后这个筛选没有数据源。
- ★ 建议：**保留控件、禁用并注明无归属数据**（结构不动），或直接隐藏该筛选。
- 这条不影响主链路，按"结构不动"原则我先保留控件、置为无数据状态，若你要隐藏再说。
