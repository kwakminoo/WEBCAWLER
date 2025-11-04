# FFmpeg 테스트

$binPath = "C:\Users\kwakm\OneDrive\Desktop\오픈소스 파일\ffmpeg-8.0-essentials_build\bin"
$env:Path = "$env:Path;$binPath"

Write-Host "Testing FFmpeg installation..." -ForegroundColor Cyan
try {
    $version = ffmpeg -version 2>&1 | Select-Object -First 1
    Write-Host "✅ $version" -ForegroundColor Green
    Write-Host "`n🎉 FFmpeg is working!" -ForegroundColor Green
} catch {
    Write-Host "❌ FFmpeg not found in PATH" -ForegroundColor Red
    Write-Host "Please restart your terminal." -ForegroundColor Yellow
}

