param(
    [string]$SourcePath = ""
)

Add-Type -AssemblyName System.Drawing

if (-not $SourcePath) {
    $possibleFiles = @(
        (Join-Path $PSScriptRoot "..\Picture\logo app depan.jpg"),
        (Join-Path $PSScriptRoot "..\Picture\logo app depan.png"),
        (Join-Path $PSScriptRoot "..\Picture\Logo Icon 1.png")
    )
    foreach ($f in $possibleFiles) {
        if (Test-Path $f) {
            $SourcePath = $f
            break
        }
    }
}

if (-not (Test-Path $SourcePath)) {
    Write-Error "Source image not found: $SourcePath"
    exit 1
}

Write-Host "Using Source Image: $SourcePath"
$srcImage = [System.Drawing.Bitmap]::FromFile($SourcePath)

# Sample background color from top-left or use #112B4A
$cornerPixel = $srcImage.GetPixel(5, 5)
$bgColorHex = "#{0:X2}{1:X2}{2:X2}" -f $cornerPixel.R, $cornerPixel.G, $cornerPixel.B
Write-Host "Detected Background Color: $bgColorHex"
$navyColor = [System.Drawing.ColorTranslator]::FromHtml($bgColorHex)

# Update ic_launcher_background.xml
$colorsFile = Join-Path $PSScriptRoot "..\android\app\src\main\res\values\ic_launcher_background.xml"
if (Test-Path $colorsFile) {
    $xmlContent = @"
<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">$bgColorHex</color>
</resources>
"@
    Set-Content -Path $colorsFile -Value $xmlContent -Encoding UTF8
    Write-Host "Updated ic_launcher_background.xml to $bgColorHex"
}

function Resize-Image {
    param(
        [System.Drawing.Bitmap]$source,
        [int]$width,
        [int]$height,
        [string]$outputPath,
        [bool]$containInNavy = $false,
        [double]$scaleFactor = 1.0
    )

    $destBmp = New-Object System.Drawing.Bitmap $width, $height
    $graphics = [System.Drawing.Graphics]::FromImage($destBmp)
    $graphics.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    if ($containInNavy) {
        $graphics.Clear($navyColor)
        # Scale and center
        $targetW = [int]($width * $scaleFactor)
        $targetH = [int]($height * $scaleFactor)
        if ($targetW -gt $width -or $targetH -gt $height) {
            $ratio = [Math]::Min($width / $source.Width, $height / $source.Height) * $scaleFactor
            $targetW = [int]($source.Width * $ratio)
            $targetH = [int]($source.Height * $ratio)
        }
        $x = [int](($width - $targetW) / 2)
        $y = [int](($height - $targetH) / 2)
        $graphics.DrawImage($source, $x, $y, $targetW, $targetH)
    } else {
        $graphics.Clear([System.Drawing.Color]::Transparent)
        $graphics.DrawImage($source, 0, 0, $width, $height)
    }

    $graphics.Dispose()
    $dir = [System.IO.Path]::GetDirectoryName($outputPath)
    if ($dir -and -not (Test-Path $dir)) { New-Item -ItemType Directory -Force -Path $dir | Out-Null }
    $destBmp.Save($outputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $destBmp.Dispose()
    Write-Host "Generated: $outputPath ($width x $height)"
}

# 1. Update launcher icons (mipmap)
$mipmapSizes = @{
    "android/app/src/main/res/mipmap-mdpi" = 48
    "android/app/src/main/res/mipmap-hdpi" = 72
    "android/app/src/main/res/mipmap-xhdpi" = 96
    "android/app/src/main/res/mipmap-xxhdpi" = 144
    "android/app/src/main/res/mipmap-xxxhdpi" = 192
}

$foregroundSizes = @{
    "android/app/src/main/res/mipmap-mdpi" = 108
    "android/app/src/main/res/mipmap-hdpi" = 162
    "android/app/src/main/res/mipmap-xhdpi" = 216
    "android/app/src/main/res/mipmap-xxhdpi" = 324
    "android/app/src/main/res/mipmap-xxxhdpi" = 432
}

foreach ($folder in $mipmapSizes.Keys) {
    $size = $mipmapSizes[$folder]
    $fgSize = $foregroundSizes[$folder]
    Resize-Image -source $srcImage -width $size -height $size -outputPath "$folder/ic_launcher.png"
    Resize-Image -source $srcImage -width $size -height $size -outputPath "$folder/ic_launcher_round.png"
    # Adaptive foreground: contain with background or clean logo
    Resize-Image -source $srcImage -width $fgSize -height $fgSize -outputPath "$folder/ic_launcher_foreground.png" -containInNavy $true -scaleFactor 0.72
}

# 2. Update Splash Screens (drawable & drawable-port-* / drawable-land-*)
$splashConfigs = @(
    @{ path = "android/app/src/main/res/drawable/splash.png"; w = 480; h = 800; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-port-mdpi/splash.png"; w = 320; h = 480; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-port-hdpi/splash.png"; w = 480; h = 800; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-port-xhdpi/splash.png"; w = 720; h = 1280; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-port-xxhdpi/splash.png"; w = 960; h = 1600; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-port-xxxhdpi/splash.png"; w = 1280; h = 1920; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-land-mdpi/splash.png"; w = 480; h = 320; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-land-hdpi/splash.png"; w = 800; h = 480; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-land-xhdpi/splash.png"; w = 1280; h = 720; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-land-xxhdpi/splash.png"; w = 1600; h = 960; scale = 0.55 },
    @{ path = "android/app/src/main/res/drawable-land-xxxhdpi/splash.png"; w = 1920; h = 1280; scale = 0.55 }
)

foreach ($sc in $splashConfigs) {
    Resize-Image -source $srcImage -width $sc.w -height $sc.h -outputPath $sc.path -containInNavy $true -scaleFactor $sc.scale
}

# 3. Web Favicons
Resize-Image -source $srcImage -width 64 -height 64 -outputPath "favicon.png"
Resize-Image -source $srcImage -width 64 -height 64 -outputPath "www/favicon.png"

# 4. Assets directory copies
Resize-Image -source $srcImage -width 1024 -height 1024 -outputPath "assets/icon-only.png"
Resize-Image -source $srcImage -width 1024 -height 1024 -outputPath "assets/icon-background.png" -containInNavy $true -scaleFactor 1.0
Resize-Image -source $srcImage -width 1024 -height 1024 -outputPath "assets/icon.png"
Resize-Image -source $srcImage -width 2732 -height 2732 -outputPath "assets/splash.png" -containInNavy $true -scaleFactor 0.5

$srcImage.Dispose()
Write-Host "All assets generated successfully from $SourcePath!"
