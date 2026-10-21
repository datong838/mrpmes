# ============================================================
#  MES_Test_ASCII.ps1  --  PURE ASCII VERSION
#  No Chinese characters anywhere (console paste safe)
#  READ-ONLY: no reboot, no config change, no data modify
#
#  HOW TO RUN:
#    1. Open PowerShell on the cloud server
#    2. Use console toolbar "Paste input" button
#    3. Paste this ENTIRE block, press Enter
#    4. Result opens in Notepad: C:\MES_Test.txt
# ============================================================

$out = "C:\MES_Test.txt"
"=== SQL CONNECT TEST $(Get-Date) ===" | Out-File $out -Encoding ascii

# ---------- 1. instance and port ----------
"--- [1] SQL INSTANCE / PORT ---" | Out-File $out -Append -Encoding ascii
$base = 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server'
Get-ChildItem $base -ErrorAction SilentlyContinue |
  Where-Object { $_.PSChildName -match '^MSSQL' } |
  ForEach-Object {
    $v = Get-ItemProperty "$($_.PSPath)\MSSQLServer\SuperSocketNetLib\Tcp\IPAll" -ErrorAction SilentlyContinue
    if ($v) {
      "instance=$($_.PSChildName)  TcpPort=[$($v.TcpPort)]  Dynamic=[$($v.TcpDynamicPorts)]" | Out-File $out -Append -Encoding ascii
    }
  }

# ---------- 2. listening ports ----------
"--- [2] LISTENING PORTS ---" | Out-File $out -Append -Encoding ascii
netstat -ano -p tcp | Select-String 'LISTENING' | Out-File $out -Append -Encoding ascii

# ---------- 3. auth mode ----------
"--- [3] LOGIN MODE (2=mixed, 1=windows only) ---" | Out-File $out -Append -Encoding ascii
Get-ItemProperty "$base\*\MSSQLServer" -Name LoginMode -ErrorAction SilentlyContinue |
  ForEach-Object { "LoginMode = $($_.LoginMode)" } | Out-File $out -Append -Encoding ascii

# ---------- 4. services ----------
"--- [4] SQL SERVICES ---" | Out-File $out -Append -Encoding ascii
Get-Service | Where-Object { $_.Name -match 'MSSQL|SQLSERVER' } |
  Format-Table -AutoSize | Out-File $out -Append -Width 200 -Encoding ascii

# ---------- 5. connection tests ----------
function T($svr, $u, $p) {
  $cs = if ($u) { "Server=$svr;Database=master;User Id=$u;Password=$p;Connect Timeout=5" }
        else    { "Server=$svr;Database=master;Integrated Security=True;Connect Timeout=5" }
  try {
    $cn = New-Object System.Data.SqlClient.SqlConnection($cs)
    $cn.Open()
    $cm = $cn.CreateCommand()
    $cm.CommandText = "SELECT @@VERSION"
    $r = $cm.ExecuteScalar()
    $cn.Close()
    return "OK   | $svr | user=$u | $($r.ToString().Substring(0,50))"
  } catch {
    $m = $_.Exception.Message
    if ($m.Length -gt 60) { $m = $m.Substring(0,60) }
    return "FAIL | $svr | user=$u | $m"
  }
}

"--- [5] WINDOWS AUTH TESTS ---" | Out-File $out -Append -Encoding ascii
$svrs = @('localhost,55310', '.', 'localhost', '10.0.0.3,55310', 'tcp:localhost,55310')
foreach ($s in $svrs) { (T $s $null $null) | Out-File $out -Append -Encoding ascii }

$p1 = Read-Host "sa password (press Enter to skip)"
if ($p1) {
  "--- [6] sa TESTS ---" | Out-File $out -Append -Encoding ascii
  foreach ($s in $svrs) { (T $s 'sa' $p1) | Out-File $out -Append -Encoding ascii }
}

$p2 = Read-Host "mrp_sa password (press Enter to skip)"
if ($p2) {
  "--- [7] mrp_sa TESTS ---" | Out-File $out -Append -Encoding ascii
  foreach ($s in $svrs) { (T $s 'mrp_sa' $p2) | Out-File $out -Append -Encoding ascii }
}

"--- DONE ---" | Out-File $out -Append -Encoding ascii
notepad $out
Write-Host "DONE -> C:\MES_Test.txt"
