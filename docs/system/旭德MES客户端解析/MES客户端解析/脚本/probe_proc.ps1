$ErrorActionPreference = "Continue"
$out = New-Object System.Collections.ArrayList
$procs = Get-CimInstance Win32_Process -ErrorAction SilentlyContinue
[void]$out.Add("total processes = " + ($procs | Measure-Object).Count)
[void]$out.Add("")
[void]$out.Add("==== processes named XDAPP / loadApp ====")
foreach ($q in ($procs | Where-Object { $_.Name -match 'XDAPP|loadApp' })) {
  [void]$out.Add("PID=" + $q.ProcessId + "  " + $q.Name + "  path=" + $q.ExecutablePath + "  parent=" + $q.ParentProcessId + "  cmd=" + $q.CommandLine)
}
[void]$out.Add("")
[void]$out.Add("==== TCP connections to 121.237.178.165 ====")
$ns = Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object { $_.RemoteAddress -eq '121.237.178.165' }
foreach ($x in $ns) {
  $pp = $procs | Where-Object { $_.ProcessId -eq $x.OwningProcess }
  if ($pp) { $nm = $pp.Name + " | " + $pp.ExecutablePath } else { $nm = "OWNER-NOT-VISIBLE" }
  [void]$out.Add($x.State + "  local=" + $x.LocalPort + " remote=" + $x.RemotePort + "  pid=" + $x.OwningProcess + "  " + $nm)
}
[void]$out.Add("")
[void]$out.Add("==== 127/8 or all listening on 55310/7688 ====")
foreach ($x in (Get-NetTCPConnection -ErrorAction SilentlyContinue | Where-Object { $_.RemotePort -eq 55310 -or $_.RemotePort -eq 7688 })) {
  [void]$out.Add($x.State + " pid=" + $x.OwningProcess + " " + $x.RemoteAddress + ":" + $x.RemotePort)
}
Set-Content -Path "D:\MES\tools\_probe2.txt" -Value ($out -join "`r`n") -Encoding UTF8
"done"
