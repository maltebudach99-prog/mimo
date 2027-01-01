# Arbeitet mit dem GitHub-Repository – ohne Git, nur mit der GitHub CLI (gh).
#
# Release-Modell ab 0.5.1 (siehe CLAUDE.md, docs/technik.md Abschnitt 10) – zwei Linien:
#   Browser  = "main" → https://mimofantasy.de/, eingefroren auf 0.5.x. Nur Hotfix-Branches patch/0.5.Z gehen per -Release
#              nach main, Tags web-v0.5.Z.
#   Desktop  = Arbeitsbranch ($devBranch, z. B. patch/0.5.1, danach patch/0.6 …). Geht NIE nach main, sondern als
#              GitHub Release (ZIP zum Entpacken + SHA-256) in "mimo" per -DesktopRelease, Tags vX.Y bzw. vX.Y.Z.
# Ohne Schalter lädt das Skript NUR auf einen Patch-Branch hoch. Alles, was live geht (-Release, -TagOnly, -DesktopRelease,
# -Promote, -MovePage), nur nach ausdrücklichem "Patch hochladen" + "Ja". Agenten rufen dieses Skript nie auf.
#
#   Stand sichern (Arbeitsbranch):  publish.ps1 -Message "Was sich geändert hat"
#                                   (ohne typografische Anführungszeichen; die oberste Überschrift in CHANGELOG.md muss zur
#                                   Branch-Version passen: "## 0.5.1 …" ↔ patch/0.5.1, "## 0.6 …" ↔ patch/0.6)
#   Nur anzeigen (Probe):           publish.ps1 -DryRun            Vergleich mit Live: publish.ps1 -DryRun -Branch main
#   Browser-Release (Hotfix → main): publish.ps1 -Release -Branch patch/0.5.2 -Tag web-v0.5.2 [-DryRun]
#                                   (Branch Pflicht, nur patch/0.5.Z; G.VERSION online = Tag, CHANGELOG/package.json online 0.5.x)
#   Tag auf main (ohne Merge):      publish.ps1 -TagOnly -Tag web-v0.5.2 [-DryRun]   (nur web-v0.5.Z, G.VERSION auf main muss passen)
#   Desktop-Release (Vorabversion): publish.ps1 -DesktopRelease -Tag v0.6 [-DryRun]
#                                   (Branch = $devBranch oder -Branch; prüft Versionen, Datum, Online-Stand, Tag/Release;
#                                   baut das ZIP (MIMO.exe = unveränderte electron.exe) und legt das GitHub Release als Vorabversion an – main bleibt unberührt)
#   Desktop-Release freigeben:      publish.ps1 -DesktopRelease -Tag v0.6 -Promote [-DryRun]
#                                   (erst nachdem der Nutzer das ZIP von der Release-Seite entpackt und kurz gespielt hat)
#   Live-Stand holen (nur lesen):   publish.ps1 -FetchMain C:\pfad\neuer-ordner [-Tag web-v0.5.1 | -Tag v0.6 | -Branch patch/0.6.1] [-DryRun]
#                                   (lädt main, einen Tag oder einen Patch-Branch in einen leeren Ordner AUSSERHALB des Projektordners – als -Source für Hotfixes)
#   Desktop-Hotfix (seit 0.7 Etappe 0, patch/X.Y.Z neben dem Arbeitsbranch, docs/technik.md Abschnitt 10 „Desktop-Hotfix“):
#                                   publish.ps1 -FetchMain C:\mimo-0.6 -Tag v0.6          (neuestes freigegebenes 0.6.x holen, Fix dort)
#                                   publish.ps1 -Branch patch/0.6.1 -Files "…" -Source C:\mimo-0.6 -Message "..."  (Branch entsteht vom Basis-Tag)
#                                   publish.ps1 -DesktopRelease -Tag v0.6.1 -Source C:\mimo-0.6 [-DryRun [-LocalBuild]] [-Promote]
#                                   (baut NUR aus dem Hotfix-Ordner; Abbruch bei höherer Version in der Quelle, Formatänderung,
#                                   Arbeitsbranch-Commits im Branch oder schon freigegebenem höherem Release)
#   Umzugsseite (altes Repository): publish.ps1 -MovePage -Message "..." [-DryRun]
#
#   Dateien online löschen (nur auf Patch-Branches, nie auf main):
#                                   publish.ps1 -Delete "README.md" -Message "README entfernt" [-DryRun]
#                                   (mehrere: -Delete "a.md,docs/b.md"; die Datei darf in der Quelle nicht mehr existieren)
#   Browser-Hotfix vom Live-Stand (Branch patch/0.5.Z wird von main angelegt, NUR die genannten Dateien gehen hoch):
#                                   publish.ps1 -FetchMain C:\mimo-main             (main-Fassung holen, Fix dort einbauen)
#                                   publish.ps1 -Branch patch/0.5.2 -Files "js/systems/x.js" -Source C:\mimo-main -Message "..." [-DryRun]
#                                   Danach den Fix auch im Arbeitsstand haben (normaler Upload auf $devBranch).
#                                   Ohne -Source kommen die Dateien aus diesem Ordner – das lehnt das Skript ab, sobald der
#                                   Ordner keine 0.5.x mehr ist (CHANGELOG-Überschrift bzw. desktop/package.json).
#
# Ab 0.3.3 liegt das Spiel im Repository "mimo" (GitHub Pages mit Custom Domain https://mimofantasy.de/, Datei CNAME).
# Das alte Repository "magierballerung" bekommt NIE eine Custom Domain – es ist nur noch die Umzugsseite.
param(
  [string]$Message = 'Entwicklungsstand',
  [string]$Branch = '',
  [switch]$DryRun,
  [switch]$Release,          # Browser-Linie: patch/0.5.Z → main + Tag web-v0.5.Z
  [switch]$TagOnly,          # Browser-Linie: nur Tag web-v0.5.Z auf main
  [switch]$MovePage,         # Umzugsseite im alten Repository
  [switch]$DesktopRelease,   # Desktop-Linie: ZIP bauen + GitHub Release (Vorabversion), Tag vX.Y
  [switch]$Promote,          # nur mit -DesktopRelease: Vorabversion → für alle freigeben
  [switch]$LocalBuild,       # nur mit -DesktopRelease -DryRun: Probebau lokal (ZIP + Spieldaten-Paket + alle Prüfungen), nichts veröffentlicht
  [Alias('Fetch')]
  [string]$FetchMain = '',   # Ordner (außerhalb des Projekts), in den main, ein Tag (-Tag web-v… / vX.Y[.Z]) oder ein Patch-Branch (-Branch) geladen wird (nur lesen)
  [string]$Tag = '',
  [string[]]$Files = @(),    # nur diese Dateien hochladen (Pflicht auf Hotfix-Branches patch/X.Y.Z außer $devBranch)
  [string[]]$Delete = @(),   # diese Dateien online löschen (nur Patch-Branches)
  [string]$Source = ''       # Ordner, aus dem -Files gelesen werden (Standard: dieser Projektordner)
)
$ErrorActionPreference = 'Stop'

# ---------- Schalter-Ausschluss (vor allem anderen) ----------
$modes = @()
if ($MovePage) { $modes += '-MovePage' }
if ($Release) { $modes += '-Release' }
if ($TagOnly) { $modes += '-TagOnly' }
if ($DesktopRelease) { $modes += '-DesktopRelease' }
if ($FetchMain) { $modes += '-FetchMain' }
$hasFiles = @($Files | Where-Object { "$_".Trim() }).Count -gt 0
$hasDelete = @($Delete | Where-Object { "$_".Trim() }).Count -gt 0
if ($modes.Count -gt 1) { throw "Abgebrochen: $($modes -join ', ') schließen sich gegenseitig aus – höchstens einen davon angeben." }
if ($Promote -and -not $DesktopRelease) { throw 'Abgebrochen: -Promote geht nur zusammen mit -DesktopRelease (publish.ps1 -DesktopRelease -Tag vX.Y -Promote).' }
if ($LocalBuild -and (-not $DesktopRelease -or -not $DryRun -or $Promote)) { throw 'Abgebrochen: -LocalBuild geht nur als publish.ps1 -DesktopRelease -Tag vX.Y -DryRun -LocalBuild (Probebau, ohne -Promote).' }
if ($Source -and -not $hasFiles -and -not $DesktopRelease) { throw 'Abgebrochen: -Source geht nur zusammen mit -Files oder -DesktopRelease (Desktop-Hotfix aus dem Hotfix-Ordner).' }
if ($modes.Count -and ($hasFiles -or $hasDelete)) { throw "Abgebrochen: $($modes[0]) nimmt kein -Files/-Delete (erst auf den Patch-Branch laden)." }
if ($modes.Count -and $Source -and -not $DesktopRelease) { throw "Abgebrochen: $($modes[0]) nimmt kein -Source." }
if (($MovePage -or $TagOnly -or $Promote) -and $Branch) { throw "Abgebrochen: $($modes[0]) nimmt kein -Branch." }
if ($FetchMain -and $Branch -and $Tag) { throw 'Abgebrochen: -FetchMain nimmt -Tag ODER -Branch, nicht beides.' }
if ($MovePage -and $Tag) { throw 'Abgebrochen: -MovePage nimmt kein -Tag.' }
if (-not $modes.Count -and $Tag) { throw 'Abgebrochen: -Tag gehört zu -Release, -TagOnly, -DesktopRelease oder -FetchMain.' }
if ($MovePage -and -not $DryRun -and -not $PSBoundParameters.ContainsKey('Message')) { throw 'Abgebrochen: -MovePage verlangt eine eigene -Message.' }

$repo = 'maltebudach99-prog/mimo'                # Spiel (Browser + Desktop-Releases)
$desktopRepo = 'maltebudach99-prog/mimo'         # feste Konstante für GitHub Releases der Desktop-Version
# Fester Name des ZIP-Anhangs (seit 0.5.1 Etappe C): download.html verlinkt …/releases/latest/download/MIMO-windows.zip – NIE ÄNDERN,
# sonst führt der Download-Knopf ins Leere. Lokal heißt der Bau weiter MIMO-<SemVer>-windows.zip (desktop/dist).
$desktopAsset = 'MIMO-windows.zip'
# SHA-256 der mit Smart App Control (an) geprüften electron.exe (Electron 45.6.1, 0.5.1 Etappe B). MIMO.exe muss genau diese Datei sein.
# Neue Electron-Version: erst entpackt mit eingeschaltetem Smart App Control starten, dann hier anpassen (docs/technik.md Abschnitt 10).
$electronExeSha256 = '31AD458E4D8D04164652574F4CBF9CF05E3E661975110E58585BBDCD1B035F32'
# Update der Spieldateien (seit 0.6 Etappe A Teil 2b): zwei weitere feste Anhänge, signiert mit dem privaten Schlüssel außerhalb des
# Projekts (nie hochladen, Sicherung auf USB). Der Test-Marker wird zusammengesetzt, damit er hier nicht wörtlich steht.
$spielAsset = 'MIMO-spieldaten.zip'
$signKeyFile = Join-Path $env:USERPROFILE 'MIMO-Schluessel\mimo-update-privat.pem'
$testMarker = 'MIMO-' + 'TESTSCHLUESSEL'
$oldRepo = 'maltebudach99-prog/magierballerung'  # nur noch Umzugsseite (ohne Custom Domain!)
$siteUrl = 'https://mimofantasy.de/'
$liveBranch = 'main'
$devBranch = 'patch/0.10'  # aktueller Arbeitsbranch (bei jedem neuen Patch anpassen; seit 01.01.2027 0.10 Dungeon)
$devBase = 'patch/0.9'  # davon wird $devBranch beim ersten Upload abgezweigt (nie von main: dort liegt die Browser-Linie)
$browserLine = '0.5'        # Browser-Version bleibt auf 0.5.x
$browserLineRx = [regex]::Escape($browserLine)
$browserBranchPattern = "^patch/$browserLineRx\.\d+$"
$browserTagPattern = "^web-v$browserLineRx\.\d+$"
$browserVersionPattern = "^$browserLineRx(\.\d+)?$"
$patchPattern = '^patch/\d+\.\d+(\.\d+)?$'
$gh = 'C:\Program Files\GitHub CLI\gh.exe'
if (-not (Test-Path $gh)) { $gh = 'gh' }
$root = $PSScriptRoot
$tmp = Join-Path $env:TEMP 'mimo-publish'
New-Item -ItemType Directory -Force $tmp | Out-Null

# Nicht hochladen: lokale Hilfsdateien
$skipDirs = @('.claude', '.git', '.vscode', '.idea', 'node_modules', 'Ausgaben', 'entwurf') # Ausgaben/ = lokale Arbeitsnotizen, entwurf/ = noch nicht freigegebene Seiten – nie hochladen
$skipFiles = @('Magierballerung', 'Thumbs.db', 'desktop.ini', '.DS_Store')
# In jeder Tiefe nie hochladen (desktop/: Electron-Pakete und Build-Ausgaben; der Quelltext in desktop/ darf hoch)
$skipAnyDirs = @('node_modules', 'dist', 'out')

function Invoke-Gh([string]$method, [string]$path, $body, [switch]$AllowFail) {
  $ghArgs = @('api', '-X', $method, $path)
  if ($null -ne $body) {
    $file = Join-Path $tmp 'body.json'
    [IO.File]::WriteAllText($file, ($body | ConvertTo-Json -Depth 10 -Compress), (New-Object Text.UTF8Encoding $false))
    $ghArgs += @('--input', $file)
  }
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue' # Fehlerausgabe von gh nicht als Ausnahme werten (z. B. 404 = gibt es nicht)
  try { $out = & $gh @ghArgs 2>&1 } finally { $ErrorActionPreference = $prev }
  $out = $out | ForEach-Object { "$_" }
  if ($LASTEXITCODE -ne 0) { if ($AllowFail) { return $null }; throw "gh api $method $path fehlgeschlagen: $out" }
  $text = ($out | Out-String).Trim()
  if (-not $text) { return $null }
  return ($text | ConvertFrom-Json)
}
# Andere gh-Befehle (release …) – gleiche Fehlerbehandlung wie Invoke-Gh
function Invoke-GhCli([string[]]$ghArgs, [switch]$AllowFail) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try { $out = & $gh @ghArgs 2>&1 } finally { $ErrorActionPreference = $prev }
  $out = $out | ForEach-Object { "$_" }
  if ($LASTEXITCODE -ne 0) { if ($AllowFail) { return $null }; throw "gh $($ghArgs[0]) $($ghArgs[1]) fehlgeschlagen: $out" }
  return ($out | Out-String).Trim()
}
# Lokale Programme (npm, npx) – Ausgabe direkt anzeigen, Exit-Code prüfen
function Invoke-Native([string]$exe, [string[]]$exeArgs) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  try { & $exe @exeArgs | Out-Host } finally { $ErrorActionPreference = $prev }
  if ($LASTEXITCODE -ne 0) { throw "$exe $($exeArgs -join ' ') fehlgeschlagen (Exit-Code $LASTEXITCODE)." }
}
# Node-Helfer mit einer JSON-Zeile als Ergebnis (desktop/spieldaten-paket.js, desktop/updater.js --pruefen); Fehler → Abbruch
function Invoke-NodeJson([string]$what, [string[]]$nodeArgs) {
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue'
  $enc = [Console]::OutputEncoding
  [Console]::OutputEncoding = New-Object Text.UTF8Encoding $false # Node schreibt UTF-8 (Umlaute in Fehlermeldungen)
  try { $out = & node @nodeArgs 2>&1 | ForEach-Object { "$_" } } finally { $ErrorActionPreference = $prev; [Console]::OutputEncoding = $enc }
  $code = $LASTEXITCODE
  $line = @($out | Where-Object { $_ -match '^\{' }) | Select-Object -Last 1
  $res = $null
  if ($line) { try { $res = $line | ConvertFrom-Json } catch { $res = $null } }
  if ($code -ne 0 -or -not $res -or $res.ok -ne $true) { throw "Abgebrochen: $what fehlgeschlagen: $(if ($res -and $res.error) { $res.error } else { $out -join ' ' })" }
  return $res
}
# Inhalt des Desktop-ZIPs prüfen (Bau und -Promote): resources/app = genau package.json „files“, keine Testbau-Datei, kein Test-Marker
function Test-DesktopZip([string]$zipPath, [string[]]$wantApp) {
  Add-Type -AssemblyName System.IO.Compression.FileSystem
  $appNames = @()
  $bad = @()
  $za = [IO.Compression.ZipFile]::OpenRead($zipPath)
  try {
    foreach ($e in $za.Entries) {
      $n = $e.FullName -replace '\\', '/'
      if ($n.EndsWith('/')) { continue }
      if ($n -match '(^|/)testbau\.json$') { $bad += "Testbau-Datei im ZIP: $n" }
      if ($n -match '^resources/(app|game)/') {
        if ($n -like 'resources/app/*') { $appNames += $n.Substring(14) }
        $sr = New-Object IO.StreamReader($e.Open())
        try { if ($sr.ReadToEnd().Contains($testMarker)) { $bad += "Test-Marker im ZIP: $n" } } finally { $sr.Dispose() }
      }
    }
  } finally { $za.Dispose() }
  foreach ($w in $wantApp) { if ($appNames -cnotcontains $w) { $bad += "resources/app/$w fehlt im ZIP." } }
  foreach ($a in $appNames) { if ($wantApp -cnotcontains $a) { $bad += "Unerwartete Datei im ZIP: resources/app/$a" } }
  return [pscustomobject]@{ bad = $bad; appCount = $appNames.Count }
}
function Get-BlobSha([byte[]]$bytes) {
  $header = [Text.Encoding]::ASCII.GetBytes("blob $($bytes.Length)`0")
  $all = New-Object byte[] ($header.Length + $bytes.Length)
  [Array]::Copy($header, $all, $header.Length)
  [Array]::Copy($bytes, 0, $all, $header.Length, $bytes.Length)
  return -join ([Security.Cryptography.SHA1]::Create().ComputeHash($all) | ForEach-Object { $_.ToString('x2') })
}
function Get-BranchSha([string]$name, [string]$inRepo = $repo) {
  $r = Invoke-Gh GET "repos/$inRepo/git/ref/heads/$name" $null -AllowFail
  if ($r) { return $r.object.sha } else { return $null }
}
function Get-TagSha([string]$name) {
  $r = Invoke-Gh GET "repos/$repo/git/ref/tags/$name" $null -AllowFail
  if ($r) { return $r.object.sha } else { return $null }
}
function New-TagRef([string]$name, [string]$sha) {
  if (Get-TagSha $name) { throw "Tag $name existiert bereits." }
  Invoke-Gh POST "repos/$repo/git/refs" @{ ref = "refs/tags/$name"; sha = $sha } | Out-Null
  Write-Host "Tag $name gesetzt auf $($sha.Substring(0,7))."
}
# Textdatei aus dem Repository (Branch, Tag oder Commit) – $null, wenn es sie dort nicht gibt
function Get-RemoteText([string]$path, [string]$ref) {
  $r = Invoke-Gh GET "repos/$repo/contents/$($path)?ref=$ref" $null -AllowFail
  if (-not $r -or -not $r.content) { return $null }
  return [Text.Encoding]::UTF8.GetString([Convert]::FromBase64String(($r.content -replace '\s', '')))
}
function Get-LocalText([string]$dir, [string]$rel) {
  $p = Join-Path $dir ($rel -replace '/', '\')
  if (-not (Test-Path -LiteralPath $p -PathType Leaf)) { return $null }
  return [IO.File]::ReadAllText($p, [Text.Encoding]::UTF8)
}
# Oberste Versionsüberschrift in CHANGELOG.md: "## 0.5.1 (in Arbeit) – …" bzw. "## 0.5.1 (09.12.2026) – …"
function Get-ChangelogHead([string]$text) {
  if ($null -eq $text) { return $null }
  foreach ($line in ($text -split "`r?`n")) {
    if ($line -match '^## (\d+\.\d+(?:\.\d+)?)(\s.*)?$') {
      $ver = $matches[1]; $rest = "$($matches[2])"
      $date = if ($rest -match '^\s*\((\d{2}\.\d{2}\.\d{4})\)') { $matches[1] } else { $null }
      return [pscustomobject]@{ version = $ver; date = $date; line = $line }
    }
  }
  return $null
}
# Abschnitt einer Version aus CHANGELOG.md (Release-Notizen)
function Get-ChangelogSection([string]$text, [string]$version) {
  if ($null -eq $text) { return $null }
  $out = New-Object System.Collections.Generic.List[string]
  $in = $false
  foreach ($l in ($text -split "`r?`n")) {
    if ($l -match '^## ') {
      if ($in) { break }
      if ($l -match "^## $([regex]::Escape($version))(\s|$)") { $in = $true }
      continue
    }
    if ($in) { $out.Add($l) }
  }
  if (-not $in) { return $null }
  return (($out -join "`n").Trim())
}
function Get-ConfigVersion([string]$text) {
  if ($text -and $text -match "G\.VERSION\s*=\s*'([^']+)'") { return $matches[1] }
  return $null
}
function Get-PackageVersion([string]$text) {
  if (-not $text) { return $null }
  return ($text | ConvertFrom-Json).version
}
function ConvertTo-SemVer([string]$v) { if ($v -match '^\d+\.\d+$') { return "$v.0" } else { return $v } }
function ConvertTo-Ver([string]$v) { return [version](ConvertTo-SemVer $v) }

# ---------- Desktop-Hotfixes (seit 0.7 Etappe 0): Linie X.Y neben dem Arbeitsbranch ----------
# patch/X.Y.Z (nicht $devBranch, nicht Browser-Linie) wird vom neuesten VERÖFFENTLICHTEN Release der Linie X.Y abgezweigt,
# nie von main und nie vom Arbeitsbranch. Gebaut wird nur aus einem Hotfix-Ordner außerhalb des Projekts (-Source).
function Test-DesktopHotfixBranch([string]$b) { return ($b -match '^patch/\d+\.\d+\.\d+$' -and $b -ne $devBranch -and $b -notmatch $browserBranchPattern) }
$script:releaseCache = $null
function Get-DesktopReleases {
  if ($null -eq $script:releaseCache) { $script:releaseCache = @(@(Invoke-Gh GET "repos/$desktopRepo/releases?per_page=100" $null) | ForEach-Object { $_ }) }
  return $script:releaseCache
}
# Für alle freigegebene Desktop-Releases (kein Entwurf, keine Vorabversion) mit Versionsnummer
function Get-PublishedDesktop {
  return @(Get-DesktopReleases | Where-Object { -not $_.draft -and -not $_.prerelease -and $_.tag_name -match '^v\d+\.\d+(\.\d+)?$' } |
    ForEach-Object { [pscustomobject]@{ tag = $_.tag_name; ver = (ConvertTo-Ver $_.tag_name.Substring(1)) } })
}
# Basis eines Hotfix X.Y.Z: neuestes freigegebenes Release der Linie X.Y unter X.Y.Z (v0.6 → v0.6.1 → …)
function Get-HotfixBase([string]$hotVer) {
  $line = (($hotVer -split '\.')[0..1]) -join '.'
  $hv = ConvertTo-Ver $hotVer
  $c = @(Get-PublishedDesktop | Where-Object { ($_.tag -ceq "v$line" -or $_.tag -clike "v$line.*") -and $_.ver -lt $hv } | Sort-Object ver -Descending)
  if ($c.Count) { return $c[0].tag } else { return $null }
}
# Speicherformate wie der Updater sie liest (desktop/updater.js readBundledFormats): Spielstand + Gerätestand
function Get-SaveFormats([string]$migText, [string]$smText) {
  $s = if ($migText -match 'CURRENT_VERSION:\s*(\d{1,4})\s*,') { [int]$Matches[1] } else { $null }
  $g = if ($smText -match 'const GLOBAL_FORMAT = (\d{1,4});') { [int]$Matches[1] } else { $null }
  return [pscustomobject]@{ save = $s; global = $g; text = "$s/$g" }
}
# Ordner muss existieren und AUSSERHALB des Projekts liegen (Hotfix-Ordner, -FetchMain-Ziel)
function Resolve-OutsideFolder([string]$path, [bool]$mustExist) {
  $full = [IO.Path]::GetFullPath($ExecutionContext.SessionState.Path.GetUnresolvedProviderPathFromPSPath($path))
  if ($full.TrimEnd('\') -ieq ([IO.Path]::GetPathRoot($full)).TrimEnd('\')) { throw "Abgebrochen: '$path' ist eine Laufwerks-Wurzel – bitte einen eigenen Ordner angeben." }
  $t = $full.TrimEnd('\')
  # (8.3-Kurznamen sind auf C: abgeschaltet – geprüft 23.12.2026 mit dir /x; Junctions/Symlinks werden nicht aufgelöst)
  $rootFull = [IO.Path]::GetFullPath($root).TrimEnd('\')
  if ($t -ieq $rootFull -or $t.StartsWith($rootFull + '\', [StringComparison]::OrdinalIgnoreCase) -or $rootFull.StartsWith($t + '\', [StringComparison]::OrdinalIgnoreCase)) {
    throw "Abgebrochen: '$t' liegt im Projektordner (oder enthält ihn). Bitte einen Ordner AUSSERHALB von '$rootFull' angeben."
  }
  if ($mustExist -and -not (Test-Path -LiteralPath $t -PathType Container)) { throw "Abgebrochen: Ordner '$t' gibt es nicht." }
  return $t
}
# Alle Prüfungen eines Desktop-Hotfix X.Y.Z aus dem Ordner $dir (Branch-Commit $branchSha, $null = noch kein Branch).
# Ergebnis: Liste der Probleme (leer = ok). Schutz: nie Inhalt einer höheren Version (z. B. 0.7) in einem 0.6.Z-Release.
function Get-HotfixProblems([string]$dir, [string]$hotVer, [string]$branchSha) {
  $p = @()
  $line = (($hotVer -split '\.')[0..1]) -join '.'
  $hv = ConvertTo-Ver $hotVer
  $base = Get-HotfixBase $hotVer
  if (-not $base) { return @("Kein freigegebenes Desktop-Release der Linie $line unter $hotVer – ein Hotfix braucht ein veröffentlichtes v$line als Basis.") }
  $baseSha = Get-TagSha $base
  if (-not $baseSha) { return @("Tag $base fehlt, obwohl es das Release gibt – bitte auf GitHub prüfen.") }
  Write-Host "Hotfix $hotVer – Basis $base ($($baseSha.Substring(0,7))), Quelle '$dir'"
  # 1. Keine höhere Version in der Quelle (CHANGELOG-Überschriften, patchnotes.js, package.json, G.VERSION)
  $cl = Get-LocalText $dir 'CHANGELOG.md'
  if (-not $cl) { $p += "CHANGELOG.md fehlt in '$dir'." }
  else { foreach ($m in [regex]::Matches($cl, '(?m)^## (\d+\.\d+(?:\.\d+)?)\b')) { if ((ConvertTo-Ver $m.Groups[1].Value) -gt $hv) { $p += "CHANGELOG.md enthält '## $($m.Groups[1].Value)' – höher als der Hotfix $hotVer (0.7-Inhalt?)." } } }
  $pn = Get-LocalText $dir 'js/data/patchnotes.js'
  if ($pn) { foreach ($m in [regex]::Matches($pn, "version: '(\d+\.\d+(?:\.\d+)?)'")) { if ((ConvertTo-Ver $m.Groups[1].Value) -gt $hv) { $p += "js/data/patchnotes.js enthält Version $($m.Groups[1].Value) – höher als der Hotfix $hotVer." } } }
  $pkg = Get-PackageVersion (Get-LocalText $dir 'desktop/package.json')
  if (-not $pkg -or (ConvertTo-Ver $pkg) -gt $hv -or $pkg -notmatch "^$([regex]::Escape($line))\.\d+$") { $p += "desktop/package.json ist '$pkg' – erwartet $line.x bis $(ConvertTo-SemVer $hotVer)." }
  $cfg = Get-ConfigVersion (Get-LocalText $dir 'js/data/config.js')
  if (-not $cfg -or (ConvertTo-Ver $cfg) -gt $hv -or ($cfg -ne $line -and $cfg -notmatch "^$([regex]::Escape($line))\.\d+$")) { $p += "G.VERSION ist '$cfg' – erwartet $line bzw. $line.x bis $hotVer." }
  # 2. Formatregel (docs/technik.md Abschnitt 10): ein Hotfix ändert kein Speicherformat
  $fb = Get-SaveFormats (Get-RemoteText 'js/save/migrations.js' $baseSha) (Get-RemoteText 'js/save/saveManager.js' $baseSha)
  $fs = Get-SaveFormats (Get-LocalText $dir 'js/save/migrations.js') (Get-LocalText $dir 'js/save/saveManager.js')
  Write-Host "Speicherformat (Spielstand/Gerät): Basis $base $($fb.text), Hotfix $($fs.text)"
  if ($null -eq $fb.save -or $null -eq $fb.global -or $null -eq $fs.save -or $null -eq $fs.global) { $p += 'Speicherformat nicht lesbar (CURRENT_VERSION in js/save/migrations.js, GLOBAL_FORMAT in js/save/saveManager.js).' }
  elseif ($fs.save -ne $fb.save -or $fs.global -ne $fb.global) { $p += "Hotfix ändert das Speicherformat ($($fb.text) → $($fs.text)). Regel: Hotfixes nie mit Formatänderung – nur nach ausdrücklicher Freigabe und mit Abstimmung mit dem Arbeitsbranch (docs/technik.md Abschnitt 10, Formatregel)." }
  # 3. Abstammung: Branch enthält die Basis und keinen Commit des Arbeitsbranches nach der Basis
  if ($branchSha) {
    $c1 = Invoke-Gh GET "repos/$repo/compare/$($baseSha)...$($branchSha)" $null
    if ($c1.status -ne 'ahead' -and $c1.status -ne 'identical') { $p += "Branch stammt nicht von $base ab (Vergleich: $($c1.status), $($c1.behind_by) dahinter)." }
    else {
      Write-Host "Gegenüber $base geändert ($($c1.ahead_by) Commit(s)):"
      foreach ($f in $c1.files) { Write-Host ("  {0,-9} {1}" -f $f.status, $f.filename) }
    }
    $devSha = Get-BranchSha $devBranch
    if ($devSha) {
      $mb = (Invoke-Gh GET "repos/$repo/compare/$($devSha)...$($branchSha)" $null).merge_base_commit.sha
      $c2 = Invoke-Gh GET "repos/$repo/compare/$($mb)...$($baseSha)" $null
      if ($c2.status -ne 'ahead' -and $c2.status -ne 'identical') { $p += "Branch enthält Commits aus $devBranch (gemeinsamer Stand $($mb.Substring(0,7)) liegt nach $base) – nie Arbeitsstand in einen Hotfix." }
    }
  }
  return $p
}
# Gibt es schon ein freigegebenes Release mit höherer Nummer? Dann wäre /releases/latest (Updater, Download-Seite) danach rückwärts.
function Get-HigherPublished([string]$ver) {
  $v = ConvertTo-Ver $ver
  return @(Get-PublishedDesktop | Where-Object { $_.ver -gt $v } | ForEach-Object { $_.tag })
}

# Nie hochladen (gilt auch für -Files)
function Test-Skipped([string]$rel) {
  $parts = $rel.Split('/')
  if ($skipDirs -contains $parts[0] -or $skipFiles -contains $parts[-1] -or $skipFiles -contains $rel) { return $true }
  return ($parts.Length -gt 1 -and @($parts[0..($parts.Length - 2)] | Where-Object { $skipAnyDirs -contains $_ }).Count -gt 0)
}
# Online-Dateien eines Commits: Pfad → Blob-SHA/Größe
function Get-RemoteFiles([string]$commitSha) {
  $commit = Invoke-Gh GET "repos/$repo/git/commits/$commitSha" $null
  $files = @{}; $sizes = @{}
  (Invoke-Gh GET "repos/$repo/git/trees/$($commit.tree.sha)?recursive=1" $null).tree | Where-Object { $_.type -eq 'blob' } | ForEach-Object { $files[$_.path] = $_.sha; $sizes[$_.path] = $_.size }
  return [pscustomobject]@{ treeSha = $commit.tree.sha; files = $files; sizes = $sizes }
}
# Alle Dateien des Projektordners, die hochgeladen werden dürfen
function Get-FolderCandidates([string]$dir = $root) {
  Get-ChildItem -LiteralPath $dir -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring($dir.Length + 1) -replace '\\', '/'
    if (-not (Test-Skipped $rel)) { [pscustomobject]@{ rel = $rel; full = $_.FullName } }
  }
}
# Prüft die Quelle eines Uploads gegen die Branch-Version (Schutz: kein 0.6-Inhalt auf patch/0.5.x)
function Assert-SourceVersion([string]$dir, [string]$branchName, [bool]$wholeFolder, [bool]$sourceGiven) {
  $branchVer = $branchName.Substring(6)
  $head = Get-ChangelogHead (Get-LocalText $dir 'CHANGELOG.md')
  if (-not $head) { throw "Abgebrochen: In '$dir' fehlt CHANGELOG.md bzw. eine Versionsüberschrift (## X.Y …) – Version der Quelle nicht prüfbar." }
  if ($wholeFolder -and $head.version -ne $branchVer) {
    throw "Abgebrochen: Oberste Überschrift in CHANGELOG.md ist '$($head.line)' – passt nicht zu '$branchName' (erwartet ## $branchVer …). Falscher Branch oder `$devBranch nicht umgestellt?"
  }
  if ($branchName -match $browserBranchPattern) {
    $pkg = Get-PackageVersion (Get-LocalText $dir 'desktop/package.json')
    $hint = if ($sourceGiven) { '' } else { ' Für einen Browser-Hotfix die main-Fassung holen (publish.ps1 -FetchMain <Ordner>) und mit -Files … -Source <Ordner> hochladen.' }
    if ($head.version -notmatch $browserVersionPattern) { throw "Abgebrochen: Quelle '$dir' ist $($head.version) (CHANGELOG), '$branchName' ist die Browser-Linie $browserLine.x – kein neuer Inhalt in den Browser.$hint" }
    if (-not $pkg) { throw "Abgebrochen: In '$dir' fehlt desktop/package.json – Version der Quelle nicht prüfbar.$hint" }
    if ($pkg -notmatch $browserVersionPattern) { throw "Abgebrochen: Quelle '$dir' hat desktop/package.json $pkg, '$branchName' ist die Browser-Linie $browserLine.x.$hint" }
  }
  # Desktop-Hotfix patch/X.Y.Z: Quelle muss Linie X.Y sein und darf keine höhere Version (Arbeitsstand 0.7 …) enthalten
  if (Test-DesktopHotfixBranch $branchName) {
    $line = (($branchVer -split '\.')[0..1]) -join '.'
    $lineRx = "^$([regex]::Escape($line))(\.\d+)?$"
    $pkg = Get-PackageVersion (Get-LocalText $dir 'desktop/package.json')
    $hint = " Für einen Desktop-Hotfix den Stand holen (publish.ps1 -FetchMain <Ordner> -Tag v$line bzw. -Branch $branchName) und mit -Files … -Source <Ordner> hochladen."
    if ($head.version -notmatch $lineRx -or (ConvertTo-Ver $head.version) -gt (ConvertTo-Ver $branchVer)) { throw "Abgebrochen: Quelle '$dir' ist $($head.version) (CHANGELOG), '$branchName' ist ein Hotfix der Desktop-Linie $line – kein neuer Inhalt.$hint" }
    if (-not $pkg -or $pkg -notmatch "^$([regex]::Escape($line))\.\d+$") { throw "Abgebrochen: Quelle '$dir' hat desktop/package.json '$pkg', '$branchName' ist die Desktop-Linie $line.$hint" }
  }
}

$branchGiven = [bool]$Branch
if (-not $Branch) { $Branch = $devBranch }
# Listen aus „powershell -File“ kommen als ein Text mit Kommas an → aufteilen, Pfade vereinheitlichen
function Split-PathList([string[]]$list) {
  return @($list | ForEach-Object { "$_" -split ',' } | ForEach-Object { ($_.Trim() -replace '\\', '/').TrimStart('/') } | Where-Object { $_ })
}
$Files = Split-PathList $Files
$Delete = Split-PathList $Delete
# Nur saubere relative Pfade (sonst könnten z. B. „./Ausgaben/x“ oder „Ausgaben./x“ die Ausschlussliste umgehen)
foreach ($rel in @($Files) + @($Delete)) {
  if (-not $rel) { continue }
  if ($rel -match ':' -or @($rel.Split('/') | Where-Object { $_ -eq '' -or $_ -eq '.' -or $_ -eq '..' -or $_ -match '[. ]$' -or $_ -match '[*?\[\]]' }).Count) {
    throw "Abgebrochen: '$rel' ist kein sauberer relativer Pfad (ohne Laufwerk, ., .., //, Platzhalter, Punkt/Leerzeichen am Ende)."
  }
}
# Tag-Format: Desktop vX.Y / vX.Y.Z, Browser web-v0.5.Z
if ($Tag) {
  if ($Tag -notmatch '^(web-)?v\d+\.\d+(\.\d+)?$') { throw "Abgebrochen: Tag '$Tag' hat nicht die Form vX.Y, vX.Y.Z oder web-vX.Y.Z." }
  if (($Release -or $TagOnly) -and $Tag -notmatch $browserTagPattern) { throw "Abgebrochen: $($modes[0]) gehört zur Browser-Linie und verlangt einen Tag web-v$browserLine.Z (z. B. web-v$browserLine.2), nicht '$Tag'. Desktop-Versionen: -DesktopRelease -Tag vX.Y." }
  if ($DesktopRelease -and $Tag -match '^web-') { throw "Abgebrochen: -DesktopRelease verlangt einen Tag vX.Y bzw. vX.Y.Z ohne 'web-' (web-v… ist die Browser-Linie)." }
  # -FetchMain lädt jeden Tag (Browser web-v… / v0.0 … v0.5, Desktop v0.5.1, v0.6 …) – nur lesen, in einen leeren Ordner außerhalb des Projekts
}
if ($FetchMain -and $Branch -and $Branch -notmatch $patchPattern) { throw "Abgebrochen: -FetchMain -Branch lädt nur Patch-Branches (patch/X.Y[.Z]), nicht '$Branch' (main: ohne -Branch)." }
$tagVersion = ($Tag -replace '^web-v', '') -replace '^v', ''
# Nie online löschen (Spiel und Adresse hängen daran)
$protectedFiles = @('CNAME', 'index.html', 'manifest.webmanifest')

# ---------- Umzugsseite: alte Adresse → mimofantasy.de (nur nach Freigabe) ----------
# Lädt umzug/index.html (als index.html) und umzug/umzug.js in das ALTE Repository. Vorher wird geprüft, dass die neue
# Seite per HTTPS erreichbar ist und „MIMO“ im Titel trägt – niemand darf ins Leere geschickt werden.
# Eigene Variable $moveRepo: $repo bleibt immer "mimo".
if ($MovePage) {
  $moveRepo = $oldRepo
  $moveFiles = [ordered]@{ 'index.html' = 'umzug/index.html'; 'umzug.js' = 'umzug/umzug.js' }
  foreach ($src in $moveFiles.Values) { if (-not (Test-Path (Join-Path $root $src))) { throw "Datei fehlt: $src" } }
  # Windows PowerShell 5.1 nutzt sonst veraltete TLS-Versionen
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  try { [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]'Tls13' } catch { }
  try {
    $page = Invoke-WebRequest -UseBasicParsing -Uri $siteUrl -TimeoutSec 30
  } catch {
    throw "Abgebrochen: $siteUrl ist nicht erreichbar ($($_.Exception.Message)). Erst die neue Seite online bringen."
  }
  # Streng prüfen (Groß-/Kleinschreibung beachten): Titel des Spiels UND Spielskripte – eine README o. Ä. reicht nicht
  if ($page.StatusCode -ne 200 -or $page.Content -cnotmatch '<title>MIMO – ' -or $page.Content -notmatch 'js/main\.js') { throw "Abgebrochen: $siteUrl liefert nicht das Spiel MIMO." }
  try { $null = Invoke-WebRequest -UseBasicParsing -Uri ($siteUrl + 'js/save/transfer.js') -TimeoutSec 30 } catch { throw "Abgebrochen: $siteUrl liefert js/save/transfer.js nicht (Umzug würde scheitern)." }
  Write-Host "Neue Seite erreichbar: $siteUrl"
  $headSha = Get-BranchSha $liveBranch $moveRepo
  $headCommit = Invoke-Gh GET "repos/$moveRepo/git/commits/$headSha" $null
  $remoteTree = (Invoke-Gh GET "repos/$moveRepo/git/trees/$($headCommit.tree.sha)?recursive=1" $null).tree
  if ($remoteTree | Where-Object { $_.path -eq 'CNAME' }) { throw "Abgebrochen: $oldRepo hat eine CNAME-Datei – die Umzugsseite darf keine Custom Domain haben." }
  $entries = @()
  foreach ($dest in $moveFiles.Keys) {
    $bytes = [IO.File]::ReadAllBytes((Join-Path $root $moveFiles[$dest]))
    $online = $remoteTree | Where-Object { $_.path -eq $dest -and $_.type -eq 'blob' }
    $state = if (-not $online) { 'neu' } elseif ($online.sha -eq (Get-BlobSha $bytes)) { 'gleich' } else { 'geändert' }
    Write-Host "  $dest  <-  $($moveFiles[$dest])  ($state)"
    if (-not $DryRun) {
      $blob = Invoke-Gh POST "repos/$moveRepo/git/blobs" @{ content = [Convert]::ToBase64String($bytes); encoding = 'base64' }
      $entries += @{ path = $dest; mode = '100644'; type = 'blob'; sha = $blob.sha }
    }
  }
  if ($DryRun) { Write-Host "Probe gegen $moveRepo/$liveBranch – nichts hochgeladen."; return }
  if (-not $DryRun) {
    $tree = Invoke-Gh POST "repos/$moveRepo/git/trees" @{ base_tree = $headCommit.tree.sha; tree = $entries }
    $commit = Invoke-Gh POST "repos/$moveRepo/git/commits" @{ message = $Message; tree = $tree.sha; parents = @($headSha) }
    Invoke-Gh PATCH "repos/$moveRepo/git/refs/heads/$liveBranch" @{ sha = $commit.sha } | Out-Null
    Write-Host "Umzugsseite in $moveRepo veröffentlicht (Commit $($commit.sha.Substring(0,7))): index.html + umzug.js"
  }
  return
}

# ---------- Live-Stand holen: main bzw. Tag web-v… in einen eigenen Ordner (nur lesen) ----------
# Für Browser-Hotfixes: dort die main-Fassung ändern und mit -Files … -Source <Ordner> hochladen. Überschreibt nie etwas.
if ($FetchMain) {
  $ref = if ($Tag) { $Tag } elseif ($branchGiven) { $Branch } else { $liveBranch }
  $sha = if ($Tag) { Get-TagSha $Tag } else { Get-BranchSha $ref }
  if (-not $sha) { throw "Abgebrochen: '$ref' gibt es in $repo nicht." }
  $target = Resolve-OutsideFolder $FetchMain $false
  if (Test-Path -LiteralPath $target -PathType Leaf) { throw "Abgebrochen: '$target' ist eine Datei." }
  if ((Test-Path -LiteralPath $target) -and @(Get-ChildItem -LiteralPath $target -Force | Select-Object -First 1).Count) {
    throw "Abgebrochen: '$target' ist nicht leer – es wird nichts überschrieben. Einen neuen Ordnernamen angeben oder den Ordner selbst leeren."
  }
  $remoteFiles = Get-RemoteFiles $sha
  Write-Host "Würde $ref ($($sha.Substring(0,7)), $($remoteFiles.files.Count) Dateien) nach '$target' laden."
  if ($DryRun) { Write-Host 'Probe – nichts geladen.'; return }
  if (-not $DryRun) {
    [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
    $zip = Join-Path $tmp "fetch-$($sha.Substring(0,7)).zip"
    $token = Invoke-GhCli @('auth', 'token')
    Invoke-WebRequest -UseBasicParsing -Uri "https://api.github.com/repos/$repo/zipball/$sha" -Headers @{ Authorization = "Bearer $token"; 'User-Agent' = 'mimo-publish' } -OutFile $zip -TimeoutSec 120
    Add-Type -AssemblyName System.IO.Compression.FileSystem
    New-Item -ItemType Directory -Force $target | Out-Null
    $count = 0
    $archive = [IO.Compression.ZipFile]::OpenRead($zip)
    try {
      foreach ($e in $archive.Entries) {
        $parts = $e.FullName -split '/', 2   # oberster Ordner im Zip = <besitzer>-<repo>-<sha>
        if ($parts.Count -lt 2 -or -not $parts[1]) { continue }
        $rel = $parts[1]
        if ($rel -match '[:\\]' -or @($rel.Split('/') | Where-Object { $_ -eq '..' }).Count) { throw "Abgebrochen: unsicherer Pfad im Archiv: $rel" }
        $dest = Join-Path $target ($rel.TrimEnd('/') -replace '/', '\')
        if (-not [IO.Path]::GetFullPath($dest).StartsWith($target + '\', [StringComparison]::OrdinalIgnoreCase)) { throw "Abgebrochen: Pfad im Archiv führt aus dem Zielordner: $rel" }
        if ($rel.EndsWith('/')) { New-Item -ItemType Directory -Force $dest | Out-Null; continue }
        New-Item -ItemType Directory -Force (Split-Path $dest -Parent) | Out-Null
        [IO.Compression.ZipFileExtensions]::ExtractToFile($e, $dest, $false)
        $count++
      }
    } finally { $archive.Dispose(); Remove-Item -LiteralPath $zip -Force -ErrorAction SilentlyContinue }
    if ($count -ne $remoteFiles.files.Count) { Write-Host "Achtung: $count Dateien entpackt, online sind es $($remoteFiles.files.Count)." }
    $next = if ($ref -match '^v(\d+\.\d+)(\.\d+)?$' -and $ref -notmatch '^v0\.([0-4](\.\d+)?|5)$') { "Desktop-Hotfix: dort ändern, dann -Branch patch/$($Matches[1]).Z -Files … -Source '$target'; Tests, Probebau und -DesktopRelease mit -Source '$target'." }
            elseif (Test-DesktopHotfixBranch $ref) { "Desktop-Hotfix $($ref): dort weiterarbeiten, Upload mit -Branch $ref -Files … -Source '$target'." }
            else { "Browser-Hotfix: dort ändern, dann -Branch patch/$browserLine.Z -Files … -Source '$target'." }
    Write-Host "$ref ($($sha.Substring(0,7))) nach '$target' geladen: $count Dateien. $next"
  }
  return
}

# ---------- Tag ohne Merge (Browser-Linie: web-v0.5.Z auf den aktuellen Live-Stand) ----------
if ($TagOnly) {
  if (-not $Tag) { throw "Bitte -Tag web-v$browserLine.Z angeben." }
  $liveSha = Get-BranchSha $liveBranch
  $cfg = Get-ConfigVersion (Get-RemoteText 'js/data/config.js' $liveSha)
  if ($cfg -ne $tagVersion) { throw "Abgebrochen: G.VERSION auf $liveBranch ist '$cfg', Tag $Tag verlangt '$tagVersion'." }
  if (Get-TagSha $Tag) { throw "Tag $Tag existiert bereits." }
  if ($DryRun) { Write-Host "Probe: Tag $Tag würde auf $liveBranch ($($liveSha.Substring(0,7)), G.VERSION $cfg) gesetzt – nichts geändert."; return }
  if (-not $DryRun) { New-TagRef $Tag $liveSha }
  return
}

# ---------- Browser-Release: Hotfix-Branch patch/0.5.Z → main (nur nach ausdrücklicher Freigabe!) ----------
# -Branch ist Pflicht. Desktop-Versionen (patch/0.6 …) gehen nie nach main – dafür -DesktopRelease.
if ($Release) {
  if (-not $Tag) { throw "Für ein Release bitte -Tag web-v$browserLine.Z angeben." }
  if (-not $branchGiven) { throw "Abgebrochen: -Release verlangt -Branch patch/$browserLine.Z (Browser-Linie). Der Arbeitsbranch ($devBranch) geht nie ohne Angabe nach main; Desktop-Versionen: -DesktopRelease -Tag vX.Y." }
  $relBranch = $Branch
  if ($relBranch -notmatch $browserBranchPattern) { throw "Abgebrochen: Nach $liveBranch dürfen nur Browser-Hotfix-Branches patch/$browserLine.Z, nicht '$relBranch'. Die Browser-Version bleibt auf $browserLine.x – Desktop-Versionen: -DesktopRelease -Tag vX.Y." }
  if ($tagVersion -ne $relBranch.Substring(6)) { throw "Abgebrochen: Tag $Tag passt nicht zu $relBranch (erwartet web-v$($relBranch.Substring(6)))." }
  $devSha = Get-BranchSha $relBranch
  if (-not $devSha) { throw "Es gibt keinen Branch $relBranch." }
  if (Get-TagSha $Tag) { throw "Tag $Tag existiert bereits – nichts gemergt." }
  # Online-Inhalt des Branches prüfen (genau der Commit, der gemergt würde)
  $problems = @()
  $cfg = Get-ConfigVersion (Get-RemoteText 'js/data/config.js' $devSha)
  if ($cfg -ne $tagVersion) { $problems += "G.VERSION online auf $relBranch ist '$cfg', erwartet '$tagVersion' (erst Version erhöhen und hochladen)." }
  $head = Get-ChangelogHead (Get-RemoteText 'CHANGELOG.md' $devSha)
  if (-not $head) { $problems += "CHANGELOG.md online auf $relBranch fehlt oder hat keine Versionsüberschrift." }
  elseif ($head.version -notmatch $browserVersionPattern) { $problems += "CHANGELOG.md online auf $relBranch beginnt mit '$($head.line)' – kein $browserLine.x-Stand." }
  $pkgText = Get-RemoteText 'desktop/package.json' $devSha
  if ($pkgText) { $pkg = Get-PackageVersion $pkgText; if ($pkg -notmatch $browserVersionPattern) { $problems += "desktop/package.json online auf $relBranch ist $pkg – kein $browserLine.x-Stand." } }
  # Arbeitsbranch nach main (nur Ausnahme 0.5.1): erst Desktop, dann Browser – Desktop-Release v<Version> muss schon für alle freigegeben sein
  if ($relBranch -eq $devBranch) {
    $deskTag = "v$tagVersion"
    $deskRel = @(Invoke-Gh GET "repos/$desktopRepo/releases?per_page=100" $null) | ForEach-Object { $_ } | Where-Object { $_.tag_name -ceq $deskTag } | Select-Object -First 1
    if (-not $deskRel -or $deskRel.draft -or $deskRel.prerelease) { $problems += "$relBranch ist der Arbeitsbranch (Desktop-Linie). Nach main nur als Ausnahme $tagVersion und erst, wenn das Desktop-Release $deskTag für alle freigegeben ist (-DesktopRelease -Tag $deskTag, dann -Promote)." }
    elseif ((Get-TagSha $deskTag) -ne $devSha) { $problems += "$relBranch steht nicht mehr auf dem Commit des Desktop-Release $deskTag – nach dem Desktop-Release darf nichts Neues nach main." }
  }
  $cmp = Invoke-Gh GET "repos/$repo/compare/$($liveBranch)...$($devSha)" $null
  Write-Host "Release $Tag – $relBranch ($($devSha.Substring(0,7))) ist $($cmp.ahead_by) Commit(s) vor und $($cmp.behind_by) hinter $liveBranch. Würde nach $liveBranch gehen:"
  foreach ($f in $cmp.files) { Write-Host ("  {0,-9} {1}" -f $f.status, $f.filename) }
  if ($cmp.files.Count -ge 300) { Write-Host '  (GitHub zeigt höchstens 300 Dateien)' }
  Write-Host "Online geprüft: G.VERSION '$cfg', CHANGELOG '$(if ($head) { $head.line } else { '-' })', package.json '$(if ($pkgText) { $pkg } else { '-' })'"
  if ($problems.Count) { foreach ($p in $problems) { Write-Host "  NICHT OK: $p" } }
  if ($DryRun) {
    if ($problems.Count) { Write-Host "Probe – Release würde abgelehnt ($($problems.Count) Prüfung(en) nicht bestanden). Nichts gemergt, kein Tag gesetzt." }
    else { Write-Host 'Probe – alle Prüfungen bestanden. Nichts gemergt, kein Tag gesetzt.' }
    return
  }
  if ($problems.Count) { throw "Abgebrochen: $($problems.Count) Prüfung(en) nicht bestanden – nichts gemergt." }
  if (-not $DryRun) {
    $merge = Invoke-Gh POST "repos/$repo/merges" @{ base = $liveBranch; head = $devSha; commit_message = "Release $Tag ($relBranch)" }
    $liveSha = Get-BranchSha $liveBranch
    if ($merge) { Write-Host "$relBranch in main gemergt (Commit $($liveSha.Substring(0,7)))." } else { Write-Host "main enthielt $relBranch bereits." }
    New-TagRef $Tag $liveSha
    if ($relBranch -ne $devBranch) { Write-Host "Hotfix: Fix auch im Arbeitsstand haben und normal auf $devBranch hochladen." }
    Write-Host "GitHub Pages veröffentlicht die neue Version in 1–2 Minuten: $siteUrl"
  }
  return
}

# ---------- Desktop-Release: ZIP + SHA-256 als GitHub Release in mimo (fasst main nie an) ----------
if ($DesktopRelease) {
  if (-not $Tag) { throw 'Bitte -Tag vX.Y bzw. vX.Y.Z angeben.' }
  if ($repo -ne $desktopRepo -or $repo -ne 'maltebudach99-prog/mimo' -or $repo -eq $oldRepo) { throw "Abgebrochen: Desktop-Releases nur in maltebudach99-prog/mimo (Repository ist '$repo')." }
  $semver = ConvertTo-SemVer $tagVersion
  $mainSha = Get-BranchSha $liveBranch
  $existing = @(Invoke-Gh GET "repos/$repo/releases?per_page=100" $null) | ForEach-Object { $_ } | Where-Object { $_.tag_name -ceq $Tag } | Select-Object -First 1
  $tagSha = Get-TagSha $Tag
  # Bau-Ordner: Arbeitsbranch = dieser Projektordner; Desktop-Hotfix patch/X.Y.Z = NUR der Hotfix-Ordner außerhalb des Projekts (-Source)
  $relBranch = if ($Promote -or -not $branchGiven) { "patch/$tagVersion" } else { $Branch } # ohne -Branch aus dem Tag: v0.7 → patch/0.7, v0.6.1 → patch/0.6.1
  $isDeskHotfix = Test-DesktopHotfixBranch $relBranch
  $buildRoot = $root
  if ($isDeskHotfix) {
    if (-not $Source) { throw "Abgebrochen: $relBranch ist ein Desktop-Hotfix. Bauen und prüfen nur aus dem Hotfix-Ordner: -Source <Ordner> (holen mit publish.ps1 -FetchMain <Ordner> -Branch $relBranch). Dieser Projektordner ist $devBranch." }
    $buildRoot = Resolve-OutsideFolder $Source $true
  } elseif ($Source) { throw "Abgebrochen: -Source gilt bei -DesktopRelease nur für Desktop-Hotfix-Branches patch/X.Y.Z (nicht '$relBranch')." }
  # Gesperrte Klassen (seit 0.9, js/data/classes.js G.classRelease): solange dort ein false steht, kein Desktop-Release (auch kein Probebau)
  $classesFile = Join-Path $buildRoot 'js\data\classes.js'
  if (-not (Test-Path $classesFile)) { throw "Abgebrochen: js/data/classes.js fehlt in '$buildRoot' – Freigabe der Klassen nicht prüfbar." }
  $classesText = [IO.File]::ReadAllText($classesFile)
  if ($classesText -match 'classRelease') { # ältere Stände (0.8.Z) kennen G.classRelease nicht – dann nichts gesperrt
    $relLine = [IO.File]::ReadAllLines($classesFile) | Where-Object { $_ -match 'G\.classRelease\s*=\s*Object\.freeze\(\{[^{}]*\}\);' } | Select-Object -First 1
    if (-not $relLine) { throw 'Abgebrochen: G.classRelease in js/data/classes.js nicht einzeilig lesbar (erwartet: G.classRelease = Object.freeze({ ... });) – Freigabe der Klassen nicht prüfbar.' }
    if ($relLine -match ':\s*false') { throw "Abgebrochen: In js/data/classes.js ist eine Klasse noch nicht freigegeben ($($relLine.Trim())). Erst nach der Abnahme (0.9: P4) true setzen und die Klasse in G.classOrder aufnehmen." }
  }
  # Gesperrter Dungeon (seit 0.10, js/data/dungeon.js G.dungeonRelease): genauso wie bei den Klassen – kein Release, auch kein Probebau
  $dungeonFile = Join-Path $buildRoot 'js\data\dungeon.js'
  if (Test-Path $dungeonFile) { # ältere Stände (0.9.Z) haben keinen Dungeon – dann nichts gesperrt
    $dungeonText = [IO.File]::ReadAllText($dungeonFile)
    if ($dungeonText -match 'dungeonRelease') {
      $dgLine = [IO.File]::ReadAllLines($dungeonFile) | Where-Object { $_ -match 'G\.dungeonRelease\s*=\s*Object\.freeze\(\{[^{}]*\}\);' } | Select-Object -First 1
      if (-not $dgLine) { throw 'Abgebrochen: G.dungeonRelease in js/data/dungeon.js nicht einzeilig lesbar (erwartet: G.dungeonRelease = Object.freeze({ ... });) – Freigabe des Dungeons nicht prüfbar.' }
      if ($dgLine -match ':\s*false') { throw "Abgebrochen: In js/data/dungeon.js ist der Dungeon noch nicht freigegeben ($($dgLine.Trim())). Erst nach der Abnahme true setzen." }
    } elseif ($dungeonText -match 'dungeonData') { throw 'Abgebrochen: js/data/dungeon.js ohne G.dungeonRelease – Freigabe des Dungeons nicht prüfbar.' }
  }
  # Nie ein Release unter ein schon freigegebenes höheres stellen (/releases/latest = Updater und Download-Seite)
  $higher = Get-HigherPublished $tagVersion

  # ----- Freigeben: Vorabversion → für alle (Hinweis im Spiel + Download-Seite) -----
  if ($Promote) {
    if (-not $existing) { throw "Abgebrochen: Es gibt kein Release $Tag (erst publish.ps1 -DesktopRelease -Tag $Tag)." }
    if ($existing.draft) { throw "Abgebrochen: Release $Tag ist ein Entwurf – nicht von diesem Skript angelegt, bitte auf GitHub prüfen." }
    if (-not $existing.prerelease) { Write-Host "Release $Tag ist schon für alle freigegeben – nichts zu tun. $($existing.html_url)"; return }
    if ($relBranch -ne $devBranch -and -not $isDeskHotfix) { throw "Abgebrochen: $Tag gehört weder zum Arbeitsbranch ($devBranch) noch zu einem Desktop-Hotfix patch/X.Y.Z – so nicht freigeben." }
    $problems = @()
    if ($isDeskHotfix -and $tagSha) {
      # Hotfix-Ordner = genau der Stand des Tags (Rundlauf und build.files kommen von dort)
      $remoteT = (Get-RemoteFiles $tagSha).files
      $seenT = @{}; $diffT = 0
      foreach ($c in Get-FolderCandidates $buildRoot) { $seenT[$c.rel] = $true; if ($remoteT[$c.rel] -ne (Get-BlobSha ([IO.File]::ReadAllBytes($c.full)))) { $diffT++ } }
      foreach ($k in $remoteT.Keys) { if (-not $seenT[$k]) { $diffT++ } }
      if ($diffT) { $problems += "Hotfix-Ordner '$buildRoot' weicht in $diffT Datei(en) vom Stand des Tags $Tag ab – den richtigen Ordner angeben (oder neu holen: -FetchMain <Ordner> -Tag $Tag)." }
    }
    if ($higher.Count) { $problems += "Es gibt schon ein freigegebenes höheres Release ($($higher -join ', ')) – $Tag würde Updater und Download-Seite auf eine ältere Version zurückstellen. Eine höhere Nummer nehmen." }
    if ($isDeskHotfix) { $problems += @(Get-HotfixProblems $buildRoot $tagVersion $tagSha) }
    $names = @($existing.assets | ForEach-Object { $_.name })
    Write-Host "Release $Tag (Vorabversion), Anhänge: $($names -join ', ')"
    $zipName = $desktopAsset # fester Name (Direkt-Download auf download.html)
    $shaName = "$zipName.sha256.txt"
    if ($names -cnotcontains $zipName) { $problems += "Anhang $zipName fehlt." }
    if ($names -cnotcontains $shaName) { $problems += "Anhang $shaName fehlt." }
    $spielSha = "$spielAsset.sha256.txt"
    if ($names -cnotcontains $spielAsset) { $problems += "Anhang $spielAsset fehlt." }
    if ($names -cnotcontains $spielSha) { $problems += "Anhang $spielSha fehlt." }
    $extra = @($names | Where-Object { $_ -cne $zipName -and $_ -cne $shaName -and $_ -cne $spielAsset -and $_ -cne $spielSha })
    if ($extra.Count) { $problems += "Unerwartete Anhänge: $($extra -join ', ') (genau vier: ZIP, Prüfsumme, Spieldaten-Paket, signierte Prüfsumme)." }
    if ($names.Count -ne 4) { $problems += "Es müssen genau vier Anhänge sein, nicht $($names.Count)." }
    if (($names -ccontains $spielAsset) -and ($names -ccontains $spielSha)) {
      # Rundlauf mit dem Leser des Spiels gegen die hochgeladenen Dateien (Signatur, ZIP, Manifest, Einbau, Startprüfung)
      $dlS = Join-Path $tmp "promote-$Tag-spieldaten"
      if (Test-Path $dlS) { Remove-Item -LiteralPath $dlS -Recurse -Force }
      New-Item -ItemType Directory -Force $dlS | Out-Null
      Invoke-GhCli @('release', 'download', $Tag, '--repo', $desktopRepo, '--pattern', $spielAsset, '--pattern', $spielSha, '--dir', $dlS, '--clobber') | Out-Null
      try {
        $rt = Invoke-NodeJson 'Rundlauf Spieldaten-Paket' @((Join-Path $buildRoot 'desktop\updater.js'), '--pruefen', (Join-Path $dlS $spielAsset), (Join-Path $dlS $spielSha), (ConvertTo-SemVer $tagVersion), (Join-Path $buildRoot 'desktop\main.js'))
        Write-Host "Spieldaten-Paket: Version $($rt.version), minDesktop $($rt.minDesktop), Format $($rt.saveFormat)/$($rt.globalFormat), $($rt.files) Dateien – Signatur und Rundlauf ok"
        $spielZipAsset = $existing.assets | Where-Object { $_.name -ceq $spielAsset } | Select-Object -First 1
        if ($spielZipAsset -and $spielZipAsset.digest -and $spielZipAsset.digest -ne "sha256:$($rt.zipSha)") { $problems += "SHA-256 des Anhangs $spielAsset passt nicht zur signierten Prüfsumme." }
      } catch { $problems += "$_" }
    }
    if ($names -ccontains $shaName) {
      $dl = Join-Path $tmp "promote-$Tag"
      New-Item -ItemType Directory -Force $dl | Out-Null
      Invoke-GhCli @('release', 'download', $Tag, '--repo', $desktopRepo, '--pattern', $shaName, '--dir', $dl, '--clobber') | Out-Null
      $shaText = [IO.File]::ReadAllText((Join-Path $dl $shaName)).Trim()
      Write-Host "Prüfsumme: $shaText"
      $zipAsset = $existing.assets | Where-Object { $_.name -ceq $zipName } | Select-Object -First 1
      if ($shaText -notmatch "^[0-9a-f]{64}  $([regex]::Escape($zipName))$") { $problems += "$shaName hat nicht die Form '<sha256>  $zipName'." }
      elseif ($zipAsset -and $zipAsset.digest -and $zipAsset.digest -ne "sha256:$($shaText.Substring(0,64))") { $problems += "SHA-256 des Anhangs $zipName ($($zipAsset.digest)) passt nicht zu $shaName." }
      if ($zipAsset -and -not $zipAsset.digest) { Write-Host "  Hinweis: GitHub liefert für $zipName keinen SHA-256-Digest – nur die Form der Prüfsummendatei wurde geprüft." -ForegroundColor Yellow }
    }
    if ($names -ccontains $zipName) {
      # Hochgeladenes Desktop-ZIP noch einmal wie beim Bau prüfen (kein Testbau, kein Test-Marker, resources/app = files)
      $dlZ = Join-Path $tmp "promote-$Tag-zip"
      if (Test-Path $dlZ) { Remove-Item -LiteralPath $dlZ -Recurse -Force }
      New-Item -ItemType Directory -Force $dlZ | Out-Null
      Invoke-GhCli @('release', 'download', $Tag, '--repo', $desktopRepo, '--pattern', $zipName, '--dir', $dlZ, '--clobber') | Out-Null
      $pkgP = (Get-LocalText $buildRoot 'desktop/package.json') | ConvertFrom-Json
      $scanP = Test-DesktopZip (Join-Path $dlZ $zipName) @($pkgP.build.files)
      if ($scanP.bad.Count) { $problems += "Hochgeladenes $($zipName): $($scanP.bad -join '; ')" } else { Write-Host "$zipName geprüft: resources/app = $($scanP.appCount) Dateien, kein Testbau, kein Test-Marker." }
      Remove-Item -LiteralPath $dlZ -Recurse -Force
    }
    if (-not $tagSha) { $problems += "Tag $Tag fehlt." }
    elseif ($tagSha -eq $mainSha) { $problems += "Tag $Tag zeigt auf main – Desktop-Releases gehören auf den Arbeitsbranch." }
    elseif ($existing.target_commitish -match '^[0-9a-f]{40}$' -and $existing.target_commitish -ne $tagSha) { $problems += "Ziel-SHA des Release ($($existing.target_commitish.Substring(0,7))) ≠ Tag ($($tagSha.Substring(0,7)))." }
    if ($tagSha) { Write-Host "Tag $Tag → $($tagSha.Substring(0,7)) (main: $($mainSha.Substring(0,7)))" }
    if ($problems.Count) { foreach ($p in $problems) { Write-Host "  NICHT OK: $p" }; throw "Abgebrochen: $($problems.Count) Prüfung(en) nicht bestanden – nicht freigegeben." }
    if ($DryRun) { Write-Host "Probe – alle Prüfungen bestanden. $Tag würde für alle freigegeben (Hinweis im Spiel + Download-Seite). Nichts geändert."; return }
    if (-not $DryRun) {
      Invoke-GhCli @('release', 'edit', $Tag, '--repo', $desktopRepo, '--prerelease=false', '--latest') | Out-Null
      $check = Invoke-Gh GET "repos/$repo/releases/latest" $null -AllowFail
      if ($check -and $check.tag_name -ceq $Tag) { Write-Host "$Tag ist freigegeben und das neueste Release – Desktop-Spieler sehen den Hinweis auf die neue Version. $($existing.html_url)" }
      else { Write-Host "Achtung: $Tag freigegeben, aber /releases/latest zeigt '$($check.tag_name)'. Bitte auf GitHub prüfen." }
    }
    return
  }

  # ----- Vorabversion anlegen -----
  if ($relBranch -eq $liveBranch -or $relBranch -notmatch $patchPattern) { throw "Abgebrochen: Desktop-Releases nur von Patch-Branches (patch/X.Y[.Z]), nicht von '$relBranch'." }
  if ($relBranch -match $browserBranchPattern -and $relBranch -ne $devBranch) { throw "Abgebrochen: $relBranch ist die Browser-Linie (patch/$browserLine.Z → -Release), kein Desktop-Release." }
  if ($relBranch -ne $devBranch -and -not $isDeskHotfix) { throw "Abgebrochen: Desktop-Releases nur vom Arbeitsbranch ($devBranch) oder von einem Desktop-Hotfix patch/X.Y.Z, nicht von '$relBranch'." }
  if ($relBranch.Substring(6) -ne $tagVersion) { throw "Abgebrochen: Tag $Tag passt nicht zu $relBranch (erwartet v$($relBranch.Substring(6)))." }
  $branchSha = Get-BranchSha $relBranch
  if (-not $branchSha) { throw "Es gibt keinen Branch $relBranch." }
  if ($branchSha -eq $mainSha) { throw "Abgebrochen: $relBranch steht auf demselben Commit wie main – erst den Arbeitsstand hochladen." }
  $problems = @()       # Sicherheit/Bau: bricht immer ab
  $stateProblems = @()  # Release-Stand (Version, CHANGELOG, Online-Stand): im Probebau (-LocalBuild) nur Hinweis
  $resume = $false
  if ($existing) {
    if ($existing.draft) { $stateProblems += "Release $Tag existiert als Entwurf – bitte auf GitHub prüfen." }
    elseif (-not $existing.prerelease) { $stateProblems += "Release $Tag ist schon veröffentlicht – nie neu bauen, eine höhere Nummer nehmen." }
    elseif ($tagSha -ne $branchSha) { $stateProblems += "Vorabversion $Tag existiert, zeigt aber auf $(if ($tagSha) { $tagSha.Substring(0,7) } else { '-' }), nicht auf $relBranch ($($branchSha.Substring(0,7)))." }
    else { $resume = $true; Write-Host "Vorabversion $Tag existiert schon auf $($branchSha.Substring(0,7)) – Anhänge werden ersetzt (Wiederaufnahme)." }
  } elseif ($tagSha) { $stateProblems += "Tag $Tag existiert schon ohne Release (gh würde --target ignorieren) – bitte prüfen." }
  if ($higher.Count) { $stateProblems += "Es gibt schon ein freigegebenes höheres Release ($($higher -join ', ')) – $Tag käme nie bei den Spielern an und würde /releases/latest zurückstellen. Eine höhere Nummer nehmen." }
  # Desktop-Hotfix: Basis, Abstammung, keine höhere Version in der Quelle, Speicherformat unverändert – bricht immer ab (auch im Probebau)
  if ($isDeskHotfix) { $problems += @(Get-HotfixProblems $buildRoot $tagVersion $branchSha) }
  # Online-Stand des Branches = Bau-Ordner („nur online“ zählt auch als Abweichung)
  $remote = (Get-RemoteFiles $branchSha).files
  $diff = @()
  $seen = @{}
  foreach ($c in Get-FolderCandidates $buildRoot) {
    $seen[$c.rel] = $true
    if ($remote[$c.rel] -ne (Get-BlobSha ([IO.File]::ReadAllBytes($c.full)))) { $diff += $(if ($remote.ContainsKey($c.rel)) { "geändert:   $($c.rel)" } else { "neu:        $($c.rel)" }) }
  }
  foreach ($p in $remote.Keys) { if (-not $seen[$p]) { $diff += "nur online: $p" } }
  if ($diff.Count) {
    $stateProblems += "Online-Stand von $relBranch weicht vom lokalen Ordner ab ($($diff.Count) Datei(en)) – erst hochladen (publish.ps1 -Message ...)."
    $diff | Select-Object -First 10 | ForEach-Object { Write-Host "  $_" }
    if ($diff.Count -gt 10) { Write-Host "  … und $($diff.Count - 10) weitere" }
  }
  $cfg = Get-ConfigVersion (Get-LocalText $buildRoot 'js/data/config.js')
  if ($cfg -ne $tagVersion) { $stateProblems += "G.VERSION ist '$cfg', erwartet '$tagVersion'." }
  $changelog = Get-LocalText $buildRoot 'CHANGELOG.md'
  $head = Get-ChangelogHead $changelog
  if (-not $head -or $head.version -ne $tagVersion -or -not $head.date) { $stateProblems += "Oberste CHANGELOG-Überschrift ist '$(if ($head) { $head.line } else { '-' })', erwartet '## $tagVersion (TT.MM.JJJJ) …' (mit Datum, nicht in Arbeit)." }
  $pkgText = Get-LocalText $buildRoot 'desktop/package.json'
  $pkgJson = if ($pkgText) { $pkgText | ConvertFrom-Json } else { $null }
  if (-not $pkgJson) { $problems += 'desktop/package.json fehlt.' }
  else {
    if ($pkgJson.version -ne $semver) { $stateProblems += "desktop/package.json version ist '$($pkgJson.version)', erwartet '$semver'." }
    $hasBuilder = $pkgJson.devDependencies -and ($pkgJson.devDependencies.PSObject.Properties.Name -contains 'electron-builder')
    if (-not $hasBuilder) { $problems += 'electron-builder fehlt in desktop/package.json (devDependencies).' }
    # Smart App Control (0.5.1 Etappe B): ohne Code-Signatur läuft nur die unveränderte electron.exe – nie Programmdatei bearbeiten
    $b = $pkgJson.build
    if (-not $b -or $b.asar -ne $false) { $problems += 'desktop/package.json build.asar muss false sein (sonst wird MIMO.exe verändert → Smart App Control blockiert).' }
    if (-not $b -or -not $b.win -or $b.win.signAndEditExecutable -ne $false) { $problems += 'desktop/package.json build.win.signAndEditExecutable muss false sein (Smart App Control).' }
    if (-not $b -or -not $b.win -or $b.win.target -ne 'zip') { $problems += "desktop/package.json build.win.target muss 'zip' sein." }
    if ($b -and ($b.appId -cne 'de.mimofantasy.mimo' -or $b.productName -cne 'MIMO' -or $pkgJson.productName -cne 'MIMO')) { $problems += 'appId/productName in desktop/package.json verändert (NIE ÄNDERN: de.mimofantasy.mimo / MIMO – sonst neuer Spielstand-Ordner).' }
  }
  # Update-Paket (Etappe A Teil 2b): Schlüssel, Test-Marker, Testbau-Datei, allowScripts, minDesktop – bricht immer ab
  $keyRel = [IO.Path]::GetFullPath($signKeyFile)
  if (-not (Test-Path -LiteralPath $signKeyFile)) { $problems += "Privater Update-Schlüssel fehlt ($signKeyFile) – von der USB-Sicherung zurückkopieren. Ohne ihn nur ein volles ZIP-Release mit neuem Schlüssel (docs/technik.md Abschnitt 10)." }
  elseif (@(@($root, $buildRoot) | Where-Object { $keyRel.StartsWith([IO.Path]::GetFullPath($_).TrimEnd('\') + '\', [StringComparison]::OrdinalIgnoreCase) }).Count) { $problems += 'Privater Update-Schlüssel liegt im Projektordner bzw. Hotfix-Ordner – nie dort ablegen.' }
  else {
    try { $kc = Invoke-NodeJson 'Schlüsselprüfung' @((Join-Path $buildRoot 'desktop\spieldaten-paket.js'), 'schluessel', $signKeyFile, (Join-Path $buildRoot 'desktop\main.js')); Write-Host "Update-Schlüssel passt zu main.js ($($kc.publicKey))" }
    catch { $problems += "$_" }
  }
  foreach ($f in @(Get-ChildItem -LiteralPath (Join-Path $buildRoot 'desktop') -File | Where-Object { $_.Extension -in '.js', '.json' })) {
    if ($f.Name -ieq 'testbau.json') { $problems += 'desktop/testbau.json liegt im Projekt – Testbau-Dateien nie ins Projekt.' }
    elseif ([IO.File]::ReadAllText($f.FullName).Contains($testMarker)) { $problems += "Test-Marker in desktop/$($f.Name)." }
  }
  if ($pkgJson) {
    $as = $pkgJson.allowScripts
    if (-not $as -or -not ($as.PSObject.Properties.Name -contains 'electron-winstaller') -or $as.'electron-winstaller' -ne $false) { $problems += 'desktop/package.json: allowScripts {"electron-winstaller": false} fehlt (Beschluss turm.md Teil C 13).' }
    if (-not $pkgJson.build.files -or @($pkgJson.build.files) -contains 'testbau.json') { $problems += 'desktop/package.json build.files fehlt oder enthält testbau.json.' }
  }
  $minDesk = if ((Get-LocalText $buildRoot 'js/data/config.js') -match "G\.MIN_DESKTOP = '(\d+\.\d+\.\d+)';") { $Matches[1] } else { $null }
  if (-not $minDesk) { $problems += "G.MIN_DESKTOP = 'X.Y.Z' fehlt in js/data/config.js." }
  elseif ([version]$minDesk -gt [version]$semver) { $problems += "G.MIN_DESKTOP $minDesk ist höher als die Version $semver." }
  else { Write-Host "Spieldaten-Paket: minDesktop $minDesk" }
  $notes = Get-ChangelogSection $changelog $tagVersion
  if ($null -eq $notes) { $stateProblems += "Kein Abschnitt '## $tagVersion' in CHANGELOG.md für die Release-Notizen." }
  elseif (-not $notes) { $stateProblems += "Abschnitt '## $tagVersion' in CHANGELOG.md ist leer – keine Release-Notizen." }
  Write-Host "Desktop-Release $Tag – Branch $relBranch ($($branchSha.Substring(0,7)), main $($mainSha.Substring(0,7))), Repository $repo, Version $semver"
  Write-Host "Geprüft: G.VERSION '$cfg', CHANGELOG '$(if ($head) { $head.line } else { '-' })', package.json '$(if ($pkgJson) { $pkgJson.version } else { '-' })'"
  $distDir = Join-Path $buildRoot 'desktop\dist'
  $zipName = "MIMO-$semver-windows.zip"
  $zip = Join-Path $distDir $zipName
  $shaFile = "$zip.sha256.txt"
  if (Test-Path $zip) { Write-Host "Schon gebaut (desktop/dist): $zipName – wird beim Bau ersetzt." }
  if ($notes) { Write-Host '--- Release-Notizen (aus CHANGELOG.md) ---'; Write-Host $notes; Write-Host '---' }
  if ($LocalBuild) { foreach ($p in $stateProblems) { Write-Host "  Hinweis (Probebau, für ein echtes Release nötig): $p" -ForegroundColor Yellow } }
  else { $problems += $stateProblems }
  if ($problems.Count) {
    foreach ($p in $problems) { Write-Host "  NICHT OK: $p" }
    throw "Abgebrochen: $($problems.Count) Prüfung(en) nicht bestanden – nichts gebaut, nichts veröffentlicht."
  }
  if ($DryRun -and -not $LocalBuild) { Write-Host "Probe – alle Prüfungen bestanden. Würde bauen (npm ci, electron-builder ZIP, Prüfsumme, Spieldaten-Paket signieren + Rundlauf) und $Tag mit den Anhängen $desktopAsset, $desktopAsset.sha256.txt, $spielAsset, $spielAsset.sha256.txt als Vorabversion auf $($branchSha.Substring(0,7)) anlegen. Nichts gebaut, nichts veröffentlicht."; return }

  # Bauen (ohne -DryRun bzw. im Probebau -LocalBuild)
  if (-not $DryRun -or $LocalBuild) {
    $desktopDir = Join-Path $buildRoot 'desktop'
    # npm ci und electron-builder dürfen package.json und Lockfile nicht verändern (npm 11 schreibt z. B. bei install-scripts)
    $guard = @('package.json', 'package-lock.json') | ForEach-Object { $f = Join-Path $desktopDir $_; @{ name = $_; path = $f; hash = (Get-FileHash -LiteralPath $f -Algorithm SHA256).Hash } }
    # Alte Build-Ausgaben in desktop/dist entfernen – nie ein veraltetes ZIP hochladen
    if (Test-Path $distDir) { Get-ChildItem $distDir -File | Where-Object { $_.Name -match '\.(zip|exe|blockmap)$' -or $_.Name -like '*.sha256.txt' -or $_.Name -eq 'latest.yml' } | Remove-Item -Force }
    Push-Location $desktopDir
    try {
      Invoke-Native 'npm' @('ci')
      # Electron lädt die Programmdatei nicht mehr per postinstall – für den Hash-Vergleich nachholen
      if (-not (Test-Path 'node_modules\electron\dist\electron.exe')) { Invoke-Native 'node' @('node_modules\electron\install.js') }
      $builderArgs = @('--no-install', 'electron-builder', '--win', 'zip', '--publish', 'never')
      if ($LocalBuild) { $builderArgs += "-c.extraMetadata.version=$semver" } # Probebau: Version wie das Release, package.json bleibt unverändert
      Invoke-Native 'npx' $builderArgs
    } finally { Pop-Location }
    foreach ($g in $guard) { if ((Get-FileHash -LiteralPath $g.path -Algorithm SHA256).Hash -ne $g.hash) { throw "Abgebrochen: desktop/$($g.name) wurde durch npm ci/electron-builder verändert – bitte prüfen (nichts veröffentlicht)." } }
    Write-Host 'desktop/package.json und package-lock.json nach npm ci unverändert.'
    if (-not (Test-Path -LiteralPath $zip)) { throw "Abgebrochen: $zipName fehlt nach dem Bau (artifactName MIMO-${version}-windows.${ext})." }
    # Programmdatei muss die unveränderte electron.exe sein (Smart App Control lässt nur sie laufen)
    $origExe = Join-Path $desktopDir 'node_modules\electron\dist\electron.exe'
    $builtExe = Join-Path $distDir 'win-unpacked\MIMO.exe'
    if (-not (Test-Path -LiteralPath $origExe)) { throw 'Abgebrochen: electron.exe fehlt (node_modules\electron\dist) – Vergleich nicht möglich. Nichts veröffentlicht.' }
    if (-not (Test-Path -LiteralPath $builtExe)) { throw 'Abgebrochen: MIMO.exe fehlt nach dem Bau (dist\win-unpacked). Nichts veröffentlicht.' }
    $hOrig = (Get-FileHash -LiteralPath $origExe -Algorithm SHA256).Hash
    $hBuilt = (Get-FileHash -LiteralPath $builtExe -Algorithm SHA256).Hash
    Write-Host "electron.exe $hOrig / MIMO.exe $hBuilt / geprüft $electronExeSha256"
    if ($hOrig -ne $electronExeSha256) { throw 'Abgebrochen: Neue Electron-Version – erst mit eingeschaltetem Smart App Control testen, dann Konstante anpassen ($electronExeSha256 in publish.ps1, docs/technik.md Abschnitt 10). Nichts veröffentlicht.' }
    if ($hOrig -ne $hBuilt) { throw 'Abgebrochen: MIMO.exe ist nicht die unveränderte electron.exe – Smart App Control würde sie blockieren. Nichts veröffentlicht.' }
    # Inhalt direkt im ZIP prüfen: resources/app = genau package.json files, keine Testbau-Datei, kein Test-Marker in app/game
    $scan = Test-DesktopZip $zip @($pkgJson.build.files)
    if ($scan.bad.Count) { foreach ($x in $scan.bad) { Write-Host "  NICHT OK: $x" }; throw 'Abgebrochen: Bau enthält Testbau-Dateien oder unerwartete Programmdateien – nichts veröffentlicht.' }
    Write-Host "ZIP-Inhalt: resources/app = $($scan.appCount) Dateien wie package.json 'files', kein Testbau, kein Test-Marker."
    # Spieldaten-Paket: bauen + signieren, dann Rundlauf mit dem Leser aus dem Bau (resources/app/updater.js + main.js-Schlüssel)
    $spielDir = Join-Path $tmp "spieldaten-$Tag"
    if (Test-Path $spielDir) { Remove-Item -LiteralPath $spielDir -Recurse -Force }
    $sp = Invoke-NodeJson 'Bau des Spieldaten-Pakets' @((Join-Path $desktopDir 'spieldaten-paket.js'), 'bauen', $buildRoot, $Tag, $signKeyFile, $spielDir, $semver)
    $builtApp = Join-Path $distDir 'win-unpacked\resources\app'
    $rt = Invoke-NodeJson 'Rundlauf Spieldaten-Paket' @((Join-Path $builtApp 'updater.js'), '--pruefen', $sp.zip, $sp.sha, $semver, (Join-Path $builtApp 'main.js'))
    $cmpG = Invoke-NodeJson 'Vergleich Spieldaten-Paket ↔ resources/game' @((Join-Path $desktopDir 'spieldaten-paket.js'), 'vergleichen', $sp.zip, (Join-Path $distDir 'win-unpacked\resources\game'))
    Write-Host "Spieldaten-Paket: $spielAsset $([math]::Round($sp.zipBytes / 1MB, 1)) MB, Version $($rt.version), minDesktop $($rt.minDesktop), Format $($rt.saveFormat)/$($rt.globalFormat), $($rt.files) Dateien = resources/game ($($cmpG.files)); Signatur + Rundlauf ok"
    $zipHash = (Get-FileHash -LiteralPath $zip -Algorithm SHA256).Hash.ToLowerInvariant()
    [IO.File]::WriteAllText($shaFile, "$zipHash  $zipName`n", (New-Object Text.UTF8Encoding $false))
    Write-Host "SHA-256 ${zipName}: $zipHash ($([math]::Round((Get-Item $zip).Length / 1MB, 1)) MB)"
    # Anhänge mit festem Namen (gh nimmt den Dateinamen): Kopie in einen leeren Ordner unter $tmp, Prüfsumme auf den festen Namen
    $upDir = Join-Path $tmp "upload-$Tag"
    if (Test-Path $upDir) { Remove-Item -LiteralPath $upDir -Recurse -Force }
    New-Item -ItemType Directory -Force $upDir | Out-Null
    $upZip = Join-Path $upDir $desktopAsset
    Copy-Item -LiteralPath $zip -Destination $upZip
    if ((Get-FileHash -LiteralPath $upZip -Algorithm SHA256).Hash.ToLowerInvariant() -ne $zipHash) { throw 'Abgebrochen: Kopie des ZIPs weicht ab – nichts veröffentlicht.' }
    $upSha = "$upZip.sha256.txt"
    [IO.File]::WriteAllText($upSha, "$zipHash  $desktopAsset`n", (New-Object Text.UTF8Encoding $false))
    Copy-Item -LiteralPath $sp.zip -Destination (Join-Path $upDir $spielAsset)
    Copy-Item -LiteralPath $sp.sha -Destination (Join-Path $upDir "$spielAsset.sha256.txt")
    Write-Host "Anhänge: $desktopAsset + $desktopAsset.sha256.txt (fester Name für den Direkt-Download), $spielAsset + $spielAsset.sha256.txt (Update der Spieldateien)"
    $assets = @($upZip, $upSha, (Join-Path $upDir $spielAsset), (Join-Path $upDir "$spielAsset.sha256.txt"))
    $notesFile = Join-Path $tmp "notes-$Tag.md"
    [IO.File]::WriteAllText($notesFile, $notes, (New-Object Text.UTF8Encoding $false))
  }
  if ($LocalBuild) {
    Write-Host "Probebau fertig – NICHTS veröffentlicht (kein Release, kein Tag, kein Upload). Dateien: $upDir"
    Write-Host 'Nicht weitergeben: das Spieldaten-Paket ist mit dem echten Schlüssel signiert. Nach dem Test löschen.'
    return
  }
  # Veröffentlichen als Vorabversion (nur ohne -DryRun; nur Releases/Tags, nie refs/heads)
  if (-not $DryRun) {
    if ((Get-BranchSha $relBranch) -ne $branchSha) { throw "Abgebrochen: $relBranch hat sich während des Baus geändert – nichts veröffentlicht." }
    if ($repo -ne 'maltebudach99-prog/mimo' -or $repo -eq $oldRepo -or $branchSha -eq $mainSha) { throw 'Abgebrochen: Sicherheitsprüfung vor dem Veröffentlichen fehlgeschlagen.' }
    if ($resume) {
      Invoke-GhCli (@('release', 'upload', $Tag) + $assets + @('--repo', $desktopRepo, '--clobber')) | Out-Null
    } else {
      Invoke-GhCli (@('release', 'create', $Tag) + $assets + @('--repo', $desktopRepo, '--target', $branchSha, '--title', "MIMO $tagVersion", '--notes-file', $notesFile, '--prerelease')) | Out-Null
    }
    $made = @(Invoke-Gh GET "repos/$repo/releases?per_page=100" $null) | ForEach-Object { $_ } | Where-Object { $_.tag_name -ceq $Tag } | Select-Object -First 1
    $madeTag = Get-TagSha $Tag
    if (-not $made -or -not $made.prerelease -or $madeTag -ne $branchSha) { Write-Host "Achtung: Release $Tag bitte auf GitHub prüfen (Vorabversion/Tag stimmen nicht wie erwartet)." }
    Write-Host "Vorabversion $Tag angelegt ($($branchSha.Substring(0,7))): $($made.html_url)"
    $srcHint = if ($isDeskHotfix) { " -Source '$buildRoot'" } else { '' }
    Write-Host "Hinweis im Spiel und Download-Seite sehen sie noch nicht. ZIP von der Release-Seite laden, entpacken, kurz spielen – dann: publish.ps1 -DesktopRelease -Tag $Tag -Promote$srcHint"
    if ($isDeskHotfix) { Write-Host "Hotfix: den Fix samt Patchnotes auch in $devBranch übernehmen (normaler Upload aus dem Projektordner)." -ForegroundColor Yellow }
  }
  return
}

# ---------- Hochladen auf einen Branch (Standard: $devBranch) ----------
if ($Branch -eq $liveBranch -and -not $DryRun) {
  throw "Abgebrochen: '$liveBranch' ist der Live-Branch. Änderungen gehen nur über -Release (nach Freigabe)."
}
# Schutz vor Tippfehlern/zerlegten Argumenten (z. B. typografische Anführungszeichen in -Message):
# hochgeladen wird nur auf Patch-Branches "patch/X.Y" bzw. "patch/X.Y.Z"
if ($Branch -notmatch $patchPattern -and -not ($DryRun -and $Branch -eq $liveBranch -and -not $Files.Count -and -not $Delete.Count)) {
  throw "Abgebrochen: '$Branch' ist kein Patch-Branch (erwartet z. B. 'patch/0.6'). Tipp: In -Message keine typografischen Anführungszeichen verwenden."
}
# Hotfix-Branch (patch/X.Y.Z, aber nicht der Arbeitsbranch) liegt auf dem Live-Stand: nur gezielte Dateien
$isHotfix = $Branch -match '^patch/\d+\.\d+\.\d+$' -and $Branch -ne $devBranch
if ($isHotfix -and -not $Files.Count -and -not $Delete.Count) {
  throw "Abgebrochen: '$Branch' ist ein Hotfix-Branch. Bitte -Files (und/oder -Delete) angeben – sonst ginge der ganze Arbeitsstand von $devBranch hoch."
}
if ($isHotfix -and -not $Files.Count) {
  throw "Abgebrochen: Auf dem Hotfix-Branch '$Branch' -Delete nur zusammen mit -Files (sonst ginge der ganze Ordner mit hoch)."
}
if ((Test-DesktopHotfixBranch $Branch) -and -not $Source) { throw "Abgebrochen: '$Branch' ist ein Desktop-Hotfix – Upload nur aus dem Hotfix-Ordner: -Files … -Source <Ordner> (holen mit -FetchMain <Ordner> -Tag v… bzw. -Branch $Branch)." }
$srcRoot = if (Test-DesktopHotfixBranch $Branch) { Resolve-OutsideFolder $Source $true } elseif ($Source) { (Resolve-Path $Source).Path.TrimEnd('\') } else { $root }
# Versionsschutz der Quelle (vor jedem Netzzugriff): ganzer Ordner ↔ Branch-Version; patch/0.5.* nur aus einer 0.5.x-Quelle
if ($Branch -match $patchPattern) { Assert-SourceVersion $srcRoot $Branch (-not $Files.Count) ([bool]$Source) }
$headSha = Get-BranchSha $Branch
$createBranch = $false
if (-not $headSha) {
  # Neuer Branch wird erst direkt vor dem Commit angelegt (bei Fehlern in -Files/-Delete bleibt kein leerer Branch zurück).
  # Abzweig je Linie: Browser-Hotfix patch/0.5.Z ← main; Arbeitsbranch ← $devBase; Desktop-Hotfix patch/X.Y.Z ← neuestes freigegebenes vX.Y[.Z']
  if ($Branch -match $browserBranchPattern) { $baseRef = $liveBranch; $headSha = Get-BranchSha $liveBranch }
  elseif ($Branch -eq $devBranch) {
    $baseRef = $devBase; $headSha = Get-BranchSha $devBase
    if (-not $headSha) { throw "Abgebrochen: Basis $devBase für den neuen Arbeitsbranch $devBranch gibt es nicht (`$devBase in publish.ps1 prüfen)." }
  } elseif (Test-DesktopHotfixBranch $Branch) {
    $baseRef = Get-HotfixBase $Branch.Substring(6)
    if (-not $baseRef) { throw "Abgebrochen: Für $Branch gibt es kein freigegebenes Desktop-Release der Linie als Basis." }
    $headSha = Get-TagSha $baseRef
  } else { throw "Abgebrochen: Neue Branches nur für die Browser-Linie (patch/$browserLine.Z), den Arbeitsbranch ($devBranch) oder Desktop-Hotfixes (patch/X.Y.Z) – nicht '$Branch'." }
  $createBranch = $true
  Write-Host "Branch $Branch existiert noch nicht – Vergleich gegen $baseRef ($($headSha.Substring(0,7))), wird beim Hochladen von dort angelegt."
}
# Desktop-Hotfix: vor jedem Upload Quelle prüfen (keine höhere Version, Speicherformat = Basis, Branch stammt von der Basis ab)
if (Test-DesktopHotfixBranch $Branch) {
  $hp = @(Get-HotfixProblems $srcRoot $Branch.Substring(6) $(if ($createBranch) { $null } else { $headSha }))
  if ($hp.Count) { foreach ($x in $hp) { Write-Host "  NICHT OK: $x" }; throw "Abgebrochen: $($hp.Count) Hotfix-Prüfung(en) nicht bestanden – nichts hochgeladen." }
}
$remoteInfo = Get-RemoteFiles $headSha
$remote = $remoteInfo.files
$remoteSize = $remoteInfo.sizes

$entries = @()
$local = @{}
if ($Files.Count) {
  $candidates = foreach ($rel in $Files) {
    if ($rel -match '(^|/)\.\.(/|$)') { throw "Abgebrochen: '$rel' – Pfade mit .. sind nicht erlaubt." }
    if (Test-Skipped $rel) { throw "Abgebrochen: '$rel' liegt in einem Ordner/einer Datei, die nie hochgeladen wird." }
    $full = Join-Path $srcRoot ($rel -replace '/', '\')
    if (-not (Test-Path -LiteralPath $full -PathType Leaf)) { throw "Abgebrochen: Datei fehlt: $full" }
    [pscustomobject]@{ rel = $rel; full = $full }
  }
} else {
  $candidates = Get-FolderCandidates
}
foreach ($c in $candidates) {
  $rel = $c.rel
  $local[$rel] = $true
  $bytes = [IO.File]::ReadAllBytes($c.full)
  if ($remote[$rel] -eq (Get-BlobSha $bytes)) { if ($Files.Count) { Write-Host "  gleich:   $rel (schon so online)" }; continue }
  $label = if ($remote.ContainsKey($rel)) { 'geändert:' } else { 'neu:     ' }
  $size = if ($Files.Count -and $remote.ContainsKey($rel)) { " ($($remoteSize[$rel]) -> $($bytes.Length) Bytes)" } else { '' }
  Write-Host "  $label $rel$size"
  if (-not $DryRun) {
    $blob = Invoke-Gh POST "repos/$repo/git/blobs" @{ content = [Convert]::ToBase64String($bytes); encoding = 'base64' }
    $entries += @{ path = $rel; mode = '100644'; type = 'blob'; sha = $blob.sha }
  }
}
# Online löschen: nur Dateien, die online liegen, in der Quelle fehlen (sonst kämen sie beim nächsten Upload zurück) und nicht geschützt sind
foreach ($rel in $Delete) {
  if ($protectedFiles -contains $rel) { throw "Abgebrochen: '$rel' ist geschützt und wird nie online gelöscht." }
  if ($Files -contains $rel) { throw "Abgebrochen: '$rel' steht in -Files und -Delete." }
  if (-not ($remote.Keys -ccontains $rel)) { throw "Abgebrochen: '$rel' gibt es online auf '$Branch' nicht (Tippfehler? Groß-/Kleinschreibung?)." }
  if (Test-Path -LiteralPath (Join-Path $srcRoot ($rel -replace '/', '\'))) { throw "Abgebrochen: '$rel' existiert in '$srcRoot' noch – erst dort löschen, sonst lädt der nächste Upload sie wieder hoch." }
  Write-Host "  löschen:  $rel"
  if (-not $DryRun) { $entries += @{ path = $rel; mode = '100644'; type = 'blob'; sha = $null } }
}
if (-not $Files.Count) { foreach ($p in $remote.Keys) { if (-not $local[$p] -and $Delete -notcontains $p) { Write-Host "  nur online: $p (wird nicht gelöscht; löschen mit -Delete)" } } }
if ($DryRun) { Write-Host "Probe gegen '$Branch' – nichts hochgeladen, nichts gelöscht."; return }
if ($entries.Count -eq 0) { Write-Host "Branch '$Branch' ist bereits aktuell."; return }
if (-not $DryRun) {
  if ($createBranch) {
    Invoke-Gh POST "repos/$repo/git/refs" @{ ref = "refs/heads/$Branch"; sha = $headSha } | Out-Null
    Write-Host "Branch $Branch neu angelegt (von $baseRef, $($headSha.Substring(0,7)))."
  }
  $tree = Invoke-Gh POST "repos/$repo/git/trees" @{ base_tree = $remoteInfo.treeSha; tree = $entries }
  $commit = Invoke-Gh POST "repos/$repo/git/commits" @{ message = $Message; tree = $tree.sha; parents = @($headSha) }
  Invoke-Gh PATCH "repos/$repo/git/refs/heads/$Branch" @{ sha = $commit.sha } | Out-Null
  Write-Host "Auf '$Branch' hochgeladen: $($entries.Count) Datei(en), Commit $($commit.sha.Substring(0,7)). Die Live-Version ist unverändert."
}
