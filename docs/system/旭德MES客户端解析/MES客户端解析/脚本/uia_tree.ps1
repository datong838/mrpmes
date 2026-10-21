# ============================================================
#  uia_tree.ps1 -- read-only UI Automation walk of the MES client
#  Purpose : dump the live UI tree (menus, toolbars, navigation tree,
#            open forms and their controls) for capability mapping.
#  Method  : UI Automation (accessibility) - READ ONLY.  No SendInput,
#            no click, no key, no PostMessage, no memory write.
#  Output  : D:\MES\MES客户端解析\探查证据\运行态UI_UIA树.txt
#  Notes   : UTF-8 WITH BOM
# ============================================================
$ErrorActionPreference = "Continue"
Add-Type -AssemblyName UIAutomationClient
Add-Type -AssemblyName UIAutomationTypes

$outPath = "D:\MES\MES客户端解析\探查证据\运行态UI_UIA树.txt"
$utf8bom = New-Object System.Text.UTF8Encoding($true)

$proc = Get-Process -Name XDAPP -ErrorAction SilentlyContinue | Select-Object -First 1
if (-not $proc) { [System.IO.File]::WriteAllText($outPath, "XDAPP not running", $utf8bom); exit 1 }

$root = [System.Windows.Automation.AutomationElement]::RootElement
$cond = New-Object System.Windows.Automation.PropertyCondition(
          [System.Windows.Automation.AutomationElement]::ProcessIdProperty, $proc.Id)
$all = $root.FindAll([System.Windows.Automation.TreeScope]::Children, $cond)

$sb = New-Object System.Text.StringBuilder
[void]$sb.AppendLine("MES XDAPP UI Automation tree (READ ONLY)")
[void]$sb.AppendLine("PID = " + $proc.Id + "   captured = " + (Get-Date -Format 'yyyy-MM-dd HH:mm:ss'))
[void]$sb.AppendLine("top-level windows found = " + $all.Count)
foreach ($w in $all) {
  try { [void]$sb.AppendLine("  * class=" + $w.Current.ClassName + " name=[" + $w.Current.Name + "]") } catch {}
}
[void]$sb.AppendLine("============================================================")

# pick the main form (TFRMMAIN) if present, else first with a non-empty name
$win = $null
foreach ($w in $all) { try { if ($w.Current.ClassName -eq 'TFRMMAIN') { $win = $w; break } } catch {} }
if (-not $win) {
  foreach ($w in $all) { try { if ([string]$w.Current.Name -ne '' -and $w.Current.ClassName -notlike 'SoPY*' -and $w.Current.ClassName -notlike 'Sogou*' -and $w.Current.ClassName -ne 'IME') { $win = $w; break } } catch {} }
}
if (-not $win -and $all.Count -gt 0) { $win = $all[0] }
if (-not $win) { [System.IO.File]::WriteAllText($outPath, "top window not found for PID " + $proc.Id, $utf8bom); exit 1 }

function Walk($el, $depth, $maxDepth) {
  if ($depth -gt $maxDepth) { return }
  $pad = "  " * $depth
  try {
    $ct  = $el.Current.ControlType.ProgrammaticName -replace '^ControlType\.', ''
    $nm  = [string]$el.Current.Name
    $cn  = [string]$el.Current.ClassName
    $aid = [string]$el.Current.AutomationId
    if ($nm.Length -gt 60) { $nm = $nm.Substring(0,60) }
    [void]$sb.AppendLine($pad + "<" + $ct + "> class=" + $cn + " id=" + $aid + " name=[" + $nm + "]")
  } catch {
    [void]$sb.AppendLine($pad + "<ERR> " + $_.Exception.Message)
    return
  }
  try {
    $walker = [System.Windows.Automation.TreeWalker]::ControlViewWalker
    $child = $walker.GetFirstChild($el)
    while ($child -ne $null) {
      Walk $child ($depth + 1) $maxDepth
      $child = $walker.GetNextSibling($child)
    }
  } catch { }
}

Walk $win 0 8
[System.IO.File]::WriteAllText($outPath, $sb.ToString(), $utf8bom)
Write-Host ("UIA tree written: " + $outPath)
