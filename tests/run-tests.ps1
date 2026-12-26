# Sparsame Testausführung: startet Testseiten headless in Edge und gibt NUR eine Zusammenfassung aus.
#
#   Alle Seiten (vor „Patch hochladen“):  powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1
#   Einzelne Seiten (während der Arbeit):  powershell -ExecutionPolicy Bypass -File tests\run-tests.ps1 -Only talents,abilities
#
# Ausgabe pro Seite: "talents: 20/20 bestanden" – bei Fehlern zusätzlich nur die fehlgeschlagenen Prüfungen.
# Seiten mit eingebettetem Spiel (iframe) laufen in Echtzeit über die DevTools-Schnittstelle, alle anderen
# per --dump-dom mit virtueller Zeit. Keine kompletten DOM-Ausgaben. Exit-Code 1, wenn etwas fehlschlägt.
param(
  [string[]]$Only = @(),
  [int]$Timeout = 300,  # Sekunden je Echtzeit-Seite
  [string]$Query = ''    # optional: an die Adresse jeder Testseite anhängen, z. B. -Query seed=860494397 (Wackler mit festem Zufall wiederholen)
)
$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$edge = 'C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe'
if (-not (Test-Path $edge)) { $edge = 'C:\Program Files\Microsoft\Edge\Application\msedge.exe' }
if (-not (Test-Path $edge)) { throw 'Microsoft Edge nicht gefunden.' }
# Eigener Ordner je Lauf (0.7.1): zwei gleichzeitige Läufe teilen sich sonst .dom.html-Dateien und das Aufräumen
$work = Join-Path (Join-Path $env:TEMP 'magierballerung-tests') ('lauf-' + $PID + '-' + [DateTime]::Now.Ticks)
New-Item -ItemType Directory -Force $work | Out-Null
# Freien DevTools-Port vom System holen (statt fest ab 9400), damit gleichzeitige Läufe sich nicht verbinden
function Get-FreePort {
  $l = New-Object Net.Sockets.TcpListener ([Net.IPAddress]::Loopback, 0)
  $l.Start(); $p = $l.LocalEndpoint.Port; $l.Stop()
  return $p
}
$baseFlags = @('--headless=new', '--disable-gpu', '--no-first-run', '--allow-file-access-from-files', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--disable-backgrounding-occluded-windows', '--autoplay-policy=no-user-gesture-required')

function Stop-Profile([string]$profile) {
  Get-CimInstance Win32_Process -Filter "Name='msedge.exe'" | Where-Object { $_.CommandLine -like "*$profile*" } |
    ForEach-Object { Stop-Process -Id $_.ProcessId -Force -ErrorAction SilentlyContinue }
}

# Ergebnis aus dem Text der Seite lesen: "x / y Tests bestanden" + Liste der fehlgeschlagenen Prüfungen
function Read-Result([string]$total, [string[]]$fails) {
  $m = [regex]::Match($total, '(\d+) / (\d+)')
  if (-not $m.Success) { return @{ ok = $false; passed = 0; count = 0; fails = @('KEIN ERGEBNIS (Seite hat nicht zu Ende geladen)') } }
  return @{ ok = $m.Groups[1].Value -eq $m.Groups[2].Value; passed = [int]$m.Groups[1].Value; count = [int]$m.Groups[2].Value; fails = $fails }
}

# Seite per --dump-dom (virtuelle Zeit) – für Seiten ohne eingebettetes Spiel
function Invoke-DumpDom([string]$url, [string]$name) {
  $profile = Join-Path $work ('p-' + $name + '-' + [DateTime]::Now.Ticks)
  $file = Join-Path $work ($name + '.dom.html')
  $args = $baseFlags + @("--user-data-dir=`"$profile`"", '--virtual-time-budget=15000', '--dump-dom', "`"$url`"")
  $p = Start-Process -FilePath $edge -ArgumentList $args -RedirectStandardOutput $file -NoNewWindow -PassThru
  [void]$p.WaitForExit(120000)
  Stop-Profile $profile
  Start-Sleep -Milliseconds 300
  $html = $null
  for ($i = 0; $i -lt 40 -and $null -eq $html; $i++) { try { $html = [IO.File]::ReadAllText($file, [Text.Encoding]::UTF8) } catch { Start-Sleep -Milliseconds 300 } }
  Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue
  $total = [regex]::Match([string]$html, 'id="total">([^<]*)').Groups[1].Value
  $fails = @([regex]::Matches([string]$html, 'class="fail">(.*?)</li>') | ForEach-Object { $_.Groups[1].Value -replace '<[^>]+>', '' })
  return Read-Result $total $fails
}

# Seite in Echtzeit über DevTools – für Seiten mit eingebettetem Spiel (iframe)
function Send-Cdp($ws, [int]$id, [string]$method, $params) {
  $msg = @{ id = $id; method = $method; params = $params } | ConvertTo-Json -Compress -Depth 5
  $bytes = [Text.Encoding]::UTF8.GetBytes($msg)
  $ws.SendAsync((New-Object ArraySegment[byte] -ArgumentList @(, $bytes)), 'Text', $true, [Threading.CancellationToken]::None).Wait()
  $buf = New-Object byte[] 1048576
  $sb = New-Object Text.StringBuilder
  while ($true) {
    [void]$sb.Clear()
    do {
      $res = $ws.ReceiveAsync((New-Object ArraySegment[byte] -ArgumentList @(, $buf)), [Threading.CancellationToken]::None).Result
      [void]$sb.Append([Text.Encoding]::UTF8.GetString($buf, 0, $res.Count))
    } while (-not $res.EndOfMessage)
    $o = $sb.ToString() | ConvertFrom-Json
    if ($o.id -eq $id) { return $o }
  }
}
function Invoke-Realtime([string]$url, [string]$name, [int]$port) {
  $profile = Join-Path $work ('p-' + $name + '-' + [DateTime]::Now.Ticks)
  $args = $baseFlags + @("--user-data-dir=`"$profile`"", '--window-size=1280,800', "--remote-debugging-port=$port", "`"$url`"")
  $null = Start-Process -FilePath $edge -ArgumentList $args -PassThru -WindowStyle Hidden
  $expr = "(function(){ var t = document.getElementById('total'); if (!t) return ''; return JSON.stringify({ total: t.textContent, fails: Array.prototype.map.call(document.querySelectorAll('#results li.fail'), function (l) { return l.textContent; }) }); })()"
  try {
    $ws = $null
    for ($i = 0; $i -lt 40 -and -not $ws; $i++) {
      Start-Sleep -Milliseconds 500
      try {
        $page = (Invoke-RestMethod "http://127.0.0.1:$port/json" -TimeoutSec 2) | Where-Object { $_.type -eq 'page' -and $_.url -like 'file:*' } | Select-Object -First 1 # nie ein Edge-eigener Dialog
        if ($page) {
          $ws = New-Object Net.WebSockets.ClientWebSocket
          $ws.ConnectAsync([Uri]$page.webSocketDebuggerUrl, [Threading.CancellationToken]::None).Wait()
        }
      } catch { $ws = $null }
    }
    if (-not $ws) { return @{ ok = $false; passed = 0; count = 0; fails = @('KEINE VERBINDUNG zu Edge (DevTools)') } }
    $deadline = (Get-Date).AddSeconds($Timeout)
    $id = 1
    while ((Get-Date) -lt $deadline) {
      Start-Sleep -Seconds 2
      $r = Send-Cdp $ws ($id++) 'Runtime.evaluate' @{ expression = $expr; returnByValue = $true }
      $v = $r.result.result.value
      if ($v) { $o = $v | ConvertFrom-Json; return Read-Result $o.total @($o.fails) }
    }
    return @{ ok = $false; passed = 0; count = 0; fails = @("ZEITÜBERSCHREITUNG nach $Timeout s") }
  } finally {
    Stop-Profile $profile
    Start-Sleep -Milliseconds 300
    Remove-Item $profile -Recurse -Force -ErrorAction SilentlyContinue
  }
}

# ---------- Ablauf ----------
try { # finally: eigenen Lauf-Ordner auch bei Abbruch (throw, exit) wegräumen
$pages = Get-ChildItem (Join-Path $root 'tests') -Filter '*.test.html' | Sort-Object Name
# Node-Tests (tests/*.node.js, z. B. updater = Hauptprozess der Desktop-Version): ohne Browser, Ausgabe „x / y Tests bestanden“
$nodeTests = @(Get-ChildItem (Join-Path $root 'tests') -Filter '*.node.js' | Sort-Object Name)
if ($Only.Count) {
  $want = $Only | ForEach-Object { $_ -split ',' } | ForEach-Object { $_.Trim() -replace '\.(test|node)(\.html|\.js)?$', '' } | Where-Object { $_ }
  $pages = $pages | Where-Object { $want -contains ($_.BaseName -replace '\.test$', '') }
  $nodeTests = @($nodeTests | Where-Object { $want -contains ($_.BaseName -replace '\.node$', '') })
  if (-not $pages -and -not $nodeTests) { throw "Keine passende Testseite für: $($Only -join ', ')" }
}
$sumPassed = 0; $sumCount = 0; $failedPages = 0
foreach ($t in $pages) {
  $name = $t.BaseName -replace '\.test$', ''
  $url = 'file:///' + ($t.FullName -replace '\\', '/') + $(if ($Query) { '?' + $Query } else { '' })
  $realtime = (Get-Content -Raw -Encoding UTF8 $t.FullName) -match '<iframe|createElement\(.iframe.\)'
  $res = if ($realtime) { Invoke-Realtime $url $name (Get-FreePort) } else { Invoke-DumpDom $url $name }
  $sumPassed += $res.passed; $sumCount += $res.count
  if ($res.ok) {
    Write-Output ('{0}: {1}/{2} bestanden' -f $name, $res.passed, $res.count)
  } else {
    $failedPages++
    Write-Output ('{0}: {1}/{2} bestanden – FEHLER:' -f $name, $res.passed, $res.count)
    foreach ($f in $res.fails) { Write-Output ('  ✘ ' + ($f -replace '^\s*✘\s*', '')) }
  }
}
foreach ($t in $nodeTests) {
  $name = $t.BaseName -replace '\.node$', ''
  $node = Get-Command node -ErrorAction SilentlyContinue
  if (-not $node) { $failedPages++; Write-Output ('{0}: Node.js nicht gefunden – FEHLER' -f $name); continue }
  $out = @(& $node.Source $t.FullName 2>&1 | ForEach-Object { [string]$_ })
  $code = $LASTEXITCODE
  $m = [regex]::Match(($out -join "`n"), '(\d+) / (\d+) Tests bestanden')
  $passed = 0; $count = 0
  if ($m.Success) { $passed = [int]$m.Groups[1].Value; $count = [int]$m.Groups[2].Value }
  $sumPassed += $passed; $sumCount += $count
  if ($m.Success -and $passed -eq $count -and $code -eq 0) {
    Write-Output ('{0}: {1}/{2} bestanden' -f $name, $passed, $count)
  } else {
    $failedPages++
    Write-Output ('{0}: {1}/{2} bestanden – FEHLER:' -f $name, $passed, $count)
    $lines = if ($m.Success) { $out | Where-Object { $_ -like 'FEHLER:*' } } else { $out }
    foreach ($f in ($lines | Select-Object -First 20)) { Write-Output ('  ✘ ' + ($f -replace '^FEHLER:\s*', '')) }
  }
}
Write-Output ('GESAMT: {0}/{1} bestanden{2}' -f $sumPassed, $sumCount, $(if ($failedPages) { " – $failedPages Seite(n) mit Fehlern" } else { '' }))
if ($failedPages) { exit 1 }
} finally {
  Remove-Item $work -Recurse -Force -ErrorAction SilentlyContinue
}
