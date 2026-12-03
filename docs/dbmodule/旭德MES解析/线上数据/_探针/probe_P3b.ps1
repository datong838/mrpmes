# ============================================================
#  probe_P3b.ps1  --  验证键值游标推进(带WHERE)是否走 Index Seek
#  保存编码：UTF-8 WITH BOM
#  用 SHOWPLAN_XML 验证第二批次（带 WHERE 游标条件）的执行计划
# ============================================================
$ErrorActionPreference = "Stop"
$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"
$outDir = "D:\MES\线上数据\_探针"
$logFile = Join-Path $outDir "probe_P3b_result.txt"

function Write-Log($msg) {
  $line = "[{0}] {1}" -f (Get-Date -Format "HH:mm:ss.fff"), $msg
  Add-Content -Path $logFile -Value $line -Encoding UTF8
  Write-Host $line
}

$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=15"

# 三张 10万+ 大表的游标推进 SQL（第二批次形态），用代表性键值
$targets = @(
  @{name='produceWorkers-3键'; sql="SELECT TOP 5000 * FROM dbo.produceWorkers WITH (NOLOCK) WHERE (flowVouId > '20250101') OR (flowVouId = '20250101' AND flowVouCx > 1) OR (flowVouId = '20250101' AND flowVouCx = 1 AND workerCx > 1) ORDER BY flowVouId, flowVouCx, workerCx"},
  @{name='produceFinishDetails-2键'; sql="SELECT TOP 5000 * FROM dbo.produceFinishDetails WITH (NOLOCK) WHERE (flowVouId > '20250101') OR (flowVouId = '20250101' AND flowVouCx > 1) ORDER BY flowVouId, flowVouCx"},
  @{name='sailBillDet-2键'; sql="SELECT TOP 5000 * FROM dbo.sailBillDet WITH (NOLOCK) WHERE (billId > '20250101') OR (billId = '20250101' AND rowOrder > 1) ORDER BY billId, rowOrder"},
  @{name='fhdnr-双键OR链'; sql="SELECT TOP 5000 * FROM dbo.fhdnr WITH (NOLOCK) WHERE (fhdh > 'FH0001') OR (fhdh = 'FH0001' AND cx > 1) ORDER BY fhdh, cx"}
)

$conn = New-Object System.Data.SqlClient.SqlConnection $cs
$conn.Open()
Write-Log "连接成功"

foreach ($t in $targets) {
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  try {
    $cmdOn = $conn.CreateCommand(); $cmdOn.CommandText = "SET SHOWPLAN_XML ON"; $cmdOn.CommandTimeout=10; [void]$cmdOn.ExecuteNonQuery()
    $cmd = $conn.CreateCommand(); $cmd.CommandText = $t.sql; $cmd.CommandTimeout = 10
    $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
    $dt = New-Object System.Data.DataTable
    [void]$da.Fill($dt)
    $cmdOff = $conn.CreateCommand(); $cmdOff.CommandText = "SET SHOWPLAN_XML OFF"; $cmdOff.CommandTimeout=10; [void]$cmdOff.ExecuteNonQuery()
    $sw.Stop()
    $plan = $dt.Rows[0][0].ToString()
    $seek = $plan -match 'Clustered Index Seek'
    $scan = $plan -match 'Clustered Index Scan|Table Scan'
    Write-Log ("P3b {0}: seek={1} scan={2} {3}ms" -f $t.name, $seek, $scan, $sw.ElapsedMilliseconds)
    $plan | Out-File -FilePath (Join-Path $outDir ("P3b_" + $t.name + ".xml")) -Encoding UTF8
  } catch {
    $sw.Stop()
    Write-Log ("P3b {0} FAIL: {1}" -f $t.name, $_.Exception.Message)
    # 重置 SHOWPLAN 状态
    try { $c = $conn.CreateCommand(); $c.CommandText="SET SHOWPLAN_XML OFF"; $c.CommandTimeout=10; [void]$c.ExecuteNonQuery() } catch {}
  }
}
$conn.Close()
Write-Log "P3b 完成"
