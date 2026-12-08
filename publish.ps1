# Arbeitet mit dem GitHub-Repository – ohne Git, nur mit der GitHub CLI (gh).
#
# Release-Regeln (siehe CLAUDE.md): Die Live-Version kommt von "main" (GitHub Pages).
# Dieses Skript lädt standardmäßig NUR auf den Arbeitsbranch ($devBranch, z. B. "patch/0.1") hoch.
# "main" wird ausschließlich mit -Release verändert (nach ausdrücklichem "Patch hochladen" + "Ja").
#
#   Stand sichern (Arbeitsbranch):     powershell -ExecutionPolicy Bypass -File publish.ps1 -Message "Was sich geändert hat"
#                                      (Nachricht ohne typografische Anführungszeichen; Uploads nur auf patch/X.Y)
#   Nur anzeigen (Probe):        powershell -ExecutionPolicy Bypass -File publish.ps1 -DryRun
#   Vergleich mit Live:      powershell -ExecutionPolicy Bypass -File publish.ps1 -DryRun -Branch main
#   Patch live stellen:      powershell -ExecutionPolicy Bypass -File publish.ps1 -Release -Tag v0.1
#   Tag setzen (ohne Merge): powershell -ExecutionPolicy Bypass -File publish.ps1 -TagOnly -Tag v0.0
#   Umzugsseite (einmalig, 0.3.3, erst wenn die neue Seite läuft und der Nutzer zugestimmt hat):
#                            powershell -ExecutionPolicy Bypass -File publish.ps1 -MovePage [-DryRun]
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
  [string]$Tag = ''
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
  $args = @('api', '-X', $method, $path)
  if ($null -ne $body) {
    $file = Join-Path $tmp 'body.json'
    [IO.File]::WriteAllText($file, ($body | ConvertTo-Json -Depth 10 -Compress), (New-Object Text.UTF8Encoding $false))
    $args += @('--input', $file)
  }
  $prev = $ErrorActionPreference
  $ErrorActionPreference = 'Continue' # Fehlerausgabe von gh nicht als Ausnahme werten (z. B. 404 = gibt es nicht)
  try { $out = & $gh @args 2>&1 } finally { $ErrorActionPreference = $prev }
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

if (-not $Branch) { $Branch = $devBranch }

# ---------- Umzugsseite: alte Adresse → mimofantasy.de (einmalig, nur nach Freigabe) ----------
# Lädt umzug/index.html (als index.html) und umzug/umzug.js in das ALTE Repository. Vorher wird geprüft, dass die neue
# Seite per HTTPS erreichbar ist und „MIMO“ im Titel trägt – niemand darf ins Leere geschickt werden.
if ($MovePage) {
  $repo = $oldRepo
  $files = [ordered]@{ 'index.html' = 'umzug/index.html'; 'umzug.js' = 'umzug/umzug.js' }
  foreach ($src in $files.Values) { if (-not (Test-Path (Join-Path $root $src))) { throw "Datei fehlt: $src" } }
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
  foreach ($dest in $files.Keys) {
    $bytes = [IO.File]::ReadAllBytes((Join-Path $root $files[$dest]))
    Write-Host "  $dest  <-  $($files[$dest])"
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
  New-TagRef $Tag (Get-BranchSha $liveBranch)
  return
}

# ---------- Release: dev → main (nur nach ausdrücklicher Freigabe!) ----------
if ($Release) {
  if (-not $Tag) { throw 'Für ein Release bitte -Tag angeben (z. B. -Tag v0.1).' }
  $devSha = Get-BranchSha $devBranch
  if (-not $devSha) { throw "Es gibt keinen Branch $devBranch." }
  $merge = Invoke-Gh POST "repos/$repo/merges" @{ base = $liveBranch; head = $devBranch; commit_message = "Release $Tag ($devBranch)" }
  $liveSha = Get-BranchSha $liveBranch
  if ($merge) { Write-Host "$devBranch in main gemergt (Commit $($liveSha.Substring(0,7)))." } else { Write-Host "main enthielt $devBranch bereits." }
  New-TagRef $Tag $liveSha
  Write-Host "GitHub Pages veröffentlicht die neue Version in 1–2 Minuten: $siteUrl"
  return
}

# ---------- Hochladen auf einen Branch (Standard: dev) ----------
if ($Branch -eq $liveBranch -and -not $DryRun) {
  throw "Abgebrochen: '$liveBranch' ist der Live-Branch. Änderungen gehen nur über -Release (nach Freigabe)."
}
# Schutz vor Tippfehlern/zerlegten Argumenten (z. B. typografische Anführungszeichen in -Message):
# hochgeladen wird nur auf Patch-Branches "patch/X.Y"
if (-not $DryRun -and $Branch -notmatch '^patch/\d+\.\d+(\.\d+)?$') {
  throw "Abgebrochen: '$Branch' ist kein Patch-Branch (erwartet z. B. 'patch/0.2'). Tipp: In -Message keine typografischen Anführungszeichen verwenden."
}
$headSha = Get-BranchSha $Branch
if (-not $headSha) {
  if ($DryRun) { throw "Branch $Branch existiert noch nicht." }
  $base = Get-BranchSha $liveBranch
  Invoke-Gh POST "repos/$repo/git/refs" @{ ref = "refs/heads/$Branch"; sha = $base } | Out-Null
  Write-Host "Branch $Branch neu angelegt (von $liveBranch, $($base.Substring(0,7)))."
  $headSha = $base
}
$headCommit = Invoke-Gh GET "repos/$repo/git/commits/$headSha" $null
$remote = @{}
(Invoke-Gh GET "repos/$repo/git/trees/$($headCommit.tree.sha)?recursive=1" $null).tree | Where-Object { $_.type -eq 'blob' } | ForEach-Object { $remote[$_.path] = $_.sha }

$entries = @()
$local = @{}
Get-ChildItem $root -Recurse -File -Force | ForEach-Object {
  $rel = $_.FullName.Substring($root.Length + 1) -replace '\\', '/'
  $top = $rel.Split('/')[0]
  if ($skipDirs -contains $top -or $skipFiles -contains $_.Name -or $skipFiles -contains $rel) { return }
  $dirs = $rel.Split('/'); if ($dirs.Length -gt 1 -and @($dirs[0..($dirs.Length - 2)] | Where-Object { $skipAnyDirs -contains $_ }).Count) { return }
  $local[$rel] = $true
  $bytes = [IO.File]::ReadAllBytes($_.FullName)
  if ($remote[$rel] -eq (Get-BlobSha $bytes)) { return }
  $label = if ($remote.ContainsKey($rel)) { 'geändert:' } else { 'neu:     ' }
  Write-Host "  $label $rel"
  if ($DryRun) { return }
  $blob = Invoke-Gh POST "repos/$repo/git/blobs" @{ content = [Convert]::ToBase64String($bytes); encoding = 'base64' }
  $entries += @{ path = $rel; mode = '100644'; type = 'blob'; sha = $blob.sha }
}
foreach ($p in $remote.Keys) { if (-not $local[$p]) { Write-Host "  nur online: $p (wird nicht gelöscht)" } }
if ($DryRun) { Write-Host "Probe gegen '$Branch' – nichts hochgeladen."; return }
if ($entries.Count -eq 0) { Write-Host "Branch '$Branch' ist bereits aktuell."; return }

$tree = Invoke-Gh POST "repos/$repo/git/trees" @{ base_tree = $headCommit.tree.sha; tree = $entries }
$commit = Invoke-Gh POST "repos/$repo/git/commits" @{ message = $Message; tree = $tree.sha; parents = @($headSha) }
Invoke-Gh PATCH "repos/$repo/git/refs/heads/$Branch" @{ sha = $commit.sha } | Out-Null
Write-Host "Auf '$Branch' hochgeladen: $($entries.Count) Datei(en), Commit $($commit.sha.Substring(0,7)). Die Live-Version ist unverändert."
