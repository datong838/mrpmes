$out = New-Object System.Collections.ArrayList
$p = Get-Process -Name XDAPP -ErrorAction SilentlyContinue
if (-not $p) { [void]$out.Add("XDAPP not running") }
if ($p) {
  foreach ($x in $p) { [void]$out.Add("PID=" + $x.Id + "  Path=" + $x.Path + "  Start=" + $x.StartTime) }
  $id = $p[0].Id
  [void]$out.Add("")
  [void]$out.Add("==== CommandLine ====")
  try {
    $ci = Get-CimInstance Win32_Process -Filter ("ProcessId=" + $id) -ErrorAction Stop
    [void]$out.Add([string]$ci.CommandLine)
    [void]$out.Add("ParentPID=" + [string]$ci.ParentProcessId)
  } catch { [void]$out.Add("cmdline ERR: " + $_.Exception.Message) }
  [void]$out.Add("")
  [void]$out.Add("==== Loaded Modules ====")
  try {
    $mods = $p[0].Modules | Sort-Object ModuleName
    foreach ($m in $mods) { [void]$out.Add($m.ModuleName + "  |  " + $m.FileName) }
  } catch { [void]$out.Add("modules ERR: " + $_.Exception.Message) }
  [void]$out.Add("")
  [void]$out.Add("==== TCP Connections ====")
  try {
    $c = Get-NetTCPConnection -OwningProcess $id -ErrorAction Stop
    foreach ($x in $c) { [void]$out.Add($x.State + "  " + $x.LocalAddress + ":" + $x.LocalPort + " -> " + $x.RemoteAddress + ":" + $x.RemotePort) }
  } catch { [void]$out.Add("net ERR: " + $_.Exception.Message) }
}
Set-Content -Path "D:\MES\tools\_probe_client.txt" -Value ($out -join "`r`n") -Encoding UTF8
"done"
