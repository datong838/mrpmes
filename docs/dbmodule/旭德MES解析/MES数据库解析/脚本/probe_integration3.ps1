# ============================================================
#  probe_integration3.ps1  --  MES READ-ONLY PROBE (round 3)
#  Focus: dump maintenance-plan SSIS package XML; maintenance log;
#         trace Object:Created detail.  ASCII only. Read-only.
# ============================================================
$ErrorActionPreference = "Stop"
$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"
$outDir = "D:\MES\MES数据库解析\集成核查\数据导出"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=20"
$conn = New-Object System.Data.SqlClient.SqlConnection $cs
$conn.Open()
Write-Host "Connected (read-only)." -ForegroundColor Green

function Invoke-Q {
  param([string]$Name, [string]$Sql)
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $Sql; $cmd.CommandTimeout = 300
  try { $rd = $cmd.ExecuteReader() } catch {
    Write-Host ("  [{0}] FAILED: {1}" -f $Name, $_.Exception.Message) -ForegroundColor Yellow
    [System.IO.File]::WriteAllText((Join-Path $outDir ($Name + ".csv")), "ERROR: " + $_.Exception.Message, (New-Object System.Text.UTF8Encoding($true)))
    return
  }
  $cols = @(); for ($i=0; $i -lt $rd.FieldCount; $i++) { $cols += $rd.GetName($i) }
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine((($cols | ForEach-Object { '"' + ($_ -replace '"','""') + '"' }) -join ','))
  $n = 0
  while ($rd.Read()) {
    $vals = @()
    for ($i=0; $i -lt $rd.FieldCount; $i++) {
      if ($rd.IsDBNull($i)) { $vals += '' } else { $vals += ([string]$rd.GetValue($i)) -replace '"','""' }
    }
    [void]$sb.AppendLine((($vals | ForEach-Object { '"' + $_ + '"' }) -join ','))
    $n++
  }
  $rd.Close()
  [System.IO.File]::WriteAllText((Join-Path $outDir ($Name + ".csv")), $sb.ToString(), (New-Object System.Text.UTF8Encoding($true)))
  Write-Host ("  [{0}] {1} row(s)" -f $Name, $n)
}

function Dump-Text {
  param([string]$Name, [string]$Sql)
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $Sql; $cmd.CommandTimeout = 300
  try { $rd = $cmd.ExecuteReader() } catch {
    Write-Host ("  [{0}] FAILED: {1}" -f $Name, $_.Exception.Message) -ForegroundColor Yellow; return
  }
  $sb = New-Object System.Text.StringBuilder
  $n = 0
  while ($rd.Read()) { if (-not $rd.IsDBNull(0)) { [void]$sb.AppendLine([string]$rd.GetValue(0)) }; $n++ }
  $rd.Close()
  [System.IO.File]::WriteAllText((Join-Path $outDir $Name), $sb.ToString(), (New-Object System.Text.UTF8Encoding($true)))
  Write-Host ("  [{0}] {1} line(s) -> {2}" -f $Name, $n, $Name)
}

Write-Host "`n== Maintenance plan tables (raw) ==" -ForegroundColor Cyan
Invoke-Q "maint_plans_raw"     "SELECT * FROM msdb.dbo.sysmaintplan_plans"
Invoke-Q "maint_subplans_raw"  "SELECT * FROM msdb.dbo.sysmaintplan_subplans"
Invoke-Q "maint_log_raw"       "SELECT TOP 60 * FROM msdb.dbo.sysmaintplan_log"
Invoke-Q "maint_logdetail_raw" "SELECT TOP 120 * FROM msdb.dbo.sysmaintplan_logdetail"

Write-Host "`n== Dump copymesdata SSIS package XML ==" -ForegroundColor Cyan
Dump-Text "copymesdata_package.dtsx" "SELECT CONVERT(nvarchar(max), packagedata) FROM msdb.dbo.sysssispackages WHERE name = 'copymesdata'"

Write-Host "`n== Trace: Object:Created detail (which objects are created) ==" -ForegroundColor Cyan
Invoke-Q "trace_object_created" @"
DECLARE @p nvarchar(400);
SELECT @p = path FROM sys.traces WHERE id = 1;
SELECT t.ObjectName, t.ApplicationName, t.HostName, COUNT(*) AS hits,
       MIN(t.StartTime) AS first_seen, MAX(t.StartTime) AS last_seen
FROM fn_trace_gettable(@p, 1) t
WHERE t.EventClass = 46
GROUP BY t.ObjectName, t.ApplicationName, t.HostName
ORDER BY hits DESC
"@

Write-Host "`n== Trace: backup/restore events detail ==" -ForegroundColor Cyan
Invoke-Q "trace_backup" @"
DECLARE @p nvarchar(400);
SELECT @p = path FROM sys.traces WHERE id = 1;
SELECT t.StartTime, t.ApplicationName, t.HostName, t.LoginName, t.TextData, t.ObjectName
FROM fn_trace_gettable(@p, 1) t
WHERE t.EventClass = 115
ORDER BY t.StartTime DESC
"@

$conn.Close()
Write-Host "`nDONE round 3 -> $outDir" -ForegroundColor Green
