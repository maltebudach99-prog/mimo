# Legt auf dem eigenen Windows-Desktop die Verknüpfung „MIMO“ an – NUR für den lokalen Test (0.5 Etappe D).
# Ziel: desktop/node_modules/electron/dist/electron.exe mit dem Ordner desktop/ als Argument → kein Konsolenfenster.
# Mehrfach ausführbar: überschreibt nur die eigene Datei „MIMO.lnk“ (und nur, wenn sie auf diese Electron-Datei zeigt).
# Für Spieler (ZIP ab 0.5.1) legt das Spiel beim ersten Start auf Wunsch Desktop- und Startmenü-Verknüpfung mit demselben icon.ico an.
# Aufruf: powershell -ExecutionPolicy Bypass -File desktop\verknuepfung-erstellen.ps1
$ErrorActionPreference = 'Stop'
$here = (Resolve-Path $PSScriptRoot).Path
$exe = Join-Path $here 'node_modules\electron\dist\electron.exe'
$icon = Join-Path $here 'icon.ico'
if (-not (Test-Path $exe)) { throw "Electron fehlt: zuerst im Ordner desktop 'npm install' ausführen ($exe)." }
if (-not (Test-Path $icon)) { throw "icon.ico fehlt: zuerst desktop\icon-erstellen.ps1 ausführen." }

$lnk = Join-Path ([Environment]::GetFolderPath('Desktop')) 'MIMO.lnk'
$shell = New-Object -ComObject WScript.Shell
if (Test-Path $lnk) {
  # Eine fremde Verknüpfung gleichen Namens nie überschreiben
  $old = $shell.CreateShortcut($lnk)
  if ($old.TargetPath -ne $exe) { throw "Auf dem Desktop liegt schon eine andere Verknüpfung 'MIMO' (Ziel: $($old.TargetPath)). Nichts geändert." }
}
$sc = $shell.CreateShortcut($lnk)
$sc.TargetPath = $exe
$sc.Arguments = '"' + $here + '"'
$sc.WorkingDirectory = $here
$sc.IconLocation = "$icon,0"
$sc.Description = 'MIMO – Desktop-Version (lokaler Test)'
$sc.WindowStyle = 1
$sc.Save()
"Verknüpfung erstellt: $lnk"
