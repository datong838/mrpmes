# MES 数据库 · 连接信息卡

> 归属：本项目专用（D:\MES）
> 记录时间：2026-10-08 16:40
> ⚠️ **本文件含明文口令，属敏感文件，禁止外发/上传/贴群。**
> 依据：用户 2026-10-08 明确授权"只读连 55310 的 xd2025"。

---

## 一、连接参数

| 项 | 值 |
|---|---|
| 主机 / IP | `121.237.178.165`（电信云主机，公网直连） |
| 端口 | **`55310`**（SQL Server 非默认端口；1433 是关闭的） |
| 实例 | 默认实例 `MSSQLSERVER`（连接串里**不要**写实例名） |
| 认证方式 | **SQL Server 身份验证**（SQL Login） |
| 登录名 | `mrp_sa` |
| 口令 | `XdMrp12345678` |
| 业务库 | `xd2025` |
| 系统库 | `master`（年度库指针表在这里） |
| 排序规则 | `Chinese_PRC_CI_AS` |
| 加密 | **关闭**（`encrypt=false`）——见第三节驱动注意 |
| 引擎版本 | SQL Server 2008 R2 Standard（`10.50.1600`，SP0） |
| 账号权限 | `sysadmin` + `db_owner`（**最高权限，使用须自律：只读**） |
| 实测状态 | 2026-10-08 16:37 单次连接**成功**，零重试 |

## 二、连接串（按工具选一种）

**ADO / OLEDB**（MES 客户端用的就是这种）
```
Provider=SQLOLEDB.1;Password=XdMrp12345678;Persist Security Info=False;User ID=mrp_sa;Initial Catalog=xd2025;Data Source=121.237.178.165,55310
```

**.NET / System.Data.SqlClient**（PowerShell、C#、SSMS 之外的自研脚本）
```
Server=121.237.178.165,55310;Database=xd2025;User ID=mrp_sa;Password=XdMrp12345678;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=15
```
> `ApplicationIntent=ReadOnly` 只是"意图声明"，2008 R2 标准版无 AlwaysOn，实际不会强制只读，**只读靠自律**。

**JDBC · Microsoft 官方驱动 mssql-jdbc**（DBeaver 默认）
```
jdbc:sqlserver://121.237.178.165:55310;databaseName=xd2025;encrypt=false;trustServerCertificate=true;loginTimeout=15
```

**JDBC · jTDS 驱动**（老版本 SQL Server 兼容性最好，作为备选）
```
jdbc:jtds:sqlserver://121.237.178.165:55310/xd2025
```

**ODBC**
```
Driver={SQL Server};Server=121.237.178.165,55310;Database=xd2025;Uid=mrp_sa;Pwd=XdMrp12345678;
```

## 三、驱动注意（2008 R2 的两个坑）

1. **TLS 握手**：SQL Server 2008 R2（SP0）通常只支持到 **TLS 1.0**，而新驱动默认要求 **TLS 1.2**。
   - **① 先试**：连接属性 `encrypt=false` + `trustServerCertificate=true`（不加密即绕过 TLS 协商）；
   - **② 再试**：URL 显式降级 —— `...;sslProtocol=TLSv1`
     → 完整：`jdbc:sqlserver://121.237.178.165:55310;databaseName=xd2025;encrypt=false;trustServerCertificate=true;sslProtocol=TLSv1`
   - **③ 兜底**：改用 **jTDS 驱动**（老驱动，对 2008 R2 兼容最好，可加 `;ssl=off`）。
2. **`useBulkCopyForBatchInsert` / 新语法**：2008 R2 不支持 `OFFSET ... FETCH`、`TRY_CONVERT`、`STRING_AGG` 等新语法。
   → 写查询用 `ROW_NUMBER()` / `TOP` 代替分页。

## 四、用它前先记住的三件事

1. **只能查，不能改。** 业务一致性由 153 个存储过程（`edit_*` / `DB_*` / `cacu_*`）维护，表之间很多连外键都没有。**任何写操作请走 MES 界面**。
2. **别开"自动提交/事务编辑"**。图形工具的表数据编辑功能对这张库等于直接改生产数据，用前把相关的"只读/只读模式"选项打开。
3. **年度库会变**：`master.dbo.xdYearDatabase` 里 `nowYear='Y'` 那一行才是当前业务库（现在= `xd2025`）。做跨年报表别忘了先读这张表。

```sql
-- 当前年度库（每年前先跑这一句）
SELECT accYear, databaseName, datasetDetail, nowYear, version, serverIp FROM master.dbo.xdYearDatabase WHERE nowYear='Y'
```

## 五、常用只读查询起手式

```sql
-- 库/表规模
SELECT COUNT(*) AS tables FROM sys.tables;
SELECT TOP 20 s.name+'.'+t.name AS tbl, p.rows, t.modify_date
FROM sys.tables t JOIN sys.schemas s ON s.schema_id=t.schema_id
LEFT JOIN sys.partitions p ON p.object_id=t.object_id AND p.index_id IN (0,1)
ORDER BY p.rows DESC;

-- 订单主表最近 20 单
SELECT TOP 20 khddbh, wfddbh, khdm, dhsj, jhsj, zt FROM dbo.khddml ORDER BY dhsj DESC;

-- 完工明细最近 20 条
SELECT TOP 20 flowVouId, wfddbh, pmno, finishDate, weight, quantity, scbz, stoveNO
FROM dbo.produceFinishDetails ORDER BY finishDate DESC;
```

## 六、本机现成的取数方式（不装任何工具也能用）

```powershell
# 只读查询 → 导出 CSV 到 D:\MES\MES数据库解析\数据导出\
powershell -NoProfile -ExecutionPolicy Bypass -File "D:\MES\MES数据库解析\脚本\db_query.ps1" -Sql "SELECT TOP 10 * FROM dbo.wlmz"
```

## 七、后续建议

- 正式取数/报表，请向 MES 厂商申请**只读账号**（`db_datareader` + `VIEW DEFINITION`），并把本机这份 `mrp_sa` 口令逐步停用。
- 口令轮换后，记得同步更新本文件与 `D:\MES\MES数据库解析\脚本\db_query.ps1` 中的默认值。
