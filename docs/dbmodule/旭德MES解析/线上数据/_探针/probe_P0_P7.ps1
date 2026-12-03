# ============================================================
#  probe_P0_P7.ps1  --  阶段二探针（只读，单连接串行）
#  目标：xd2025 / SQL Server 2008 R2 / 生产只读
#  保存编码：UTF-8 WITH BOM（PowerShell 5.1 需要）
#  每条 SQL ≤10s、逐条计时、异常即停不重试
#  结果落 D:\MES\线上数据\_探针\
# ============================================================
$ErrorActionPreference = "Stop"

$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"
$outDir = "D:\MES\线上数据\_探针"
$logFile = Join-Path $outDir "probe_result.txt"

function Write-Log($msg) {
  $line = "[{0}] {1}" -f (Get-Date -Format "HH:mm:ss.fff"), $msg
  Add-Content -Path $logFile -Value $line -Encoding UTF8
  Write-Host $line
}

function Run-Query($conn, $sql, $label, [int]$timeoutSec = 10) {
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  try {
    $cmd = $conn.CreateCommand()
    $cmd.CommandText = $sql
    $cmd.CommandTimeout = $timeoutSec
    $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
    $dt = New-Object System.Data.DataTable
    [void]$da.Fill($dt)
    $sw.Stop()
    $ms = $sw.ElapsedMilliseconds
    Write-Log ("[OK] {0}  rows={1}  {2}ms" -f $label, $dt.Rows.Count, $ms)
    $script:result = $dt
  } catch {
    $sw.Stop()
    Write-Log ("[FAIL] {0}  {1}ms  err={2}" -f $label, $sw.ElapsedMilliseconds, $_.Exception.Message)
    throw
  }
}

# ---------- 连接 ----------
$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=15"
$conn = New-Object System.Data.SqlClient.SqlConnection $cs

Write-Log "==================== 探针开始 ===================="
try {
  $conn.Open()
  Write-Log "连接成功: $server"

  # ---------- P0 连通/只读 ----------
  Run-Query $conn "SELECT @@VERSION AS v" "P0-版本" | Out-Null
  $v = $script:result
  $vstr = $v.Rows[0][0].ToString()
  Write-Log ("P0 版本: " + $vstr.Substring(0, [Math]::Min(60, $vstr.Length)))

  # ---------- P7 快照隔离可用性 ----------
  Run-Query $conn "SELECT name, snapshot_isolation_state, snapshot_isolation_state_desc, is_read_committed_snapshot_on FROM sys.databases WHERE name='xd2025'" "P7-快照隔离" | Out-Null
  $p7 = $script:result
  foreach ($r in $p7.Rows) {
    Write-Log ("P7: snap_state={0} snap_desc={1} rcs={2}" -f $r["snapshot_isolation_state"], $r["snapshot_isolation_state_desc"], $r["is_read_committed_snapshot_on"])
  }

  # ---------- P1 行数复核（182 表，DMV 近似行数） ----------
  $p1sql = @"
SELECT t.name AS table_name, SUM(p.rows) AS approx_rows
FROM sys.tables t
JOIN sys.partitions p ON t.object_id = p.object_id AND p.index_id IN (0,1)
WHERE t.name <> 'sysdiagrams'
GROUP BY t.name
ORDER BY t.name
"@
  Run-Query $conn $p1sql "P1-182表近似行数" | Out-Null
  $p1 = $script:result
  $p1csv = Join-Path $outDir "P1_rowcount.csv"
  $p1 | Export-Csv -Path $p1csv -NoTypeInformation -Encoding UTF8
  Write-Log "P1 行数已落 $p1csv"

  # ---------- P2 索引有效性（15 张分批表聚集键/列序/disabled） ----------
  $bigTables = @('produceWorkers','produceFinishDetails','sailBillDet','khddcpzpgxb','xsfhdFlow','produceFinishCata','xsfhdnr','clckdnr','fhdnr','fhdml','khddnr','produceRoadMap','khddml','czrz','temp_pmPricePass')
  $p2sql = @"
SELECT t.name AS tbl, i.name AS idx, i.type_desc, i.is_disabled, i.is_primary_key,
       c.name AS col, ic.key_ordinal, ic.is_descending_key
FROM sys.tables t
JOIN sys.indexes i ON t.object_id = i.object_id
LEFT JOIN sys.index_columns ic ON i.object_id = ic.object_id AND i.index_id = ic.index_id
LEFT JOIN sys.columns c ON ic.object_id = c.object_id AND ic.column_id = c.column_id
WHERE t.name IN ('produceWorkers','produceFinishDetails','sailBillDet','khddcpzpgxb','xsfhdFlow','produceFinishCata','xsfhdnr','clckdnr','fhdnr','fhdml','khddnr','produceRoadMap','khddml','czrz','temp_pmPricePass')
  AND i.index_id IN (0,1)
ORDER BY t.name, i.index_id, ic.key_ordinal
"@
  Run-Query $conn $p2sql "P2-15表聚集索引" | Out-Null
  $p2 = $script:result
  $p2csv = Join-Path $outDir "P2_indexes.csv"
  $p2 | Export-Csv -Path $p2csv -NoTypeInformation -Encoding UTF8
  Write-Log "P2 索引已落 $p2csv"

  # ---------- P3 执行计划（仅复杂表，SHOWPLAN_XML，不执行） ----------
  # 对 produceWorkers 的键值游标第1批做计划验证（SHOWPLAN 必须单独成批）
  # SHOWPLAN 需独立连接（SET 语句影响连接状态）
  $cs2 = $cs
  $conn2 = New-Object System.Data.SqlClient.SqlConnection $cs2
  $conn2.Open()
  try {
    # 第1步：单独执行 SET SHOWPLAN_XML ON
    $cmdA = $conn2.CreateCommand()
    $cmdA.CommandText = "SET SHOWPLAN_XML ON"
    $cmdA.CommandTimeout = 10
    [void]$cmdA.ExecuteNonQuery()

    # 第2步：单独执行 SELECT（此时返回的是执行计划 XML，不真正执行）
    $sw = [System.Diagnostics.Stopwatch]::StartNew()
    $cmdB = $conn2.CreateCommand()
    $cmdB.CommandText = "SELECT TOP 5000 * FROM dbo.produceWorkers WITH (NOLOCK) ORDER BY flowVouId, flowVouCx, workerCx"
    $cmdB.CommandTimeout = 10
    $da2 = New-Object System.Data.SqlClient.SqlDataAdapter $cmdB
    $dt2 = New-Object System.Data.DataTable
    [void]$da2.Fill($dt2)
    $sw.Stop()

    # 第3步：关闭 SHOWPLAN
    $cmdC = $conn2.CreateCommand()
    $cmdC.CommandText = "SET SHOWPLAN_XML OFF"
    $cmdC.CommandTimeout = 10
    [void]$cmdC.ExecuteNonQuery()

    $plan = $dt2.Rows[0][0].ToString()
    $hasSeek = $plan -match 'Clustered Index Seek'
    $hasScan = $plan -match 'Table Scan|Clustered Index Scan'
    Write-Log ("P3 produceWorkers: seek={0} scan={1} {2}ms" -f $hasSeek, $hasScan, $sw.ElapsedMilliseconds)
    $plan | Out-File -FilePath (Join-Path $outDir "P3_plan_produceWorkers.xml") -Encoding UTF8
    Write-Log "P3 计划已落 XML"
  } finally {
    $conn2.Close()
  }

  # ---------- P4 单批延迟（3 张 10 万+ 大表各跑 TOP 5000 一批，逐条计时） ----------
  $p4targets = @(
    @{name='produceWorkers'; order='flowVouId, flowVouCx, workerCx'},
    @{name='produceFinishDetails'; order='flowVouId, flowVouCx'},
    @{name='sailBillDet'; order='billId, rowOrder'}
  )
  foreach ($t in $p4targets) {
    $sql = "SELECT TOP 5000 * FROM dbo.$($t.name) WITH (NOLOCK) ORDER BY $($t.order)"
    $null = Run-Query $conn $sql ("P4-" + $t.name)
  }

  # ---------- P5 锁观测（拉取一张中表时查锁） ----------
  # 先对一张中表做查询，同时查阻塞与锁
  $null = Run-Query $conn "SELECT TOP 5000 * FROM dbo.khddnr WITH (NOLOCK) ORDER BY wfddbh, cx" "P5-中表读取"
  Run-Query $conn "SELECT COUNT(*) AS blocking_cnt FROM sys.dm_exec_requests WHERE blocking_session_id <> 0" "P5-阻塞计数" | Out-Null
  $p5 = $script:result
  Write-Log ("P5 blocking_requests = " + $p5.Rows[0]["blocking_cnt"])

  # ---------- P6 堆表特例（czrz / temp_pmPricePass TOP 20000 耗时与锁） ----------
  foreach ($h in @('czrz','temp_pmPricePass')) {
    $sql = "SELECT TOP 20000 * FROM dbo.$h WITH (NOLOCK)"
    $null = Run-Query $conn $sql ("P6-" + $h)
  }

  # ---------- P8 防御/审计机制核查（只读系统视图） ----------
  # P8a 登录审计级别
  Run-Query $conn "SELECT CAST(SERVERPROPERTY('IsIntegratedSecurityOnly') AS int) AS integrated, CAST(SERVERPROPERTY('AuditLevel') AS int) AS auditLevel" "P8a-登录审计级别" | Out-Null
  $p8a = $script:result
  # 注意：AuditLevel 非官方属性，可能返回 NULL；以 P8b 的 sys.configurations 为准
  Run-Query $conn "SELECT name, value_in_use FROM sys.configurations WHERE name = 'audit level'" "P8b-审计级别配置" | Out-Null
  $p8b = $script:result
  if ($p8b.Rows.Count -gt 0) {
    Write-Log ("P8b audit level = " + $p8b.Rows[0]["value_in_use"])
  } else {
    Write-Log "P8b audit level 配置项不存在（可能被隐藏）"
  }

  # P8c SQL Trace / C2 审计 / Profiler
  Run-Query $conn "SELECT id, status, path, is_rowset, is_rollover, is_shutdown, is_default FROM sys.traces" "P8c-活动的SQL跟踪" | Out-Null
  $p8c = $script:result
  $p8ccsv = Join-Path $outDir "P8_traces.csv"
  $p8c | Export-Csv -Path $p8ccsv -NoTypeInformation -Encoding UTF8
  Write-Log ("P8c 活动 trace 数量 = " + $p8c.Rows.Count)
  foreach ($r in $p8c.Rows) {
    Write-Log ("P8c trace: id={0} path={1}" -f $r["id"], $r["path"])
  }

  # P8d 已移除（占位），改用 P8e 直接查配置

  Run-Query $conn "SELECT name, value_in_use FROM sys.configurations WHERE name IN ('c2 audit mode','default trace enabled','remote login timeout')" "P8e-C2审计/默认跟踪" | Out-Null
  $p8e = $script:result
  $p8ecsv = Join-Path $outDir "P8_config_audit.csv"
  $p8e | Export-Csv -Path $p8ecsv -NoTypeInformation -Encoding UTF8
  foreach ($r in $p8e.Rows) {
    Write-Log ("P8e {0} = {1}" -f $r["name"], $r["value_in_use"])
  }

  # P8f 服务器级触发器（登录触发器 / DDL 触发器）
  Run-Query $conn "SELECT name, type_desc, is_disabled FROM sys.server_triggers" "P8f-服务器级触发器" | Out-Null
  $p8f = $script:result
  Write-Log ("P8f server_triggers 数量 = " + $p8f.Rows.Count)

  # P8g 数据库级 DDL/DML 触发器（复核：记忆说业务表 0 触发器，这里确认 db 级）
  Run-Query $conn "SELECT name, type_desc, is_disabled, parent_class_desc FROM sys.triggers" "P8g-数据库级触发器" | Out-Null
  $p8g = $script:result
  Write-Log ("P8g db triggers 数量 = " + $p8g.Rows.Count)

  # P8h 扩展事件会话（2008 R2 支持有限，能查则查）
  Run-Query $conn "SELECT name FROM sys.dm_xe_sessions WHERE name LIKE '%' " "P8h-扩展事件会话" | Out-Null
  $p8h = $script:result
  Write-Log ("P8h XE sessions 数量 = " + $p8h.Rows.Count)

  # ---------- P9 SQL 自身合法性自检（SET NOEXEC ON：只编译不执行、不读数据、零锁） ----------
  # 目的：把后续取数要用到的每一类 SQL 先在探针阶段验证「语法合法 + 列名存在 + 键列可比较」，
  #       避免进入执行阶段才因 SQL 写错反复触碰生产库。
  Write-Log "---------- P9 SQL 合法性自检（NOEXEC 只编译不执行） ----------"
  $cs3 = $cs
  $conn3 = New-Object System.Data.SqlClient.SqlConnection $cs3
  $conn3.Open()
  try {
    $cmdSet = $conn3.CreateCommand()
    $cmdSet.CommandText = "SET NOEXEC ON"
    $cmdSet.CommandTimeout = 10
    [void]$cmdSet.ExecuteNonQuery()

    # 待验证的 SQL 清单：覆盖所有取数模式
    $p9list = @(
      @{name='键值游标第1批-单键'; sql='SELECT TOP 5000 * FROM dbo.fhdml WITH (NOLOCK) ORDER BY fhdh'},
      @{name='键值游标第1批-双键'; sql='SELECT TOP 5000 * FROM dbo.fhdnr WITH (NOLOCK) ORDER BY fhdh, cx'},
      @{name='键值游标第1批-三键'; sql='SELECT TOP 5000 * FROM dbo.produceWorkers WITH (NOLOCK) ORDER BY flowVouId, flowVouCx, workerCx'},
      @{name='游标推进-双键OR链'; sql='SELECT TOP 5000 * FROM dbo.fhdnr WITH (NOLOCK) WHERE (fhdh > @k1) OR (fhdh = @k1 AND cx > @k2) ORDER BY fhdh, cx'},
      @{name='游标推进-三键OR链'; sql='SELECT TOP 5000 * FROM dbo.produceWorkers WITH (NOLOCK) WHERE (flowVouId > @k1) OR (flowVouId = @k1 AND flowVouCx > @k2) OR (flowVouId = @k1 AND flowVouCx = @k2 AND workerCx > @k3) ORDER BY flowVouId, flowVouCx, workerCx'},
      @{name='堆表全拉-czrz'; sql='SELECT TOP 20000 * FROM dbo.czrz WITH (NOLOCK)'},
      @{name='堆表全拉-temp_pmPricePass'; sql='SELECT TOP 20000 * FROM dbo.temp_pmPricePass WITH (NOLOCK)'},
      @{name='小表全拉'; sql='SELECT TOP 10000 * FROM dbo.pubgyxx WITH (NOLOCK)'},
      @{name='空表全拉'; sql='SELECT TOP 10000 * FROM dbo.pubzjd WITH (NOLOCK)'}
    )

    $p9ok = 0; $p9fail = 0
    foreach ($item in $p9list) {
      try {
        $cmdV = $conn3.CreateCommand()
        $cmdV.CommandText = $item.sql
        $cmdV.CommandTimeout = 10
        [void]$cmdV.ExecuteNonQuery()
        Write-Log ("P9 [OK] " + $item.name)
        $p9ok++
      } catch {
        Write-Log ("P9 [FAIL] " + $item.name + "  err=" + $_.Exception.Message)
        $p9fail++
      }
    }
    Write-Log ("P9 结果：通过 {0} / 失败 {1}" -f $p9ok, $p9fail)

    $cmdSetOff = $conn3.CreateCommand()
    $cmdSetOff.CommandText = "SET NOEXEC OFF"
    $cmdSetOff.CommandTimeout = 10
    [void]$cmdSetOff.ExecuteNonQuery()
  } finally {
    $conn3.Close()
  }

  Write-Log "==================== 探针全部完成 ===================="
} catch {
  Write-Log ("探针中止: " + $_.Exception.Message)
  throw
} finally {
  if ($conn.State -eq 'Open') { $conn.Close() }
  Write-Log "连接已关闭"
}
