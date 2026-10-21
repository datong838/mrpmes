# MES 桌面客户端 · 服务关系与对外接口（详情）

> 数据来源：`E:\MES\XDAPP.exe` 静态解析 + 数据库只读导出 + 本机实时网络/进程观测。
> **全程只读**：未写 `E:\MES`、未写生产库、未模拟任何操作、未对 7688 做任何登录尝试。
> 采集时间：2026-10-09。

---

## 一、全景拓扑（三节点，无第四方）

```
                    ┌──────────────────────────────────────────────┐
                    │        云主机  121.237.178.165               │
                    │  ┌────────────────────┐ ┌────────────────┐   │
   ┌───────────┐    │  │ SQL Server 2008 R2 │ │ Tomcat 8.0.30  │   │
   │ 桌面客户端 │    │  │  端口 55310        │ │  端口 7688     │   │
   │ XDAPP.exe ├────┼──►  库 xd2025/master  │ │ /xdMrp/*.do    │   │
   │ (本机)     │    │  │  183表/153过程     │ │ Spring MVC     │   │
   └───────────┘    │  └────────────────────┘ └───────┬────────┘   │
        │           │                                   │ FTP 落地   │
        │           └───────────────────────────────────┼───────────┘
        └──── 无任何到 ERP / 第三方系统的连接 ────────────┘
```

**实测端点存活状态（2026-10-09）**

| 对端 | 端口 | 观测结果 |
|---|---|---|
| `121.237.178.165` | **55310**（TDS） | ✅ 通。`XDAPP.exe`(PID 3064) 保持 **1 条常驻 ESTABLISHED** |
| `121.237.178.165` | **7688**（HTTP） | ⏸ 当前 0 连接 —— HTTP 是**按需发起、用完即断**，符合"打开图纸/上传报告时才调"的行为 |
| 其他端口 | — | ❌ 全关（此前侦察已确认） |
| ICMP | — | ❌ 禁 ping（是错觉来源） |

---

## 二、客户端 → 数据库（最主要的一条）

| 项目 | 事实 |
|---|---|
| 架构 | **两层**：`XDAPP.exe` 用 ADO（`SQLOLEDB.1`）**直连** SQL Server，无中间件层 |
| 端口 | **非默认 55310**（所以 1433 探测全 closed） |
| 引导流程 | ① 连 `master` → 查 `xdYearDatabase`（`WHERE nowYear='Y'`）→ 拿到**年度库名**（现为 `xd2025`）与 **`serverIp`**；② 再连业务库 |
| 连接串出处 | **程序内置**（Delphi 运行时拼装，`SOFTSYS.INI` 里那条不是 DB 口令） |
| 连接保持 | 长连接常驻（连接池形态），客户端全程在线 |
| 账号 | `mrp_sa`（实测 `is_sysadmin=1`，最高权限） |

> 这条关系决定了一件事：**客户端的"业务能力"等于"它有权限执行哪些 SQL"**。它没有服务端业务逻辑层，一致性靠 153 个存储过程 + 客户端自身。

### 引导 SQL（原文，去敏）
```sql
-- 连接串前缀： Initial Catalog=master ; Data Source=<host>,55310
select accYear,databaseName,nowYear,datasetDetail,version,serverIp
  from xdYearDatabase where nowYear='Y' order by accYear
```

---

## 三、客户端 → 云服务端（HTTP 接口，共 4 个）

**基线地址是动态的**：主机名取自上面那句 SQL 的 `serverIp` 字段，端口硬编码 `7688`，路径前缀 `/xdMrp/`。
所以 **Web 服务端与数据库在同一台云主机**，客户端只认一个 IP。

| # | 方法 | 端点 | 关键参数 | 返回 | 用途 |
|---|---|---|---|---|---|
| **R3** | GET | `/xdMrp/FileHasExists.do` | `validCode=1298214621`、`path`、`fileName` | `application/json` | 探测服务端文件是否存在（上传/下载前先判断） |
| **R4** | GET | `/xdMrp/downPdf.do` | `validCode`、`path`、`fileName` | PDF 文件流 | **下载** PDF（质检报告 / 产品图纸 / 加工图纸）到本机显示 |
| **R5** | POST | `/xdMrp/ftpPdf.do` | `validCode`、`path`、`fileName` + 表单域 `fileName` | — | **上传** PDF（`Content-Type: multipart/form-data;boundary=…`） |
| **R6** | GET | `/xdMrp/getQRCode.do` | `userCode`、`prjNoAndRow`、`validCode` | `application/json`（含 `create_qrcode_ok:`、`qrcode`） | 生成二维码（**扫码报工 / 工序流转扫码**） |

**三点值得注意：**

1. **`validCode=1298214621` 是硬编码在客户端里的固定校验串**（4 个端点都一样）——它充当"接口口令"，任何人拿到这个常量就能直接调这 4 个接口。
2. **`path` 参数是服务端文件路径**，直接由客户端传入 → 是个**路径可控面**（只读观察结论，未做任何测试）。
3. 客户端侧的 HTTP 栈是 **WinInet**（Windows 原生），不是第三方库；另有 WinSock（`socket`/`closesocket`）用于底层连接。

### 这 4 个接口对应哪些界面（从窗体反查）

| 端点 | 对应的客户端窗体（示例） |
|---|---|
| `downPdf.do` / `ftpPdf.do` | `TfrmVieQaItemPdf`（质检指示图）、`TfrmViewPmNoFile`（加工图纸）、`TfrmmodelView`（图纸浏览）、`TfrmYgxxFile`（员工附件文件） |
| `getQRCode.do` | `TfrmOtherGySccl`（工序报工）、业务导航里的「扫码报工」 |
| `FileHasExists.do` | 上述上传前的前置探测 |

---

## 四、附件/PDF 文件流（HTTP + FTP + 表 三件套）

```
[客户端] 选中文件
   │ ①GET  FileHasExists.do ──► 服务端检查 path+fileName 是否已存在
   │ ②POST ftpPdf.do (multipart) ──► 服务端接收 → 服务端执行 FTP 落地
   │ ③INSERT/UPDATE 数据库 ──► pubygxxFiles / wlQuInfo.ftpFileName 登记文件名
   ▼
[数据库] pubygxxFiles(ygdm, cx, fileName, serverFileName, fileDetails, ftpDatetime, ftpPerson)
```

**关键点**：**客户端自己不跑 FTP**——FTP 动作发生在服务端（7688 应用）内部。客户端只做 HTTP + 数据库登记。这解释了为什么客户端里只有 `file`/`fileName`/`ftpPerson` 而没有 FTP 主机配置。

相关表与字段（证据）：
- `pubygxxFiles`：`select a.ygdm,a.cx,a.fileName,a.serverFileName,a.fileDetails,a.ftpDatetime,a.ftpPerson,b.ygxm ftpPersonName from pubygxxFiles a left join pubygxx b on a.ftpPerson=b.ygdm`
- `wlQuInfo.ftpFileName`：客户投诉附件文件名
- 插入语句：`insert into pubygxxFiles(ygdm,cx,fileName,serverFileName,ftpDatetime,ftpPerson) values (…, CONVERT(varchar(30), GETDATE(), 120), …)`

---

## 五、客户端 → 其他系统（ERP 等）—— **结论：不存在**

这条我做了**四路交叉验证**，结论一致：

| 验证路径 | 结果 |
|---|---|
| 数据库链接服务器 `sys.servers` | **0 行**（没有任何 linked server） |
| 153 个存储过程 + 24 视图源码全文检索 `http`/`erp` | **0 命中**（此前的命中全是子串误判：`dosl`、`orderPayDet`、`goodsperprice`） |
| `XDAPP.exe` 全域字符串扫描 `https?://` | **只有 1 个**：`http://www.qusoft.com` = 第三方报表/控件厂商的"关于"链接，**不是业务集成** |
| `XDAPP.exe` 关键词 `ERP/用友/金蝶/SAP/钉钉/微信/SMTP/SMS` | 全部为**误命中**（如 `TQR*` 组件名被读成 `"TOR"/"TQR"`），**无任何真实引用** |

**所以：这套 MES 是一个"孤岛式"系统——对外只有 ①数据库直连 ②四个文件/二维码 HTTP 接口，没有与 ERP、财务、税控、消息平台做任何对接。** 与外部世界的业务数据交换，目前只能靠**人工导出 Excel**（程序内 `Excel` 相关串 42 处，是导出/导入功能）。

---

## 六、隐性依赖：授权与机器绑定

| 依赖 | 证据 | 影响 |
|---|---|---|
| **产品授权到期校验** | `TFRMMAIN` 上直接挂着标签：**「软件已到期，请按合同付清余款」**、「重新注册」 | 授权由厂商控制，是**业务连续性风险点** |
| **机器绑定** | 历史侦察中 Web 端报 **「认证当前登录电脑失败」**；库表 `sys_czy.computer/computer1/computer2/computer3` 记录账号可登录的电脑 | 换机/重装需厂商重新授权 |
| **PC 端白名单** | 表 `gyPcPower`（4 行） | 限制可运行客户端的机器 |

---

## 七、与 Web 业务平台（7688 `/xdMrp/`）的关系

| 项目 | 事实 |
|---|---|
| 入口 | `http://121.237.178.165:7688/xdMrp/login.do` → `checkLogin.do`（Tomcat 8.0.30 + Spring MVC） |
| 厂商/产品 | `com.forinsoft.fandMrp.kingPower`（forinsoft / fandMrp） |
| 与桌面端的关系 | **同主机、同厂商、不同客户端形态**；桌面端只用了它的 4 个**.do 文件接口**，并没有走它的完整业务页面 |
| 是否共用同一套账号/库 | **未验证**——按红线要求，**没有对 7688 做任何登录提交**。如需确认，须在获得授权后由人工在浏览器里正常登录观察 |

---

## 八、服务关系总表（可直接查）

结构化清单见：**`D:\MES\MES客户端解析\服务关系\service_relations.csv`**（11 条关系，含方向/对端/协议/端点/契约/用途/证据）。

| ID | 方向 | 对端 | 协议 | 内容 |
|---|---|---|---|---|
| R1 | 客户端→云 | 55310 | TDS | 引导：查 `xdYearDatabase` 取年度库与 `serverIp` |
| R2 | 客户端→云 | 55310 | TDS | 业务库 `xd2025` 全部读写 |
| R3 | 客户端→云 | 7688 | HTTP | `FileHasExists.do` 文件存在性 |
| R4 | 客户端←云 | 7688 | HTTP | `downPdf.do` 下载 PDF |
| R5 | 客户端→云 | 7688 | HTTP POST | `ftpPdf.do` 上传 PDF(multipart) |
| R6 | 客户端←云 | 7688 | HTTP | `getQRCode.do` 二维码 |
| R7 | 服务端内部 | 本机 | FTP | 文件 FTP 落地（客户端不参与） |
| R8 | 客户端↔库 | xd2025 | TDS | `pubygxxFiles` / `wlQuInfo` 附件登记 |
| R9 | 客户端→库 | xd2025 | TDS | 授权到期/机器绑定校验 |
| R10 | 客户端→库 | xd2025 | TDS | `sys_czy` 电脑绑定 |
| R11 | — | ERP/第三方 | — | **不存在**（结论项） |

---

## 九、风险提示（只读观察，未做任何处置）

| 级别 | 事项 | 说明 |
|---|---|---|
| 🔴 高 | 数据库账号 `mrp_sa` 为 **sysadmin** 且口令硬编码在客户端 | 任何拿到 `E:\MES` 目录的人 = 拿到生产库最高权限 |
| 🔴 高 | 4 个 Web 接口用**硬编码固定 `validCode`** 做校验 | 校验常量一旦泄露，接口就等于无鉴权 |
| 🟠 中 | `path` 参数由客户端直传服务端 | 文件路径可控面（未测试） |
| 🟠 中 | 授权到期标签常驻主窗体 | 授权中断 = 全线停摆，无本地兜底 |
| 🟡 低 | 数据库 SQL Server 2008 R2 已 EOL、SIMPLE 恢复 | 见《MES_数据库结构总览》 |

---

*本文件由只读静态分析生成；生成脚本：`脚本\build_service_relations.py`。相关证据见 `探查证据\客户端内嵌URL与接口.txt`、`探查证据\进程与连接_probe.txt`。*
