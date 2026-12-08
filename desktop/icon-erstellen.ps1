# Erzeugt desktop/icon.ico aus assets/icon-512.png (Spielsymbol der Webseite) – nur Windows-Bordmittel, kein Download.
# Größen 16, 24, 32, 48, 64, 128, 256 (PNG-Einträge im ICO, ab Windows Vista unterstützt). Mehrfach ausführbar.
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
$pngs = @()
try {
  foreach ($s in $sizes) {
    $bmp = New-Object Drawing.Bitmap $s, $s, ([Drawing.Imaging.PixelFormat]::Format32bppArgb)
    $g = [Drawing.Graphics]::FromImage($bmp)
    $g.InterpolationMode = 'HighQualityBicubic'; $g.SmoothingMode = 'HighQuality'; $g.PixelOffsetMode = 'HighQuality'; $g.CompositingQuality = 'HighQuality'
    $g.DrawImage($src, 0, 0, $s, $s)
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
