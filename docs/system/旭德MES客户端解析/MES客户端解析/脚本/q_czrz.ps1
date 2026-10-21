$ErrorActionPreference = "Continue"
$cfgPath = "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json"
$out = New-Object System.Collections.ArrayList
try {
  $cfg = Get-Content -Raw -Encoding UTF8 $cfgPath | ConvertFrom-Json
  [void]$out.Add("cfg OK host=" + $cfg.server.host + " db=" + $cfg.databases.business + " user=" + $cfg.auth.user)
} catch { [void]$out.Add("cfg ERR: " + $_.Exception.Message); Set-Content -Path "D:\MES\tools\_q_log.txt" -Value ($out -join "`r`n") -Encoding UTF8; exit 1 }
$cs = "Server=" + $cfg.server.host + "," + $cfg.server.port + ";Database=" + $cfg.databases.business + ";User ID=" + $cfg.auth.user + ";Password=" + $cfg.auth.password + ";Connect Timeout=30;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"
$c = New-Object System.Data.SqlClient.SqlConnection $cs
try { $c.Open(); [void]$out.Add("OPEN OK state=" + $c.State) } catch { [void]$out.Add("OPEN ERR: " + $_.Exception.Message) }
if ($c.State -ne 'Open') { Set-Content -Path "D:\MES\tools\_q_log.txt" -Value ($out -join "`r`n") -Encoding UTF8; exit 1 }

$sqls = New-Object System.Collections.ArrayList
[void]$sqls.Add("SELECT c.name AS col, t.name AS typ, c.max_length AS len FROM sys.columns c JOIN sys.types t ON t.user_type_id = c.user_type_id WHERE c.object_id = OBJECT_ID('dbo.czrz') ORDER BY c.column_id")
[void]$sqls.Add("SELECT COUNT(*) AS czrz_rows FROM dbo.czrz")
[void]$sqls.Add("SELECT TOP 12 * FROM dbo.czrz ORDER BY 1 DESC")
[void]$sqls.Add("SELECT MKID, MKMC, COUNT(*) AS items FROM dbo.sys_power GROUP BY MKID, MKMC ORDER BY MKID")
[void]$sqls.Add("SELECT COUNT(DISTINCT MKMC) AS modules FROM dbo.sys_power")

$i = 0
foreach ($sql in $sqls) {
  $i++
  [void]$out.Add("")
  [void]$out.Add("=== Q" + $i + " : " + $sql)
  try {
    $cmd = $c.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 90
    $rd = $cmd.ExecuteReader()
    $rows = 0
    while ($rd.Read()) {
      $rows++
      $line = ""
      for ($k = 0; $k -lt $rd.FieldCount; $k++) {
        if ($rd.IsDBNull($k)) { $line += "NULL | " } else { $line += ([string]$rd.GetValue($k)) + " | " }
      }
      [void]$out.Add("  " + $line)
    }
    $rd.Close()
    [void]$out.Add("  (rows=" + $rows + ")")
  } catch { [void]$out.Add("  ERR: " + $_.Exception.Message) }
}
$c.Close()
Set-Content -Path "D:\MES\tools\_q_log.txt" -Value ($out -join "`r`n") -Encoding UTF8
"done"
