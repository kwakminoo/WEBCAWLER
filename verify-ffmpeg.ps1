# FFmpeg 경로 확인 스크립트

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FFmpeg 경로 확인" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

$basePath = "C:\Users\kwakm\OneDrive\Desktop"
$targetPath = "C:\Users\kwakm\OneDrive\Desktop\오픈소스 파일\ffmpeg-8.0-essentials_build\bin\ffmpeg.exe"

Write-Host "1. 제공된 경로 확인:" -ForegroundColor Yellow
Write-Host "   $targetPath" -ForegroundColor Gray
if (Test-Path $targetPath) {
    Write-Host "   ✅ 파일 존재함" -ForegroundColor Green
} else {
    Write-Host "   ❌ 파일 없음" -ForegroundColor Red
}

Write-Host "`n2. 바탕화면 폴더 확인:" -ForegroundColor Yellow
Get-ChildItem $basePath -Directory -ErrorAction SilentlyContinue | ForEach-Object {
    Write-Host "   - $($_.Name)" -ForegroundColor Gray
    if ($_.Name -like "*오픈*" -or $_.Name -like "*ffmpeg*") {
        $ffmpegExe = Get-ChildItem $_.FullName -Recurse -Filter "ffmpeg.exe" -ErrorAction SilentlyContinue | Select-Object -First 1
        if ($ffmpegExe) {
            Write-Host "     ✅ FFmpeg 발견: $($ffmpegExe.FullName)" -ForegroundColor Green
        }
    }
}

Write-Host "`n3. 직접 확인:" -ForegroundColor Yellow
Write-Host "   파일 탐색기에서 다음 경로를 확인해주세요:" -ForegroundColor Gray
Write-Host "   C:\Users\kwakm\OneDrive\Desktop\오픈소스 파일\ffmpeg-8.0-essentials_build\bin\" -ForegroundColor Cyan
Write-Host "   이 폴더에 ffmpeg.exe 파일이 있어야 합니다." -ForegroundColor Gray

