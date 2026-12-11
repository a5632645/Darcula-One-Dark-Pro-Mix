# Renders preview.png: a mock VS Code window painted with the actual theme colours.
# Run:  powershell -NoProfile -ExecutionPolicy Bypass -File tools/render-preview.ps1
Add-Type -AssemblyName System.Drawing

$W = 1120; $H = 700
$bmp = New-Object System.Drawing.Bitmap $W, $H
$g = [System.Drawing.Graphics]::FromImage($bmp)
$g.TextRenderingHint = 'ClearTypeGridFit'
$g.SmoothingMode = 'AntiAlias'

function C([string]$hex) {
  if (-not $hex) { throw "empty colour" }
  $h = $hex.TrimStart('#')
  $r = [Convert]::ToInt32($h.Substring(0, 2), 16)
  $gg = [Convert]::ToInt32($h.Substring(2, 2), 16)
  $b = [Convert]::ToInt32($h.Substring(4, 2), 16)
  [System.Drawing.Color]::FromArgb(255, $r, $gg, $b)
}

function Fill([int]$x, [int]$y, [int]$w, [int]$h, [string]$hex) {
  $br = New-Object System.Drawing.SolidBrush (C $hex)
  $g.FillRectangle($br, $x, $y, $w, $h)
  $br.Dispose()
}

$monoFont = New-Object System.Drawing.Font 'Consolas', 12.5
$uiFont = New-Object System.Drawing.Font 'Segoe UI', 9
$smallFont = New-Object System.Drawing.Font 'Segoe UI', 8
$probe = 'M' * 100
$charW = $g.MeasureString($probe, $monoFont, 100000, [System.Drawing.StringFormat]::GenericTypographic).Width / 100
$lineH = 19

# ---- colours from the generated theme -------------------------------------
$editorBg = '#2b2b2b'; $panel = '#3c3f41'; $gutter = '#313335'; $widget = '#313335'
$lineHl = '#323232'; $lineNo = '#606366'; $lineNoActive = '#a4a3a3'
$listSel = '#4b6eaf'; $activeTab = '#515658'; $accent = '#4787C9'
$border = '#323232'; $dim = '#808080'

# ---- chrome ---------------------------------------------------------------
Fill 0 0 $W $H $editorBg
Fill 0 0 $W 32 $panel
Fill 0 32 48 ($H - 54) $panel
Fill 0 32 1 ($H - 54) $border
Fill 48 32 210 ($H - 54) $panel
Fill 258 32 1 ($H - 54) $border
Fill 259 32 ($W - 259) 36 $panel
Fill 259 68 ($W - 259) 1 $border
Fill 0 ($H - 23) $W 1 $border
Fill 0 ($H - 22) $W 22 $panel

$br = New-Object System.Drawing.SolidBrush (C $dim)
$g.DrawString('main.rs - darcula-onedark-mix - Visual Studio Code', $smallFont, $br, 60, 9)
$br.Dispose()

foreach ($y in 46, 82, 118, 154, 190) {
  $br = New-Object System.Drawing.SolidBrush (C $dim)
  $g.FillRectangle($br, 17, $y, 14, 14)
  $br.Dispose()
}
Fill 0 40 2 26 $accent

# sidebar tree
$tree = @(
  @{ y = 44;  t = 'EXPLORER'; c = '#bbbbbb'; b = $false },
  @{ y = 66;  t = 'v  DARCLA-ONE-DARK-PRO-MIX'; c = '#bbbbbb'; b = $false },
  @{ y = 84;  t = '   >  .vscode'; c = '#bbbbbb'; b = $false },
  @{ y = 102; t = '   >  themes'; c = '#bbbbbb'; b = $false },
  @{ y = 120; t = '   package.json'; c = '#bbbbbb'; b = $false },
  @{ y = 138; t = '   README.md'; c = '#bbbbbb'; b = $false },
  @{ y = 156; t = 'v  SRC'; c = '#bbbbbb'; b = $false },
  @{ y = 174; t = '   main.rs'; c = '#d3d3d3'; b = $true },
  @{ y = 192; t = '   lexer.rs'; c = '#bbbbbb'; b = $false },
  @{ y = 210; t = '   theme.rs'; c = '#bbbbbb'; b = $false },
  @{ y = 228; t = 'U  mixed.rs'; c = '#A5C261'; b = $false },
  @{ y = 246; t = 'M  package.json'; c = '#BBB529'; b = $false },
  @{ y = 264; t = 'D  old-theme.json'; c = '#FF6B68'; b = $false }
)
foreach ($n in $tree) {
  if ($n.b) { Fill 48 $n.y 210 20 $listSel }
  $br = New-Object System.Drawing.SolidBrush (C $(if ($n.b) { '#f0f0f0' } else { $n.c }))
  $g.DrawString($n.t, $smallFont, $br, 56, $n.y + 4)
  $br.Dispose()
}

# tabs
Fill 259 32 200 36 $activeTab
Fill 259 32 200 2 $accent
$br = New-Object System.Drawing.SolidBrush (C '#d3d3d3')
$g.DrawString('main.rs', $uiFont, $br, 272, 43)
$br.Dispose()
$br = New-Object System.Drawing.SolidBrush (C '#bbbbbb')
$g.DrawString('lexer.rs', $uiFont, $br, 476, 43)
$g.DrawString('package.json', $uiFont, $br, 596, 43)
$br.Dispose()
Fill 459 32 1 36 $border
Fill 579 32 1 36 $border

# ---- editor --------------------------------------------------------------
$ex = 259; $ey = 69; $ew = $W - $ex - 14; $eh = $H - 22 - $ey
Fill $ex $ey $ew $eh $editorBg
Fill $ex $ey 56 $eh $gutter
Fill ($ex + 56) $ey 1 $eh $border
Fill ($W - 14) $ey 14 $eh $widget
Fill ($ex + 56) (240) $ew 23 $lineHl

$lines = @(
  @{ n = 1;  y = 0;   seg = 'use ', '#c678dd', 'std::collections::', '#abb2bf', 'HashMap', '#e5c07b', ';', '#abb2bf' },
  @{ n = 2;  y = 1;   seg = '' },
  @{ n = 3;  y = 2;   seg = '#[', '#d19a66', 'derive', '#d19a66', '(', '#abb2bf', 'Debug', '#e5c07b', ', ', '#abb2bf', 'Clone', '#e5c07b', ')]', '#abb2bf' },
  @{ n = 4;  y = 3;   seg = 'pub ', '#c678dd', 'struct ', '#c678dd', 'Cache', '#e5c07b', ' <', '#abb2bf', 'T', '#e5c07b', '> {', '#abb2bf' },
  @{ n = 5;  y = 4;   seg = '    entries', '#e06c75', ': ', '#abb2bf', 'HashMap', '#e5c07b', '<', '#abb2bf', 'String', '#e5c07b', ', ', '#abb2bf', 'Entry', '#e5c07b', '>,', '#abb2bf' },
  @{ n = 6;  y = 5;   seg = '    hits', '#e06c75', ': ', '#abb2bf', 'u64', '#e5c07b', ',', '#abb2bf' },
  @{ n = 7;  y = 6;   seg = '}', '#abb2bf' },
  @{ n = 8;  y = 7;   seg = '' },
  @{ n = 9;  y = 8;   seg = 'impl', '#c678dd', ' <', '#abb2bf', 'T', '#e5c07b', '> ', '#abb2bf', 'Cache', '#e5c07b', ' <', '#abb2bf', 'T', '#e5c07b', '> {', '#abb2bf' },
  @{ n = 10; y = 9;   seg = '    ', '#abb2bf', '/// Look up an entry, counting every hit.', '#7f848e' },
  @{ n = 11; y = 10;  seg = '    pub ', '#c678dd', 'fn ', '#c678dd', 'get', '#61afef', '(&', '#abb2bf', 'self', '#e5c07b', ', ', '#abb2bf', 'key', '#e06c75', ': ', '#abb2bf', '&', '#abb2bf', 'str', '#e5c07b', ') -> ', '#abb2bf', 'Option', '#e5c07b', '<&', '#abb2bf', 'Entry', '#e5c07b', '> {', '#abb2bf' },
  @{ n = 12; y = 11;  seg = '        ', '#abb2bf', 'let ', '#c678dd', 'count', '#e06c75', ' = ', '#56b6c2', '42', '#d19a66', ';', '#abb2bf' },
  @{ n = 13; y = 12;  seg = '        ', '#abb2bf', 'let ', '#c678dd', 'label', '#e06c75', ' = ', '#56b6c2', '"cache hit"', '#98c379', ';', '#abb2bf' },
  @{ n = 14; y = 13;  seg = '        ', '#abb2bf', '// ', '#7f848e', 'the chrome stays darcula, the lexer does not', '#7f848e' },
  @{ n = 15; y = 14;  seg = '        self', '#e5c07b', '.', '#abb2bf', 'entries', '#e06c75', '.', '#abb2bf', 'get', '#61afef', '(', '#abb2bf', 'key', '#e06c75', ')', '#abb2bf' },
  @{ n = 16; y = 15;  seg = '    }', '#abb2bf' },
  @{ n = 17; y = 16;  seg = '}', '#abb2bf' },
  @{ n = 18; y = 17;  seg = '' },
  @{ n = 19; y = 18;  seg = 'fn ', '#c678dd', 'main', '#61afef', '() {', '#abb2bf' },
  @{ n = 20; y = 19;  seg = '    ', '#abb2bf', 'println', '#61afef', '!(', '#abb2bf', '"{} ms"', '#98c379', ', ', '#abb2bf', 'elapsed', '#e06c75', '.', '#abb2bf', 'as_millis', '#61afef', '());', '#abb2bf' },
  @{ n = 21; y = 20;  seg = '}', '#abb2bf' }
)

foreach ($line in $lines) {
  $y = $ey + 12 + $line.y * $lineH
  $br = New-Object System.Drawing.SolidBrush (C $(if ($line.n -eq 11) { $lineNoActive } else { $lineNo }))
  $rect = New-Object System.Drawing.RectangleF ($ex, $y, 48, $lineH)
  $sf = New-Object System.Drawing.StringFormat
  $sf.Alignment = 'Far'
  $g.DrawString([string]$line.n, $monoFont, $br, $rect, $sf)
  $sf.Dispose(); $br.Dispose()

  $x = [single]($ex + 66)
  for ($i = 0; $i -lt $line.seg.Count; $i += 2) {
    $text = [string]$line.seg[$i]
    if ($text.Length -gt 0) {
      $br = New-Object System.Drawing.SolidBrush (C $line.seg[$i + 1])
      $g.DrawString($text, $monoFont, $br, [single]$x, [single]$y, [System.Drawing.StringFormat]::GenericTypographic)
      $br.Dispose()
      $x += [single]($text.Length * $charW)
    }
  }
}

# suggestion widget
$wx = $ex + 66; $wy = 372; $ww = 400; $wh = 96
Fill $wx $wy $ww $wh $widget
Fill $wx $wy $ww 1 $border
Fill ($wx + 1) ($wy + $wh - 1) ($ww - 2) 1 $border
Fill $wx $wy 1 $wh $border
Fill ($wx + $ww - 1) $wy 1 $wh $border
Fill ($wx + 1) ($wy + 19) ($ww - 2) 20 $listSel
$entries = @(
  @{ t = 'get'; d = 'fn(&self, key: &str) -> Option<&Entry>'; y = $wy + 3; b = $true },
  @{ t = 'get_or_insert'; d = 'fn(&mut self, key: String) -> &mut Entry'; y = $wy + 25; b = $false },
  @{ t = 'get_mut'; d = 'fn(&mut self, key: &str) -> &mut Option<&Entry>'; y = $wy + 47; b = $false },
  @{ t = 'grow'; d = 'fn(&mut self, extra: usize)'; y = $wy + 69; b = $false }
)
foreach ($e in $entries) {
  $br = New-Object System.Drawing.SolidBrush (C $(if ($e.b) { '#f0f0f0' } else { '#abb2bf' }))
  $g.DrawString($e.t, $uiFont, $br, $wx + 26, $e.y)
  $br.Dispose()
  $br = New-Object System.Drawing.SolidBrush (C '#808080')
  $g.DrawString($e.d, $smallFont, $br, $wx + 112, $e.y + 2)
  $br.Dispose()
}

# scrollbar
Fill ($W - 26) $ey 10 $eh '#323232'
Fill ($W - 26) ($ey + 120) 10 160 '#4E5254'

# status bar
Fill 0 ($H - 22) 150 22 $listSel
$br = New-Object System.Drawing.SolidBrush (C '#f0f0f0')
$g.DrawString('main*   Darcula x One Dark Pro Mix', $smallFont, $br, 10, $H - 17)
$br.Dispose()
$br = New-Object System.Drawing.SolidBrush (C '#bbbbbb')
$g.DrawString('0 errors   0 warnings', $smallFont, $br, 240, $H - 17)
$g.DrawString('UTF-8   LF   Rust   Ln 11, Col 5', $smallFont, $br, 780, $H - 17)
$br.Dispose()

$outDir = Join-Path $PSScriptRoot '..\darcula-onedark-mix'
if (-not (Test-Path $outDir)) { New-Item -ItemType Directory -Path $outDir | Out-Null }
$out = Join-Path $outDir 'preview.png'
$bmp.Save($out, [System.Drawing.Imaging.ImageFormat]::Png)
$g.Dispose(); $bmp.Dispose()
Write-Host "preview written: $out"
