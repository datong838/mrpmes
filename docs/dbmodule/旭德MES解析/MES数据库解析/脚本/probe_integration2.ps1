# ============================================================
#  probe_integration2.ps1  --  MES READ-ONLY PROBE (round 2)
#  Focus: maintenance plan / SSIS package, maintenance-plan run log,
#         default trace (who connects), error-log keyword sweep.
#  ASCII only. Read-only statements only.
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

Write-Host "`n== SSIS packages (maintenance plans live here) ==" -ForegroundColor Cyan
Invoke-Q "ssis_packages_meta" @"
SELECT name, description, packageformat, packagetype, vermajor, verminor,
       CONVERT(varchar(19),createdate,120) AS createdate,
       DATALENGTH(packagedata) AS data_bytes
FROM msdb.dbo.sysssispackages ORDER BY name
"@

Write-Host "`n== Maintenance plan metadata ==" -ForegroundColor Cyan
Invoke-Q "maint_plans" "SELECT plan_id, name, description, CONVERT(varchar(19),create_date,120) AS create_date, owner FROM msdb.dbo.sysmaintplan_plans ORDER BY name"
Invoke-Q "maint_subplans" "SELECT subplan_id, plan_id, subplan_name, subplan_description, CONVERT(varchar(19),create_date,120) AS create_date FROM msdb.dbo.sysmaintplan_subplans ORDER BY plan_id"
Invoke-Q "maint_log" "SELECT TOP 100 log_id, plan_id, subplan_id, CONVERT(varchar(19),start_time,120) AS start_time, CONVERT(varchar(19),end_time,120) AS end_time, succeeded, failure_message FROM msdb.dbo.sysmaintplan_log ORDER BY start_time DESC"
Invoke-Q "maint_logdetail" "SELECT TOP 200 log_id, command, CONVERT(varchar(19),start_time,120) AS start_time, CONVERT(varchar(19),end_time,120) AS end_time, succeeded, error_number, message FROM msdb.dbo.sysmaintplan_logdetail ORDER BY log_id DESC"

Write-Host "`n== Job history for the maintenance job ==" -ForegroundColor Cyan
Invoke-Q "job_history" @"
SELECT TOP 60 j.name AS job_name, h.step_id, h.step_name,
       CONVERT(varchar(19), msdb.dbo.agent_datetime(h.run_date,h.run_time),120) AS run_datetime,
       h.run_status, h.run_duration, h.message
FROM msdb.dbo.sysjobhistory h
JOIN msdb.dbo.sysjobs j ON j.job_id = h.job_id
ORDER BY h.run_date DESC, h.run_time DESC
"@

Write-Host "`n== DEFAULT TRACE : distinct applications / hosts / logins ==" -ForegroundColor Cyan
Invoke-Q "trace_apps" @"
DECLARE @p nvarchar(400);
SELECT @p = path FROM sys.traces WHERE id = 1;
SELECT ApplicationName, HostName, LoginName, ServerName, COUNT(*) AS hits,
       MIN(StartTime) AS first_seen, MAX(StartTime) AS last_seen
FROM fn_trace_gettable(@p, 1)
WHERE ApplicationName IS NOT NULL OR LoginName IS NOT NULL
GROUP BY ApplicationName, HostName, LoginName, ServerName
ORDER BY hits DESC
"@
Invoke-Q "trace_events" @"
DECLARE @p nvarchar(400);
SELECT @p = path FROM sys.traces WHERE id = 1;
SELECT e.name AS event_name, t.EventClass, COUNT(*) AS hits, MIN(t.StartTime) AS first_seen, MAX(t.StartTime) AS last_seen
FROM fn_trace_gettable(@p, 1) t
LEFT JOIN sys.trace_events e ON e.trace_event_id = t.EventClass
GROUP BY e.name, t.EventClass
ORDER BY hits DESC
"@

Write-Host "`n== ERROR LOG keyword sweep ==" -ForegroundColor Cyan
Invoke-Q "errorlog_all" "EXEC sys.sp_readerrorlog 0, 1, NULL, NULL"

$conn.Close()
Write-Host "`nDONE round 2 -> $outDir" -ForegroundColor Green
