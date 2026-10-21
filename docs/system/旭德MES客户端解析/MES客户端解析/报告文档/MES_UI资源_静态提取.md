# MES 客户端静态资源提取（离线分析）

- 文档日期：2026-10-09
- 对象：`E:\MES\XDAPP.exe`（12,017,664 字节）
- 方法：**只读文件字节分析**（strings / 编码识别 / 正则提取），**不运行程序、不连库**
- 产出：`D:\MES\MES客户端解析\静态提取\`

---

## 0. 一句话结论

从 EXE 里静态提取到 **357 个窗体类名**（= 界面实现的完整清单）、**768 条内嵌 SQL**、**33 万条中文串**。
其中窗体清单是**最有价值的**——它等于"客户端到底实现了哪些界面"的官方答案，可与数据库的功能目录互相印证。

---

## 1. 编码识别（关键前提）

| 测试词 | GBK 命中 | **UTF-16LE 命中** |
|---|---:|---:|
| 订单管理 | 0 | **2** |
| 产品工程 | 0 | **5** |
| 采购计划 | 57（巧合） | **29** |
| 系统管控 | 0 | 0 |

→ **`XDAPP.exe` 用 UTF-16LE 存字符串**（Delphi 2009+ 的 UnicodeString）。
第一版按 GBK 提取得出"只有 18/54 模块名匹配"的**假结论**，改按 UTF-16LE 后提升到 **27/54**，其余差异是**真实差异**（详见 §5）。

---

## 2. 窗体类清单（357 个）

这是客户端的"界面实现清单"。按业务主题归类如下（**非穷尽**，仅列代表性窗体）：

| 主题 | 代表窗体类 |
|---|---|
| **主框架 / 导航** | `TFRMMAIN` `TFRMMAINp` `Tfrmguid`（业务导航）`TfrmguidD` `Tfrmsplash` `Tfrmabout` `TfrmWaitForm` `Tfrminfocall` `TfrmInfoWnd` `TfrmShowInfo` `TfrmLockBusiDoc` `Tfrmkeyclose` |
| **登录 / 权限** | `Tfrmlogin` `TfrmloginP` `TfrmGyPcPower` `TfrmGyPcPowerP` `Tfrmczrz`（操作日志） |
| **订单管理** | `Tfrmkhdd` `Tfrmkhddh0q` `TfrmPlanOrder` `TfrmPlanOrderx` `TfrmAdjustOrderDate` `TfrmAdjustOrderQauntity` `TfrmTransOrderPm` `TfrmChangeOrderClcz` `TfrmSetOrderDeliveryDets` `TfrmViewOrderFlow` `TfrmOrderFlowDetails` `TfrmOrderPmDetails` `TfrmOrderStore` `TfrmOrderDoSettle` `TfrmDOforOrder` `TfrmDoAllDetails` `TfrmNoDoQuantity` |
| **产品工程 / 工艺** | `Tfrmgx` `Tfrmeditcgxj` `Tfrmcjhxh` `Tfrmbmclxh` `Tfrmeditprice` `Tfrmprate` `TfrmBomQuanRelation` `TfrmOneProduceBom` `TfrmRoadMapBindPmno` `TfrmRoadMapBom` `TfrmCpJxc` `Tfrmclxx` `Tfrmclxxxg` `Tfrmcpclxhtj` `TfrmfutureEdit` `TfrmFutureCata` `TfrmFutureReport` `TfrmmodelView` `TfrmModelDay` `TfrmModelStat` |
| **模具管理** | `Tfrmmjgl` `TfrmmjglD` `Tfrmmjgzk`（跟踪卡）`Tfrmmjsyjlml` `Tfrmmjysjldj` `Tfrmmjbfsj` `Tfrmmjfyjs`（费用结算）`TfrmWjgBook` `Tfrmwjgrkml2` `Tfrmwjgrknr2` `Tfrmwljg` `Tfrmwljgdlr` |
| **生产排产** | `TfrmNewPm` `TfrmPmOrder` `TfrmPmDetails1` `TfrmPmMaterial` `TfrmPmColor` `TfrmPmRoadMap` `TfrmPmAssTool` `TfrmScbzSchedule` `TfrmSetScbzSchedule` `TfrmFinishPmDetails` `TfrmSePmInterDay` `TfrmViewSchedul` `TfrmWlPmFlowRpt` |
| **材料 / 仓库** | `Tfrmclbzxx` `Tfrmclrkxx` `Tfrmclckd` `Tfrmclcyfl` `Tfrmclly` `Tfrmclpdb` `Tfrmclqclr` `Tfrmclxx` `Tfrmclyjz` `Tfrmzzwlmz` `Tfrmtzwlznr` `Tfrmshtzd` `Tfrmclcgsj` `Tfrmclcgsjlr` `TfrmStorePos` `TfrmStorePositionEdt` `TfrmWlQuInfo` `TfrmEditWlQuInfo` |
| **采购** | `Tfrmclcgjh` `TfrmclcgjhH` `Tfrmclcgjhlr` `Tfrmfindcgsq` `TfrmSetBuyQauantityAndGys` `TfrmBuyPrice` `TfrmBatchAdjustSalePrice` |
| **销售 / 发货** | `Tfrmfh` `Tfrmfhdlr` `Tfrmxsfh` `Tfrmxsfhlr` `Tfrmsailprice` `TfrmSailDetails` `TfrmSailPriceAudit` `TfrmChooseFhdForCar` `TfrmTotalSale` `TfrmSimpleFhjh` `Tfrmxsyftzml` `Tfrmywfjs` `Tfrmyfkbook` |
| **配车 / 车辆** | `TfrmCarManageCata` `TfrmCarManageDet` `TfrmChooseYfCar` `TfrmChoseFhdForCar` |
| **财务（应收/应付/资金）** | `Tfrmyfzk` `Tfrmyfzktz` `Tfrmyfkmxz` `Tfrmyftzwlznr` `Tfrmyszk` `Tfrmyszkml` `Tfrmyszkrjz` `Tfrmyszktz` `Tfrmyskmxz` `Tfrmyskwkpmx` `TfrmHtAccBook` `TfrmCapitalAccount` `TfrmCapitalMain` `TfrmAlBalance` `TfrmWastAlDetails` `TfrmWasteAlCata` `TfrmOutDoPriceSettle` `TfrmOrderDoSettle` `TfrmBillCatalog` |
| **人事 / 工资** | `Tfrmygxx` `Tfrmxgyg` `TfrmEmployeeTrans` `TfrmWagesRpt` `Tfrmfindyg` `TfrmYgxxFile` |
| **质检 / 化验** | `TfrmQaDataCata` `TfrmQaItems` `TfrmQaLblSet` `TfrmEditQaRecorder` `TfrmVieQaItemPdf` `Tfrmhysjlr` `Tfrmhysjml` |
| **设备报修 / 能耗计量** | `Tfrmsbxxxg` `Tfrmscsb` `TfrmSbRepairEdit` `TfrmSbRepairCata` `TfrmEnergyMeterSet` `TfrmMeterRecorderCata` `TfrmEditMeterRecorder` `TfrmEditEnergyMeterSet` `TfrmMeterShared` `TfrmChooseEnergyMeter` |
| **文档 / 报表 / 打印** | `TfrmDocCata` `TfrmDocDetails` `TfrmEdtBill` `TfrmFormat` `TfrmPrtPageSet` `TfrmSetDoPrintCol` `TfrmSetDbGridDisplayCol` `TfrmFutureReport` `TfrmCustomerReport`(客户化) |
| **导入 / 工具** | `TfrmImportData` `TfrmImportPreOrder` `TfrmImportReciData` `Tfrmdatatools` `Tfrmwriteinfo` |
| **通用选择器（~40 个）** | `TfrmChooseOrder` `TfrmChooseOrderAndDo` `TfrmChooseMaterialNeed` `TfrmChooseQaItem` `TfrmChooseCompany` `TfrmChooseGoodsType` `TfrmChoosePosition` `TfrmChoosePh` `TfrmChooseJobStation` `TfrmChooseClcz` `TfrmChooseClrkdml` `TfrmChoosePrjCata` `TfrmChooseSailBill` `TfrmChooseDoType` … |
| **查找器（`T*find*`）** | `TFrmzxd2findgy` `TFrmzxdfindbm` `TFrmzxdfindcl` `TFrmzxdfindkh` `TFrmzxdfindsb` `TFrmzxdfindyg` `TFrmfindyg` `TFrmFindrkgys` `TFrmlookupobject` |

> 完整 357 条见 `静态提取\form_classes.csv`。

**读法**：
- 窗体命名用**拼音缩写**（`khdd`=客户订单、`clcgsj`=材料采购申请、`mjgl`=模具管理、`yszk`=应收账款）→ 与业务术语一一对应。
- **通用选择器 + 查找器约占 1/4**，说明客户端大量复用"选择弹窗"模式（这也是 ERP 类系统的典型做法）。
- 存在**成对窗体**（如 `Tfrmmjgl` / `TfrmmjglD`、`TfrmPlanOrder` / `TfrmPlanOrderx`）→ 主表 + 明细 / 主版 + 扩展版。

---

## 3. 内嵌 SQL（768 条）

- 产出：`静态提取\embedded_sql.csv`
- 特征：客户端把 **SQL 语句硬编码在程序里**（`select … from khddnr`、`insert into pubygxxFiles …`），与"直连数据库"的两层架构一致。
- 用途：可作为"**功能 → SQL → 表**"映射的**离线素材**（不必运行程序即可推断某界面访问哪些表）。

**可安全使用的推论**：结合已有 `db_export` 的 183 张表 + 153 个存储过程，可以把"哪个界面读写哪些表"静态地串起来。

---

## 4. URL / 端点 / 地址（完整、唯一）

| 值 | 说明 |
|---|---|
| `/xdMrp/FileHasExists.do?` | 服务端端点 |
| `/xdMrp/downPdf.do?` | 服务端端点 |
| `/xdMrp/ftpPdf.do?` | 服务端端点 |
| `/xdMrp/getQRCode.do?` | 服务端端点 |
| `http://www.qusoft.com` | **控件厂商**（曲速/组件）主页，非业务 |
| `127.0.0.1` / `0.0.0.1` | 本地回环占位 |

**没有发现**：任何 ERP 地址、任何第三方域名、任何其它服务器 IP。→ 印证《MES_接口与外部关系》的"封闭系统"结论。

---

## 5. 中文串提取（33 万条）与交叉验证

- 产出：`静态提取\chinese_strings.csv`（UTF-16LE + GBK 合并去重）
- 交叉验证：**数据库 `sys_power` 的 54 个模块名，有 27 个在客户端字面出现**。

**为什么只有 27/54？**（三条原因，均为真实情况）
1. **命名不同**：数据库叫"员工与部门信息"，客户端界面可能叫"员工信息"等。
2. **模块仅在数据库侧存在**：如"系统管控""应收管理"等 DB 模块名未作字面量出现——功能可能以别的方式实现，或由别的窗体承载。
3. **提取粒度**：字符串被 4 字节 / 非文本字节打断时会被切碎。

> 结论：**数据库 `sys_power` 是功能目录的权威来源**；客户端静态串用于佐证与补充，不能反过来否定数据库。

---

## 6. 与其它两路的互补关系

| 想知道的 | 看哪里 |
|---|---|
| 有哪些**功能/权限**（权威） | 数据库 `sys_power`（214 项） |
| 每个账号**能看哪些** | 数据库 `sys_czy.useqx`（位掩码） |
| 有哪些**界面实现** | 本文件 §2（357 窗体） |
| 界面**当前长什么样** | 《MES_UI能力树_运行态》 |
| 单据**有哪些字段** | `SOFTSYS.INI[PrintFormat]` |
| 功能**读写哪些表** | 内嵌 SQL §3 + 已有 153 存储过程源码 |

---

### 附件（`静态提取\`）

| 文件 | 大小 | 内容 |
|---|---|---|
| `form_classes.csv` | 10 KB | **357 个窗体类名** |
| `embedded_sql.csv` | 625 KB | 768 条内嵌 SQL |
| `chinese_strings.csv` | 1.4 MB | 中文串（UTF-16LE+GBK） |
| `urls_endpoints.csv` | 249 B | URL / 端点 / 地址（7 条） |
| `all_ascii_strings.txt` | 2.8 MB | 全部 ASCII 串（原始） |

---

*本文全部内容由对 `E:\MES\XDAPP.exe` 的只读字节分析得出；未运行程序、未连接数据库、未做任何写操作。*
