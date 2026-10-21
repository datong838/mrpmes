# ============================================================
#  db_query.ps1  --  MES database READ-ONLY query helper
#  (saved as UTF-8 WITH BOM: PowerShell 5.1 misreads BOM-less UTF-8)
#
#  Usage:
#    powershell -NoProfile -ExecutionPolicy Bypass -File "D:\MES\MES数据库解析\脚本\db_query.ps1" -Sql "SELECT TOP 10 * FROM dbo.wlmz"
#    powershell -NoProfile -ExecutionPolicy Bypass -File "D:\MES\MES数据库解析\脚本\db_query.ps1" -SqlFile "D:\MES\MES数据库解析\SQL片段\my_query.sql"
#
#  Behavior:
#    - connects with ApplicationIntent=ReadOnly
#    - blocks write keywords unless -Force is given
#    - exports result to D:\MES\MES数据库解析\数据导出\query_<timestamp>.csv and previews on console
#    - needs no extra client tooling (built-in .NET System.Data.SqlClient)
# ============================================================
param(
  [string]$Sql,
  [string]$SqlFile,
  [string]$Out,
  [int]$MaxRows = 0,
  [switch]$Force
)

$ErrorActionPreference = "Stop"
$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"
$exportDir = "D:\MES\MES数据库解析\数据导出"
if (-not (Test-Path $exportDir)) { New-Item -ItemType Directory -Path $exportDir | Out-Null }

if ($SqlFile) {
  if (-not (Test-Path $SqlFile)) { throw "SqlFile not found: $SqlFile" }
  $Sql = Get-Content -Path $SqlFile -Raw -Encoding UTF8
}
if (-not $Sql -or $Sql.Trim().Length -eq 0) { throw "Provide -Sql or -SqlFile" }

# ---------- read-only guard ----------
$blocked = 'insert','update','delete','drop','alter','create','truncate','merge','exec','execute','grant','revoke','deny','backup','restore','shutdown','bulk','reconfigure','xp_'
$hits = @()
foreach ($k in $blocked) {
  if ($Sql -match ("(?i)\b" + [regex]::Escape($k))) { $hits += $k }
}
if ($Sql -match '(?i)\bsp_') { $hits += 'sp_' }
if ($hits.Count -gt 0 -and -not $Force) {
  Write-Host ("BLOCKED: statement contains write-like keywords -> " + ($hits -join ', ')) -ForegroundColor Yellow
  Write-Host "This helper allows SELECT only by default. Use -Force only if you really mean it."
  exit 2
}

$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=15"

try {
  $conn = New-Object System.Data.SqlClient.SqlConnection $cs
  $conn.Open()
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = $Sql
  $cmd.CommandTimeout = 300
  $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
  $dt = New-Object System.Data.DataTable
  [void]$da.Fill($dt)
  $conn.Close()
} catch {
  Write-Host ("QUERY FAILED: " + $_.Exception.Message) -ForegroundColor Red
  exit 1
}

if (-not $Out) {
  $Out = Join-Path $exportDir ("query_" + (Get-Date -Format "yyyyMMdd_HHmmss") + ".csv")
}
$dt | Export-Csv -Path $Out -NoTypeInformation -Encoding UTF8
Write-Host ("OK: " + $dt.Rows.Count + " row(s)  ->  " + $Out) -ForegroundColor Green

$preview = [Math]::Min($dt.Rows.Count, 30)
if ($MaxRows -gt 0) { $preview = [Math]::Min($preview, $MaxRows) }
if ($preview -gt 0) {
  $lines = $dt.Rows[0..($preview-1)] | Format-Table -AutoSize | Out-String -Width 300
  Write-Host $lines
}
