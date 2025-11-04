# FFmpeg 환경 변수 설정 스크립트

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FFmpeg 환경 변수 설정" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# 사용자에게 경로 입력 받기
Write-Host "FFmpeg가 압축 해제된 폴더의 경로를 입력하세요." -ForegroundColor Yellow
Write-Host "예: C:\Users\kwakm\OneDrive\Desktop\오픈소스파일\ffmpeg-6.1.1-essentials_build" -ForegroundColor Gray
Write-Host ""

$ffmpegFolder = Read-Host "FFmpeg 폴더 경로"

if (-not $ffmpegFolder) {
    Write-Host "❌ 경로가 입력되지 않았습니다." -ForegroundColor Red
    exit
}

# bin 폴더 경로 확인
$binPath = Join-Path $ffmpegFolder "bin"
$ffmpegExe = Join-Path $binPath "ffmpeg.exe"

if (-not (Test-Path $ffmpegExe)) {
    Write-Host "❌ FFmpeg를 찾을 수 없습니다: $ffmpegExe" -ForegroundColor Red
    Write-Host "`n올바른 경로를 확인해주세요." -ForegroundColor Yellow
    exit
}

Write-Host "`n✅ FFmpeg 발견: $ffmpegExe" -ForegroundColor Green

# 환경 변수에 추가
Write-Host "`n📝 환경 변수에 추가하는 중..." -ForegroundColor Cyan

$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")

if ($currentPath -notlike "*$binPath*") {
    [Environment]::SetEnvironmentVariable("Path", "$currentPath;$binPath", "User")
    Write-Host "✅ 환경 변수에 추가되었습니다!" -ForegroundColor Green
} else {
    Write-Host "✅ 이미 환경 변수에 추가되어 있습니다." -ForegroundColor Green
}

# 현재 세션에 즉시 적용
$env:Path = "$env:Path;$binPath"

Write-Host "`n🔍 설치 확인 중..." -ForegroundColor Cyan
try {
    $version = & ffmpeg -version 2>&1 | Select-Object -First 1
    Write-Host "✅ $version" -ForegroundColor Green
    Write-Host "`n🎉 완료! FFmpeg가 설치되었습니다." -ForegroundColor Green
    Write-Host "`n⚠️  참고: 새 터미널을 열면 환경 변수가 적용됩니다." -ForegroundColor Yellow
} catch {
    Write-Host "⚠️  새 터미널을 열어서 확인해주세요: ffmpeg -version" -ForegroundColor Yellow
}

