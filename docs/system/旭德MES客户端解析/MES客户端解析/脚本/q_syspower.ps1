$ErrorActionPreference = "Continue"
$cfgPath = "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json"
$out = New-Object System.Collections.ArrayList
[void]$out.Add("cfgPath exists = " + (Test-Path $cfgPath))
$cfg = Get-Content -Raw -Encoding UTF8 $cfgPath | ConvertFrom-Json
$cs = "Server=" + $cfg.server.host + "," + $cfg.server.port + ";Database=" + $cfg.databases.business + ";User ID=" + $cfg.auth.user + ";Password=" + $cfg.auth.password + ";Connect Timeout=30;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"
[void]$out.Add("cs = " + ($cs -replace [regex]::Escape([string]$cfg.auth.password), "***"))
$c = New-Object System.Data.SqlClient.SqlConnection $cs
try { $c.Open(); [void]$out.Add("OPEN OK  state=" + $c.State) } catch { [void]$out.Add("OPEN ERR = " + $_.Exception.Message) }

$sqls = New-Object System.Collections.ArrayList
[void]$sqls.Add("SELECT name FROM sys.tables WHERE name LIKE '%menu%' OR name LIKE '%power%' OR name LIKE '%option%' OR name LIKE '%log%' OR name LIKE '%rz%' ORDER BY name")
[void]$sqls.Add("SELECT name FROM sys.tables WHERE name LIKE '%form%' OR name LIKE '%page%' OR name LIKE '%module%' OR name LIKE '%func%' OR name LIKE '%right%' OR name LIKE '%limit%' ORDER BY name")
[void]$sqls.Add("SELECT c.name AS col, t.name AS typ, c.max_length AS len FROM sys.columns c JOIN sys.types t ON t.user_type_id = c.user_type_id WHERE c.object_id = OBJECT_ID('dbo.sys_option') ORDER BY c.column_id")
[void]$sqls.Add("SELECT c.name AS col, t.name AS typ, c.max_length AS len FROM sys.columns c JOIN sys.types t ON t.user_type_id = c.user_type_id WHERE c.object_id = OBJECT_ID('dbo.sys_power') ORDER BY c.column_id")
[void]$sqls.Add("SELECT c.name AS col, t.name AS typ, c.max_length AS len FROM sys.columns c JOIN sys.types t ON t.user_type_id = c.user_type_id WHERE c.object_id = OBJECT_ID('dbo.sys_czy') ORDER BY c.column_id")
[void]$sqls.Add("SELECT COUNT(*) AS n FROM dbo.sys_option")
[void]$sqls.Add("SELECT COUNT(*) AS n FROM dbo.sys_power")
[void]$sqls.Add("SELECT COUNT(*) AS n FROM dbo.sys_czy")
[void]$sqls.Add("SELECT TOP 15 * FROM dbo.sys_option")
[void]$sqls.Add("SELECT TOP 15 * FROM dbo.sys_power")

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
Set-Content -Path "D:\MES\tools\_q_menu.txt" -Value ($out -join "`r`n") -Encoding UTF8
"done"
