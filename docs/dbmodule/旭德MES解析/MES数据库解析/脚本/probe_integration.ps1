# ============================================================
#  probe_integration.ps1  --  MES EXTERNAL-INTEGRATION READ-ONLY PROBE
#  ASCII only. Connects with ApplicationIntent=ReadOnly.
#  All statements are SELECT / read-only system objects / sp_readerrorlog.
#  Output: D:\MES\MES数据库解析\集成核查\数据导出\*.csv
# ============================================================
$ErrorActionPreference = "Stop"

$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"

$root   = "D:\MES\MES数据库解析\集成核查"
$outDir = Join-Path $root "数据导出"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$kwFile = "D:\MES\MES数据库解析\脚本\keywords_integration.txt"
$keywords = @(Get-Content -Path $kwFile -Encoding UTF8 | Where-Object { $_.Trim().Length -gt 0 } | ForEach-Object { $_.Trim() })

$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=20"
$conn = New-Object System.Data.SqlClient.SqlConnection $cs
$conn.Open()
Write-Host "Connected (read-only)." -ForegroundColor Green

function Invoke-Q {
  param([string]$Name, [string]$Sql, [hashtable]$Params)
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = $Sql
  $cmd.CommandTimeout = 300
  if ($Params) { foreach ($k in $Params.Keys) { [void]$cmd.Parameters.AddWithValue($k, $Params[$k]) } }
  try {
    $rd = $cmd.ExecuteReader()
  } catch {
    Write-Host ("  [{0}] FAILED: {1}" -f $Name, $_.Exception.Message) -ForegroundColor Yellow
    $bad = Join-Path $outDir ($Name + ".csv")
    [System.IO.File]::WriteAllText($bad, "ERROR: " + $_.Exception.Message, (New-Object System.Text.UTF8Encoding($true)))
    return @()
  }
  $cols = @()
  for ($i = 0; $i -lt $rd.FieldCount; $i++) { $cols += $rd.GetName($i) }
  $rows = New-Object System.Collections.Generic.List[object]
  while ($rd.Read()) {
    $vals = @()
    for ($i = 0; $i -lt $rd.FieldCount; $i++) {
      if ($rd.IsDBNull($i)) { $vals += '' } else { $vals += [string]$rd.GetValue($i) }
    }
    $rows.Add($vals)
  }
  $rd.Close()
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine((($cols | ForEach-Object { '"' + ($_ -replace '"','""') + '"' }) -join ','))
  foreach ($r in $rows) {
    [void]$sb.AppendLine((($r | ForEach-Object { '"' + ($_ -replace '"','""') + '"' }) -join ','))
  }
  $path = Join-Path $outDir ($Name + ".csv")
  [System.IO.File]::WriteAllText($path, $sb.ToString(), (New-Object System.Text.UTF8Encoding($true)))
  Write-Host ("  [{0}] {1} row(s)" -f $Name, $rows.Count)
  return $rows
}

# ---------------------------------------------------------------
Write-Host "`n== 1. OBJECT NAMES matching keywords ==" -ForegroundColor Cyan
$sqlObj = @"
SELECT o.type_desc AS obj_type, s.name + '.' + o.name AS obj_name,
       CONVERT(varchar(19), o.create_date, 120) AS create_date,
       CONVERT(varchar(19), o.modify_date, 120) AS modify_date
FROM sys.objects o
JOIN sys.schemas s ON s.schema_id = o.schema_id
WHERE o.is_ms_shipped = 0 AND o.name LIKE @kw
ORDER BY o.type_desc, o.name
"@
$sqlCol = @"
SELECT t.name AS table_name, c.name AS column_name, ty.name AS data_type
FROM sys.columns c
JOIN sys.tables  t ON t.object_id = c.object_id
JOIN sys.types   ty ON ty.user_type_id = c.user_type_id
WHERE t.is_ms_shipped = 0 AND c.name LIKE @kw
ORDER BY t.name, c.name
"@
$hitsObj = @(); $hitsCol = @()
foreach ($kw in $keywords) {
  $p = @{ '@kw' = '%' + $kw + '%' }
  foreach ($r in (Invoke-Q -Name "tmp" -Sql $sqlObj -Params $p)) { $hitsObj += (,($kw + '|' + ($r -join '|'))) }
  foreach ($r in (Invoke-Q -Name "tmp" -Sql $sqlCol -Params $p)) { $hitsCol += (,($kw + '|' + ($r -join '|'))) }
}
function Write-Lines([string]$file, [string[]]$lines, [string]$header) {
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine($header)
  foreach ($l in ($lines | Sort-Object -Unique)) { [void]$sb.AppendLine($l) }
  [System.IO.File]::WriteAllText((Join-Path $outDir $file), $sb.ToString(), (New-Object System.Text.UTF8Encoding($true)))
}
Write-Lines "name_keyword_hits_objects.csv" $hitsObj "keyword|obj_type|obj_name|create_date|modify_date"
Write-Lines "name_keyword_hits_columns.csv" $hitsCol "keyword|table_name|column_name|data_type"
Write-Host ("  -> objects matched: {0} ; columns matched: {1}" -f $hitsObj.Count, $hitsCol.Count) -ForegroundColor Green
Write-Host "  --- object hits ---"
$hitsObj | Sort-Object -Unique | ForEach-Object { Write-Host ("   " + $_) }
Write-Host "  --- column hits ---"
$hitsCol | Sort-Object -Unique | ForEach-Object { Write-Host ("   " + $_) }

# ---------------------------------------------------------------
Write-Host "`n== 2. CROSS-DATABASE / CROSS-SERVER REFERENCES ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "cross_db_references" -Sql @"
SELECT DISTINCT
  ISNULL(d.referenced_server_name,'')   AS referenced_server,
  ISNULL(d.referenced_database_name,'') AS referenced_database,
  ISNULL(d.referenced_schema_name,'')   AS referenced_schema,
  ISNULL(d.referenced_entity_name,'')   AS referenced_entity,
  OBJECT_NAME(d.referencing_id)         AS referencing_object,
  (SELECT type_desc FROM sys.objects o WHERE o.object_id = d.referencing_id) AS referencing_type
FROM sys.sql_expression_dependencies d
WHERE d.referenced_database_name IS NOT NULL OR d.referenced_server_name IS NOT NULL
ORDER BY referenced_database, referenced_entity
"@)

# ---------------------------------------------------------------
Write-Host "`n== 3. EXTERNAL-API / BULK / SHELL KEYWORDS IN MODULE SOURCE ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "module_source_ext_keywords" -Sql @"
SELECT o.type_desc AS obj_type, o.name AS obj_name, k.kw
FROM sys.sql_modules m
JOIN sys.objects o ON o.object_id = m.object_id
CROSS JOIN (SELECT 'OPENROWSET' kw UNION ALL SELECT 'OPENDATASOURCE' UNION ALL SELECT 'OPENQUERY'
            UNION ALL SELECT 'OPENXML' UNION ALL SELECT 'BULK INSERT' UNION ALL SELECT 'xp_cmdshell'
            UNION ALL SELECT 'sp_OACreate' UNION ALL SELECT 'sp_addlinkedserver' UNION ALL SELECT 'linkedserver'
            UNION ALL SELECT 'OPENDATASOURCE' UNION ALL SELECT 'ad hoc') k
WHERE m.definition LIKE '%' + k.kw + '%'
ORDER BY o.name, k.kw
"@)

# ---------------------------------------------------------------
Write-Host "`n== 4. LINKED SERVERS / REMOTE LOGINS ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "linked_servers" -Sql @"
SELECT name, product, provider, data_source, is_linked, is_remote_login_enabled, is_rpc_out_enabled,
       CONVERT(varchar(19),modify_date,120) AS modify_date
FROM sys.servers ORDER BY name
"@)
[void](Invoke-Q -Name "linked_logins" -Sql @"
SELECT s.name AS srv, l.remote_name, l.uses_self_credential
FROM sys.linked_logins l JOIN sys.servers s ON s.server_id = l.server_id
"@)

# ---------------------------------------------------------------
Write-Host "`n== 5. SQL AGENT JOBS (scheduler = classic integration vehicle) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "agent_jobs" -Sql @"
SELECT j.name AS job_name, j.enabled, j.description,
       CONVERT(varchar(19),j.date_created,120) AS date_created,
       CONVERT(varchar(19),j.date_modified,120) AS date_modified,
       c.name AS category
FROM msdb.dbo.sysjobs j
LEFT JOIN msdb.dbo.syscategories c ON c.category_id = j.category_id
ORDER BY j.name
"@)
[void](Invoke-Q -Name "agent_job_steps" -Sql @"
SELECT j.name AS job_name, s.step_id, s.step_name, s.subsystem, s.database_name, s.command
FROM msdb.dbo.sysjobsteps s
JOIN msdb.dbo.sysjobs j ON j.job_id = s.job_id
ORDER BY j.name, s.step_id
"@)
[void](Invoke-Q -Name "agent_job_schedules" -Sql @"
SELECT j.name AS job_name, sch.name AS sched_name, sch.enabled, sch.freq_type, sch.freq_interval,
       sch.freq_subday_type, sch.freq_subday_interval, sch.active_start_time, sch.active_end_time
FROM msdb.dbo.sysjobschedules js
JOIN msdb.dbo.sysjobs j ON j.job_id = js.job_id
JOIN msdb.dbo.sysschedules sch ON sch.schedule_id = js.schedule_id
ORDER BY j.name
"@)

# ---------------------------------------------------------------
Write-Host "`n== 6. CURRENT SESSIONS / CONNECTIONS (who is talking to the DB now) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "current_sessions" -Sql @"
SELECT s.session_id, s.login_name, s.host_name, s.program_name, s.status,
       s.login_time, s.last_request_start_time,
       c.client_net_address, c.local_net_address,
       s.client_interface_name
FROM sys.dm_exec_sessions s
LEFT JOIN sys.dm_exec_connections c ON c.session_id = s.session_id
WHERE s.is_user_process = 1
ORDER BY s.login_time
"@)

# ---------------------------------------------------------------
Write-Host "`n== 7. TABLE WRITE ACTIVITY (who wrote what, since last restart) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "table_write_activity" -Sql @"
SELECT OBJECT_SCHEMA_NAME(us.object_id) + '.' + OBJECT_NAME(us.object_id) AS tbl,
       i.name AS index_name, i.type_desc,
       us.user_seeks, us.user_scans, us.user_lookups, us.user_updates,
       CONVERT(varchar(19),us.last_user_seek,120)  AS last_seek,
       CONVERT(varchar(19),us.last_user_scan,120)  AS last_scan,
       CONVERT(varchar(19),us.last_user_update,120) AS last_update
FROM sys.dm_db_index_usage_stats us
JOIN sys.indexes i ON i.object_id = us.object_id AND i.index_id = us.index_id
WHERE us.database_id = DB_ID()
  AND (us.user_updates > 0 OR us.last_user_update IS NOT NULL)
ORDER BY us.last_user_update DESC
"@)

# ---------------------------------------------------------------
Write-Host "`n== 8. SERVER CONFIGURATION (external-facing features) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "server_config" -Sql @"
SELECT name, value, value_in_use, minimum, maximum, is_dynamic, description
FROM sys.configurations
WHERE name IN ('xp_cmdshell','Ole Automation Procedures','Ad Hoc Distributed Queries','clr enabled',
               'Database Mail XPs','Agent XPs','remote access','remote query timeout','remote proc trans',
               'show advanced options','common criteria compliance enabled','cross db ownership chaining',
               'SQL Mail XPs','Web Assistant Procedures','replication xps','scan for startup procs')
ORDER BY name
"@)

# ---------------------------------------------------------------
Write-Host "`n== 9. DATABASE MAIL / OPERATORS ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "dbmail_profiles" -Sql "SELECT profile_id, name, description FROM msdb.dbo.sysmail_profile ORDER BY name")
[void](Invoke-Q -Name "dbmail_accounts" -Sql "SELECT account_id, name, email_address, servertype, servername, port FROM msdb.dbo.sysmail_account ORDER BY name")
[void](Invoke-Q -Name "dbmail_operators" -Sql "SELECT id, name, enabled, email_address, pager_address, netsend_address FROM msdb.dbo.sysoperators ORDER BY name")

# ---------------------------------------------------------------
Write-Host "`n== 10. LOGINS / USERS / ROLES ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "server_principals" -Sql @"
SELECT name, type_desc, is_disabled, CONVERT(varchar(19),create_date,120) AS create_date,
       CONVERT(varchar(19),modify_date,120) AS modify_date, default_database_name
FROM sys.server_principals
WHERE name NOT LIKE '##%' AND name NOT LIKE 'NT SERVICE%'
ORDER BY type_desc, name
"@)
[void](Invoke-Q -Name "db_users" -Sql @"
SELECT dp.name, dp.type_desc, dp.authentication_type_desc, dp.default_schema_name,
       CONVERT(varchar(19),dp.create_date,120) AS create_date,
       CONVERT(varchar(19),dp.modify_date,120) AS modify_date
FROM sys.database_principals dp
WHERE dp.sid IS NOT NULL AND dp.name NOT IN ('dbo','guest','INFORMATION_SCHEMA','sys')
ORDER BY dp.name
"@)

# ---------------------------------------------------------------
Write-Host "`n== 11. RECENTLY CREATED / MODIFIED OBJECTS (2026) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "recent_objects" -Sql @"
SELECT o.type_desc, s.name + '.' + o.name AS obj_name,
       CONVERT(varchar(19),o.create_date,120) AS create_date,
       CONVERT(varchar(19),o.modify_date,120) AS modify_date
FROM sys.objects o JOIN sys.schemas s ON s.schema_id = o.schema_id
WHERE o.is_ms_shipped = 0
  AND (o.create_date >= '2026-01-01' OR o.modify_date >= '2026-06-01')
ORDER BY o.modify_date DESC
"@)

# ---------------------------------------------------------------
Write-Host "`n== 12. test DATABASE OBJECTS + DIFF vs xd2025 ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "test_db_tables" -Sql "SELECT name, CONVERT(varchar(19),create_date,120) AS create_date, CONVERT(varchar(19),modify_date,120) AS modify_date FROM test.sys.tables WHERE is_ms_shipped=0 ORDER BY name")
[void](Invoke-Q -Name "test_db_other_objects" -Sql "SELECT type_desc, COUNT(*) AS n FROM test.sys.objects WHERE is_ms_shipped=0 GROUP BY type_desc ORDER BY type_desc")
[void](Invoke-Q -Name "tables_only_in_test" -Sql "SELECT name FROM test.sys.tables WHERE is_ms_shipped=0 AND name NOT IN (SELECT name FROM sys.tables WHERE is_ms_shipped=0) ORDER BY name")
[void](Invoke-Q -Name "tables_only_in_xd2025" -Sql "SELECT name FROM sys.tables WHERE is_ms_shipped=0 AND name NOT IN (SELECT name FROM test.sys.tables WHERE is_ms_shipped=0) ORDER BY name")

# ---------------------------------------------------------------
Write-Host "`n== 13. TRACES (default trace may record logins) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "traces" -Sql "SELECT id, status, path, max_size, stop_time, CONVERT(varchar(19),start_time,120) AS start_time FROM sys.traces ORDER BY id")

# ---------------------------------------------------------------
Write-Host "`n== 14. RECENT SQL IN PLAN CACHE (fingerprints of foreign programs) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "cached_adhoc_sql" -Sql @"
SELECT TOP 400 cp.usecounts, cp.objtype,
       CONVERT(varchar(19),qs.last_execution_time,120) AS last_exec,
       SUBSTRING(st.text,1,400) AS sql_text
FROM sys.dm_exec_cached_plans cp
CROSS APPLY sys.dm_exec_sql_text(cp.plan_handle) st
LEFT JOIN sys.dm_exec_query_stats qs ON qs.plan_handle = cp.plan_handle
WHERE cp.objtype IN ('Adhoc','Prepared')
  AND st.text IS NOT NULL
  AND st.text NOT LIKE '%dm_exec%'
  AND st.text NOT LIKE '%sys.%'
ORDER BY cp.usecounts DESC
"@)

# ---------------------------------------------------------------
Write-Host "`n== 15. ERROR LOG (login / connectivity evidence) ==" -ForegroundColor Cyan
[void](Invoke-Q -Name "errorlog_logins" -Sql "EXEC sys.sp_readerrorlog 0, 1, N'Login'")
[void](Invoke-Q -Name "errorlog_logon"  -Sql "EXEC sys.sp_readerrorlog 0, 1, N'Logon'")

$conn.Close()
Write-Host "`nDONE. Output -> $outDir" -ForegroundColor Green
