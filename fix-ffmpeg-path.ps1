# FFmpeg 경로 수정 스크립트

Write-Host "FFmpeg 경로 수정 중..." -ForegroundColor Cyan

$binPath = "C:\Users\kwakm\OneDrive\Desktop\오픈소스 파일\ffmpeg-8.0-essentials_build\bin"

# 파일 존재 확인
$ffmpegExe = Join-Path $binPath "ffmpeg.exe"
if (-not (Test-Path $ffmpegExe)) {
    Write-Host "❌ FFmpeg.exe를 찾을 수 없습니다: $ffmpegExe" -ForegroundColor Red
    Write-Host "파일이 실제로 존재하는지 확인해주세요." -ForegroundColor Yellow
    exit
}

Write-Host "✅ FFmpeg.exe 발견: $ffmpegExe" -ForegroundColor Green

# 현재 사용자 PATH 가져오기
$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")

# PATH에 추가 (중복 방지)
$pathArray = $currentPath -split ';' | Where-Object { $_ -and $_ -ne $binPath }
$newPath = ($pathArray + $binPath) -join ';'

# 환경 변수 설정
[Environment]::SetEnvironmentVariable("Path", $newPath, "User")

Write-Host "✅ 환경 변수 업데이트 완료!" -ForegroundColor Green
Write-Host "`n추가된 경로: $binPath" -ForegroundColor Cyan

# 현재 세션에 즉시 적용
$env:Path = "$env:Path;$binPath"

# 테스트
Write-Host "`n테스트 중..." -ForegroundColor Cyan
try {
    $result = & $ffmpegExe -version 2>&1 | Select-Object -First 1
    Write-Host "✅ $result" -ForegroundColor Green
    Write-Host "`n🎉 성공! 새 터미널을 열어서 'ffmpeg -version'을 실행해보세요." -ForegroundColor Green
} catch {
    Write-Host "⚠️  새 터미널을 열어서 확인해주세요." -ForegroundColor Yellow
}

Write-Host "`n⚠️  참고: 환경 변수 적용을 위해 새 터미널을 열거나 컴퓨터를 재시작하세요." -ForegroundColor Yellow

