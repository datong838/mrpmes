# ============================================================
#  export_capability.ps1  --  export MES capability & audit data
#  Target : 121.237.178.165,55310 / xd2025  (SQL Server 2008 R2)
#  Method : SELECT on sys.* + dbo.* metadata/permission/audit tables.
#           NO WRITES to the database.  Business payloads are AGGREGATED
#           or REDACTED (only structure / behaviour / statistics kept).
#  Output : D:\MES\MES客户端解析\数据导出\
#             +- sys_power.csv            214 permission items (full)
#             +- sys_czy.csv              432 operator accounts (full, perm string)
#             +- czrz_by_module.csv       activity by module
#             +- czrz_by_optype.csv       activity by operation type
#             +- czrz_by_user.csv         activity by operator
#             +- czrz_by_year.csv / czrz_by_month.csv
#             +- czrz_sample_redacted.csv 30 rows, payload cs1..cs5 masked
#             +- czrz_summary.txt
#             +- linked_servers.csv       DB-level external links
#             +- integration_hits.csv     SP/view text hits for http/ftp/erp/...
#             +- interface_tables.csv     tables whose name suggests interface
#             +- pubygxxFiles_columns.csv attachment table structure
#             +- _summary.txt
#  Notes  : UTF-8 *WITH BOM* ; SqlDataReader + ordinal access ;
#           credentials read from ..\..\MES数据库解析\报告文档\MES_DB_连接配置.json
# ============================================================
$ErrorActionPreference = "Continue"

$root    = "D:\MES\MES客户端解析\数据导出"
$cfgPath = "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json"
if (-not (Test-Path $root)) { New-Item -ItemType Directory -Path $root -Force | Out-Null }

$cfg = Get-Content -Raw -Encoding UTF8 $cfgPath | ConvertFrom-Json
$cs  = "Server=$($cfg.server.host),$($cfg.server.port);Database=$($cfg.databases.business);User ID=$($cfg.auth.user);Password=$($cfg.auth.password);Connect Timeout=30;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"

$utf8bom = New-Object System.Text.UTF8Encoding($true)
function WriteFile($p, $t) { [System.IO.File]::WriteAllText($p, [string]$t, $utf8bom) }
function Scalar($conn, $sql) {
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 180
  return $cmd.ExecuteScalar()
}
function Q2Csv($conn, $sql, $path) {
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 300
  $rd = $cmd.ExecuteReader()
  $cols = @()
  for ($k = 0; $k -lt $rd.FieldCount; $k++) { $cols += $rd.GetName($k) }
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine(($cols -join ","))
  $rows = 0
  while ($rd.Read()) {
    $rows++
    $cells = @()
    for ($k = 0; $k -lt $rd.FieldCount; $k++) {
      if ($rd.IsDBNull($k)) { $cells += "" }
      else {
        $v = [string]$rd.GetValue($k)
        if ($v -match '[",\r\n]') { $v = '"' + ($v -replace '"', '""') + '"' }
        $cells += $v
      }
    }
    [void]$sb.AppendLine(($cells -join ","))
  }
  $rd.Close()
  WriteFile $path $sb.ToString()
  return $rows
}

$log = New-Object System.Collections.ArrayList
$conn = New-Object System.Data.SqlClient.SqlConnection $cs
try { $conn.Open(); [void]$log.Add("OPEN OK  " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss')) }
catch { WriteFile (Join-Path $root "_summary.txt") ("CONNECT FAILED: " + $_.Exception.Message); exit 1 }

# ---------- 1. sys_power : full permission catalogue ----------
$n = Q2Csv $conn @"
SELECT ID, HC, CZQX, MKMC, MKID, displayOrder, dataOrder
FROM dbo.sys_power ORDER BY dataOrder, MKID, HC
"@ (Join-Path $root "sys_power.csv")
[void]$log.Add("sys_power.csv rows = $n")

# ---------- 2. sys_czy : operator accounts + permission strings ----------
$n = Q2Csv $conn @"
SELECT userid, usename, useqx, workerid, computer, limitedstore, stopFlag,
       computer1, computer2, computer3, samePerson, barCode
FROM dbo.sys_czy ORDER BY userid
"@ (Join-Path $root "sys_czy.csv")
[void]$log.Add("sys_czy.csv rows = $n")

# ---------- 3. czrz : audit log aggregates ----------
$n = Q2Csv $conn @"
SELECT partname AS module, COUNT(*) AS cnt,
       CONVERT(varchar(19), MIN(xdatetime), 120) AS first_seen,
       CONVERT(varchar(19), MAX(xdatetime), 120) AS last_seen
FROM dbo.czrz GROUP BY partname ORDER BY cnt DESC
"@ (Join-Path $root "czrz_by_module.csv")
[void]$log.Add("czrz_by_module.csv rows = $n")

$n = Q2Csv $conn @"
SELECT czlx AS op_type, COUNT(*) AS cnt
FROM dbo.czrz GROUP BY czlx ORDER BY cnt DESC
"@ (Join-Path $root "czrz_by_optype.csv")
[void]$log.Add("czrz_by_optype.csv rows = $n")

$n = Q2Csv $conn @"
SELECT xname AS operator, COUNT(*) AS cnt,
       CONVERT(varchar(19), MIN(xdatetime), 120) AS first_seen,
       CONVERT(varchar(19), MAX(xdatetime), 120) AS last_seen
FROM dbo.czrz GROUP BY xname ORDER BY cnt DESC
"@ (Join-Path $root "czrz_by_user.csv")
[void]$log.Add("czrz_by_user.csv rows = $n")

$n = Q2Csv $conn @"
SELECT YEAR(xdatetime) AS yr, MONTH(xdatetime) AS mo, COUNT(*) AS cnt
FROM dbo.czrz GROUP BY YEAR(xdatetime), MONTH(xdatetime) ORDER BY yr, mo
"@ (Join-Path $root "czrz_by_month.csv")
[void]$log.Add("czrz_by_month.csv rows = $n")

# redacted sample : keep who/when/where, MASK the business payload cs1..cs5
$n = Q2Csv $conn @"
SELECT TOP 30 xname, partname, CONVERT(varchar(19), xdatetime, 120) AS xdatetime, czlx,
       '<masked len=' + CAST(ISNULL(LEN(cs1),0) AS varchar(6)) + '>' AS cs1,
       '<masked len=' + CAST(ISNULL(LEN(cs2),0) AS varchar(6)) + '>' AS cs2,
       '<masked len=' + CAST(ISNULL(LEN(cs3),0) AS varchar(6)) + '>' AS cs3,
       '<masked len=' + CAST(ISNULL(LEN(cs4),0) AS varchar(6)) + '>' AS cs4,
       '<masked len=' + CAST(ISNULL(LEN(cs5),0) AS varchar(6)) + '>' AS cs5
FROM dbo.czrz ORDER BY xdatetime DESC
"@ (Join-Path $root "czrz_sample_redacted.csv")
[void]$log.Add("czrz_sample_redacted.csv rows = $n")

# ---------- 4. czrz summary ----------
$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine("czrz 操作日志  只读统计   " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
[void]$sb.AppendLine("-----------------------------------------------------------")
$scalars = @(
  @('total_rows',            "SELECT COUNT(*) FROM dbo.czrz"),
  @('distinct_modules',      "SELECT COUNT(DISTINCT partname) FROM dbo.czrz"),
  @('distinct_operators',    "SELECT COUNT(DISTINCT xname) FROM dbo.czrz"),
  @('distinct_op_types',     "SELECT COUNT(DISTINCT czlx) FROM dbo.czrz"),
  @('first_record',          "SELECT CONVERT(varchar(19), MIN(xdatetime), 120) FROM dbo.czrz"),
  @('last_record',           "SELECT CONVERT(varchar(19), MAX(xdatetime), 120) FROM dbo.czrz"),
  @('rows_last_30d',         "SELECT COUNT(*) FROM dbo.czrz WHERE xdatetime >= DATEADD(day,-30,(SELECT MAX(xdatetime) FROM dbo.czrz))"),
  @('rows_last_7d',          "SELECT COUNT(*) FROM dbo.czrz WHERE xdatetime >= DATEADD(day,-7,(SELECT MAX(xdatetime) FROM dbo.czrz))"),
  @('rows_in_2026',          "SELECT COUNT(*) FROM dbo.czrz WHERE YEAR(xdatetime)=2026"),
  @('rows_in_2025',          "SELECT COUNT(*) FROM dbo.czrz WHERE YEAR(xdatetime)=2025"),
  @('rows_in_2024',          "SELECT COUNT(*) FROM dbo.czrz WHERE YEAR(xdatetime)=2024")
)
foreach ($s in $scalars) {
  try { $v = [string](Scalar $conn $s[1]) } catch { $v = "ERR: " + $_.Exception.Message }
  [void]$sb.AppendLine($s[0].PadRight(24) + " = " + $v)
}
WriteFile (Join-Path $root "czrz_summary.txt") $sb.ToString()

# ---------- 5. linked servers (DB-level external integration) ----------
$n = Q2Csv $conn @"
SELECT srvname, srvproduct, providername, datasource, catalog, is_linked,
       is_remote_login_enabled, is_data_access_enabled
FROM sys.servers
"@ (Join-Path $root "linked_servers.csv")
[void]$log.Add("linked_servers.csv rows = $n")

# ---------- 6. integration hits in programmable object source ----------
$n = Q2Csv $conn @"
SELECT SCHEMA_NAME(o.schema_id) AS sch, o.name, o.type_desc,
       CASE
         WHEN m.definition LIKE '%http://%' OR m.definition LIKE '%https://%' THEN 'URL'
         WHEN m.definition LIKE '%ftp%' THEN 'FTP'
         WHEN m.definition LIKE '%.do%' THEN 'DO-ENDPOINT'
         WHEN m.definition LIKE '%erp%' THEN 'ERP'
         WHEN m.definition LIKE '%interface%' OR m.definition LIKE '%接口%' THEN 'INTERFACE'
         WHEN m.definition LIKE '%webservice%' OR m.definition LIKE '%soap%' THEN 'WEBSERVICE'
         ELSE 'OTHER'
       END AS hit_kind
FROM sys.objects o JOIN sys.sql_modules m ON m.object_id = o.object_id
WHERE o.is_ms_shipped = 0
  AND (m.definition LIKE '%http://%' OR m.definition LIKE '%https://%'
       OR m.definition LIKE '%ftp%' OR m.definition LIKE '%.do%'
       OR m.definition LIKE '%erp%' OR m.definition LIKE '%interface%'
       OR m.definition LIKE '%接口%' OR m.definition LIKE '%webservice%'
       OR m.definition LIKE '%soap%')
ORDER BY hit_kind, sch, o.name
"@ (Join-Path $root "integration_hits.csv")
[void]$log.Add("integration_hits.csv rows = $n")

# ---------- 7. tables whose name suggests interface / sync ----------
$n = Q2Csv $conn @"
SELECT name, CONVERT(varchar(19), create_date, 120) AS created
FROM sys.tables
WHERE name LIKE '%interface%' OR name LIKE '%api%' OR name LIKE '%erp%'
   OR name LIKE '%sync%' OR name LIKE '%push%' OR name LIKE '%pull%'
   OR name LIKE '%message%' OR name LIKE '%queue%' OR name LIKE '%ftp%'
   OR name LIKE '%file%' OR name LIKE '%import%' OR name LIKE '%export%'
   OR name LIKE '%mid%' OR name LIKE '%third%'
ORDER BY name
"@ (Join-Path $root "interface_tables.csv")
[void]$log.Add("interface_tables.csv rows = $n")

# ---------- 8. pubygxxFiles : attachment table structure ----------
$n = Q2Csv $conn @"
SELECT c.column_id, c.name, t.name AS type, c.max_length, c.is_nullable
FROM sys.columns c JOIN sys.types t ON t.user_type_id = c.user_type_id
WHERE c.object_id = OBJECT_ID('dbo.pubygxxFiles') ORDER BY c.column_id
"@ (Join-Path $root "pubygxxFiles_columns.csv")
[void]$log.Add("pubygxxFiles_columns.csv rows = $n")

# ---------- 9. sys_option structure (config table) ----------
$n = Q2Csv $conn @"
SELECT c.column_id, c.name, t.name AS type, c.max_length
FROM sys.columns c JOIN sys.types t ON t.user_type_id = c.user_type_id
WHERE c.object_id = OBJECT_ID('dbo.sys_option') ORDER BY c.column_id
"@ (Join-Path $root "sys_option_columns.csv")
[void]$log.Add("sys_option_columns.csv rows = $n")

# ---------- 10. module name length check + full module list ----------
$n = Q2Csv $conn @"
SELECT DISTINCT MKMC AS module, COUNT(*) AS items
FROM dbo.sys_power GROUP BY MKMC ORDER BY items DESC, module
"@ (Join-Path $root "sys_power_modules.csv")
[void]$log.Add("sys_power_modules.csv rows = $n")

$conn.Close()
WriteFile (Join-Path $root "_summary.txt") ($log -join "`r`n")
Write-Host ($log -join "`n")
