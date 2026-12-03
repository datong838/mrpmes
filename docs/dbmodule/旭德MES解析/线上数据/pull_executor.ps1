# ============================================================
#  pull_executor.ps1  --  线上全量数据拉取执行器
#  保存编码：UTF-8 WITH BOM
#
#  用法：
#    .\pull_executor.ps1 -Segment 1     # 0行表段(72表)
#    .\pull_executor.ps1 -Segment 2     # 1~1000行段(55表)
#    .\pull_executor.ps1 -Segment 3     # 1001~10000行段(40表)
#    .\pull_executor.ps1 -Segment 4     # >10000行大表段(15表，键值游标分批)
#
#  纪律：
#    - 单连接、串行、一次一表
#    - 全 SELECT + WITH(NOLOCK)
#    - 大表键值游标分批 TOP 5000，参数化游标推进
#    - 段内表间 sleep 10s；大表批间 sleep 3s
#    - 0 行表也输出 CSV（含表头，用 SqlDataReader 显式写表头）
#    - 每条 ≤10s 计时；异常即停不重试
#    - 列名严格=库内真实列名；文件名严格=表名
#    - 输出 D:\MES\线上数据\数据\<表名>.csv + manifest_段N.json
# ============================================================
param(
  [int]$Segment = 1,
  [string]$Only = ""
)
$ErrorActionPreference = "Stop"

$server = "121.237.178.165,55310"
$db     = "xd2025"
$uid    = "mrp_sa"
$pwd    = "XdMrp12345678"
$dataDir = "D:\MES\线上数据\数据"
$manifestFile = ("D:\MES\线上数据\manifest_段{0}.json" -f $Segment)
$logFile = "D:\MES\线上数据\执行日志.txt"

function Write-Log($msg) {
  $line = "[{0}] {1}" -f (Get-Date -Format "HH:mm:ss.fff"), $msg
  Add-Content -Path $logFile -Value $line -Encoding UTF8
  Write-Host $line
}

# CSV 单元格转义
function Csv-Escape($val) {
  if ($null -eq $val) { return "" }
  $s = $val.ToString()
  if ($s -match '[",\r\n]') {
    $s = $s -replace '"', '""'
    return '"' + $s + '"'
  }
  return $s
}

# ---------- 读取本地元数据 ----------
$tablesCsv = "D:\MES\MES数据库解析\数据导出\tables.csv"
$pkCsv = "D:\MES\MES数据库解析\数据导出\primary_keys.csv"
$columnsCsv = "D:\MES\MES数据库解析\数据导出\columns.csv"

$tables = Import-Csv $tablesCsv | Where-Object { $_.table_name -ne 'sysdiagrams' } | Sort-Object { [int]$_.row_count }
$pks = Import-Csv $pkCsv
$columns = Import-Csv $columnsCsv

# 游标键列类型映射：table -> @{colName -> data_type}
$script:pkTypeMap = @{}
foreach ($c in $columns) {
  if (-not $script:pkTypeMap.ContainsKey($c.table_name)) { $script:pkTypeMap[$c.table_name] = @{} }
  $script:pkTypeMap[$c.table_name][$c.column_name] = $c.data_type
}
# 游标键列 max_length 映射（用于 varchar/char 参数 Size）
$script:pkLenMap = @{}
foreach ($c in $columns) {
  if (-not $script:pkLenMap.ContainsKey($c.table_name)) { $script:pkLenMap[$c.table_name] = @{} }
  $script:pkLenMap[$c.table_name][$c.column_name] = $c.max_length
}

# 根据列 data_type 返回 SqlDbType（int/smallint/tinyint/bigint -> Int/...；char/varchar/nchar/nvarchar -> 字符串）
function Get-SqlDbType($dataType) {
  switch ($dataType.ToLower()) {
    'int' { return [System.Data.SqlDbType]::Int }
    'bigint' { return [System.Data.SqlDbType]::BigInt }
    'smallint' { return [System.Data.SqlDbType]::SmallInt }
    'tinyint' { return [System.Data.SqlDbType]::TinyInt }
    'char' { return [System.Data.SqlDbType]::Char }
    'varchar' { return [System.Data.SqlDbType]::VarChar }
    'nchar' { return [System.Data.SqlDbType]::NChar }
    'nvarchar' { return [System.Data.SqlDbType]::NVarChar }
    default { return [System.Data.SqlDbType]::VarChar }
  }
}

# LOB 列排除（text/ntext/image/xml）
$lobTables = @{
  'customersheet' = @('sheetsql')
  'inforcall'     = @('lr')
  'lblSetDetails' = @('modalTmpl')
  'pubczsm'       = @('mrpczsm')
  'pubzjd'        = @('zjdlr')
}

# 分段边界
$segments = @(
  @{min=0; max=0},
  @{min=1; max=1000},
  @{min=1001; max=10000},
  @{min=10001; max=999999999}
)
$seg = $segments[$Segment - 1]

# 筛选本段表（若指定 -Only 表名，则只拉该表）
$todo = @()
if ($Only -ne "") {
  $todo = @($tables | Where-Object { $_.table_name -eq $Only })
  if ($todo.Count -eq 0) { Write-Log ("找不到表: " + $Only); exit 1 }
} else {
  foreach ($t in $tables) {
    $rc = [int]$t.row_count
    if ($rc -ge $seg.min -and $rc -le $seg.max) { $todo += $t }
  }
}
Write-Log ("================ 段{0} 开始：{1} 张表（行数 {2}~{3}） ================" -f $Segment, $todo.Count, $seg.min, $seg.max)
if ($todo.Count -eq 0) { Write-Log "本段无表，结束"; exit 0 }

# ---------- 连接 ----------
$cs = "Server=$server;Database=$db;User ID=$uid;Password=$pwd;ApplicationIntent=ReadOnly;Encrypt=False;TrustServerCertificate=True;Connect Timeout=15"
$conn = New-Object System.Data.SqlClient.SqlConnection $cs

# ---------- 现场读列清单（排除 LOB/计算列），返回列名数组 ----------
function Get-ColumnNames($conn, $table) {
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = "SELECT c.name, t.name AS dt FROM sys.columns c JOIN sys.types t ON c.user_type_id=t.user_type_id WHERE c.object_id=OBJECT_ID('dbo.$table') AND c.is_computed=0 ORDER BY c.column_id"
  $cmd.CommandTimeout = 10
  $da = New-Object System.Data.SqlClient.SqlDataAdapter $cmd
  $dt = New-Object System.Data.DataTable
  [void]$da.Fill($dt)
  $lob = if ($lobTables.ContainsKey($table)) { $lobTables[$table] } else { @() }
  $names = @()
  foreach ($r in $dt.Rows) {
    $cn = $r["name"].ToString()
    $typ = $r["dt"].ToString()
    if ($lob -contains $cn) { continue }
    if ($typ -in @('text','ntext','image','xml')) { continue }
    $names += $cn
  }
  return $names
}

# ---------- 用 SqlDataReader 拉取并写 CSV（显式写表头，0行也写表头） ----------
# 返回 @{rows=...; ms=...; lastKey=...}
#   keyColNames: 游标键列名数组；若非空，记录最后一行的这些列值用于下一批游标
function Pull-WriteCsv($conn, $sql, $csvPath, $append, [System.Data.SqlClient.SqlParameter[]]$params, $keyColNames) {
  $sw = [System.Diagnostics.Stopwatch]::StartNew()
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = $sql
  $cmd.CommandTimeout = 10
  if ($params) {
    foreach ($p in $params) { [void]$cmd.Parameters.Add($p) }
  }
  $reader = $cmd.ExecuteReader()
  $rowCount = 0
  $lastKey = $null

  # 键列在 reader 中的序号：严格按 keyColNames（即主键 key_ordinal 顺序）查找，
  # 保证 lastKey 顺序与游标推进的 @k0/@k1/@k2 顺序一致
  $keyIdx = @()
  if ($keyColNames) {
    foreach ($kn in $keyColNames) {
      for ($i = 0; $i -lt $reader.FieldCount; $i++) {
        if ($reader.GetName($i) -eq $kn) { $keyIdx += $i; break }
      }
    }
  }

  $encoding = New-Object System.Text.UTF8Encoding $true
  $swOut = New-Object System.IO.StreamWriter($csvPath, $append, $encoding)

  if (-not $append) {
    $header = @()
    for ($i = 0; $i -lt $reader.FieldCount; $i++) { $header += (Csv-Escape $reader.GetName($i)) }
    $swOut.WriteLine(($header -join ","))
  }

  while ($reader.Read()) {
    $row = @()
    for ($i = 0; $i -lt $reader.FieldCount; $i++) {
      if ($reader.IsDBNull($i)) { $row += "" }
      else { $row += (Csv-Escape $reader.GetValue($i)) }
    }
    $swOut.WriteLine(($row -join ","))
    $rowCount++

    # 记录本行键值（循环结束即最后一行）
    if ($keyColNames) {
      $lk = @()
      foreach ($ki in $keyIdx) {
        if ($reader.IsDBNull($ki)) { $lk += "" } else { $lk += $reader.GetValue($ki).ToString().TrimEnd() }
      }
      $lastKey = $lk
    }
  }
  $reader.Close()
  $swOut.Close()
  $sw.Stop()
  return @{rows=$rowCount; ms=$sw.ElapsedMilliseconds; lastKey=$lastKey}
}

# ---------- 小表：一次 TOP 10000 ----------
function Pull-SmallTable($conn, $table) {
  $cols = Get-ColumnNames $conn $table
  if ($cols.Count -eq 0) { $colList = "CAST(NULL AS int) AS _no_col" } else { $colList = ($cols | ForEach-Object { "[" + $_ + "]" }) -join ", " }
  $sql = "SELECT TOP 10000 $colList FROM dbo.$table WITH (NOLOCK)"
  $csvPath = Join-Path $dataDir ($table + ".csv")
  $r = Pull-WriteCsv $conn $sql $csvPath $false $null $null
  Write-Log ("  [表] {0}  rows={1}  {2}ms  -> {3}.csv" -f $table, $r.rows, $r.ms, $table)
  return @{table=$table; rows=$r.rows; ms=$r.ms; batches=1; mode='small'}
}

# ---------- 堆表：一次 TOP 20000（无主键无序全拉） ----------
function Pull-HeapTable($conn, $table) {
  $cols = Get-ColumnNames $conn $table
  $colList = ($cols | ForEach-Object { "[" + $_ + "]" }) -join ", "
  $sql = "SELECT TOP 30000 $colList FROM dbo.$table WITH (NOLOCK)"
  $csvPath = Join-Path $dataDir ($table + ".csv")
  $r = Pull-WriteCsv $conn $sql $csvPath $false $null $null
  Write-Log ("  [堆] {0}  rows={1}  {2}ms  -> {3}.csv" -f $table, $r.rows, $r.ms, $table)
  return @{table=$table; rows=$r.rows; ms=$r.ms; batches=1; mode='heap'}
}

# ---------- 大表：键值游标分批 TOP 5000，参数化推进 ----------
# $splitFiles: $true 时每批写独立 CSV <表名>-<批号>.csv（每批含表头）；$false 时合并单文件
function Pull-BigTable($conn, $table, $pkCols, $splitFiles) {
  $cols = Get-ColumnNames $conn $table
  $colList = ($cols | ForEach-Object { "[" + $_ + "]" }) -join ", "
  $pkList = ($pkCols | ForEach-Object { "[" + $_ + "]" }) -join ", "
  $csvPath = Join-Path $dataDir ($table + ".csv")
  $totalRows = 0
  $batch = 0
  $first = $true
  $keyVals = @($null) * $pkCols.Count

  while ($true) {
    $batch++

    # 分文件模式：每批用独立文件 <表名>-<批号>.csv，每批都写表头（不追加）
    if ($splitFiles) {
      $thisCsv = Join-Path $dataDir ($table + "-" + $batch + ".csv")
      $thisAppend = $false
    } else {
      $thisCsv = $csvPath
      $thisAppend = (-not $first)
    }

    if ($first) {
      $sql = "SELECT TOP 5000 $colList FROM dbo.$table WITH (NOLOCK) ORDER BY $pkList"
    } else {
      $conds = @()
      for ($i = 0; $i -lt $pkCols.Count; $i++) {
        $part = @()
        for ($j = 0; $j -lt $i; $j++) { $part += ("[" + $pkCols[$j] + "] = @k" + $j) }
        $part += ("[" + $pkCols[$i] + "] > @k" + $i)
        $conds += "(" + ($part -join " AND ") + ")"
      }
      $sql = "SELECT TOP 5000 $colList FROM dbo.$table WITH (NOLOCK) WHERE " + ($conds -join " OR ") + " ORDER BY $pkList"
    }

    # 参数化绑定游标键（按列实际类型，避免隐式转换导致不走索引 seek）
    $params = @()
    if (-not $first) {
      for ($i = 0; $i -lt $pkCols.Count; $i++) {
        $col = $pkCols[$i]
        $dt = $script:pkTypeMap[$table][$col]
        $sqlType = Get-SqlDbType $dt
        $p = New-Object System.Data.SqlClient.SqlParameter
        $p.ParameterName = "@k" + $i
        $p.SqlDbType = $sqlType
        # varchar/char/nvarchar/nchar 参数需设 Size（否则可能截断或报错）
        if ($sqlType -in @([System.Data.SqlDbType]::VarChar, [System.Data.SqlDbType]::Char, [System.Data.SqlDbType]::NVarChar, [System.Data.SqlDbType]::NChar)) {
          $p.Size = [int]$script:pkLenMap[$table][$col]
        }
        # 按类型显式转换值
        if ($sqlType -eq [System.Data.SqlDbType]::Int) { $p.Value = [int]$keyVals[$i] }
        elseif ($sqlType -eq [System.Data.SqlDbType]::BigInt) { $p.Value = [long]$keyVals[$i] }
        elseif ($sqlType -eq [System.Data.SqlDbType]::SmallInt) { $p.Value = [int16]$keyVals[$i] }
        elseif ($sqlType -eq [System.Data.SqlDbType]::TinyInt) { $p.Value = [byte]$keyVals[$i] }
        else { $p.Value = $keyVals[$i] }
        $params += $p
      }
    }

    # 分文件模式：每批独立文件（写表头）；合并模式：第一批写表头，后续追加
    $r = Pull-WriteCsv $conn $sql $thisCsv $thisAppend $params $pkCols
    $n = $r.rows
    $totalRows += $n
    $first = $false
    if ($n -eq 0) { break }

    # 用本批最后一行键值更新游标
    $keyVals = $r.lastKey
    Write-Log ("  [批] {0} 第{1}批 rows={2} 累计={3} {4}ms 末键={5}" -f $table, $batch, $n, $totalRows, $r.ms, ($keyVals -join '|'))

    if ($n -lt 5000) { break }
    Start-Sleep -Seconds 10
    # 批间 10s 后完整观察（阻塞 + 锁等待），有异常立即停止
    Observe-Health $conn | Out-Null
  }
  Write-Log ("  [表] {0} 完成 totalRows={1} 批数={2}" -f $table, $totalRows, $batch)
  return @{table=$table; rows=$totalRows; ms=0; batches=$batch; mode='big'}
}

# ---------- 主动观察：查阻塞 + 锁等待（纯读 DMV，零锁零写入） ----------
# 返回 $true=正常；有异常则抛异常停止
function Observe-Health($conn) {
  # 1. 阻塞计数（除自身后台任务外，是否有会话被阻塞）
  $cmd = $conn.CreateCommand()
  $cmd.CommandText = "SELECT COUNT(*) FROM sys.dm_exec_requests WHERE blocking_session_id <> 0"
  $cmd.CommandTimeout = 10
  $blocking = [int]$cmd.ExecuteScalar()

  # 2. 锁等待（是否有 WAIT 状态的锁，即有人在等锁）
  $cmd2 = $conn.CreateCommand()
  $cmd2.CommandText = "SELECT COUNT(*) FROM sys.dm_tran_locks WHERE resource_database_id = DB_ID('xd2025') AND request_status = 'WAIT'"
  $cmd2.CommandTimeout = 10
  $lockWait = [int]$cmd2.ExecuteScalar()

  Write-Log ("  [观察] 阻塞={0} 锁等待={1}" -f $blocking, $lockWait)

  if ($blocking -gt 0 -or $lockWait -gt 0) {
    Write-Log ("  [告警] 检测到异常：阻塞={0} 锁等待={1}，立即停止！" -f $blocking, $lockWait)
    throw ("线上出现阻塞/锁等待，停止拉取。阻塞=" + $blocking + " 锁等待=" + $lockWait)
  }
  return $true
}

# ---------- 主循环 ----------
$manifest = @()
try {
  $conn.Open()
  Write-Log ("连接成功: $server")

  foreach ($t in $todo) {
    $table = $t.table_name
    $rc = [int]$t.row_count

    if ($Segment -eq 4) {
      $pkCols = @($pks | Where-Object { $_.table_name -eq $table } | Sort-Object { [int]$_.key_ordinal } | ForEach-Object { $_.column_name })
      if ($pkCols.Count -gt 0) { $res = Pull-BigTable $conn $table $pkCols $true }
      else { $res = Pull-HeapTable $conn $table }
    } else {
      $res = Pull-SmallTable $conn $table
    }

    $manifest += $res
    Start-Sleep -Seconds 10
    # 停 10s 后主动观察线上健康（阻塞/锁等待），有异常立即停止
    Observe-Health $conn | Out-Null
  }

  Write-Log ("================ 段{0} 全部完成：{1} 张表 ================" -f $Segment, $todo.Count)
} catch {
  Write-Log ("段{0} 中止: {1}" -f $Segment, $_.Exception.Message)
  throw
} finally {
  if ($conn.State -eq 'Open') { $conn.Close() }
  Write-Log "连接已关闭"
}

$manifest | ForEach-Object { [PSCustomObject]$_ } | ConvertTo-Json | Out-File -FilePath $manifestFile -Encoding UTF8
Write-Log ("manifest 已写 " + $manifestFile)
