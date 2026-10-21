# ============================================================
#  MES_Min_Connect.ps1  --  PURE ASCII, READ-ONLY
#
#  Minimal step: log in as mrp_sa and prove it works.
#  Does NOT export anything. Does NOT touch business data.
#
#  PASSWORD INPUT (2 options):
#   A) type/paste at the prompt
#   B) if console rejects chars:  notepad C:\pw.txt
#      put password on line 1, save, then run this
# ============================================================

$out = "C:\MES_Min.txt"
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8

$pw = 'f12345609'
if (Test-Path "C:\pw.txt") {
  $pw = (Get-Content "C:\pw.txt" -Raw).Trim()
  Write-Host "password loaded from C:\pw.txt (len=$($pw.Length))" -ForegroundColor Cyan
}
if (-not $pw) { $pw = Read-Host "Enter mrp_sa password" }

$svrs = @('localhost,55310','tcp:localhost,55310','.','10.0.0.3,55310')

$cn = $null; $oksvr = $null
foreach ($s in $svrs) {
  $cs = "Server=$s;Database=master;User Id=mrp_sa;Password=$pw;Connect Timeout=5"
  try {
    $c = New-Object System.Data.SqlClient.SqlConnection($cs)
    $c.Open(); $cn = $c; $oksvr = $s
    Write-Host "CONNECTED via $s" -ForegroundColor Green
    "CONNECTED via $s" | Out-File $out -Encoding utf8
    break
  } catch {
    Write-Host "fail $s" -ForegroundColor DarkGray
  }
}

if (-not $cn) {
  "ALL FAILED" | Out-File $out -Encoding utf8
  Write-Host "ALL FAILED - wrong password, or account disabled/locked" -ForegroundColor Red
  notepad $out; return
}

function Q($sql) {
  $c = $cn.CreateCommand(); $c.CommandText = $sql; $c.CommandTimeout = 30
  $da = New-Object System.Data.SqlClient.SqlDataAdapter($c)
  $dt = New-Object System.Data.DataTable; [void]$da.Fill($dt); return $dt
}

"`n===== VERSION =====" | Out-File $out -Append -Encoding utf8
Q "SELECT @@VERSION AS v" | Format-List | Out-File $out -Append -Encoding utf8

"`n===== CURRENT USER / PERMISSION =====" | Out-File $out -Append -Encoding utf8
Q "SELECT SUSER_NAME() AS login, USER_NAME() AS dbuser, IS_SRVROLEMEMBER('sysadmin') AS is_sysadmin" |
  Format-List | Out-File $out -Append -Encoding utf8

"`n===== DATABASES (name + size only, no data) =====" | Out-File $out -Append -Encoding utf8
Q @"
SELECT d.name AS dbname,
       CAST(SUM(mf.size)*8.0/1024 AS DECIMAL(10,1)) AS sizeMB
FROM sys.databases d
LEFT JOIN sys.master_files mf ON d.database_id=mf.database_id AND mf.type=0
GROUP BY d.name ORDER BY sizeMB DESC
"@ | Format-Table -AutoSize | Out-File $out -Append -Width 250 -Encoding utf8

$cn.Close()
"`n===== DONE (nothing was exported or modified) =====" | Out-File $out -Append -Encoding utf8
notepad $out
Write-Host "DONE -> C:\MES_Min.txt" -ForegroundColor Green
