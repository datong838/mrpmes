# ============================================================
#  probe_service_layer2.ps1  --  服务层用量量化（只读）
#  1) 各模块"文件名字段"的非空计数 = 服务层(文件服务)真实使用量
#  2) 扫码相关字段的落点
#  3) 表总行数做分母
#  Output: D:\MES\MES数据库解析\集成核查\服务层\*.csv
# ============================================================
$ErrorActionPreference = "Stop"
$cfg = Get-Content -Path "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json" -Raw -Encoding UTF8 | ConvertFrom-Json
$cs = "Server={0},{1};Database={2};User ID={3};Password={4};ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=20" -f `
      $cfg.server.host, $cfg.server.port, $cfg.databases.business, $cfg.auth.user, $cfg.auth.password
$outDir = "D:\MES\MES数据库解析\集成核查\服务层"
New-Item -ItemType Directory -Force -Path $outDir | Out-Null
$conn = New-Object System.Data.SqlClient.SqlConnection $cs
$conn.Open()
Write-Host "Connected (read-only)." -ForegroundColor Green

function Invoke-Q {
  param([string]$Name, [string]$Sql)
  $cmd = $conn.CreateCommand(); $cmd.CommandText = $Sql; $cmd.CommandTimeout = 300
  try { $rd = $cmd.ExecuteReader() }
  catch { Write-Host ("  [{0}] FAILED: {1}" -f $Name, $_.Exception.Message) -ForegroundColor Yellow
    [System.IO.File]::WriteAllText((Join-Path $outDir ($Name + ".csv")), "ERROR: " + $_.Exception.Message, (New-Object System.Text.UTF8Encoding($true))); return }
  $cols = @(); for ($i=0; $i -lt $rd.FieldCount; $i++) { $cols += $rd.GetName($i) }
  $rows = New-Object System.Collections.Generic.List[object]
  while ($rd.Read()) { $v=@(); for ($i=0;$i -lt $rd.FieldCount;$i++){ if($rd.IsDBNull($i)){$v+=''}else{$v+=[string]$rd.GetValue($i)} }; $rows.Add($v) }
  $rd.Close()
  $sb = New-Object System.Text.StringBuilder
  [void]$sb.AppendLine((($cols | ForEach-Object { '"' + ($_ -replace '"','""') + '"' }) -join ','))
  foreach ($r in $rows) { [void]$sb.AppendLine((($r | ForEach-Object { '"' + ($_ -replace '"','""') + '"' }) -join ',')) }
  [System.IO.File]::WriteAllText((Join-Path $outDir ($Name + ".csv")), $sb.ToString(), (New-Object System.Text.UTF8Encoding($true)))
  Write-Host ("  [{0}] {1} row(s)" -f $Name, $rows.Count)
}

# ---- 1. 文件字段非空计数（= 文件服务的真实业务量）----
Invoke-Q "svc2_filecol_usage" @"
SELECT 'wlmz.pdfFileName'     AS item, COUNT(*) AS n_nonempty FROM dbo.wlmz        WHERE ISNULL(pdfFileName,'')<>''
UNION ALL SELECT 'wlmz.picFileName',      COUNT(*) FROM dbo.wlmz        WHERE ISNULL(picFileName,'')<>''
UNION ALL SELECT 'wlmz.cutFileName',      COUNT(*) FROM dbo.wlmz        WHERE ISNULL(cutFileName,'')<>''
UNION ALL SELECT 'wlmz.voucherFileName',  COUNT(*) FROM dbo.wlmz        WHERE ISNULL(voucherFileName,'')<>''
UNION ALL SELECT 'wlmz.boxPdf',           COUNT(*) FROM dbo.wlmz        WHERE ISNULL(boxPdf,'')<>''
UNION ALL SELECT 'wlmz.qaItemPdf',        COUNT(*) FROM dbo.wlmz        WHERE ISNULL(qaItemPdf,'')<>''
UNION ALL SELECT 'wlPmNo.pmFileName',     COUNT(*) FROM dbo.wlPmNo      WHERE ISNULL(pmFileName,'')<>''
UNION ALL SELECT 'wlPmNo.pmChangeFileName',COUNT(*) FROM dbo.wlPmNo     WHERE ISNULL(pmChangeFileName,'')<>''
UNION ALL SELECT 'wlPmNo.boxPdf',         COUNT(*) FROM dbo.wlPmNo      WHERE ISNULL(boxPdf,'')<>''
UNION ALL SELECT 'sbRepairCata.attachFileName',COUNT(*) FROM dbo.sbRepairCata WHERE ISNULL(attachFileName,'')<>''
UNION ALL SELECT 'sbRepairCata.saveFileName',COUNT(*) FROM dbo.sbRepairCata   WHERE ISNULL(saveFileName,'')<>''
UNION ALL SELECT 'pubygxx.photoFileName', COUNT(*) FROM dbo.pubygxx     WHERE ISNULL(photoFileName,'')<>''
UNION ALL SELECT 'khGoodsDetails.priceFileName',COUNT(*) FROM dbo.khGoodsDetails WHERE ISNULL(priceFileName,'')<>''
UNION ALL SELECT 'khddml.fileName',       COUNT(*) FROM dbo.khddml      WHERE ISNULL(fileName,'')<>''
UNION ALL SELECT 'carManageDet.relationDocId',COUNT(*) FROM dbo.carManageDet WHERE ISNULL(relationDocId,'')<>''
UNION ALL SELECT 'docFileDetails.fileSaveName',COUNT(*) FROM dbo.docFileDetails WHERE ISNULL(fileSaveName,'')<>''
UNION ALL SELECT 'pubygxxFiles.serverFileName',COUNT(*) FROM dbo.pubygxxFiles WHERE ISNULL(serverFileName,'')<>''
UNION ALL SELECT 'wlQuInfo.ftpFileName',  COUNT(*) FROM dbo.wlQuInfo    WHERE ISNULL(ftpFileName,'')<>''
ORDER BY n_nonempty DESC
"@

# ---- 2. 分母：相关表总行数 ----
Invoke-Q "svc2_table_totals" @"
SELECT 'wlmz' AS tbl, COUNT(*) AS rows_total FROM dbo.wlmz
UNION ALL SELECT 'wlPmNo', COUNT(*) FROM dbo.wlPmNo
UNION ALL SELECT 'sbRepairCata', COUNT(*) FROM dbo.sbRepairCata
UNION ALL SELECT 'pubygxx', COUNT(*) FROM dbo.pubygxx
UNION ALL SELECT 'khGoodsDetails', COUNT(*) FROM dbo.khGoodsDetails
UNION ALL SELECT 'khddml', COUNT(*) FROM dbo.khddml
UNION ALL SELECT 'carManageDet', COUNT(*) FROM dbo.carManageDet
UNION ALL SELECT 'docFileDetails', COUNT(*) FROM dbo.docFileDetails
UNION ALL SELECT 'pubygxxFiles', COUNT(*) FROM dbo.pubygxxFiles
UNION ALL SELECT 'wlQuInfo', COUNT(*) FROM dbo.wlQuInfo
UNION ALL SELECT 'cljhcgdnr', COUNT(*) FROM dbo.cljhcgdnr
UNION ALL SELECT 'produceWorkers', COUNT(*) FROM dbo.produceWorkers
ORDER BY rows_total DESC
"@

# ---- 3. 全库"扫码/二维码"相关字段（名字扫描）----
Invoke-Q "svc2_scan_columns" @"
SELECT t.name AS table_name, c.name AS column_name, ty.name AS data_type, c.max_length
FROM sys.columns c
JOIN sys.tables t ON t.object_id = c.object_id
JOIN sys.types ty ON ty.user_type_id = c.user_type_id
WHERE t.is_ms_shipped = 0
  AND (c.name LIKE '%scan%' OR c.name LIKE '%qr%' OR c.name LIKE '%smcs%'
       OR c.name LIKE '%smzt%' OR c.name LIKE '%saoma%' OR c.name LIKE '%erwei%')
ORDER BY t.name, c.name
"@

# ---- 4. smcs（疑"扫码次数"）实际用量 ----
Invoke-Q "svc2_smcs_usage" @"
SELECT 'cljhcgdnr.smcs>0' AS item, COUNT(*) AS n FROM dbo.cljhcgdnr WHERE ISNULL(smcs,0) > 0
UNION ALL SELECT 'cljhcgdnr.smcs max', MAX(smcs) FROM dbo.cljhcgdnr
UNION ALL SELECT 'mjqcxx.smcs>0', COUNT(*) FROM dbo.mjqcxx WHERE ISNULL(smcs,0) > 0
UNION ALL SELECT 'mjqcxx.smcs max', MAX(smcs) FROM dbo.mjqcxx
"@

$conn.Close()
Write-Host "`nDONE -> $outDir" -ForegroundColor Green
