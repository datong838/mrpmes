# ============================================================
#  q_nav.ps1 -- read-only probe of MES navigation / menu tables
#  Target : xd2025 (SQL Server 2008 R2)  --  SELECT only
#  Output : D:\MES\MES客户端解析\数据导出\nav_probe.txt
# ============================================================
$ErrorActionPreference = "Continue"
$cfgPath = "D:\MES\MES数据库解析\报告文档\MES_DB_连接配置.json"
$outFile = "D:\MES\MES客户端解析\数据导出\nav_probe.txt"
$utf8bom = New-Object System.Text.UTF8Encoding($true)

$cfg = Get-Content -Raw -Encoding UTF8 $cfgPath | ConvertFrom-Json
$cs  = "Server=$($cfg.server.host),$($cfg.server.port);Database=$($cfg.databases.business);User ID=$($cfg.auth.user);Password=$($cfg.auth.password);Connect Timeout=30;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True"

$out = New-Object System.Collections.ArrayList
$conn = New-Object System.Data.SqlClient.SqlConnection $cs
try { $conn.Open(); [void]$out.Add("OPEN OK") } catch { [System.IO.File]::WriteAllText($outFile, "OPEN ERR ".$_.Exception.Message, $utf8bom); exit 1 }

$sqls = New-Object System.Collections.ArrayList
[void]$sqls.Add("SELECT c.column_id, c.name, t.name AS typ, c.max_length FROM sys.columns c JOIN sys.types t ON t.user_type_id=c.user_type_id WHERE c.object_id=OBJECT_ID('dbo.gyPcPower') ORDER BY c.column_id")
[void]$sqls.Add("SELECT COUNT(*) AS n FROM dbo.gyPcPower")
[void]$sqls.Add("SELECT TOP 30 * FROM dbo.gyPcPower")
[void]$sqls.Add("SELECT name FROM sys.tables WHERE name LIKE 'gy%' ORDER BY name")
[void]$sqls.Add("SELECT name, type_desc FROM sys.objects WHERE name LIKE '%nav%' OR name LIKE '%menu%' OR name LIKE '%guid%' ORDER BY name")

$i = 0
foreach ($sql in $sqls) {
  $i++
  [void]$out.Add("")
  [void]$out.Add("=== Q$i : $sql")
  try {
    $cmd = $conn.CreateCommand(); $cmd.CommandText = $sql; $cmd.CommandTimeout = 120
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
$conn.Close()
[System.IO.File]::WriteAllText($outFile, ($out -join "`r`n"), $utf8bom)
Write-Host "done"
