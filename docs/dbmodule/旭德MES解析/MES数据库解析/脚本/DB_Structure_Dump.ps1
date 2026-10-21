# ============================================================
#  DB_Structure_Dump.ps1  --  MES xd2025 库表结构只读导出
#  目标: 121.237.178.165,55310 / xd2025
#  方式: 全部为 SELECT 目录视图查询（sys.* / INFORMATION_SCHEMA），无任何写操作
#  输出: D:\MES\MES数据库解析\数据导出\*.csv  +  objects_summary.txt
#  编码: 存为 UTF-8 带 BOM（PS 5.1 读无 BOM 的 UTF-8 会乱码）
# ============================================================

$ErrorActionPreference = "Continue"
$dir = "D:\MES\MES数据库解析\数据导出"
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }

$server = "121.237.178.165,55310"
$cs = "Server=$server;Database=xd2025;User ID=mrp_sa;Password=XdMrp12345678;Connect Timeout=15;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"

$log = @()
$log += "=== xd2025 structure dump $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="

function Run-Q($conn, $sql, $name) {
  try {
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $sql
    $cmd.CommandTimeout = 180
    $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
    $dt = New-Object System.Data.DataTable
    [void]$da.Fill($dt)
    if ($name) {
      $p = Join-Path $dir ($name + ".csv")
      $dt | Export-Csv -Path $p -NoTypeInformation -Encoding UTF8
      $log += ("  {0,-26} rows={1}  -> {2}" -f $name, $dt.Rows.Count, $p)
    }
    return $dt
  } catch {
    $log += ("  {0,-26} ERROR: {1}" -f $name, $_.Exception.Message)
    return $null
  }
}

$conn = New-Object System.Data.SqlClient.SqlConnection $cs
$conn.Open()
$log += "connected: $server"

# ---- 0) 实例/库清单 ----
Run-Q $conn "SELECT name, database_id, create_date, collation_name, state_desc, recovery_model_desc, compatibility_level FROM sys.databases ORDER BY database_id" "databases" | Out-Null

# ---- 1) 对象数量统计 ----
$cnt = Run-Q $conn @"
SELECT
 (SELECT COUNT(*) FROM sys.tables)                AS tables,
 (SELECT COUNT(*) FROM sys.views)                 AS views,
 (SELECT COUNT(*) FROM sys.procedures)            AS procs,
 (SELECT COUNT(*) FROM sys.objects WHERE type IN ('FN','IF','TF','AF')) AS functions,
 (SELECT COUNT(*) FROM sys.triggers)              AS triggers,
 (SELECT COUNT(*) FROM sys.columns)               AS columns_total,
 (SELECT COUNT(*) FROM sys.foreign_keys)          AS fks,
 (SELECT COUNT(*) FROM sys.indexes WHERE type_desc='CLUSTERED') AS clustered_idx
"@ $null
if ($cnt) {
  $r = $cnt.Rows[0]
  $log += ""
  $log += "--- xd2025 object counts ---"
  foreach ($c in $cnt.Columns) { $log += ("  {0,-16} = {1}" -f $c.ColumnName, $r[$c.ColumnName]) }
}

# ---- 2) 表清单（含行数/空间） ----
Run-Q $conn @"
SELECT
  s.name                       AS schema_name,
  t.name                       AS table_name,
  t.object_id,
  SUM(CASE WHEN p.index_id IN (0,1) THEN p.rows ELSE 0 END) AS row_count,
  CAST(SUM(au.total_pages) * 8.0 / 1024 AS DECIMAL(12,2))   AS size_mb,
  t.create_date,
  t.modify_date
FROM sys.tables t
JOIN sys.schemas s ON s.schema_id = t.schema_id
LEFT JOIN sys.partitions p ON p.object_id = t.object_id
LEFT JOIN sys.allocation_units au ON au.container_id = p.hobt_id AND au.type IN (1,3)
GROUP BY s.name, t.name, t.object_id, t.create_date, t.modify_date
ORDER BY row_count DESC
"@ "tables" | Out-Null

# ---- 3) 字段清单 ----
Run-Q $conn @"
SELECT
  s.name            AS schema_name,
  t.name            AS table_name,
  c.column_id,
  c.name            AS column_name,
  ty.name           AS data_type,
  c.max_length,
  c.precision,
  c.scale,
  c.is_nullable,
  c.is_identity,
  CASE WHEN dc.object_id IS NULL THEN '' ELSE 'DEFAULT' END AS has_default
FROM sys.columns c
JOIN sys.tables t    ON t.object_id = c.object_id
JOIN sys.schemas s   ON s.schema_id = t.schema_id
JOIN sys.types ty    ON ty.user_type_id = c.user_type_id
LEFT JOIN sys.default_constraints dc ON dc.parent_object_id = c.object_id AND dc.parent_column_id = c.column_id
ORDER BY s.name, t.name, c.column_id
"@ "columns" | Out-Null

# ---- 4) 主键 ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, kc.name AS pk_name,
       c.name AS column_name, ic.key_ordinal
FROM sys.key_constraints kc
JOIN sys.tables t ON t.object_id = kc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.index_columns ic ON ic.object_id = kc.parent_object_id AND ic.index_id = kc.unique_index_id
JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
WHERE kc.type = 'PK'
ORDER BY s.name, t.name, ic.key_ordinal
"@ "primary_keys" | Out-Null

# ---- 5) 外键 ----
Run-Q $conn @"
SELECT fk.name AS fk_name,
       sch1.name + '.' + tp.name AS parent_table,
       cp.name AS parent_column,
       sch2.name + '.' + tr.name AS ref_table,
       cr.name AS ref_column
FROM sys.foreign_keys fk
JOIN sys.foreign_key_columns fkc ON fkc.constraint_object_id = fk.object_id
JOIN sys.tables tp ON tp.object_id = fk.parent_object_id
JOIN sys.schemas sch1 ON sch1.schema_id = tp.schema_id
JOIN sys.columns cp ON cp.object_id = fkc.parent_object_id AND cp.column_id = fkc.parent_column_id
JOIN sys.tables tr ON tr.object_id = fk.referenced_object_id
JOIN sys.schemas sch2 ON sch2.schema_id = tr.schema_id
JOIN sys.columns cr ON cr.object_id = fkc.referenced_object_id AND cr.column_id = fkc.referenced_column_id
ORDER BY parent_table, fk_name
"@ "foreign_keys" | Out-Null

# ---- 6) 视图/存储过程清单 ----
Run-Q $conn "SELECT s.name AS schema_name, v.name AS view_name, v.create_date, v.modify_date FROM sys.views v JOIN sys.schemas s ON s.schema_id=v.schema_id ORDER BY v.name" "views" | Out-Null
Run-Q $conn "SELECT s.name AS schema_name, p.name AS proc_name, p.create_date, p.modify_date FROM sys.procedures p JOIN sys.schemas s ON s.schema_id=p.schema_id ORDER BY p.name" "procedures" | Out-Null

# ---- 7) 年度库配置表（客户端启动时查询的那张） ----
Run-Q $conn "SELECT * FROM xdYearDatabase" "xdYearDatabase" | Out-Null
Run-Q $conn "SELECT * FROM master.dbo.xdYearDatabase" "master_xdYearDatabase" | Out-Null

# ---- 8) 登录名/角色（了解权限面） ----
Run-Q $conn "SELECT name, type_desc, is_disabled, create_date FROM sys.server_principals WHERE type IN ('S','U','G') AND name NOT LIKE '##%' ORDER BY name" "server_logins" | Out-Null

$conn.Close()
$log += ""
$log += "=== END ==="
$log -join "`r`n" | Out-File -FilePath (Join-Path $dir "objects_summary.txt") -Encoding UTF8
Write-Output "done"
