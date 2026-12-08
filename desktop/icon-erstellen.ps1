# Erzeugt desktop/icon.ico aus assets/icon-512.png (Spielsymbol der Webseite) – nur Windows-Bordmittel, kein Download.
# Größen 16, 24, 32, 48 (vereinfachte Kleinfassung) und 64, 128, 256 (Spielsymbol); PNG-Einträge im ICO (ab Windows Vista). Mehrfach ausführbar.
# Aufruf: powershell -ExecutionPolicy Bypass -File desktop\icon-erstellen.ps1 [-Quelle <png>] [-Ziel <ico>]
param(
  [string]$Quelle = (Join-Path $PSScriptRoot '..\assets\icon-512.png'),
  [string]$Ziel = (Join-Path $PSScriptRoot 'icon.ico')
)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$sizes = @(16, 24, 32, 48, 64, 128, 256)
if (-not [IO.Path]::IsPathRooted($Ziel)) { $Ziel = Join-Path (Get-Location).Path $Ziel } # relativ = zum PowerShell-Ordner
$Ziel = [IO.Path]::GetFullPath($Ziel)
$src = [Drawing.Image]::FromFile((Resolve-Path $Quelle).Path)

# Kleinfassung 16/24/32/48 (freigegeben 08.12.2026, Vorschlag art-director): direkt aufs Pixelraster gezeichnet statt heruntergerechnet.
# Goldene Scheibe mit dunklem Loch + orangener Punkt oben rechts auf dunkler runder Fläche; ab 32 px Stück Robe, ab 48 px Stab.
# Ab 64 px bleibt das Spielsymbol der Webseite.
function C([string]$hex) { [Drawing.ColorTranslator]::FromHtml($hex) }
$small = @{
  16 = @{ hole = 4; dot = 4; rim = 0; ring = 2 }
  24 = @{ hole = 6; dot = 6; rim = 1; ring = 2 }
  32 = @{ hole = 8; dot = 8; rim = 1; ring = 3 }
  48 = @{ hole = 12; dot = 12; rim = 1; ring = 4 }
}
function Draw-Small($g, [int]$s) {
  $p = $small[$s]
  $g.SmoothingMode = 'AntiAlias'; $g.PixelOffsetMode = 'Half'
  $g.FillEllipse((New-Object Drawing.SolidBrush (C '#0d1118')), 1, 1, $s - 2, $s - 2)
  if ($s -ge 24) { $g.DrawEllipse((New-Object Drawing.Pen (C '#e0b04a'), 1), 1.5, 1.5, $s - 3, $s - 3) }
  $d = [Math]::Round($s * 0.62); $x = [Math]::Round($s * 0.12); $y = $s - $d - [Math]::Round($s * 0.12)
  if ($s -ge 32) { $g.FillPie((New-Object Drawing.SolidBrush (C '#8a2a14')), $x - 1, $y + 2, $d, $d, 100, 70) }
  $g.FillEllipse((New-Object Drawing.SolidBrush (C '#ffd23f')), $x, $y, $d, $d)
  if ($s -ge 32) { $g.DrawArc((New-Object Drawing.Pen (C '#e0b04a'), 1), $x + 0.5, $y + 0.5, $d - 1, $d - 1, 20, 140) }
  $h = $p.hole; $g.FillEllipse((New-Object Drawing.SolidBrush (C '#0d1118')), $x + ($d - $h) / 2, $y + ($d - $h) / 2, $h, $h)
  $inner = $d - 2 * $p.ring
  if ($inner - $h -ge 4) { $g.DrawEllipse((New-Object Drawing.Pen (C '#b8862a'), 1), $x + $p.ring + 0.5, $y + $p.ring + 0.5, $inner - 1, $inner - 1) }
  if ($s -ge 48) { $g.DrawLine((New-Object Drawing.Pen (C '#6b3a1e'), 2), $x + $d * 0.8, $y + $d * 0.2, $s - $p.dot - 1, $p.dot + 1) }
  $dot = $p.dot; $dx = $s - $dot - 1; $dy = 1
  if ($p.rim) { $g.FillEllipse((New-Object Drawing.SolidBrush (C '#fff1e0')), $dx - 0.5, $dy - 0.5, $dot + 1, $dot + 1) }
  $g.FillEllipse((New-Object Drawing.SolidBrush (C '#ff823c')), $dx + $p.rim * 0.5, $dy + $p.rim * 0.5, $dot - $p.rim, $dot - $p.rim)
}

$pngs = @()
try {
  foreach ($s in $sizes) {
    $bmp = New-Object Drawing.Bitmap $s, $s, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [Drawing.Graphics]::FromImage($bmp)
    if ($small.ContainsKey($s)) { Draw-Small $g $s }
    else {
      $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
      $g.DrawImage($src, 0, 0, $s, $s)
    }
    $g.Dispose()
    $ms = New-Object IO.MemoryStream
    $bmp.Save($ms, [Drawing.Imaging.ImageFormat]::Png)
    $bmp.Dispose()
    $pngs += , $ms.ToArray()
  }
} finally { $src.Dispose() }

# ICO: Kopf (6 Byte) + je Größe ein Verzeichniseintrag (16 Byte) + PNG-Daten
$out = New-Object IO.MemoryStream
$w = New-Object IO.BinaryWriter $out
$w.Write([UInt16]0); $w.Write([UInt16]1); $w.Write([UInt16]$sizes.Count)
$offset = 6 + 16 * $sizes.Count
for ($i = 0; $i -lt $sizes.Count; $i++) {
  $s = $sizes[$i]; $len = $pngs[$i].Length
  $w.Write([byte]($s % 256)); $w.Write([byte]($s % 256)) # 256 wird als 0 geschrieben
  $w.Write([byte]0); $w.Write([byte]0)
  $w.Write([UInt16]1); $w.Write([UInt16]32)
  $w.Write([UInt32]$len); $w.Write([UInt32]$offset)
  $offset += $len
}
foreach ($p in $pngs) { $w.Write($p) }
$w.Flush()
[IO.File]::WriteAllBytes($Ziel, $out.ToArray())
$w.Dispose()
"icon.ico erstellt: $Ziel ($([int]((Get-Item $Ziel).Length / 1KB)) KB, Größen $($sizes -join ', '))"
