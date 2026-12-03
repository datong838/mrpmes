# 老机器取证清单：T5 错误码反查 + T6 modalTmpl 补拉

> **状态（2026-12-02 13:30）：已回执并收口，本文保留为取证方法记录，结论以两份收口文档为准：**
> - T5 → `T5-错误码收口-老码语义与新码映射.md`（客户端只做成功/失败二值判断，无逐码 UI 文案）
> - T6 → `T6-modalTmpl落地口径.md`（53 条已到手 472,296 字节；**两处修正**：前导是 **40** 字节非 32、
>   魔数在 **offset 0x28**；本体熵 7.99 → **不透明二进制，不能解析成 JSON layout**）
>
> 回执材料：`docs/system/旭德MES客户端解析/符号业务解析释义/`（T5 逆向结论 + chinese_strings_fixed.csv
> 30,696 条 + modalTmpl/ 53 个 bin + 清单.csv）。
>
> 以下为原始出稿内容（取证方法留档，其中 §1.3 的 `case '1w': ShowMessage(...)` 假设已被证伪）。

> 2026-12-02 出稿。用途：带去老 MES 机器（客户端所在机 + SQL Server 121.237.178.165:55310）
> 现场取证。文档自包含——所有本地证据路径、SQL、命令都直接可执行，不需要回读本仓。
>
> 两件事互相独立，可分开做：
> - **T5**：搞清存储过程错误码（'1w'/'2a' 这类）在客户端到底提示什么 → 主要在**客户端机器**取证
> - **T6**：把 `lblSetDetails.modalTmpl` 53 条标签模板版式本体拉回来 → 主要在**数据库**取证

---

## 〇、背景一句话

- 老 MES = Delphi 客户端 + SQL Server 2008 R2 库（xd2025）。153 个业务存储过程的错误处理
  只返回**字符串码**（`@result` 输出参数），码的含义不在数据库里，只在客户端程序的
  UI 提示逻辑中。新系统要把这些码换成可读的命名错误码，**前提是先知道每个码老客户端提示什么**。
- 标签打印模板表 `lblSetDetails` 当初拉全量 CSV 时，`modalTmpl` 列（image 二进制 LOB）
  被剔除没拉，导致"标签长什么样"（版式）这块数据缺失。这次去补拉并探明其格式。

---

# 一、T5 错误码反查

## 1.1 码值从哪里来（源头与字段）

- **源头**：老库 153 个业务存储过程（本地已全文导出）。
  本地证据目录：`docs/dbmodule/旭德MES解析/MES数据库解析/源码导出/存储过程/`（153 个 .sql 文件）。
- **字段/参数**：每个过程有一个输出参数 `@result`（字符串）。出错时不抛异常，
  而是给 `@result` 赋一个短字符串码然后 return，客户端按码值弹窗/提示。
  赋值形态三种写法（统计时已归一）：
  ```sql
  set @result='1w'      /  set @result = '1w'  /  if @@error<>0 set @result='0C'
  ```
- 153 个过程中 **132 个含 @result**，赋值约 700 处。

## 1.2 码值全集（本地已统计，不需要重查）

按赋值处数排（部分）：

| 码 | 处数 | 推断含义 | | 码 | 处数 | 推断含义 |
|---|---:|---|---|---|---:|---|
| `'00'` | 268 | 成功 | | `'0B'` | 12+ | ? |
| `'01'` | 156 | 成功/部分成功 | | `'0C'` `'0D'` | 各 9/5 | ? |
| `'03'` | 19 | ? | | `'0a'` `'0v'` `'0e'` `'0g'` | 各 2~5 | ? |
| `'53'` `'05'` `'06'` `'07'` `'08'` | 各 5~9 | ? | | `'1p'` `'1R'` `'2R'` `'5T'` | 各 2~7 | ? |
| `'11'` `'12'` `'13'` `'14'`~`'17'` | 各 1~7 | ? | | `'a1'`~`'a5'` `'b1'` `'b3'`~`'b6'` | 各 1~5 | ? |
| `'41'` `'42'` `'51'` `'52'` `'31'` `'32'` `'63'` `'73'` `'91'` | 各 1~3 | ? | | `'s2'`~`'s6'` `'S1'`~`'S4'` `'P7'`~`'P9'` `'D1'` `'t1'` `'x1'` `'g1'` `'g2'` | 各 1~4 | ? |
| **`'1w'`~`'9w'`** | 各 1~2 | **重点反查** | | `'1201'` `'1001'` `'0801'`~`'0803'` `'0301'` `'0302'` `'0701'` | 各 1~2 | ? |
| **`'1a'`~`'7a'`** `'1c'` `'2c'` `'1d'` `'3d'` | 各 1~2 | **重点反查** | | `'0A'`~`'0f'` `'0H'` `'0K'` `'0p'` | 各 1~5 | ? |

**核心问题：字母系码（w/a/c/d 系 + 上面全部 '?' 码）每个在客户端 UI 上提示什么文案、触发什么行为。**

## 1.3 字母系码分布明细（本地已定位到文件与行号）

含字母系码的 15 个过程（本地文件名即线上过程名，去掉 `dbo.` 前缀）：

| 过程（本地文件） | 字母码（行号） | 业务 |
|---|---|---|
| `dbo.edit_xsfhdnr.sql` | 4w/5w/1d/1c/2c/3d(69~142)、1w/2w/3w/6w/7w/8w/9w(155~198)、1a~7a(218~268) | 销售发货登记 |
| `dbo.edit_2025xsfhdnr.sql` | 同上（2025 年副本） | 同上 |
| `dbo.edit_FinishDetails.sql` | 0a(117)/0v(249)/0B(257)/1R(349)/5T(491)/2R(522)/1p(554) | 完工登记 |
| `dbo.edit_2024FinishDetails.sql` / `edit_2026FinishDetails.sql` | 同上（按年份的硬编码副本） | 同上 |
| `dbo.edit_clckdnr.sql` | 1A(69)/1B(76,108)/1C(117,124) | 材料出库 |
| `dbo.edit_clrkd.sql` / `edit_new_clrkd.sql` | 0A(88)/0B(124,209)/0C(173) | 材料入库 |
| `dbo.edit_clqcpdbnr.sql` | 0K(158)/0H(166) | 材料期初盘点 |
| `dbo.edit_new_gyxx.sql` | 0b(37)/0c(54)/0e(60)/0d(63)/0f(66) | 工艺信息 |
| `dbo.edit_wlmz.sql` / `edit_2025wlmz.sql` | 0B(84)/0C(97)/0D(108,141)/0e(144)/0g(147) | 物料模铸 |
| `dbo.edit_outDoCkd.sql` / `edit_outDoRkd.sql` | 0a/0v/0B/1p/0p | 出入库执行 |
| `dbo.edit_ygxx.sql` | 0B(90)/0D(112) | 员工信息 |

### `edit_xsfhdnr` 逐码的"服务端失败点"（本地从 SQL 上下文推断，供比对用）

注意：下面是**哪个 SQL 语句失败**，不是 UI 文案。UI 文案正是要取证的东西。

| 码 | 行号 | 失败的语句（服务端推断） |
|---|---|---|
| 4w | 69 | UPDATE `wlGyStore`（工序库存扣减，gydm='009'） |
| 5w | 78 | UPDATE `wlGyStore`（第二处库存扣减） |
| 1d | 86 | INSERT `wlGyStore`（无库存记录时插负数行） |
| 1c/2c | 126/134 | UPDATE `wlGyStore`（upe 归还旧库存两步） |
| 3d | 142 | INSERT `wlGyStore`（归还旧库存负数行） |
| 1w | 155 | INSERT `xsfhdml`（发货单主表） |
| 2w | 164 | UPDATE `khddnr`（回写订单已发数量 sjfhsl/sjfhhssl） |
| 3w | 171 | INSERT `xsfhdnr`（发货明细） |
| 6w | 182 | SELECT 联查校验（xsfhdnr×xsfhdml） |
| 7w | 189 | UPDATE `xsfhdml`（upe 主表） |
| 8w | 198 | UPDATE/INSERT `xsfhdnr`（upe 明细） |
| 9w | 207 | UPDATE `khddnr`（upe 回写订单） |
| 1a | 218 | UPDATE `khddnr`（del 回减旧订单已发数） |
| 2a | 228 | UPDATE `xsfhdnr`（del 改明细） |
| 3a | 236 | UPDATE `khddnr`（del 加回新订单） |
| 4a | 247 | SELECT 旧值快照（xsfhdnr×xsfhdml） |
| 5a | 254 | UPDATE `khddnr`（del 回减旧值） |
| 6a | 261 | DELETE `xsfhdml`（del 明细） |
| 7a | 268 | UPDATE `xsfhdnr` SET cx=cx-1（del 行号重排） |

## 1.4 已排除的渠道（在老机器上**不用**再找这些）

| 渠道 | 结果 |
|---|---|
| `MES_存储过程参数契约.md`（本地解析文档） | 无 `@result` 记录 ❌ |
| 本地 `all_ascii_strings.txt`（客户端 ASCII 字符串 2.8MB） | 搜不到任何码值 ❌ |
| 窗体解析目录（控件清单） | 只有控件清单，无文案 ❌ |
| 数据库表 | 无错误字典表迹象（可在老库顺手复核，见 1.6 步骤 0） |

## 1.5 `chinese_strings.csv` 双重编码病灶（本地证据，说明为什么要重新提取）

本地唯一希望 `docs/system/旭德MES客户端解析/MES客户端解析/静态提取/chinese_strings.csv`
（8.7MB，约 334k 行中文文案）**编码坏了**，无法用于反查。字节级证据：

```
文件头 hex：
00000000: efbb bf74 6578 74 0d0a 00 c2a0 00 e5 9993 0d0a 00 c380 ...
          ↑UTF-8 BOM  "text"  ↑0x00 夹杂  ↑mojibake 特征（c2a0=U+00A0、c380=À、e0b9b5 等高位 Latin-1 再编码痕迹）
```

特征：UTF-8 BOM + 每条记录间夹 `0x00` 字节 + 大量 CP1252/Latin-1→UTF-8 二次编码痕迹。
**推断**：原始提取时把 UTF-16LE 字节流按 Latin-1/CP1252 解码后另存为 UTF-8（Delphi 程序
字符串内部常是 UTF-16）。此文件不可修复到可信程度，**请在老机器上重新提取**（要求见 1.6 步骤 2）。

## 1.6 请在老机器上做的事（按顺序）

### 步骤 0（可选，1 分钟）：老库顺手复核有无错误字典表
```sql
SELECT name FROM sys.tables WHERE name LIKE '%msg%' OR name LIKE '%error%' OR name LIKE '%err%';
SELECT name FROM sys.columns WHERE name LIKE '%msg%' OR name LIKE '%result%';
```
若发现疑似字典表，先 `SELECT TOP 50 *` 看内容再决定是否导出。

### 步骤 1（最重要）：客户端程序里搜码值字符串
Delphi 把字符串常量明文编进 exe/dll，`'1w'` 这类两字符码可直接二进制搜到。

```bat
:: 在客户端安装目录（exe 和同目录 dll/bpl）搜，逐个码跑：
cd /d "C:\老MES客户端安装目录"
for %c in (1w 2w 3w 4w 5w 6w 7w 8w 9w 1a 2a 3a 4a 5a 6a 7a 1c 2c 1d 3d 1p 1R 2R 5T 0a 0v 0B 0C 0D 0e 0g) do (
  findstr /m /c:"%c" *.exe *.dll *.bpl 2>nul && echo 码=%c 命中
)
```

**若机器上有 Delphi 源码（.pas/.dfm 文件）**——直接搜源码并保留上下文，这是最好情形：
```bat
findstr /s /n /c:"'1w'" *.pas > D:\MES\t5\code_1w.txt
findstr /s /n /c:"'2a'" *.pas > D:\MES\t5\code_2a.txt
:: ...每个码一份；再把命中的 .pas 文件里该分支前后的 ShowMessage / MessageBox / label.Caption 拷出来
```

要找的形态（Delphi 伪码示意，实际以此为准）：
```pascal
if Edit_xsfhdnr(..., @result) then ...
case result of
  '1w': ShowMessage('发货单主表保存失败');   ← ← ← 我们要的就是这种分支的文案
  '2w': ShowMessage('订单已发数量回写失败');
  ...
end;
```

### 步骤 2：重新提取客户端中文文案（替代坏掉的 chinese_strings.csv）

从 exe/dll/dfm 提取全部中文 UI 字符串，**编码要求（关键）**：
- 输出 **UTF-8（带 BOM）或 UTF-16LE（带 BOM）**，二选一；
- 禁止中间经过 Latin-1/CP1252 转码；
- CSV 三列：`form,component,text`（窗体名、控件名/单元名、文案原文）；
- 换行内嵌时用 `\n` 转义，避免破坏行结构。

Delphi .dfm 里中文是 `#NNNNN` 十进制 Unicode 转义（如 `'产品'#26631#31614`），
提取时请把 `#NNNNN` 还原成真实字符再输出。

### 步骤 3：客户端读 @result 的分发点（若源码在）
搜 `@result` 的 PChar 接收变量名（常见 `result` 传参后按值 case），把**分发函数所在单元名 +
每个 case 分支文案**一并导出。这比逐窗体搜更快。

## 1.7 回传格式要求（T5）

1. **码值对照 CSV**：`code,procedure,form_or_unit,ui_text,behavior`（码、老过程名、窗体/单元、提示文案原文、行为如"阻断+弹窗"）——UTF-8 带 BOM；
2. 步骤 1 的 findstr 命中文件原样打包；
3. 重新提取的中文文案 CSV；
4. 反查不出的码**不用猜**，在 CSV 里 ui_text 留空即可（我们按"动作+失败点"重新命名）。

---

# 二、T6 modalTmpl 补拉

## 2.1 已知事实（全部本地核实过）

| 项 | 内容 |
|---|---|
| 表 | `dbo.lblSetDetails`（标签/单据打印模板定义，53 行） |
| 声明列（老库元数据 `columns.csv`） | `lblId int NOT NULL` / `lblName varchar(60)` / **`modalTmpl image NULL`** / `dataSql varchar(3000)` / `assDataSql varchar(3000)` / `qaFlag int NULL` |
| 已拉到 | `lblId, lblName, dataSql, assDataSql, qaFlag` 5 列（本地 `docs/dbmodule/旭德MES解析/线上数据/数据/lblSetDetails.csv`，1752 行含多行 SQL） |
| **没拉到** | `modalTmpl`——当年拉取剔除的 LOB 列。**image 类型 = 二进制大对象**，里面是模板版式本体 |
| modalTmpl 的作用 | 决定标签**长什么样**：字段位置、字体、条码位置。dataSql 只管数据从哪来 |
| 为什么必须补 | 版式是客户验收标准；新系统承接位 `label_template_revision.layout` 已为此预留 |
| 线上库 | `xd2025`，SQL Server 2008 R2，`121.237.178.165:55310`（引用《全量拉取完成报告》2026-11-26） |

已知 53 条里的样例（lblId | lblName）：`-2 申请物料`、`-1 仓库发货单/无抬头`、
`1 销售结算单`、`2 作业令跟踪卡`、`3 仓库发货单`、`4 发货退货单`、`5 产品标签`、
`7 外协加工出库单` …（全 53 条清单在本地 CSV）。

## 2.2 待探明的问题（4 个）

1. **大小分布**：53 条 DATALENGTH 各多少字节（决定导出方式与耗时）；
2. **内容格式**：image 前几十字节的 hex——判断是 XML 文本 / RTF / Delphi 流对象 /
   FastReport(.frf) / QuickReport / 压缩包。**这决定新系统怎么解析 layout**，是最关键的一问；
3. **可文本比例**：能否 `CAST` 成 varchar 看出可读内容（若 image 里存的是文本）；
4. **完整性**：53 行是否每行 modalTmpl 都非 NULL，lblId↔lblName 有无空缺。

## 2.3 补拉 SQL（按顺序执行，全程只读）

### 步骤 1：量长度 + 完整性（先跑这个）

```sql
SET TEXTSIZE 2147483647;   -- 防 image/text 被截断成 4KB
SELECT lblId, lblName,
       DATALENGTH(modalTmpl) AS bytes,
       CASE WHEN modalTmpl IS NULL THEN 'NULL' ELSE 'OK' END AS has_value
FROM dbo.lblSetDetails (NOLOCK)
ORDER BY lblId;
```
预期 53 行；把结果存 `D:\MES\t6\size_report.csv`。

### 步骤 2：格式探针（每条取前 64 字节 hex + 前 100 字节文本试探）

```sql
SET TEXTSIZE 2147483647;
SELECT lblId, lblName,
       CONVERT(varbinary(64), SUBSTRING(modalTmpl, 1, 64))  AS head_hex,
       CONVERT(varchar(100), SUBSTRING(modalTmpl, 1, 100))  AS head_text
FROM dbo.lblSetDetails (NOLOCK)
ORDER BY lblId;
```
- `head_text` 若出现 `<?xml` / `{\rtf` / 可读中文 → 是文本型模板，好办；
- `head_hex` 若以 `TPF0` 开头 → Delphi 流对象（窗体序列化）；若是压缩头/乱码 → 记录前 16 字节，回来一起判断。

### 步骤 3：逐条导出本体（每条一个文件，不进主表）

**方式 A（推荐，与上次拉取同一工具链）**：PowerShell 逐条读字节落盘：

```powershell
# D:\MES\t6\pull_modalTmpl.ps1   （账号密码按上次 pull_executor.ps1 的配置替换）
$connStr = "Server=121.237.178.165,55310;Database=xd2025;User Id=<账号>;Password=<密码>;"
New-Item -ItemType Directory -Force -Path D:\MES\t6\blobs | Out-Null
$cn = New-Object System.Data.SqlClient.SqlConnection($connStr); $cn.Open()

# 取全部 lblId
$cmd = $cn.CreateCommand()
$cmd.CommandText = "SELECT lblId FROM dbo.lblSetDetails (NOLOCK) ORDER BY lblId"
$reader = $cmd.ExecuteReader()
$ids = @(); while ($reader.Read()) { $ids += $reader.GetInt32(0) }
$reader.Close()

# 逐条导出
$log = @()
foreach ($id in $ids) {
  $c2 = $cn.CreateCommand()
  $c2.CommandText = "SELECT lblName, modalTmpl FROM dbo.lblSetDetails (NOLOCK) WHERE lblId=@id"
  $null = $c2.Parameters.Add("@id", [System.Data.SqlDbType]::Int); $c2.Parameters["@id"].Value = $id
  $r = $c2.ExecuteReader()
  if ($r.Read()) {
    $blob = $r["modalTmpl"]
    $name = $r["lblName"]
    $r.Close()
    if ($blob -is [DBNull] -or $blob.Length -eq 0) {
      $log += "$id | $name | NULL"; continue
    }
    $bytes = [byte[]]$blob
    $path = "D:\MES\t6\blobs\modalTmpl_$id.bin"
    [System.IO.File]::WriteAllBytes($path, $bytes)
    $head = ($bytes[0..15] | ForEach-Object { $_.ToString("X2") }) -join ""
    $log += "$id | $name | $($bytes.Length) bytes | $head"
  } else { $r.Close() }
  Start-Sleep -Seconds 10   # 只读纪律：条间歇 10s
}
$cn.Close()
$log | Out-File D:\MES\t6\清单.csv -Encoding utf8
Write-Host "done: $($log.Count) rows"
```

**方式 B（备选）**：bcp 单条导出（image 类型必须 native 格式，不能用 -c）：

```bat
bcp "SELECT modalTmpl FROM xd2025.dbo.lblSetDetails WHERE lblId=5" ^
  queryout "D:\MES\t6\blobs\modalTmpl_5.bin" ^
  -S 121.237.178.165,55310 -U <账号> -P <密码> -n
```
（每条 lblId 跑一次；-n = native，保二进制不换码。）

## 2.4 回传格式要求（T6）

1. `blobs/` 目录：53 个 `modalTmpl_<lblId>.bin`（NULL 的跳过并在清单里标注）；
2. **清单 CSV**：`lblId,lblName,bytes,head_hex16,head_text100,format_guess`（UTF-8 带 BOM）；
3. 步骤 1/2 的两个查询结果原样带回。

---

## 三、安全纪律（与上次全量拉取相同，引用《全量拉取完成报告》）

- 单连接串行、全程只读（SELECT + NOLOCK），T6 全部查询均为此形态；
- 条间/批间 10s 间歇，间歇时可查阻塞与锁等待；
- 上次全程阻塞 = 0、锁等待 = 0，本次照此口径执行。

## 四、材料带回后我们做什么

| 材料 | 去向 |
|---|---|
| T5 码值对照 CSV | 产出「老码 → 客户端文案 → 新命名错误码」对照表，落进服务端错误码体系；反查不出的码按"动作+失败点"命名，请你确认可接受 |
| T5 中文文案 CSV | 反查的语料库（替代坏文件，长期复用） |
| T6 blob 53 条 | 判格式后写入 `label_template_revision.layout`，打通标签打印最后一块数据缺口 |
