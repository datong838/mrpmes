# ============================================================
#  MES_SQL_Connect.ps1   --  连接诊断 + 结构导出
#  在云主机 ecm-eaab 上运行（SQL Server 2008 R2, PID 1512）
#
#  安全保证：全程只读，只跑 SELECT / 系统视图查询。
#  不重启、不改服务、不改配置、不写业务数据。
# ============================================================

$ErrorActionPreference = 'SilentlyContinue'
[Console]::OutputEncoding = [System.Text.Encoding]::GetEncoding(936)
$out = "C:\MES_SQL_Result.txt"

function Log($t) { $t | Out-File $out -Append -Encoding utf8; Write-Host $t }

"=========== MES SQL 连接诊断 $(Get-Date) ===========" | Out-File $out -Encoding utf8

# ---------- [1] 实例与端口（从注册表读，最可靠） ----------
Log "`n===== [1] SQL 实例与端口 ====="
Log "-- 实例名 --"
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\Instance Names\SQL' |
  Format-List | Out-File $out -Append -Encoding utf8

Log "-- TCP 端口 (IPAll) --"
$tcpBase = 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\'
Get-ChildItem $tcpBase -EA SilentlyContinue |
  Where-Object { $_.PSChildName -match '^MSSQL\d' } |
  ForEach-Object {
    $k = "$($_.PSPath)\MSSQLServer\SuperSocketNetLib\Tcp\IPAll"
    $v = Get-ItemProperty $k -EA SilentlyContinue
    if ($v) {
      Log "实例 $($_.PSChildName) : TcpPort=$($v.TcpPort)  TcpDynamicPorts=$($v.TcpDynamicPorts)"
    }
  }

Log "-- 实际上在听的端口 --"
netstat -ano -p tcp | Select-String 'LISTENING' | Select-String '1433|55310|1512' |
  Out-File $out -Append -Encoding utf8

# ---------- [2] 认证模式 ----------
Log "`n===== [2] 认证模式 (2=混合模式,SQL账号可用 / 1=仅Windows) ====="
Get-ItemProperty 'HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server\*\MSSQLServer' -Name LoginMode -EA SilentlyContinue |
  Out-File $out -Append -Encoding utf8

# ---------- [3] sqlcmd 版本与全路径 ----------
Log "`n===== [3] sqlcmd 全路径 ====="
Get-ChildItem 'C:\Program Files\Microsoft SQL Server' -Filter SQLCMD.EXE -Recurse -EA SilentlyContinue |
  Select-Object -First 5 FullName | Out-File $out -Append -Encoding utf8

# ---------- [4] 用 .NET 直连测试（绕开 sqlcmd 参数问题） ----------
Log "`n===== [4] 连接测试 ====="

function Try-Sql($server, $user, $pass) {
  $cs = if ($user) {
    "Server=$server;Database=master;User Id=$user;Password=$pass;Connect Timeout=5"
  } else {
    "Server=$server;Database=master;Integrated Security=True;Connect Timeout=5"
  }
  try {
    $cn = New-Object System.Data.SqlClient.SqlConnection($cs)
    $cn.Open()
    $cmd = $cn.CreateCommand()
    $cmd.CommandText = "SELECT @@VERSION"
    $ver = $cmd.ExecuteScalar()
    $cn.Close()
    return "OK  |  $server  |  user=$user  |  $($ver.ToString().Substring(0,60))"
  } catch {
    return "FAIL|  $server  |  user=$user  |  $($_.Exception.Message.Substring(0,80))"
  }
}

$servers = @('tcp:localhost,55310', 'localhost,55310', '.', 'localhost', '10.0.0.3,55310')

Log "-- Windows 身份验证 --"
foreach ($s in $servers) { Log (Try-Sql $s $null $null) }

# SQL 账号：在这里填密码，留空则跳过
$saPass = Read-Host "请输入 sa 密码（直接回车跳过）"
if ($saPass) {
  Log "-- sa 账号 --"
  foreach ($s in $servers) { Log (Try-Sql $s 'sa' $saPass) }
}

$mrpPass = Read-Host "请输入 mrp_sa 密码（直接回车跳过）"
if ($mrpPass) {
  Log "-- mrp_sa 账号 --"
  foreach ($s in $servers) { Log (Try-Sql $s 'mrp_sa' $mrpPass) }
}

Log "`n===== DONE =====  $out"
notepad $out
