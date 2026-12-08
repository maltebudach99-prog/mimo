# Arbeitet mit dem GitHub-Repository – ohne Git, nur mit der GitHub CLI (gh).
#
# Release-Regeln (siehe CLAUDE.md): Die Live-Version kommt von "main" (GitHub Pages).
# Dieses Skript lädt standardmäßig NUR auf den Arbeitsbranch ($devBranch, z. B. "patch/0.1") hoch.
# "main" wird ausschließlich mit -Release (Merge + Tag) bzw. -TagOnly (nur Tag) verändert – nach ausdrücklichem "Patch hochladen" + "Ja".
#
#   Stand sichern (Arbeitsbranch):     powershell -ExecutionPolicy Bypass -File publish.ps1 -Message "Was sich geändert hat"
#                                      (Nachricht ohne typografische Anführungszeichen; Uploads nur auf patch/X.Y bzw. Hotfix patch/X.Y.Z)
#   Nur anzeigen (Probe):        powershell -ExecutionPolicy Bypass -File publish.ps1 -DryRun
#   Vergleich mit Live:      powershell -ExecutionPolicy Bypass -File publish.ps1 -DryRun -Branch main
#   Patch live stellen:      powershell -ExecutionPolicy Bypass -File publish.ps1 -Release -Tag v0.1
#   Tag setzen (ohne Merge): powershell -ExecutionPolicy Bypass -File publish.ps1 -TagOnly -Tag v0.0
#   Umzugsseite (einmalig, 0.3.3, erst wenn die neue Seite läuft und der Nutzer zugestimmt hat):
#                            powershell -ExecutionPolicy Bypass -File publish.ps1 -MovePage [-DryRun]
#   Release nur anzeigen:    powershell -ExecutionPolicy Bypass -File publish.ps1 -Release -Tag v0.5 -DryRun   (ändert nichts)
#
#   Dateien online löschen (nur auf Patch-Branches, nie auf main; kommt mit dem nächsten Release nach main):
#                            publish.ps1 -Delete "README.md" -Message "README entfernt" [-DryRun]
#                            (mehrere: -Delete "a.md,docs/b.md"; die Datei darf lokal nicht mehr existieren)
#   Hotfix vom Live-Stand (Branch patch/X.Y.Z wird von main angelegt, NUR die genannten Dateien gehen hoch):
#                            publish.ps1 -Branch patch/0.4.1 -Files "js/systems/x.js" -Message "..." [-Source C:\pfad\main-kopie] [-DryRun]
#                            Release des Hotfix: publish.ps1 -Release -Branch patch/0.4.1 -Tag v0.4.1 [-DryRun]
#                            Achtung: Ohne -Source kommen die Dateien aus diesem Ordner (= Arbeitsstand des nächsten Patches).
#                            Enthält eine Datei schon neue Inhalte, die main-Fassung mit dem Fix in einen eigenen Ordner legen
#                            und -Source angeben. Danach den Fix auch im Arbeitsstand haben (normaler Upload auf $devBranch).
#
# Ab 0.3.3 liegt das Spiel im Repository "mimo" (GitHub Pages mit Custom Domain https://mimofantasy.de/, Datei CNAME).
# Das alte Repository "magierballerung" bekommt NIE eine Custom Domain – es ist nur noch die Umzugsseite.
param(
  [string]$Message = 'Entwicklungsstand',
  [string]$Branch = '',
  [switch]$DryRun,
  [switch]$Release,
  [switch]$TagOnly,
  [switch]$MovePage,
  [string]$Tag = '',
  [string[]]$Files = @(),    # nur diese Dateien hochladen (Pflicht auf Hotfix-Branches patch/X.Y.Z)
  [string[]]$Delete = @(),   # diese Dateien online löschen (nur Patch-Branches)
  [string]$Source = ''       # Ordner, aus dem -Files gelesen werden (Standard: dieser Projektordner)
)
$ErrorActionPreference = 'Stop'
$repo = 'maltebudach99-prog/mimo'
$oldRepo = 'maltebudach99-prog/magierballerung'   # nur noch Umzugsseite (ohne Custom Domain!)
$siteUrl = 'https://mimofantasy.de/'
$liveBranch = 'main'
$devBranch = 'patch/0.5'   # aktueller Arbeitsbranch (bei jedem neuen Patch anpassen)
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
function Get-BlobSha([byte[]]$bytes) {
  $header = [Text.Encoding]::ASCII.GetBytes("blob $($bytes.Length)`0")
  $all = New-Object byte[] ($header.Length + $bytes.Length)
  [Array]::Copy($header, $all, $header.Length)
  [Array]::Copy($bytes, 0, $all, $header.Length, $bytes.Length)
  return -join ([Security.Cryptography.SHA1]::Create().ComputeHash($all) | ForEach-Object { $_.ToString('x2') })
}
function Get-BranchSha([string]$name) {
  $r = Invoke-Gh GET "repos/$repo/git/ref/heads/$name" $null -AllowFail
  if ($r) { return $r.object.sha } else { return $null }
}
function New-TagRef([string]$name, [string]$sha) {
  if (Invoke-Gh GET "repos/$repo/git/ref/tags/$name" $null -AllowFail) { throw "Tag $name existiert bereits." }
  Invoke-Gh POST "repos/$repo/git/refs" @{ ref = "refs/tags/$name"; sha = $sha } | Out-Null
  Write-Host "Tag $name gesetzt auf $($sha.Substring(0,7))."
}

$branchGiven = [bool]$Branch
if (-not $Branch) { $Branch = $devBranch }
$patchPattern = '^patch/\d+\.\d+(\.\d+)?$'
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
# Tag-Format vX.Y bzw. vX.Y.Z
if ($Tag -and $Tag -notmatch '^v\d+\.\d+(\.\d+)?$') { throw "Abgebrochen: Tag '$Tag' hat nicht die Form vX.Y oder vX.Y.Z." }
# Nie online löschen (Spiel und Adresse hängen daran)
$protectedFiles = @('CNAME', 'index.html', 'manifest.webmanifest')

# ---------- Umzugsseite: alte Adresse → mimofantasy.de (einmalig, nur nach Freigabe) ----------
# Lädt umzug/index.html (als index.html) und umzug/umzug.js in das ALTE Repository. Vorher wird geprüft, dass die neue
# Seite per HTTPS erreichbar ist und „MIMO“ im Titel trägt – niemand darf ins Leere geschickt werden.
if ($MovePage) {
  $repo = $oldRepo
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
  $headSha = Get-BranchSha $liveBranch
  $headCommit = Invoke-Gh GET "repos/$repo/git/commits/$headSha" $null
  $remoteTree = (Invoke-Gh GET "repos/$repo/git/trees/$($headCommit.tree.sha)?recursive=1" $null).tree
  if ($remoteTree | Where-Object { $_.path -eq 'CNAME' }) { throw "Abgebrochen: $oldRepo hat eine CNAME-Datei – die Umzugsseite darf keine Custom Domain haben." }
  $entries = @()
  foreach ($dest in $moveFiles.Keys) {
    $bytes = [IO.File]::ReadAllBytes((Join-Path $root $moveFiles[$dest]))
    Write-Host "  $dest  <-  $($moveFiles[$dest])"
    if ($DryRun) { continue }
    $blob = Invoke-Gh POST "repos/$repo/git/blobs" @{ content = [Convert]::ToBase64String($bytes); encoding = 'base64' }
    $entries += @{ path = $dest; mode = '100644'; type = 'blob'; sha = $blob.sha }
  }
  if ($DryRun) { Write-Host "Probe gegen $oldRepo/$liveBranch – nichts hochgeladen."; return }
  $tree = Invoke-Gh POST "repos/$repo/git/trees" @{ base_tree = $headCommit.tree.sha; tree = $entries }
  $commit = Invoke-Gh POST "repos/$repo/git/commits" @{ message = $Message; tree = $tree.sha; parents = @($headSha) }
  Invoke-Gh PATCH "repos/$repo/git/refs/heads/$liveBranch" @{ sha = $commit.sha } | Out-Null
  Write-Host "Umzugsseite in $oldRepo veröffentlicht (Commit $($commit.sha.Substring(0,7))): index.html + umzug.js"
  return
}

# ---------- Tag ohne Merge (z. B. v0.0 auf den aktuellen Live-Stand) ----------
if ($TagOnly) {
  if (-not $Tag) { throw 'Bitte -Tag angeben.' }
  if ($DryRun) { Write-Host "Probe: Tag $Tag würde auf $liveBranch ($((Get-BranchSha $liveBranch).Substring(0,7))) gesetzt – nichts geändert."; return }
  New-TagRef $Tag (Get-BranchSha $liveBranch)
  return
}

# ---------- Release: Patch-Branch → main (nur nach ausdrücklicher Freigabe!) ----------
# Standard: $devBranch. Hotfix: -Branch patch/X.Y.Z. Mit -DryRun wird nur angezeigt, was nach main ginge.
if ($Release) {
  if (-not $Tag) { throw 'Für ein Release bitte -Tag angeben (z. B. -Tag v0.1).' }
  if ($Files.Count -or $Delete.Count) { throw 'Abgebrochen: -Release nimmt kein -Files/-Delete (erst auf den Patch-Branch laden, dann releasen).' }
  $relBranch = if ($branchGiven) { $Branch } else { $devBranch }
  if ($relBranch -notmatch $patchPattern) { throw "Abgebrochen: '$relBranch' ist kein Patch-Branch (patch/X.Y oder patch/X.Y.Z)." }
  if ($Tag.Substring(1) -ne $relBranch.Substring(6)) { throw "Abgebrochen: Tag $Tag passt nicht zu $relBranch (erwartet v$($relBranch.Substring(6)))." }
  $devSha = Get-BranchSha $relBranch
  if (-not $devSha) { throw "Es gibt keinen Branch $relBranch." }
  if (Invoke-Gh GET "repos/$repo/git/ref/tags/$Tag" $null -AllowFail) { throw "Tag $Tag existiert bereits – nichts gemergt." }
  if ($DryRun) {
    $cmp = Invoke-Gh GET "repos/$repo/compare/$($liveBranch)...$($relBranch)" $null
    Write-Host "Probe Release $Tag – $relBranch ist $($cmp.ahead_by) Commit(s) vor und $($cmp.behind_by) hinter $liveBranch. Würde nach $liveBranch gehen:"
    foreach ($f in $cmp.files) { Write-Host ("  {0,-9} {1}" -f $f.status, $f.filename) }
    if ($cmp.files.Count -ge 300) { Write-Host '  (GitHub zeigt höchstens 300 Dateien)' }
    Write-Host 'Probe – nichts gemergt, kein Tag gesetzt.'
    return
  }
  $merge = Invoke-Gh POST "repos/$repo/merges" @{ base = $liveBranch; head = $relBranch; commit_message = "Release $Tag ($relBranch)" }
  $liveSha = Get-BranchSha $liveBranch
  if ($merge) { Write-Host "$relBranch in main gemergt (Commit $($liveSha.Substring(0,7)))." } else { Write-Host "main enthielt $relBranch bereits." }
  New-TagRef $Tag $liveSha
  if ($relBranch -ne $devBranch) { Write-Host "Hotfix: Fix auch im Arbeitsstand haben und normal auf $devBranch hochladen (main liegt jetzt vor $devBranch)." }
  Write-Host "GitHub Pages veröffentlicht die neue Version in 1–2 Minuten: $siteUrl"
  return
}

# ---------- Hochladen auf einen Branch (Standard: $devBranch) ----------
if ($Branch -eq $liveBranch -and -not $DryRun) {
  throw "Abgebrochen: '$liveBranch' ist der Live-Branch. Änderungen gehen nur über -Release (nach Freigabe)."
}
# Schutz vor Tippfehlern/zerlegten Argumenten (z. B. typografische Anführungszeichen in -Message):
# hochgeladen wird nur auf Patch-Branches "patch/X.Y" bzw. "patch/X.Y.Z"
if ($Branch -notmatch $patchPattern -and -not ($DryRun -and $Branch -eq $liveBranch -and -not $Files.Count -and -not $Delete.Count)) {
  throw "Abgebrochen: '$Branch' ist kein Patch-Branch (erwartet z. B. 'patch/0.2'). Tipp: In -Message keine typografischen Anführungszeichen verwenden."
}
# Hotfix-Branch (patch/X.Y.Z) liegt auf dem Live-Stand: der ganze Ordner hier ist schon der nächste Patch → nur gezielte Dateien
$isHotfix = $Branch -match '^patch/\d+\.\d+\.\d+$'
if ($isHotfix -and -not $Files.Count -and -not $Delete.Count) {
  throw "Abgebrochen: '$Branch' ist ein Hotfix-Branch. Bitte -Files (und/oder -Delete) angeben – sonst ginge der ganze Arbeitsstand von $devBranch hoch."
}
if ($Source -and -not $Files.Count) { throw 'Abgebrochen: -Source geht nur zusammen mit -Files.' }
$srcRoot = if ($Source) { (Resolve-Path $Source).Path.TrimEnd('\') } else { $root }
$headSha = Get-BranchSha $Branch
$createBranch = $false
if (-not $headSha) {
  # Neuer Branch wird erst direkt vor dem Commit angelegt (bei Fehlern in -Files/-Delete bleibt kein leerer Branch zurück)
  $headSha = Get-BranchSha $liveBranch
  $createBranch = $true
  Write-Host "Branch $Branch existiert noch nicht – Vergleich gegen $liveBranch ($($headSha.Substring(0,7))), wird beim Hochladen von dort angelegt."
}
$headCommit = Invoke-Gh GET "repos/$repo/git/commits/$headSha" $null
$remote = @{}
$remoteSize = @{}
(Invoke-Gh GET "repos/$repo/git/trees/$($headCommit.tree.sha)?recursive=1" $null).tree | Where-Object { $_.type -eq 'blob' } | ForEach-Object { $remote[$_.path] = $_.sha; $remoteSize[$_.path] = $_.size }

# Nie hochladen (gilt auch für -Files)
function Test-Skipped([string]$rel) {
  $parts = $rel.Split('/')
  if ($skipDirs -contains $parts[0] -or $skipFiles -contains $parts[-1] -or $skipFiles -contains $rel) { return $true }
  return ($parts.Length -gt 1 -and @($parts[0..($parts.Length - 2)] | Where-Object { $skipAnyDirs -contains $_ }).Count -gt 0)
}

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
  $candidates = Get-ChildItem $root -Recurse -File -Force | ForEach-Object {
    $rel = $_.FullName.Substring($root.Length + 1) -replace '\\', '/'
    if (-not (Test-Skipped $rel)) { [pscustomobject]@{ rel = $rel; full = $_.FullName } }
  }
}
foreach ($c in $candidates) {
  $rel = $c.rel
  $local[$rel] = $true
  $bytes = [IO.File]::ReadAllBytes($c.full)
  if ($remote[$rel] -eq (Get-BlobSha $bytes)) { if ($Files.Count) { Write-Host "  gleich:   $rel (schon so online)" }; continue }
  $label = if ($remote.ContainsKey($rel)) { 'geändert:' } else { 'neu:     ' }
  $size = if ($Files.Count -and $remote.ContainsKey($rel)) { " ($($remoteSize[$rel]) -> $($bytes.Length) Bytes)" } else { '' }
  Write-Host "  $label $rel$size"
  if ($DryRun) { continue }
  $blob = Invoke-Gh POST "repos/$repo/git/blobs" @{ content = [Convert]::ToBase64String($bytes); encoding = 'base64' }
  $entries += @{ path = $rel; mode = '100644'; type = 'blob'; sha = $blob.sha }
}
# Online löschen: nur Dateien, die online liegen, lokal fehlen (sonst kämen sie beim nächsten Upload zurück) und nicht geschützt sind
foreach ($rel in $Delete) {
  if ($protectedFiles -contains $rel) { throw "Abgebrochen: '$rel' ist geschützt und wird nie online gelöscht." }
  if ($Files -contains $rel) { throw "Abgebrochen: '$rel' steht in -Files und -Delete." }
  if (-not ($remote.Keys -ccontains $rel)) { throw "Abgebrochen: '$rel' gibt es online auf '$Branch' nicht (Tippfehler? Groß-/Kleinschreibung?)." }
  if (Test-Path -LiteralPath (Join-Path $root ($rel -replace '/', '\'))) { throw "Abgebrochen: '$rel' existiert lokal noch – erst lokal löschen, sonst lädt der nächste Upload sie wieder hoch." }
  Write-Host "  löschen:  $rel"
  if (-not $DryRun) { $entries += @{ path = $rel; mode = '100644'; type = 'blob'; sha = $null } }
}
if (-not $Files.Count) { foreach ($p in $remote.Keys) { if (-not $local[$p] -and $Delete -notcontains $p) { Write-Host "  nur online: $p (wird nicht gelöscht; löschen mit -Delete)" } } }
if ($DryRun) { Write-Host "Probe gegen '$Branch' – nichts hochgeladen, nichts gelöscht."; return }
if ($entries.Count -eq 0) { Write-Host "Branch '$Branch' ist bereits aktuell."; return }
if ($createBranch) {
  Invoke-Gh POST "repos/$repo/git/refs" @{ ref = "refs/heads/$Branch"; sha = $headSha } | Out-Null
  Write-Host "Branch $Branch neu angelegt (von $liveBranch, $($headSha.Substring(0,7)))."
}

$tree = Invoke-Gh POST "repos/$repo/git/trees" @{ base_tree = $headCommit.tree.sha; tree = $entries }
$commit = Invoke-Gh POST "repos/$repo/git/commits" @{ message = $Message; tree = $tree.sha; parents = @($headSha) }
Invoke-Gh PATCH "repos/$repo/git/refs/heads/$Branch" @{ sha = $commit.sha } | Out-Null
Write-Host "Auf '$Branch' hochgeladen: $($entries.Count) Datei(en), Commit $($commit.sha.Substring(0,7)). Die Live-Version ist unverändert."
