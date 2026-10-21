# ============================================================
#  MES CLIENT CONNECTION TEST
#  RUN ON: the office PC where the MES client works
#
#  >>> FILL IN YOUR PASSWORD ON LINE 15 <<<
#  replace PASTE_PASSWORD_HERE, keep the single quotes
#
#  READ-ONLY: only reads system views, no business data.
#  Password is never written to the result file.
#
#  AFTER: delete the result file
#    Remove-Item "$env:TEMP\MES_ClientTest.txt" -Force
# ============================================================

# ---------------------------------------------------------
#  >>>>>>  PUT PASSWORD HERE  <<<<<<
$PW  = 'PASTE_PASSWORD_HERE'
# ---------------------------------------------------------

$SRV = '121.237.178.165,55310'

if ($PW -eq 'PASTE_PASSWORD_HERE') {
  Write-Host "ERROR: password not set. Edit the line  `$PW = '...'  first." -ForegroundColor Red
  return
}

$out = "$env:TEMP\MES_ClientTest.txt"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

"=== CLIENT-SIDE CONNECTION TEST $(Get-Date) ===" | Out-File $out -Encoding utf8
"host = $env:COMPUTERNAME" | Out-File $out -Append -Encoding utf8

$cn = $null
$cs = "Server=$SRV;Database=master;User Id=mrp_sa;Password=$PW;Connect Timeout=10"

try {
  $cn = New-Object System.Data.SqlClient.SqlConnection($cs)
  $cn.Open()
  Write-Host "CONNECTED" -ForegroundColor Green
  "CONNECTED to $SRV as mrp_sa" | Out-File $out -Append -Encoding utf8
} catch {
  $m = $_.Exception.Message
  Write-Host "FAILED: $m" -ForegroundColor Red
  "FAILED: $m" | Out-File $out -Append -Encoding utf8
}

if ($cn) {
  function Q($sql, $db) {
    $cn.ChangeDatabase($db)
    $c = $cn.CreateCommand(); $c.CommandText = $sql; $c.CommandTimeout = 60
    $da = New-Object System.Data.SqlClient.SqlDataAdapter($c)
    $dt = New-Object System.Data.DataTable; [void]$da.Fill($dt); return $dt
  }

  "`n===== VERSION =====" | Out-File $out -Append -Encoding utf8
  Q "SELECT @@VERSION AS v" 'master' | Format-List | Out-File $out -Append -Encoding utf8

  "`n===== PERMISSION =====" | Out-File $out -Append -Encoding utf8
  Q "SELECT SUSER_NAME() AS login_name, IS_SRVROLEMEMBER('sysadmin') AS is_sysadmin" 'master' |
    Format-List | Out-File $out -Append -Encoding utf8

  "`n===== DATABASES =====" | Out-File $out -Append -Encoding utf8
  Q @"
SELECT d.name AS dbname,
       CAST(SUM(mf.size)*8.0/1024 AS DECIMAL(10,1)) AS sizeMB
FROM sys.databases d
LEFT JOIN sys.master_files mf ON d.database_id=mf.database_id AND mf.type=0
GROUP BY d.name ORDER BY sizeMB DESC
"@ 'master' | Format-Table -AutoSize | Out-File $out -Append -Width 250 -Encoding utf8

  "`n===== TABLES IN xd2025 =====" | Out-File $out -Append -Encoding utf8
  Q @"
SELECT t.name AS tablename, p.rows AS rowcnt
FROM sys.tables t
INNER JOIN sys.partitions p ON t.object_id=p.object_id AND p.index_id IN (0,1)
ORDER BY p.rows DESC
"@ 'xd2025' | Format-Table -AutoSize | Out-File $out -Append -Width 250 -Encoding utf8

  $cn.Close()
}

$PW = $null
[System.GC]::Collect()

"--- DONE ---" | Out-File $out -Append -Encoding utf8
notepad $out
Write-Host "DONE -> $env:TEMP\MES_ClientTest.txt" -ForegroundColor Green
