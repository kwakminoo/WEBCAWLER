# FFmpeg 환경 변수 설정 (최종)

$binPath = "C:\Users\kwakm\OneDrive\Desktop\오픈소스 파일\ffmpeg-8.0-essentials_build\bin"

# 파일 존재 확인
$ffmpegExe = Join-Path $binPath "ffmpeg.exe"
if ([System.IO.File]::Exists($ffmpegExe)) {
    Write-Host "✅ FFmpeg found: $ffmpegExe" -ForegroundColor Green
    
    # 환경 변수에 추가
    $currentPath = [Environment]::GetEnvironmentVariable("Path", "User")
    
    if ($currentPath -notlike "*$binPath*") {
        $newPath = if ($currentPath) { "$currentPath;$binPath" } else { $binPath }
        [Environment]::SetEnvironmentVariable("Path", $newPath, "User")
        Write-Host "✅ Added to PATH: $binPath" -ForegroundColor Green
    } else {
        Write-Host "✅ Already in PATH" -ForegroundColor Yellow
    }
    
    # 현재 세션에 즉시 적용
    $env:Path = "$env:Path;$binPath"
    
    # 확인
    Write-Host "`n🔍 Verifying installation..." -ForegroundColor Cyan
    try {
        $version = & $ffmpegExe -version 2>&1 | Select-Object -First 1
        Write-Host "✅ $version" -ForegroundColor Green
        Write-Host "`n🎉 FFmpeg is ready to use!" -ForegroundColor Green
        Write-Host "⚠️  Please restart your terminal for PATH to take effect globally." -ForegroundColor Yellow
    } catch {
        Write-Host "⚠️  Please restart terminal and run: ffmpeg -version" -ForegroundColor Yellow
    }
} else {
    Write-Host "❌ FFmpeg.exe not found at: $ffmpegExe" -ForegroundColor Red
    Write-Host "Please verify the path is correct." -ForegroundColor Yellow
}

