# Read-only probe for the local default SQL Server instance. No database login.
Write-Output '=== 1 SQL INSTANCE / INSTALLED VERSION ==='
$instanceBase = $null
foreach ($registryBase in @('HKLM:\SOFTWARE\Microsoft\Microsoft SQL Server', 'HKLM:\SOFTWARE\WOW6432Node\Microsoft\Microsoft SQL Server')) {
    $instanceMap = Get-ItemProperty ($registryBase + '\Instance Names\SQL') -ErrorAction SilentlyContinue
    if ($instanceMap -and $instanceMap.MSSQLSERVER) {
        $instanceBase = $registryBase + '\' + $instanceMap.MSSQLSERVER
        Write-Output ('InstanceID: ' + $instanceMap.MSSQLSERVER)
        Get-ItemProperty ($instanceBase + '\Setup') -ErrorAction SilentlyContinue |
            Select-Object Version, PatchLevel, Edition, SQLPath, SQLDataRoot | Format-List
        break
    }
}
if (-not $instanceBase) { Write-Output 'DEFAULT_INSTANCE_REGISTRY_NOT_READABLE' }

Write-Output '=== 2 SQL ENGINE TCP LISTENERS ==='
$sqlService = Get-WmiObject Win32_Service -Filter "Name='MSSQLSERVER'" -ErrorAction SilentlyContinue
if ($sqlService -and $sqlService.ProcessId -gt 0) {
    $sqlService | Select-Object Name, State, ProcessId | Format-List
    $sqlProcessId = [string]$sqlService.ProcessId
    $listenerRows = @(netstat -ano -p tcp | Where-Object {
        $parts = $_.Trim() -split '\s+'
        $parts.Count -ge 5 -and $parts[-1] -eq $sqlProcessId -and $parts[-2] -eq 'LISTENING'
    })
    if ($listenerRows.Count -gt 0) { $listenerRows } else { Write-Output 'NO_SQL_TCP_LISTENER_SHOWN' }
} else { Write-Output 'SQL_SERVICE_PID_NOT_AVAILABLE' }

Write-Output '=== 3 RECENT LOGIN FAILURE FOR MES_AD ==='
$errorLogPath = $null
if ($instanceBase) {
    $sqlParameters = Get-ItemProperty ($instanceBase + '\MSSQLServer\Parameters') -ErrorAction SilentlyContinue
    if ($sqlParameters) {
        foreach ($parameter in $sqlParameters.PSObject.Properties) {
            if ($parameter.Name -like 'SQLArg*' -and [string]$parameter.Value -match '^-e') {
                $errorLogPath = ([string]$parameter.Value).Substring(2).Trim().Trim('"')
                break
            }
        }
    }
}
if ($errorLogPath -and (Test-Path -LiteralPath $errorLogPath -PathType Leaf)) {
    Write-Output ('ErrorLog: ' + $errorLogPath)
    try {
        $loginErrors = @(Get-Content -LiteralPath $errorLogPath -Tail 200 -ErrorAction Stop |
            Select-String -SimpleMatch 'ECM-EAAB\MES_AD' | Select-Object -Last 5)
        if ($loginErrors.Count -gt 0) { $loginErrors | ForEach-Object { $_.Line } }
        else { Write-Output 'NO_MES_AD_MATCH_IN_LAST_200_LINES' }
    } catch { Write-Output 'ERRORLOG_READ_FAILED' }
} else { Write-Output 'ERRORLOG_PATH_NOT_AVAILABLE' }

Write-Output '=== 4 MES FOLDER TOP LEVEL ONLY ==='
foreach ($mesFolder in @('E:\MESData', 'E:\MES_DOC')) {
    Write-Output $mesFolder
    try {
        Get-ChildItem -LiteralPath $mesFolder -ErrorAction Stop | Select-Object -First 30 |
            Select-Object Name, PSIsContainer, Length, LastWriteTime | Format-Table -AutoSize
    } catch { Write-Output 'FOLDER_LIST_FAILED' }
}
Write-Output '=== END: NO DATABASE LOGIN OR CONFIGURATION CHANGE ==='
