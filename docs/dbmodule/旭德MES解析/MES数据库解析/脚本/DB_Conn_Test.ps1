# ============================================================
#  DB_Conn_Test.ps1  --  MES 数据库 单次连接测试（只读意图，不重试）
#  目标: 121.237.178.165,55310 / xd2025 / mrp_sa
#  输出: D:\MES\DB_Conn_Test.txt   （遵守规则2：只写 D:\MES）
#  说明: 仅建立连接 + 执行只读 SELECT，绝不写库、不改任何数据
# ============================================================

$out = "D:\MES\DB_Conn_Test.txt"
$log = @()
$log += "=== MES DB single connect test  $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss') ==="
$log += "host = $env:COMPUTERNAME   user = $env:USERNAME"
$log += ""

$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"

$log += "target   : $server"
$log += "database : $db"
$log += "login    : $uid"
$log += "mode     : SINGLE ATTEMPT, ApplicationIntent=ReadOnly (no retry)"
$log += ""

# ---------- [1] TCP 握手 ----------
$log += "===== [1] TCP handshake 121.237.178.165:55310 ====="
try {
  $cli = New-Object System.Net.Sockets.TcpClient
  $iar = $cli.BeginConnect("121.237.178.165", 55310, $null, $null)
  $ok  = $iar.AsyncWaitHandle.WaitOne(6000, $false)
  if ($ok -and $cli.Connected) {
    $log += "TCP: OPEN  (handshake ok)"
  } else {
    $log += "TCP: FAILED  (timeout / refused)"
  }
  $cli.Close()
} catch {
  $log += "TCP: ERROR - $($_.Exception.Message)"
}
$log += ""

# ---------- [2] SQL 连接（单次） ----------
$log += "===== [2] SQL Server login (1 attempt) ====="
$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;Connect Timeout=15;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Persist Security Info=False"

try {
  $conn = New-Object System.Data.SqlClient.SqlConnection $cs
  $conn.Open()
  $log += "CONNECT: OK"
  $log += "  ServerVersion : $($conn.ServerVersion)"
  $log += "  DataSource    : $($conn.DataSource)"
  $log += "  Database      : $($conn.Database)"
  $log += "  State         : $($conn.State)"

  $cmd = $conn.CreateCommand()
  $cmd.CommandText = @"
SELECT
  @@VERSION                                   AS server_version,
  DB_NAME()                                   AS cur_db,
  SUSER_SNAME()                               AS login_name,
  USER_NAME()                                 AS db_user,
  IS_SRVROLEMEMBER('sysadmin')                AS is_sysadmin,
  IS_SRVROLEMEMBER('dbcreator')               AS is_dbcreator,
  IS_MEMBER('db_datareader')                  AS is_datareader,
  IS_MEMBER('db_owner')                       AS is_dbowner,
  HAS_PERMS_BY_NAME(NULL, NULL, 'VIEW DEFINITION') AS can_view_definition
"@
  $rd = $cmd.ExecuteReader()
  while ($rd.Read()) {
    for ($i = 0; $i -lt $rd.FieldCount; $i++) {
      $log += ("  {0,-22} = {1}" -f $rd.GetName($i), $rd.GetValue($i))
    }
  }
  $rd.Close()
  $conn.Close()
} catch {
  $log += "CONNECT: FAILED"
  $log += "  message : $($_.Exception.Message)"
  if ($_.Exception.InnerException) {
    $log += "  inner   : $($_.Exception.InnerException.Message)"
  }
  if ($_.Exception.Number) {
    $log += "  sqlcode : $($_.Exception.Number)"
  }
}
$log += ""
$log += "=== END ==="

$log -join "`r`n" | Out-File -FilePath $out -Encoding UTF8
Write-Output "written -> $out"
