# ============================================================
#  probe_service_layer.ps1  --  MES SERVICE-LAYER READ-ONLY PROBE
#  目的：从数据库侧寻找"薄服务端(7688/xdMrp) 到底提供了什么能力、有无记录"的证据
#  - ASCII only script.  Credentials read from MES_DB_连接配置.json (not hardcoded)
#  - ApplicationIntent=ReadOnly ; all statements are SELECT only
#  Output: D:\MES\MES数据库解析\集成核查\服务层\*.csv
# ============================================================
$ErrorActionPreference = "Stop"

$cfgPath = "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json"
$cfg = Get-Content -Path $cfgPath -Raw -Encoding UTF8 | ConvertFrom-Json
$server = "{0},{1}" -f $cfg.server.host, $cfg.server.port
$db     = $cfg.databases.business
$uid    = $cfg.auth.user
$pwd    = $cfg.auth.password

$outDir = "D:\MES\MES数据库解析\集成核查\服务层"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null

$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=20"
$conn = New-Object System.Data.SqlClient.SqlConnection $cs
$conn.Open()
Write-Host "Connected (read-only)." -ForegroundColor Green

function Invoke-Q {
  param([string]$Name, [string]$Sql)
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = $Sql
  $cmd.CommandTimeout = 300
  try { $rd = $cmd.ExecuteReader() }
  catch {
    Write-Host ("  [{0}] FAILED: {1}" -f $Name, $_.Exception.Message) -ForegroundColor Yellow
    [System.IO.File]::WriteAllText((Join-Path $outDir ($Name + ".csv")), "ERROR: " + $_.Exception.Message, (New-Object System.Text.UTF8Encoding($true)))
    return
  }
  $cols = @(); for ($i = 0; $i -lt $rd.FieldCount; $i++) { $cols += $rd.GetName($i) }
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
  foreach ($r in $rows) { [void]$sb.AppendLine((($r | ForEach-Object { '"' + ($_ -replace '"','""') + '"' }) -join ',')) }
  [System.IO.File]::WriteAllText((Join-Path $outDir ($Name + ".csv")), $sb.ToString(), (New-Object System.Text.UTF8Encoding($true)))
  Write-Host ("  [{0}] {1} row(s)" -f $Name, $rows.Count)
}

# ---- 0. 库清单 & 年度指针 ----
Invoke-Q "svc_databases" "SELECT name, database_id, CONVERT(varchar(19),create_date,120) AS create_date, state_desc, recovery_model_desc, compatibility_level FROM sys.databases ORDER BY database_id"
Invoke-Q "svc_year_pointer" "SELECT accYear, databaseName, datasetDetail, nowYear, version, serverIp FROM master.dbo.xdYearDatabase"

# ---- 1. 文件/附件相关表的字段 ----
Invoke-Q "svc_filetable_columns" @"
SELECT t.name AS table_name, c.column_id, c.name AS column_name, ty.name AS data_type,
       c.max_length, c.is_nullable
FROM sys.tables t
JOIN sys.columns c ON c.object_id = t.object_id
JOIN sys.types ty ON ty.user_type_id = c.user_type_id
WHERE t.name IN ('pubygxxFiles','wlQuInfo','docFileDetails','docAuditDetails','docAuditPerson','docCata','docReaders','wlztz','yfwlztz')
ORDER BY t.name, c.column_id
"@

# ---- 2. 附件登记表实际数据（服务层"落地记录"的代理指标）----
Invoke-Q "svc_pubygxxFiles_stat" @"
SELECT COUNT(*) AS total_rows,
       SUM(CASE WHEN ISNULL(serverFileName,'') <> '' THEN 1 ELSE 0 END) AS with_server_file,
       SUM(CASE WHEN ISNULL(fileName,'') <> '' THEN 1 ELSE 0 END) AS with_client_file,
       MIN(ftpDatetime) AS min_ftp, MAX(ftpDatetime) AS max_ftp,
       COUNT(DISTINCT ftpPerson) AS distinct_ftp_person
FROM dbo.pubygxxFiles
"@
Invoke-Q "svc_pubygxxFiles_sample" "SELECT TOP 40 * FROM dbo.pubygxxFiles ORDER BY ftpDatetime DESC"

Invoke-Q "svc_wlQuInfo_stat" @"
SELECT COUNT(*) AS total_rows,
       SUM(CASE WHEN ISNULL(initFileName,'') <> '' THEN 1 ELSE 0 END) AS with_init_file,
       SUM(CASE WHEN ISNULL(ftpFileName,'') <> '' THEN 1 ELSE 0 END) AS with_ftp_file,
       MIN(createDate) AS min_create, MAX(createDate) AS max_create,
       MIN(lastUpdateDate) AS min_update, MAX(lastUpdateDate) AS max_update
FROM dbo.wlQuInfo
"@
Invoke-Q "svc_wlQuInfo_file_sample" "SELECT TOP 20 wlxh, mainCus, initFileName, ftpFileName, makePerson, createDate, lastUpdateDate FROM dbo.wlQuInfo WHERE ISNULL(ftpFileName,'')<>'' OR ISNULL(initFileName,'')<>'' ORDER BY lastUpdateDate DESC"

# ---- 3. 哪些对象引用了这些表 / ftpFileName ----
Invoke-Q "svc_objects_touching_file_tables" @"
SELECT DISTINCT o.type_desc AS obj_type, s.name + '.' + o.name AS obj_name,
       CASE WHEN m.definition LIKE '%pubygxxFiles%' THEN 1 ELSE 0 END AS ref_pubygxxFiles,
       CASE WHEN m.definition LIKE '%wlQuInfo%'     THEN 1 ELSE 0 END AS ref_wlQuInfo,
       CASE WHEN m.definition LIKE '%ftpFileName%'  THEN 1 ELSE 0 END AS ref_ftpFileName,
       CASE WHEN m.definition LIKE '%serverFileName%' THEN 1 ELSE 0 END AS ref_serverFileName
FROM sys.sql_modules m
JOIN sys.objects o ON o.object_id = m.object_id
JOIN sys.schemas s ON s.schema_id = o.schema_id
WHERE m.definition LIKE '%pubygxxFiles%' OR m.definition LIKE '%wlQuInfo%'
   OR m.definition LIKE '%ftpFileName%'  OR m.definition LIKE '%serverFileName%'
ORDER BY obj_name
"@

# ---- 4. 全库可编程对象：服务层 token 命中（预期 0）----
Invoke-Q "svc_module_service_tokens" @"
SELECT s.name + '.' + o.name AS obj_name, o.type_desc,
       CASE WHEN m.definition LIKE '%validCode%' THEN 1 ELSE 0 END AS t_validCode,
       CASE WHEN m.definition LIKE '%qrcode%'   THEN 1 ELSE 0 END AS t_qrcode,
       CASE WHEN m.definition LIKE '%downPdf%'  THEN 1 ELSE 0 END AS t_downPdf,
       CASE WHEN m.definition LIKE '%ftpPdf%'   THEN 1 ELSE 0 END AS t_ftpPdf,
       CASE WHEN m.definition LIKE N'%二维码%'  THEN 1 ELSE 0 END AS t_qr_cn,
       CASE WHEN m.definition LIKE N'%扫码%'    THEN 1 ELSE 0 END AS t_scan_cn,
       CASE WHEN m.definition LIKE N'%认证%'    THEN 1 ELSE 0 END AS t_auth_cn
FROM sys.sql_modules m
JOIN sys.objects o ON o.object_id = m.object_id
JOIN sys.schemas s ON s.schema_id = o.schema_id
WHERE m.definition LIKE '%validCode%' OR m.definition LIKE '%qrcode%'
   OR m.definition LIKE '%downPdf%'  OR m.definition LIKE '%ftpPdf%'
   OR m.definition LIKE N'%二维码%'   OR m.definition LIKE N'%扫码%'
   OR m.definition LIKE N'%认证%'
ORDER BY obj_name
"@

# ---- 5. 操作日志 czrz：谁在记、记什么（服务层若有动作，这里可能有痕）----
Invoke-Q "svc_czrz_by_partname" "SELECT partname, COUNT(*) AS n, MIN(xdatetime) AS first_seen, MAX(xdatetime) AS last_seen FROM dbo.czrz GROUP BY partname ORDER BY n DESC"
Invoke-Q "svc_czrz_by_xname" "SELECT xname, COUNT(*) AS n, MIN(xdatetime) AS first_seen, MAX(xdatetime) AS last_seen FROM dbo.czrz GROUP BY xname ORDER BY n DESC"
Invoke-Q "svc_czrz_by_czlx" "SELECT czlx, COUNT(*) AS n FROM dbo.czrz GROUP BY czlx ORDER BY n DESC"
Invoke-Q "svc_czrz_system_recent" "SELECT TOP 80 xdatetime, xname, partname, czlx, cs1, cs2, cs3 FROM dbo.czrz WHERE xname = 'system' ORDER BY xdatetime DESC"

# ---- 6. 文档审批模块（doc*）实际数据 ----
Invoke-Q "svc_docCata" "SELECT TOP 40 * FROM dbo.docCata"
Invoke-Q "svc_docFileDetails" "SELECT TOP 40 * FROM dbo.docFileDetails"
Invoke-Q "svc_docAuditDetails" "SELECT TOP 40 * FROM dbo.docAuditDetails"
Invoke-Q "svc_docAuditPerson" "SELECT TOP 40 * FROM dbo.docAuditPerson"

# ---- 7. 有数据且有创建时间的表（找"近两年新增、疑似服务层专用"的表）----
Invoke-Q "svc_tables_with_rows" @"
SELECT t.name AS table_name, CONVERT(varchar(19), t.create_date, 120) AS create_date,
       SUM(p.rows) AS row_count
FROM sys.tables t
JOIN sys.partitions p ON p.object_id = t.object_id AND p.index_id IN (0,1)
WHERE t.is_ms_shipped = 0
GROUP BY t.name, t.create_date
HAVING SUM(p.rows) > 0
ORDER BY t.create_date DESC
"@

$conn.Close()
Write-Host "`nDONE -> $outDir" -ForegroundColor Green
