# 13 · 线上取数清单（按老 MES 表结构，给捞数的人）

> 与 `08 数据替换清单` 的分工：**08 是跟客户说"要什么"（业务口径）；13 是说"从哪张表、哪个字段捞"（表字段级）。**
> 依据：老库解析材料 `dbmodule/旭德MES解析/MES数据库解析/`（库 `xd2025`，SQL Server 2008 R2，**183 张表**，`tables.csv` / `columns.csv` / 数据字典 HTML）。
> **2026-11-21 已收到批次 20261121-A 并核对**：字段级结论见 `17-数据核对报告`。三条与本文原假设不同——`khddnr` 价格字段仅 5.8% 有值（`orderAlPrice` 全 0）、`scheduleTotalInfo.scheduleWeight` 全 0、`wlkqcye` 无外币且无账龄。
> 目标：**捞出→脱敏→替换稿里 13 集的参考值数**，让讲解从"编的"变成"贵司数据的形状"。

---

## 0. 三个前提（先看，避免白干或出事）

| # | 前提 | 说明 |
|---|---|---|
| 1 | **不要用公网 55310 直连生产库** | 老库解析材料里已记录"55310 公网被爆破"。走 VPN/跳板机 + **只读账号**，导出后立刻断连 |
| 2 | **只导出，不改库** | 所有 SQL 只用 `SELECT`；不加索引、不建临时表、不写任何 `temp_*` |
| 3 | **导出即脱敏** | 客户名/人名/电话在导出阶段就替换为代号（规则见 §7），不把原件带出 |

另外：老库表名是拼音首字母缩写（`khddml` = 客户订单目录），**字段没有中文注释表**，下面每个字段的中文名是我们按解析材料反推的；标注「待确认」的需现场抽样核对。

---

## 1. 老库速览：这五份料会碰到的表

| 域 | 表 | 当前行数 | 一句话 |
|---|---|---|---|
| 订单 | `khddml` / `khddnr` | 10,452 / 18,955 | 客户订单目录（单头）/ 61 列的订单行（数量、价格、铝价、加工费、工艺路径） |
| 发货 | `xsfhdml` / `xsfhdnr` / `xsfhdFlow` | 6,894 / 29,717 / 41,631 | 销售发货单头 / 行 / 流转 |
| 账单 | `sailBillDet` | **102,699** | 账单明细（billId / sourceBillId / sourceType / 重量 / 金额）——全库最大的账务表 |
| 结算 | `xsjsdml` / `xsjsdnr` | **2 / 16** ⚠ | 销售结算单头/行——**几乎空，不能用来做月对账** |
| 回款 | `hkhl` / `hkhlHonourDet` | 1,601 / 457 | 回款票据 / 核销明细 |
| 付款 | `fkrjz` | **0** ⚠ | 付款日记账——空 |
| 期初 | `yearInitStoreForMegerPh` / `wlkqcye` / `yfkqcye` | 3,235 / 21 / 90 | 库存期初 / 物料余额期初 / 应付期初 |
| 价格 | `cjAlPrice` / `sailprice` / `produceRpCostPrice` | 2,931 / 74 / **0** ⚠ | 铝价（高/低）/ 销售价（日期窗）/ 成本价（空） |
| 期货 | `futureDetails` / `futureReport` / `futureSpotBalance` | **0 / 0 / 0** ⚠ | 三张表都建了，但**没有一行数据** |
| 排程 | `scheduleTotalInfo` / `orderSchedulDetails` / `scbzSchedule` | 2,901 / **0** ⚠ / 9 | 按日按机台汇总（有数）/ 订单工序明细（空）/ 设备班次日历 |
| 库存 | `wlGyStore` / `clpdbml` / `clpdbnr` | 7,293 / 2,557 / 3,194 | 库存余额（只数量）/ 材料盘点头 / 明细 |
| 报工 | `produceWorkers` / `produceFinishDetails` | 429,873 / 286,964 | 报工工时与计件 / 完工明细（61 列）——**全库最扎实的两张** |
| 工资 | `salaryCatalog` / `salaryData` | **0 / 0** ⚠ | 工资批次/数据——空，`sa1–sa31` 项目字典也无从验证 |
| 成本 | `accBookDetails` | 600 | 账册明细（期间、客户、数量、单价、金额） |

### 1.2 先说清楚：这几张表是空的（决定"捞什么"）

捞数十万行之前先看一眼——**老库有表 ≠ 有数据**。当前快照里：

| 空表 | 行数 | 意味着什么 | 怎么办 |
|---|---|---|---|
| `xsjsdml` / `xsjsdnr` | 2 / 16 | 这家厂**不走"销售结算单"**，或者结算在别处 | 改走"发货单 + 订单价税 + 回款"三表拼对账（见 §2） |
| `futureDetails` / `futureReport` / `futureSpotBalance` | 0 | 期货/套保模块**建了没用**（或只在一段时间用过） | 请客户给期货台账 Excel；或确认是否另有账套 |
| `salaryData` / `salaryCatalog` | 0 | 工资**不在这个库里算**（很可能在财务系统或 Excel） | 请客户给一份工资表（脱敏后） |
| `produceRpCostPrice` | 0 | 没有标准成本价记录 | 成本参考值改用 `accBookDetails` + 报工实耗 |
| `orderSchedulDetails` | 0 | 排程明细没落库，只有日汇总 | 排程用 `scheduleTotalInfo`（按日按机台）够讲"哪条线满" |
| `fkrjz` | 0 | 付款日记账空 | 付款侧用 `hkhl`（回款）对称着讲，或要客户给付款流水 |

> **一句话**：能捞的是 **订单、发货、账单、回款、期初、铝价、库存、报工**（这八块数据很实）；期货、工资、成本价、排程明细**得另要**。这直接决定了哪几集能换数据、哪几集只能保持参考值——见 §10 表。

---

## 2. 料一 · 客户对账单（应收与结算口径）

### 2.1 业务意图
证明一件事：**"客户欠我们多少、我们对得上多少"**。稿里现在用的是自造的 `DEL-2026-501`（200 kg / 净额 500 / 税 65 / 含税 565 USD）——太像玩具，客户一看就知道是编的。换成真实一家的月度对账，`B5-1`/`B5-2`/`C17`/`D11` 才有说服力。

### 2.2 老库落点

**首选口径（因为结算单几乎空）**：用"发货 + 订单价税 + 回款"三表拼出对账，而不是硬用结算单。

| 要什么 | 表 | 字段（原名 → 含义） |
|---|---|---|
| 发了多少（对账的数量基础） | `xsfhdml` / `xsfhdnr` | 头：`xsfhdh` 发货单 · `fhrq` 日期 · `khdm` 客户 · `jzzt` 记账状态；行：`wldm` 物料 · `fhsl` 发货数量 · `hssl` 含税数量 · `js` 件数 · `xsydm` 销售员 |
| 单价与税（对账的金额基础） | `khddnr` | `khddbh` 订单号 · `dhsl` 订货量 · `dhjg` 订货价 · `orderAlPrice` 订单铝价 · `pmFee` 加工费 · `hssl` 含税数量 |
| 收了没（对账的闭环） | `hkhl` / `hkhlHonourDet` | 回款票据 / 核销明细（`sourcePjid` 被核销单 · `nowAmt` 本次核销额） |
| **备选**：结算单（若客户另有账套有数据） | `xsjsdml` | `jsdh` 结算单号 · `khdm` 客户 · `jsrq` 结算日期 · `zsl` 总数量 · `zje` 总金额 · `ykpje` 已开票金额 · `fkfs` 付款方式 · `jsCurrencyType` 币种 · `jsPriceTexFlag` 含税标志 |
| 结算单行 | `xsjsdnr` | `jsdh` · `cx` 行号 · `cldm` 物料 · `iColor`/`iLength` 颜色/长度 · `sl` 数量 · `hssl` 含税数量 · `dj` 单价 · `xsfhdh` 来源发货单 · `ykpsl` 已开票数量 · `handAmount` 手填金额 |
| 回款 | `hkhl` | `pjid` 票据ID · `khdm` · `je` 金额 · `fsrq` 发生日期 · `pjzl` 票据种类 · `hl` 汇率 · `bz` 币种 · `auditState` 审核状态 |
| 核销 | `hkhlHonourDet` | `pjid` · `sourcePjid` 被核销的原单 · `nowAmt` 本次核销额 |

### 2.3 取数 SQL 骨架（只读、带时间窗、带上限）

```sql
-- ① 发货单头（近一个完整月）
SELECT TOP 5000 xsfhdh, fhrq, khdm, bmdm, jzzt, shfs, carno
FROM dbo.xsfhdml
WHERE fhrq >= '2026-10-01' AND fhrq < '2026-11-01'
ORDER BY fhrq, xsfhdh;

-- ② 发货行（只取上一批单号）
SELECT TOP 20000 xsfhdh, cx, wldm, pmno, iLength, iColor, fhsl, hssl, js, xsydm
FROM dbo.xsfhdnr
WHERE xsfhdh IN (SELECT xsfhdh FROM dbo.xsfhdml WHERE fhrq >= '2026-10-01' AND fhrq < '2026-11-01')
ORDER BY xsfhdh, cx;

-- ③ 订单价税（按单号回连发货行）
SELECT TOP 20000 khddbh, wfddbh, cpdm, dhsl, hssl, dhjg, orderAlPrice, pmFee
FROM dbo.khddnr
WHERE jhsj >= '2026-09-01' AND jhsj < '2026-12-01';

-- ④ 回款与核销
SELECT TOP 5000 pjid, khdm, je, bz, hl, fsrq, pjzl, auditState
FROM dbo.hkhl
WHERE fsrq >= '2026-10-01' AND fsrq < '2026-12-01'
ORDER BY fsrq;
SELECT TOP 5000 pjid, sourcePjid, cx, nowAmt FROM dbo.hkhlHonourDet;

-- ⑤ 若客户另给结算账套，再补这两条（当前库只有 2 单 16 行）
-- SELECT TOP 5000 jsdh, khdm, jsrq, zsl, zje, ykpje, jsCurrencyType, jsPriceTexFlag FROM dbo.xsjsdml ...
```

### 2.4 脱敏与映射
- `khdm` → `C001/C002`；`pjid/jsdh` 保留（单号无隐私）；
- 金额**按客户整体乘一个系数**（如 ×0.87）保持比例，不要逐行乱改——否则对账勾稽会崩；
- 映射到原型：`#sales-settlement`（结算行）、`#finance`（核销三余额）、`#invoicing`（税票）、`#finance` 的账龄。

### 2.5 验收勾稽（三条全过才算可用）
1. `Σ xsfhdnr.fhsl == xsfhdml` 侧合计（按单号分组，勾当日发货）；
2. 发货行的数量能对上订单行 `khddnr.dhsl` 的已发部分，差额 = 未发；
3. 回款核销额 `Σ hkhlHonourDet.nowAmt ≤ Σ hkhl.je`（核销不能超过收到的钱）。

---

## 3. 料二 · 期初余额（四类：库存 / 发货产量 / 应收 / 应付）

### 3.1 业务意图
`E1` 讲"换系统那天家底怎么点清、怎么锁住"，现在页面上是 21 户 / 折人民币 ¥19,744,568。**这数必须来自真实期初**，否则客户会问"我们哪有这么多应收"。

### 3.2 老库落点

| 类别 | 表 | 字段 |
|---|---|---|
| **库存期初** | `yearInitStoreForMegerPh` | `wldm` 物料 · `iLength`/`iColor` 长度/颜色 · `pmno` 品名 · `khdm` 客户（客户料） · `initQuantity` 期初数量 · `initReDoQuantity` 期初返工 · `initBadQuantity` 期初不良 · `inQuantity` 入库 · `station` 库位 |
| **应收期初** | `wlkqcye` | `khdm` 客户 · `zmye` 账面余额 · `wjsye` 未结算余额 · `bz` 币种 · `hl` 汇率 · `wllx` 往来类型 |
| **应付期初** | `yfkqcye` | 同上 + `initAccDate` 建账日 · `initBillDate` 单据日 · `payAmount` 已付 · `ykpje` 已开票 |
| **发货产量期初** | `yearInitStoreForMegerPh`（同表 `inQuantity` 段）＋ `fhdml` 早期发货 | 若"发货产量"另有一类，需现场确认落点（**待确认**） |

### 3.3 取数 SQL 骨架

```sql
-- 库存期初（一条物料一行，可能有客户料维度）
SELECT TOP 20000 wldm, iLength, iColor, pmno, khdm, station,
       initQuantity, initReDoQuantity, initBadQuantity, inQuantity
FROM dbo.yearInitStoreForMegerPh;

-- 应收/应付期初
SELECT khdm, zmye, wjsye, bz, hl, wllx FROM dbo.wlkqcye;
SELECT khdm, zmye, wjsye, payAmount, ykpje, bz, hl, wllx, initAccDate, initBillDate FROM dbo.yfkqcye;
```

### 3.4 脱敏与映射
- 客户代号化；外币行**保留币种**（原型已按行币种取符号，正好用上）；
- 映射到 `#opening-receivable`（应收）、`#opening-payable`（应付）、`#opening-stocktake`（库存）、`#opening-shipment`（发货产量）。

### 3.5 验收勾稽
1. 应收合计 = `Σ zmye`（按币种分组，人民币单独合计）；
2. 库存期初 `Σ initQuantity` 与仓库台账一致；
3. 应付期初总额与财务账套余额差 ≤ 0.01%。

---

## 4. 料三 · 铝价日线

### 4.1 业务意图
`B1-2`/`C01`/`D04` 里"铝价依据哪一天、缺价不许出价"是核心论点。现在页面写死"2026-11-20 长江有色 均价 ¥20,862.6"（值与数据同形态，日期与报价当期同源）。

### 4.2 老库落点
`cjAlPrice`：`iDate` 日期（**varchar，注意格式**）· `topPrice` 高价 · `downPrice` 低价 · `pricePlatForm` 价格平台 · `makePerson` 录入人。

> ⚠️ **老库只有高低价，没有均价、没有来源单据、没有版本**。原型要显示的"均价"需按 `(topPrice + downPrice)/2` 计算，并在页面上注明"均价=高低价均值"——**不能假装是发布机构的均价**。

### 4.3 取数 SQL

```sql
SELECT TOP 200 iDate, topPrice, downPrice, pricePlatForm, makePerson
FROM dbo.cjAlPrice
WHERE iDate >= '2026-08-01' AND iDate <= '2026-11-30'
ORDER BY iDate;
```

### 4.4 缺价怎么处理
- 老库**没有记录的那天就是缺价**——不要补前一日；
- 原型里"缺价"是显式状态，正好对应"这天没有记录"；
- 若客户能提供发布机构原表（长江/上海有色日评），优先用原表，`cjAlPrice` 只作交叉校验。

---

## 5. 料四 · 期货流水（套保敞口）

### 5.1 业务意图
`B5-3` 节点 93「铝价 / 期货 / 套保敞口」、`C19`、`D11` 敞口页现在只有结构没有腿。老库**其实有期货表**——这是本次整理最有价值的发现。

### 5.2 老库落点（⚠ 三张表现在都是 0 行）

| 表 | 字段 | 用途 |
|---|---|---|
| `futureDetails` | `busiDate` 业务日期 · `busiOrder` 笔序 · `contractNo` 合约 · `operationDirection` 买卖 · `operationType` 开/平 · `handCount` 手数 · `futurePrice` 成交价 · `costPrice` 结算价 · `profitAndLoss` 盈亏 · `commission` 手续费 · `balanceAmount` 结存 · `auditFlag` 审核 | **流水**：一条腿一行 |
| `futureReport` | `prjNetStore` 净敞口 · `futurePrjHandCount` 计划持仓手数 · `futureBuyHandCount`/`futureSaleHandCount` 买/卖持仓 · `totalRiseAndDown` 总浮动盈亏 · `personRiseAndDown`/`companyRiseAndDown` 个人/公司分摊 | **每日持仓汇总**：直接对应原型的"敞口" |
| `futureSpotBalance` | `orderNoDo` 未交订单 · `todayOrdered` 今日下单 · `OrderOutDoed` 已委外 · `todayStore` 今日库存 · `prjNetStore` 预计净存量 | **现货敞口**：说明"为什么要套保" |

### 5.3 取数 SQL

```sql
SELECT TOP 20000 busiDate, busiOrder, contractNo, operationDirection, operationType,
       handCount, futurePrice, costPrice, profitAndLoss, commission, auditFlag
FROM dbo.futureDetails
WHERE busiDate >= '2026-09-01' AND busiDate < '2026-12-01'
ORDER BY busiDate, contractNo, busiOrder;

SELECT TOP 3000 busiDate, prjNetStore, futurePrjHandCount, futureBuyHandCount, futureSaleHandCount,
       totalRiseAndDown, personRiseAndDown, companyRiseAndDown
FROM dbo.futureReport
WHERE busiDate >= '2026-09-01' AND busiDate < '2026-12-01'
ORDER BY busiDate;

SELECT TOP 3000 busiDate, orderNoDo, todayOrdered, OrderOutDoed, todayStore, prjNetStore
FROM dbo.futureSpotBalance
WHERE busiDate >= '2026-09-01' AND busiDate < '2026-12-01'
ORDER BY busiDate;
```

### 5.4 现在捞不到，怎么办（三选一）

| 方案 | 做法 | 代价 |
|---|---|---|
| A 客户给台账 | 要一份期货台账 Excel：成交日/合约/买卖/开平/手数/成交价/结算价/手续费 | 最快，格式见 `外部输入模板/futures_trades.csv` |
| B 查历史账套 | 确认是否有别的年度库/备份库里有数据（`master_xdYearDatabase.csv` 列了年度库） | 要 DBA 配合 |
| C 只讲结构 | 稿里 `B5-3` 节点 93 只讲"敞口怎么算、套保怎么记"，不放真实腿 | 说服力下降，但不算撒谎 |

### 5.5 缺项与风险（必须先确认）
- `futureDetails` **没有"原开仓编号"**——平仓腿怎么配到开仓腿？原型要求"没有原腿的平仓不允许登记"。需现场确认：是否按 `contractNo + 买卖对冲 + 手数` 配对，还是另有表（`temp_*` 里可能有）→ **待确认**；
- 手数换算吨位需要**合约乘数**，老库未存 → 请客户给一张"合约乘数表"，否则吨位算不出来。

---

## 6. 料五 · 一周排程

### 6.1 业务意图
`B2-1`/`C06`/`D06` 讲"六项齐套 → 冻结 → 仿真 → 释放"，现在页面是 82 小时 / 6 条线 / 24 块。换上真实一周排程，计划段才立得住。

### 6.2 老库落点（⚠ `orderSchedulDetails` 是 0 行，只有日汇总有数）

| 表 | 字段 | 用途 |
|---|---|---|
| `scheduleTotalInfo` | `iDate` 日期 · `Gydm` 工艺代码 · `Scsb` 生产设备 · `scheduleWeight` 计划吨位 · `finishWeight` 完成吨位 | 按日按机台汇总（最省事的排程视图） |
| `orderSchedulDetails` | `wfddbh` 委外/订单号 · `ddhc` 行号 · `gydm` 工艺 · `pccx` 批次 · `cpdm` 产品 · `iDate` 排程日 · `sbdm` 设备 · `schedulQuantity`/`schedulWeight` 计划量 · `finishQuantity` 完成量 · `SchedulState` 排程状态 | 订单级排程明细（能还原因果） |
| `scbzSchedule` | `sbdm` 设备 · `doDate` 日期 · `iCount` 班次数 | 设备班次日历 |

### 6.3 取数 SQL

```sql
SELECT TOP 5000 iDate, Gydm, Scsb, scheduleWeight, finishWeight
FROM dbo.scheduleTotalInfo
WHERE iDate >= '2026-11-02' AND iDate < '2026-11-09'
ORDER BY iDate, Scsb;

SELECT TOP 20000 wfddbh, ddhc, gydm, pccx, cpdm, iDate, sbdm,
       schedulQuantity, schedulWeight, finishQuantity, SchedulState
FROM dbo.orderSchedulDetails
WHERE iDate >= '2026-11-02' AND iDate < '2026-11-09'
ORDER BY iDate, sbdm, wfddbh;

SELECT TOP 2000 sbdm, doDate, iCount
FROM dbo.scbzSchedule
WHERE doDate >= '2026-11-01' AND doDate < '2026-11-15';
```

### 6.4 只有汇总怎么讲

`scheduleTotalInfo` 有 2,901 行、按日按机台——**足够讲"哪条线满、哪台机空"**（正是 `B2-1` 第一镜要的）。
缺的是"这一单排在哪台机、第几批"（`orderSchedulDetails` 空）→ 这部分继续用参考值，并在稿头标记"待换"。

### 6.5 验收勾稽
1. `Σ orderSchedulDetails.schedulWeight`（按日按机台）≈ `scheduleTotalInfo.scheduleWeight`；
2. 每台机每日班次不超过 `scbzSchedule.iCount`（否则是超排，正好是讲解素材）；
3. 完成吨位 `finishWeight ≤ scheduleWeight`。

---

## 7. 顺带能换的三处（不在五份料里，但同一批能捞）

| 稿里位置 | 现在用的 | 老库落点 | 说明 |
|---|---|---|---|
| `#payroll-sources-demo`（工时 30 元/小时、5,040） | 自造 | `produceWorkers.price` 计件单价 + `factTotalWorkMin` 实际工时（**有数：42.9 万行**）；`salaryData` **0 行** | 工资总额只能从报工侧推（工时×单价），`sa1–sa31` 无数据也无字典 → **工资表要客户另给** |
| `#cost-monthly`（单吨 29,308） | 自造五源 | `produceRpCostPrice`（`price`/`assPrice` 成本价）+ `accBookDetails`（期间/数量/单价/金额） | 只够还原"料/费"，人工与能源要从 `salaryData`、`cjAlPrice` 侧补 |
| `#inventory`（批次四态） | 自造 | `wlGyStore`（`bmdm/wlxh/gydm/pmno/quantity`）+ `clpdbml`/`clpdbnr`（盘点） | `wlGyStore` **只有数量没金额**，金额要配 `produceRpCostPrice` |

---

## 8. 抽取与交付规范（照这个交，后面才能自动进原型）

| 项 | 规范 |
|---|---|
| 批次 | 一个批次一个目录：`20261121-A/`，内含 5 个 CSV + 1 个 `manifest.json`（表名、行数、时间窗、抽取人、SHA256） |
| 编码 | **UTF-8 带 BOM**（Excel 能直接打开不乱码） |
| 列名 | **保留老库原名 + 第二行中文对照**（如 `khdm,客户代码`），不要只给中文——否则映射会错 |
| 行数 | 对账单 ≤ 2 万行；排程 ≤ 2 万行；期货 ≤ 3 千行；期初全量。超了先取样并说明取样规则 |
| 时间窗 | 对账单：近 1 完整月；铝价：近 3 个月；期货/排程：近 3 个月 / 1 周 |
| 抽样校验 | 每份料附 3 条"人工核对过"的样本（单号 + 金额 + 截图或手抄），用于验证导出没串行 |

---

## 9. 脱敏规则（五条，导出阶段就做）

| 对象 | 规则 | 例 |
|---|---|---|
| 客户名/代号 | `khdm` → `C001…`，同时给一张"代号-真名"对照表**单独保管、不进仓库** | 华辰制造 → `C001` |
| 人名 | 员工姓名 → `E001…`；`zdrdm`/`jsr` 等经手人同样处理 | 陈静 → `E007` |
| 金额 | 同一客户整体乘系数（保比例），系数记录在 `manifest.json` | ×0.87 |
| 电话/身份证/地址 | **直接删除列**（`pubygxx.lldh/jjlldh/ident/jtzz/nowzz`） | —— |
| 单号 | 保留（无隐私），但客户单号前缀可替换 | `DN-0001` → `X-0001` |

---

## 10. 与 08 清单的对应（给客户看 08，给自己看 13）

| 08 里的料 | 13 里的落点 | 谁捞 | 捞完替换哪几集 |
|---|---|---|---|
| 1 客户对账单 | `xsjsdml` / `xsjsdnr` / `hkhl` / `hkhlHonourDet` | 财务 | B5-1、B5-2、C17、D11 |
| 2 期初余额 | `yearInitStoreForMegerPh` / `wlkqcye` / `yfkqcye` | 财务 + 仓管 | E1、D11 |
| 3 铝价日线 | `cjAlPrice` | 采购 | B1-2、C01、D04、B5-3 |
| 4 期货流水 | `futureDetails` / `futureReport` / `futureSpotBalance` | 财务/套保 | B5-3、C19、D11 |
| 5 一周排程 | `scheduleTotalInfo` / `orderSchedulDetails` / `scbzSchedule` | 计划 | B2-1、C06、D06 |

---

## 11. 待确认清单（捞之前先问清，省一轮返工）

| # | 问题 | 影响 |
|---|---|---|
| 1 | `futureDetails` 平仓腿如何配开仓腿（有无原开仓编号字段/表） | 期货流水能否讲"有原腿的平仓" |
| 2 | 合约乘数（一手多少吨）存在哪 | 手数→吨位换算 |
| 3 | `cjAlPrice.topPrice/downPrice` 是否含税、对应哪个平台（`pricePlatForm` 取值含义） | 报价基准是否正确 |
| 4 | `salaryData.sa1–sa31` 的项目名字典在哪（`sys_option`？） | 工资参考值能否还原 |
| 5 | "发货产量期初"在老库落哪张表（`yearInitStoreForMegerPh.inQuantity` 还是另有表） | E1 四类期初是否齐 |
| 6 | `xsjsdml.jsPriceTexFlag` / `khddnr.hssl` 的含税口径约定 | 含税未税会不会混 |
| 7 | 为什么 `xsjsdml` 只有 2 单、`future*` 全空——是模块没启用，还是这份是测试库/截断库？ | 决定"能不能捞到"还是"只能另给" |
| 8 | `sailBillDet.billId / sourceBillId / sourceType` 分别指向谁（发货单？结算单？） | 10 万行账单能否用来对账 |

---

## 依据

| 项 | 位置 |
|---|---|
| 老库表清单（183 表，含行数） | `dbmodule/旭德MES解析/MES数据库解析/数据导出/tables.csv` |
| 字段清单（全库列级） | 同上 `columns.csv`；可搜索数据字典 `报告文档/MES_数据字典_xd2025.html` |
| 库与连接、安全提示 | `MES数据库解析/README.md`、`报告文档/MES_DB_连接信息.md` |
| 850 表与新模型差异（含 `market_price_*`、`exposure_snapshot` 判定） | `system/新MES系统设计/526-4-850逐表复核结论.md` |
| 客户口径（业务侧要什么） | 本册 `00-总览/08-数据替换清单.md` |
