# ============================================================
#  DB_Compare.ps1  --  compare schema objects: xd2025  vs  test
#  Target : 121.237.178.165,55310   (SQL Server 2008 R2)
#  Method : SELECT on sys.* only, ApplicationIntent=ReadOnly. NO WRITES.
#  v2 fix : (a) one connection per database  -> avoids cross-db collation
#               conflict errors on concatenated sys.* columns
#           (b) SQL kept in standalone here-string vars (here-string end
#               marker must be alone on its line)
#  Output : D:\MES\MES数据库解析\数据导出\cmp\differences.csv / summary.csv / dbprops.csv
#  NOTE   : saved as UTF-8 *WITH BOM* (PS 5.1 misreads BOM-less UTF-8 -> needs BOM)
# ============================================================
$ErrorActionPreference = "Continue"

$outDir = "D:\MES\MES数据库解析\数据导出\cmp"
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir -Force | Out-Null }

$server = "121.237.178.165,55310"
function Make-Cs([string]$db) {
  return "Server=$server;Database=$db;User ID=mrp_sa;Password=XdMrp12345678;Connect Timeout=20;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"
}

$connA = New-Object System.Data.SqlClient.SqlConnection (Make-Cs "xd2025")
$connA.Open()
$connB = New-Object System.Data.SqlClient.SqlConnection (Make-Cs "test")
$connB.Open()
Write-Host ("connected: " + $server + "  (xd2025 / test)")

$sha1 = [System.Security.Cryptography.SHA1]::Create()

function Norm-Hash([string]$s) {
  if ([string]::IsNullOrEmpty($s)) { return "" }
  $t = [regex]::Replace($s, "\s+", " ").Trim().ToLowerInvariant()
  $b = [System.Text.Encoding]::Unicode.GetBytes($t)
  return [BitConverter]::ToString($sha1.ComputeHash($b)).Replace("-", "")
}

function Run-Q($conn, [string]$sql) {
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = $sql
  $cmd.CommandTimeout = 600
  $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
  $dt = New-Object System.Data.DataTable
  [void]$da.Fill($dt)
  return ,$dt
}

function Get-Sig($conn, [string]$sql, [bool]$hashValue) {
  $dt = Run-Q $conn $sql
  $h = @{}
  foreach ($r in $dt.Rows) {
    $k = [string]$r[0]
    if ([string]::IsNullOrEmpty($k)) { continue }
    if ($dt.Columns.Count -gt 1) {
      $v = [string]$r[1]
      if ($hashValue) { $v = Norm-Hash $v }
    } else { $v = "" }
    $h[$k] = $v
  }
  return $h
}

$diffRows = New-Object System.Collections.ArrayList
$sumRows  = New-Object System.Collections.ArrayList

function Compare-Dim([string]$name, [string]$sql, [bool]$hashValue) {
  Write-Host ("--- " + $name)
  try {
    $a = Get-Sig $connA $sql $hashValue
    $b = Get-Sig $connB $sql $hashValue
  } catch {
    Write-Host ("    ERROR: " + $_.Exception.Message) -ForegroundColor Red
    [void]$sumRows.Add([pscustomobject]@{ dimension=$name; xd2025=-1; test=-1; only_xd2025=-1; only_test=-1; value_diff=-1; note=$_.Exception.Message })
    return
  }
  $onlyA = New-Object System.Collections.ArrayList
  $onlyB = New-Object System.Collections.ArrayList
  $vDiff = New-Object System.Collections.ArrayList

  foreach ($k in ($a.Keys | Sort-Object)) {
    if (-not $b.ContainsKey($k)) { [void]$onlyA.Add($k) }
    elseif ($a[$k] -cne $b[$k]) { [void]$vDiff.Add($k) }
  }
  foreach ($k in ($b.Keys | Sort-Object)) {
    if (-not $a.ContainsKey($k)) { [void]$onlyB.Add($k) }
  }

  foreach ($k in $onlyA) { [void]$diffRows.Add([pscustomobject]@{ dimension=$name; status="ONLY_XD2025"; key=$k; val_xd2025=$a[$k]; val_test="" }) }
  foreach ($k in $onlyB) { [void]$diffRows.Add([pscustomobject]@{ dimension=$name; status="ONLY_TEST";   key=$k; val_xd2025="";      val_test=$b[$k] }) }
  foreach ($k in $vDiff) { [void]$diffRows.Add([pscustomobject]@{ dimension=$name; status="VALUE_DIFF";  key=$k; val_xd2025=$a[$k]; val_test=$b[$k] }) }

  [void]$sumRows.Add([pscustomobject]@{ dimension=$name; xd2025=$a.Count; test=$b.Count; only_xd2025=$onlyA.Count; only_test=$onlyB.Count; value_diff=$vDiff.Count; note="" })
  Write-Host ("    xd2025=" + $a.Count + "  test=" + $b.Count + "  onlyA=" + $onlyA.Count + "  onlyB=" + $onlyB.Count + "  diff=" + $vDiff.Count)
}

# ---------------------------------------------------------------- SQL bodies

$sqlTables = @'
SELECT s.name + '.' + t.name AS k, '' AS v
FROM sys.tables t
JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE t.is_ms_shipped = 0
'@

$sqlColumns = @'
SELECT s.name + '.' + t.name + '.' + c.name AS k,
  ty.name + '|' + CAST(c.max_length AS varchar(10)) + '|' + CAST(c.precision AS varchar(10)) + '|' + CAST(c.scale AS varchar(10))
  + '|' + CAST(c.is_nullable AS char(1)) + '|' + CAST(c.is_identity AS char(1)) + '|' + CAST(c.is_computed AS char(1))
  + '|' + ISNULL(c.collation_name, '') AS v
FROM sys.columns c
JOIN sys.tables t ON t.object_id = c.object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.types ty ON ty.user_type_id = c.user_type_id
WHERE t.is_ms_shipped = 0
'@

$sqlViews = @'
SELECT s.name + '.' + v.name AS k, ISNULL(m.definition, '') AS v
FROM sys.views v
JOIN sys.schemas s ON s.schema_id = v.schema_id
LEFT JOIN sys.sql_modules m ON m.object_id = v.object_id
WHERE v.is_ms_shipped = 0
'@

$sqlProcs = @'
SELECT s.name + '.' + p.name AS k, ISNULL(m.definition, '') AS v
FROM sys.procedures p
JOIN sys.schemas s ON s.schema_id = p.schema_id
LEFT JOIN sys.sql_modules m ON m.object_id = p.object_id
WHERE p.is_ms_shipped = 0
'@

$sqlFuncs = @'
SELECT s.name + '.' + o.name AS k, (o.type_desc + '|' + ISNULL(m.definition, '')) COLLATE Chinese_PRC_CI_AS AS v
FROM sys.objects o
JOIN sys.schemas s ON s.schema_id = o.schema_id
LEFT JOIN sys.sql_modules m ON m.object_id = o.object_id
WHERE o.is_ms_shipped = 0 AND o.type IN ('FN','IF','TF','FS','FT','AF')
'@

$sqlTriggers = @'
SELECT s.name + '.' + t.name + '.' + tr.name AS k,
  CAST(tr.is_disabled AS char(1)) + '|' + CAST(tr.is_instead_of_trigger AS char(1)) + '|' + ISNULL(m.definition, '') AS v
FROM sys.triggers tr
JOIN sys.tables t ON t.object_id = tr.parent_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
LEFT JOIN sys.sql_modules m ON m.object_id = tr.object_id
WHERE tr.parent_class = 1
'@

$sqlIndexes = @'
SELECT s.name + '.' + t.name + '.' + i.name AS k,
  i.type_desc + '|' + CAST(i.is_unique AS char(1)) + '|' + CAST(i.is_primary_key AS char(1))
  + '|' + ISNULL(STUFF((SELECT ';' + c.name + CASE WHEN ic.is_descending_key = 1 THEN 'D' ELSE 'A' END
      FROM sys.index_columns ic
      JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
      WHERE ic.object_id = i.object_id AND ic.index_id = i.index_id AND ic.is_included_column = 0
      ORDER BY ic.key_ordinal
      FOR XML PATH('')), 1, 1, ''), '') AS v
FROM sys.indexes i
JOIN sys.tables t ON t.object_id = i.object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE i.name IS NOT NULL AND t.is_ms_shipped = 0
'@

$sqlKeys = @'
SELECT (s.name + '.' + t.name + '|' + kc.name + '|' + kc.type) COLLATE Chinese_PRC_CI_AS AS k,
  ISNULL(STUFF((SELECT ';' + c.name
      FROM sys.index_columns ic
      JOIN sys.columns c ON c.object_id = ic.object_id AND c.column_id = ic.column_id
      WHERE ic.object_id = kc.parent_object_id AND ic.index_id = kc.unique_index_id AND ic.is_included_column = 0
      ORDER BY ic.key_ordinal
      FOR XML PATH('')), 1, 1, ''), '') AS v
FROM sys.key_constraints kc
JOIN sys.tables t ON t.object_id = kc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE t.is_ms_shipped = 0
'@

$sqlChecks = @'
SELECT s.name + '.' + t.name + '|' + cc.name AS k,
  ISNULL(cc.definition, '') + '|' + CAST(cc.is_disabled AS char(1)) AS v
FROM sys.check_constraints cc
JOIN sys.tables t ON t.object_id = cc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE t.is_ms_shipped = 0
'@

$sqlDefaults = @'
SELECT s.name + '.' + t.name + '|' + dc.name AS k, ISNULL(dc.definition, '') AS v
FROM sys.default_constraints dc
JOIN sys.tables t ON t.object_id = dc.parent_object_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
WHERE t.is_ms_shipped = 0
'@

$sqlFks = @'
SELECT fk.name AS k,
  (sch1.name + '.' + tp.name + '|' + sch2.name + '.' + tr.name + '|'
  + fk.delete_referential_action_desc + '|' + fk.update_referential_action_desc + '|'
  + ISNULL(STUFF((SELECT ';' + cp.name + '>' + cr.name
      FROM sys.foreign_key_columns fkc
      JOIN sys.columns cp ON cp.object_id = fkc.parent_object_id AND cp.column_id = fkc.parent_column_id
      JOIN sys.columns cr ON cr.object_id = fkc.referenced_object_id AND cr.column_id = fkc.referenced_column_id
      WHERE fkc.constraint_object_id = fk.object_id
      ORDER BY fkc.constraint_column_id
      FOR XML PATH('')), 1, 1, ''), '')) COLLATE Chinese_PRC_CI_AS AS v
FROM sys.foreign_keys fk
JOIN sys.tables tp ON tp.object_id = fk.parent_object_id
JOIN sys.schemas sch1 ON sch1.schema_id = tp.schema_id
JOIN sys.tables tr ON tr.object_id = fk.referenced_object_id
JOIN sys.schemas sch2 ON sch2.schema_id = tr.schema_id
'@

$sqlExtProps = @'
SELECT s.name + '.' + t.name + ISNULL('.' + c.name, '') + '|' + ep.name AS k,
  CONVERT(varchar(2000), ep.value) AS v
FROM sys.extended_properties ep
JOIN sys.tables t ON t.object_id = ep.major_id
JOIN sys.schemas s ON s.schema_id = t.schema_id
LEFT JOIN sys.columns c ON c.object_id = ep.major_id AND c.column_id = ep.minor_id
WHERE ep.class = 1
'@

$sqlSchemas = @'
SELECT name AS k, name AS v FROM sys.schemas WHERE schema_id < 16384
'@

$sqlTypes = @'
SELECT s.name + '.' + ut.name AS k,
  bt.name + '|' + CAST(ut.max_length AS varchar(10)) + '|' + CAST(ut.precision AS varchar(10)) + '|' + CAST(ut.scale AS varchar(10)) + '|' + CAST(ut.is_nullable AS char(1)) AS v
FROM sys.types ut
JOIN sys.schemas s ON s.schema_id = ut.schema_id
JOIN sys.types bt ON bt.user_type_id = ut.system_type_id AND bt.user_type_id = bt.system_type_id
WHERE ut.is_user_defined = 1
'@

$sqlSynonyms = @'
SELECT s.name + '.' + sy.name AS k, sy.base_object_name AS v
FROM sys.synonyms sy
JOIN sys.schemas s ON s.schema_id = sy.schema_id
'@

$sqlRowCounts = @'
SELECT s.name + '.' + t.name AS k, CAST(SUM(p.rows) AS varchar(20)) AS v
FROM sys.tables t
JOIN sys.schemas s ON s.schema_id = t.schema_id
JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0,1)
WHERE t.is_ms_shipped = 0
GROUP BY s.name + '.' + t.name
'@

# ---------------------------------------------------------------- run

Compare-Dim "tables"              $sqlTables     $false
Compare-Dim "columns"             $sqlColumns    $false
Compare-Dim "views"               $sqlViews      $true
Compare-Dim "procedures"          $sqlProcs      $true
Compare-Dim "functions"           $sqlFuncs      $true
Compare-Dim "triggers"            $sqlTriggers   $true
Compare-Dim "indexes"             $sqlIndexes    $false
Compare-Dim "key_constraints"     $sqlKeys       $false
Compare-Dim "check_constraints"   $sqlChecks     $false
Compare-Dim "default_constraints" $sqlDefaults   $false
Compare-Dim "foreign_keys"        $sqlFks        $false
Compare-Dim "extended_properties" $sqlExtProps   $false
Compare-Dim "schemas"             $sqlSchemas    $false
Compare-Dim "user_types"          $sqlTypes      $false
Compare-Dim "synonyms"            $sqlSynonyms   $false
Compare-Dim "row_counts"          $sqlRowCounts  $false

# ---------------------------------------------------------------- db props
try {
  $dbp = Run-Q $connA "SELECT name, compatibility_level, collation_name, state_desc, recovery_model_desc FROM sys.databases WHERE name IN ('xd2025','test')"
  $dbp | Export-Csv -Path (Join-Path $outDir "dbprops.csv") -NoTypeInformation -Encoding UTF8
} catch {
  Write-Host ("    dbprops ERROR: " + $_.Exception.Message) -ForegroundColor Red
}

$connA.Close()
$connB.Close()

# ---------------------------------------------------------------- export
$diffOut = Join-Path $outDir "differences.csv"
if ($diffRows.Count -gt 0) {
  $diffRows | Export-Csv -Path $diffOut -NoTypeInformation -Encoding UTF8
} else {
  "dimension,status,key,val_xd2025,val_test" | Out-File -FilePath $diffOut -Encoding UTF8
}
$sumRows | Export-Csv -Path (Join-Path $outDir "summary.csv") -NoTypeInformation -Encoding UTF8

Write-Host ""
Write-Host "==== SUMMARY ===="
$sumRows | Format-Table -AutoSize | Out-String -Width 200 | Write-Host
Write-Host ("total diff rows = " + $diffRows.Count)
Write-Host "done"
