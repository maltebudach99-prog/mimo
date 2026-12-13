# Legt auf dem eigenen Windows-Desktop eine Verknüpfung zur UNGEPACKTEN Version an – NUR für den lokalen Test.
# Ziel: desktop/node_modules/electron/dist/electron.exe mit dem Ordner desktop/ als Argument → kein Konsolenfenster.
#   ohne Schalter: „MIMO“ (0.5 Etappe D) – nutzt den ECHTEN Benutzerordner %APPDATA%\MIMO.
#   -Test:         „MIMO 0.6 Test“ (0.6 Etappe S Teil 2b) – eigener Benutzerordner über --profil (Standard
#                  %LOCALAPPDATA%\MIMO-Test, Pfad ohne Leerzeichen). Der echte Spielstand wird nie berührt.
#                  Pflicht, solange der Arbeitsbranch ein neueres Speicherformat schreibt als die installierte Version
#                  (0.6: Format 20, 0.5.1 sperrt den Platz) – siehe docs/technik.md Abschnitt 10.
# Mehrfach ausführbar: überschreibt nur die eigene Datei (und nur, wenn sie auf diese Electron-Datei zeigt).
# Für Spieler (ZIP ab 0.5.1) legt das Spiel beim ersten Start auf Wunsch Desktop- und Startmenü-Verknüpfung mit demselben icon.ico an.
# Aufruf: powershell -ExecutionPolicy Bypass -File desktop\verknuepfung-erstellen.ps1 [-Test] [-Profil <Ordner>]
param([switch]$Test, [string]$Profil = (Join-Path $env:LOCALAPPDATA 'MIMO-Test'))
$ErrorActionPreference = 'Stop'
$here = (Resolve-Path $PSScriptRoot).Path
$exe = Join-Path $here 'node_modules\electron\dist\electron.exe'
$icon = Join-Path $here 'icon.ico'
if (-not (Test-Path $exe)) { throw "Electron fehlt: zuerst im Ordner desktop 'npm install' ausführen ($exe)." }
if (-not (Test-Path $icon)) { throw "icon.ico fehlt: zuerst desktop\icon-erstellen.ps1 ausführen." }

$name = 'MIMO'
$argsLine = '"' + $here + '"'
$desc = 'MIMO – Desktop-Version (lokaler Test)'
if ($Test) {
  $Profil = [IO.Path]::GetFullPath($Profil)
  if ($Profil -match '\s') { throw "Profil-Ordner darf keine Leerzeichen enthalten: $Profil" }
  $real = [IO.Path]::GetFullPath((Join-Path $env:APPDATA 'MIMO'))
  if ($Profil.TrimEnd('\') -ieq $real.TrimEnd('\')) { throw "Profil-Ordner ist der echte Benutzerordner ($real). Nichts geändert." }
  if (-not (Test-Path $Profil)) { New-Item -ItemType Directory -Path $Profil | Out-Null }
  $name = 'MIMO 0.6 Test'
  $argsLine += " --profil=$Profil"
  $desc = "MIMO – Arbeitsstand ungepackt, eigenes Profil $Profil (echter Spielstand unberührt)"
}

$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) "$name.lnk"
$shell = New-Object -ComObject WScript.Shell
if (Test-Path $lnk) {
  # Eine fremde Verknüpfung gleichen Namens nie überschreiben
  $old = $shell.CreateShortcut($lnk)
  if ($old.TargetPath -ne $exe) { throw "Auf dem Desktop liegt schon eine andere Verknüpfung '$name' (Ziel: $($old.TargetPath)). Nichts geändert." }
}
$sc = $shell.CreateShortcut($lnk)
$sc.TargetPath = $exe
$sc.Arguments = $argsLine
$sc.WorkingDirectory = $here
$sc.IconLocation = "$icon,0"
$sc.Description = $desc
$sc.WindowStyle = 1
$sc.Save()
"Verknüpfung erstellt: $lnk"
"Argumente: $argsLine"
