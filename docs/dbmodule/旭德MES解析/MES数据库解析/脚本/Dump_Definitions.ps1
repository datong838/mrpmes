# ============================================================
#  Dump_Definitions.ps1  --  export FULL source of programmable objects
#  Target : 121.237.178.165,55310 / xd2025   (SQL Server 2008 R2)
#  Method : SELECT on sys.* only.  NO WRITES to the database.
#  Output : D:\MES\MES数据库解析\源码导出\
#             +- 存储过程\*.sql   视图\*.sql   函数\*.sql   触发器\*.sql
#             +- 合并_全部源码.sql   (all in one, split by GO)
#             +- 源码清单.csv
#             +- 约束核查.txt
#             +- _导出摘要.txt
#  Notes  : (1) UTF-8 *WITH BOM*  (PS 5.1 misreads BOM-less UTF-8)
#           (2) uses SqlDataReader + ordinal access (DataRow['col'] is
#               unreliable in this environment)
#           (3) credentials are READ from ..\报告文档\MES_DB_连接配置.json
# ============================================================
$ErrorActionPreference = "Continue"

$root    = "D:\MES\MES数据库解析\源码导出"
$cfgPath = "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json"
if (-not (Test-Path $root)) { New-Item -ItemType Directory -Path $root -Force | Out-Null }

$cfg    = Get-Content -Raw -Encoding UTF8 $cfgPath | ConvertFrom-Json
$server = "$($cfg.server.host),$($cfg.server.port)"
$db     = $cfg.databases.business
$uid    = $cfg.auth.user
$pwd    = $cfg.auth.password
$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;Connect Timeout=30;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"

$utf8bom = New-Object System.Text.UTF8Encoding($true)
function WriteFile($p, $t) { [System.IO.File]::WriteAllText($p, [string]$t, $utf8bom) }
function SafeName($s) {
  $bad = [IO.Path]::GetInvalidFileNameChars()
  $sb = New-Object System.Text.StringBuilder
  foreach ($ch in ([string]$s).ToCharArray()) {
    if ($bad -contains $ch) { [void]$sb.Append('_') } else { [void]$sb.Append($ch) }
  }
  return $sb.ToString()
}
function Scalar($conn, $sql) {
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 120
  return $cmd.ExecuteScalar()
}

$objSql = "SELECT o.object_id, SCHEMA_NAME(o.schema_id), o.name, o.type, o.type_desc, " +
          "CONVERT(varchar(19), o.create_date, 120), CONVERT(varchar(19), o.modify_date, 120), " +
          "m.uses_ansi_nulls, m.uses_quoted_identifier, m.is_schema_bound, m.execute_as_principal_id, " +
          "OBJECTPROPERTY(o.object_id, 'IsEncrypted'), " +
          "(SELECT COUNT(*) FROM sys.parameters p WHERE p.object_id = o.object_id), " +
          "DATALENGTH(m.definition), m.definition " +
          "FROM sys.objects o JOIN sys.sql_modules m ON m.object_id = o.object_id " +
          "WHERE o.is_ms_shipped = 0 ORDER BY o.type, SCHEMA_NAME(o.schema_id), o.name"

$conn = New-Object System.Data.SqlClient.SqlConnection $cs
try { $conn.Open() } catch { WriteFile (Join-Path $root "_导出摘要.txt") ("CONNECT FAILED: " + $_.Exception.Message); exit 1 }

$manifest = New-Object System.Collections.ArrayList
$combined = New-Object System.Text.StringBuilder
$counts   = @{}
$nullDefs = New-Object System.Collections.ArrayList
$writeErr = New-Object System.Collections.ArrayList

[void]$combined.AppendLine("-- ============================================================")
[void]$combined.AppendLine("-- MES xd2025  programmable objects - full source")
[void]$combined.AppendLine("-- exported: " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
[void]$combined.AppendLine("-- ============================================================")
[void]$combined.AppendLine("")

$cmd = $conn.CreateCommand(); $cmd.CommandText = $objSql; $cmd.CommandTimeout = 600
$rd = $cmd.ExecuteReader()
$n = 0
while ($rd.Read()) {
  $n++
  $oid     = [string]$rd.GetValue(0)
  $sch     = [string]$rd.GetValue(1)
  $nm      = [string]$rd.GetValue(2)
  $tp      = ([string]$rd.GetValue(3)).Trim()
  $tpdesc  = [string]$rd.GetValue(4)
  $created = [string]$rd.GetValue(5)
  $modif   = [string]$rd.GetValue(6)
  $anull   = [string]$rd.GetValue(7)
  $qid     = [string]$rd.GetValue(8)
  $sbound  = [string]$rd.GetValue(9)
  $exas    = [string]$rd.GetValue(10)
  $enc     = [string]$rd.GetValue(11)
  $params  = [string]$rd.GetValue(12)
  $dbytes  = [string]$rd.GetValue(13)
  $isNull  = $rd.IsDBNull(14)
  if ($isNull) { $def = "-- [NULL] definition is NULL (WITH ENCRYPTION or CLR object)" }
  else { $def = [string]$rd.GetValue(14) }

  $folder = switch ($tp) {
    'P'  { '存储过程' }
    'V'  { '视图' }
    'FN' { '函数' }
    'IF' { '函数' }
    'TF' { '函数' }
    'AF' { '函数' }
    'TR' { '触发器' }
    default { '其他' }
  }
  $dir = Join-Path $root $folder
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }

  $ident = $sch + "." + $nm
  $header = "-- " + $ident + "  [" + $tpdesc + "]  created=" + $created + "  modified=" + $modif +
            "  params=" + $params + "  encrypted=" + $enc + "`r`n"

  try {
    WriteFile (Join-Path $dir ((SafeName $ident) + ".sql")) ($header + $def)
  } catch {
    [void]$writeErr.Add($ident + " -> " + $_.Exception.Message)
  }

  [void]$combined.AppendLine("-- ============================================================")
  [void]$combined.AppendLine("-- " + $ident + "  [" + $tpdesc + "]  " + $folder)
  [void]$combined.AppendLine("-- ============================================================")
  [void]$combined.AppendLine($def)
  [void]$combined.AppendLine("GO")
  [void]$combined.AppendLine("")

  if ($isNull) { [void]$nullDefs.Add($ident + " [" + $tpdesc + "]") }
  if ($counts.ContainsKey($folder)) { $counts[$folder] = $counts[$folder] + 1 } else { $counts[$folder] = 1 }

  [void]$manifest.Add([pscustomobject]@{
    kind = $folder; type_desc = $tpdesc; schema = $sch; name = $nm; object_id = $oid
    created = $created; modified = $modif; params = $params; encrypted = $enc
    schema_bound = $sbound; ansi_nulls = $anull; quoted_id = $qid
    def_bytes = $dbytes; def_null = $isNull
  })
}
$rd.Close()

WriteFile (Join-Path $root "合并_全部源码.sql") $combined.ToString()
$manifest | Export-Csv -Path (Join-Path $root "源码清单.csv") -NoTypeInformation -Encoding UTF8

# ---------- constraint / trigger verification (one scalar query each) ----------
$labels = @(
  'DML 触发器 (sys.triggers)',
  '服务器级触发器 (sys.server_triggers)',
  'CHECK 约束 (sys.check_constraints)',
  '默认值约束-列 (sys.default_constraints)',
  '旧式 DEFAULT 对象 (type=D)',
  '旧式 RULE 对象 (type=R)',
  '加密模块 (definition IS NULL)',
  '可编程对象总数 (P/V/FN/IF/TF/TR)',
  '外键 (sys.foreign_keys)',
  '用户表 (sys.tables)',
  '视图 (sys.views)',
  '存储过程 (type=P)',
  '函数 (FN/IF/TF/AF)'
)
$queries = @(
  "SELECT COUNT(*) FROM sys.triggers WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.server_triggers WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.check_constraints WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.default_constraints WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.objects WHERE type = 'D' AND is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.objects WHERE type = 'R' AND is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.sql_modules WHERE definition IS NULL",
  "SELECT COUNT(*) FROM sys.objects WHERE is_ms_shipped = 0 AND type IN ('P','V','FN','IF','TF','TR')",
  "SELECT COUNT(*) FROM sys.foreign_keys WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.tables WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.views WHERE is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.objects WHERE type = 'P' AND is_ms_shipped = 0",
  "SELECT COUNT(*) FROM sys.objects WHERE is_ms_shipped = 0 AND type IN ('FN','IF','TF','AF')"
)
$chk = New-Object System.Text.StringBuilder
[void]$chk.AppendLine("MES xd2025  约束/触发器/对象 核查   " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
[void]$chk.AppendLine("-----------------------------------------------------------")
for ($i = 0; $i -lt $labels.Count; $i++) {
  try { $v = [string](Scalar $conn $queries[$i]) } catch { $v = "ERR: " + $_.Exception.Message }
  [void]$chk.AppendLine($labels[$i].PadRight(42) + " = " + $v)
}
WriteFile (Join-Path $root "约束核查.txt") $chk.ToString()

$conn.Close()

# ---------- summary ----------
$sum = New-Object System.Text.StringBuilder
[void]$sum.AppendLine("导出完成 " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
[void]$sum.AppendLine("对象总数 = " + $n)
foreach ($k in ($counts.Keys | Sort-Object)) { [void]$sum.AppendLine("  " + $k + " = " + $counts[$k]) }
[void]$sum.AppendLine("definition 为 NULL 的对象 = " + $nullDefs.Count)
foreach ($x in $nullDefs) { [void]$sum.AppendLine("   - " + $x) }
[void]$sum.AppendLine("写文件失败数 = " + $writeErr.Count)
foreach ($x in $writeErr) { [void]$sum.AppendLine("   ! " + $x) }
WriteFile (Join-Path $root "_导出摘要.txt") $sum.ToString()
Write-Host $sum.ToString()
