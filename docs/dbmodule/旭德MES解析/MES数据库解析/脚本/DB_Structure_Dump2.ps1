# ============================================================
#  DB_Structure_Dump2.ps1  --  MES xd2025 补充结构导出（只读）
#  Target : 121.237.178.165,55310 / xd2025
#  Method : SELECT on sys.* / INFORMATION_SCHEMA only. NO WRITES.
#  Adds   : indexes / index_columns / triggers / defaults /
#           check constraints / unique constraints /
#           extended properties / computed columns / synonyms /
#           index usage stats / fk actions
#  Output : D:\MES\MES数据库解析\数据导出\*.csv  +  objects_summary2.txt
#  Encoding: UTF-8 *with BOM* (PS 5.1 misreads BOM-less UTF-8)
# ============================================================

$ErrorActionPreference = "Continue"
$dir = "D:\MES\MES数据库解析\数据导出"
if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }

$server = "121.237.178.165,55310"
$cs = "Server=$server;Database=xd2025;User ID=mrp_sa;Password=XdMrp12345678;Connect Timeout=15;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"

$log = @()
$log += "=== xd2025 structure dump #2  $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="

function Run-Q($conn, $sql, $name) {
  try {
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $sql
    $cmd.CommandTimeout = 300
    $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
    $dt = New-Object System.Data.DataTable
    [void]$da.Fill($dt)
    if ($name) {
      $p = Join-Path $dir ($name + ".csv")
      $dt | Export-Csv -Path $p -NoTypeInformation -Encoding UTF8
      $log += ("  {0,-26} rows={1}" -f $name, $dt.Rows.Count)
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

# ---- 1) 索引总表 ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, i.name AS index_name,
       i.type_desc, i.is_unique, i.is_primary_key, i.is_unique_constraint,
       i.is_disabled, i.fill_factor, i.filter_definition, i.has_filter
FROM sys.indexes i
JOIN sys.tables t  ON t.object_id = i.object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE i.type > 0 AND i.name IS NOT NULL
ORDER BY s.name, t.name, i.is_primary_key DESC, i.name
"@ "indexes" | Out-Null

# ---- 2) 索引列明细 ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, i.name AS index_name,
       i.type_desc, ic.key_ordinal, ic.index_column_id,
       c.name AS column_name, ic.is_included_column, ic.is_descending_key
FROM sys.index_columns ic
JOIN sys.indexes i ON i.object_id = ic.object_id AND i.index_id = ic.index_id
JOIN sys.tables t  ON t.object_id = i.object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
WHERE i.type > 0 AND i.name IS NOT NULL
ORDER BY s.name, t.name, i.name, ic.is_included_column, ic.key_ordinal
"@ "index_columns" | Out-Null

# ---- 3) 索引使用统计（判断哪些索引从未被用过） ----
Run-Q $conn @"
SELECT OBJECT_SCHEMA_NAME(i.object_id) AS schema_name,
       OBJECT_NAME(i.object_id)        AS table_name,
       i.name AS index_name, i.type_desc,
       ISNULL(us.user_seeks,0)   AS user_seeks,
       ISNULL(us.user_scans,0)   AS user_scans,
       ISNULL(us.user_lookups,0) AS user_lookups,
       ISNULL(us.user_updates,0) AS user_updates,
       us.last_user_seek, us.last_user_scan
FROM sys.indexes i
LEFT JOIN sys.dm_db_index_usage_stats us
       ON us.object_id = i.object_id AND us.index_id = i.index_id AND us.database_id = DB_ID()
WHERE i.type > 0 AND i.name IS NOT NULL AND OBJECTPROPERTY(i.object_id,'IsUserTable') = 1
ORDER BY ISNULL(us.user_seeks,0) + ISNULL(us.user_scans,0) + ISNULL(us.user_lookups,0) ASC
"@ "index_usage" | Out-Null

# ---- 4) 触发器 ----
Run-Q $conn @"
SELECT s.name AS schema_name, OBJECT_NAME(tr.parent_id) AS table_name,
       tr.name AS trigger_name, tr.is_disabled, tr.is_instead_of_trigger,
       te.type_desc AS event_type, tr.create_date, tr.modify_date
FROM sys.triggers tr
JOIN sys.tables t   ON t.object_id = tr.parent_id
JOIN sys.schemas s  ON s.schema_id = t.schema_id
LEFT JOIN sys.trigger_events te ON te.object_id = tr.object_id
WHERE tr.parent_class = 1
ORDER BY s.name, table_name, tr.name
"@ "triggers" | Out-Null

# ---- 5) 默认值约束（含具体默认值定义） ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, c.name AS column_name,
       dc.name AS default_name, dc.definition AS default_definition
FROM sys.default_constraints dc
JOIN sys.tables t  ON t.object_id = dc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.columns c ON c.object_id = dc.parent_object_id AND c.column_id = dc.parent_column_id
ORDER BY s.name, t.name, c.column_id
"@ "default_constraints" | Out-Null

# ---- 6) CHECK 约束 ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, c.name AS column_name,
       cc.name AS check_name, cc.definition AS check_definition, cc.is_disabled
FROM sys.check_constraints cc
JOIN sys.tables t  ON t.object_id = cc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
LEFT JOIN sys.columns c ON c.object_id = cc.parent_object_id AND c.column_id = cc.parent_column_id
ORDER BY s.name, t.name, cc.name
"@ "check_constraints" | Out-Null

# ---- 7) 唯一约束 ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, kc.name AS uq_name,
       c.name AS column_name, ic.key_ordinal
FROM sys.key_constraints kc
JOIN sys.tables t  ON t.object_id = kc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.index_columns ic ON ic.object_id = kc.parent_object_id AND ic.index_id = kc.unique_index_id
JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
WHERE kc.type = 'UQ'
ORDER BY s.name, t.name, kc.name, ic.key_ordinal
"@ "unique_constraints" | Out-Null

# ---- 8) 外键动作（级联规则） ----
Run-Q $conn @"
SELECT fk.name AS fk_name,
       sch1.name + '.' + tp.name AS parent_table,
       sch2.name + '.' + tr.name AS ref_table,
       fk.delete_referential_action_desc AS on_delete,
       fk.update_referential_action_desc AS on_update,
       fk.is_disabled, fk.is_not_trusted
FROM sys.foreign_keys fk
JOIN sys.tables tp   ON tp.object_id = fk.parent_object_id
JOIN sys.schemas sch1 ON sch1.schema_id = tp.schema_id
JOIN sys.tables tr   ON tr.object_id = fk.referenced_object_id
JOIN sys.schemas sch2 ON sch2.schema_id = tr.schema_id
ORDER BY parent_table, fk.name
"@ "foreign_key_actions" | Out-Null

# ---- 9) 扩展属性（字段中文说明，若有） ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name,
       ISNULL(c.name, '') AS column_name,
       ep.name AS property_name,
       CAST(ep.value AS varchar(2000)) AS property_value
FROM sys.extended_properties ep
JOIN sys.tables t  ON t.object_id = ep.major_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
LEFT JOIN sys.columns c ON c.object_id = ep.major_id AND c.column_id = ep.minor_id
WHERE ep.class = 1
ORDER BY s.name, t.name, c.column_id
"@ "extended_properties" | Out-Null

# ---- 10) 计算列 ----
Run-Q $conn @"
SELECT s.name AS schema_name, t.name AS table_name, c.name AS column_name,
       cc.definition, cc.is_persisted
FROM sys.computed_columns cc
JOIN sys.tables t  ON t.object_id = cc.object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.columns c ON c.object_id = cc.object_id AND c.column_id = cc.column_id
ORDER BY s.name, t.name, c.column_id
"@ "computed_columns" | Out-Null

# ---- 11) 同义词 / 序列 ----
Run-Q $conn "SELECT s.name AS schema_name, sy.name AS synonym_name, sy.base_object_name FROM sys.synonyms sy JOIN sys.schemas s ON s.schema_id = sy.schema_id ORDER BY sy.name" "synonyms" | Out-Null
Run-Q $conn "SELECT s.name AS schema_name, sq.name AS sequence_name, ty.name AS data_type, sq.start_value, sq.increment FROM sys.sequences sq JOIN sys.schemas s ON s.schema_id = sq.schema_id JOIN sys.types ty ON ty.user_type_id = sq.user_type_id ORDER BY sq.name" "sequences" | Out-Null

# ---- 12) 函数清单（上次没导） ----
Run-Q $conn "SELECT s.name AS schema_name, o.name AS object_name, o.type_desc, o.create_date, o.modify_date FROM sys.objects o JOIN sys.schemas s ON s.schema_id = o.schema_id WHERE o.type IN ('FN','IF','TF','AF','FS','FT') ORDER BY o.type_desc, o.name" "functions" | Out-Null

# ---- 13) 统计信息概览 ----
Run-Q $conn "SELECT OBJECT_SCHEMA_NAME(st.object_id) AS schema_name, OBJECT_NAME(st.object_id) AS table_name, st.name AS stat_name, st.auto_created, st.user_created, st.no_recompute, sp.last_updated FROM sys.stats st CROSS APPLY sys.dm_db_stats_properties(st.object_id, st.stats_id) sp WHERE OBJECTPROPERTY(st.object_id,'IsUserTable') = 1 ORDER BY sp.last_updated" "statistics" | Out-Null

$conn.Close()
$log += ""
$log += "=== END ==="
$log -join "`r`n" | Out-File -FilePath (Join-Path $dir "objects_summary2.txt") -Encoding UTF8
Write-Output "done"
