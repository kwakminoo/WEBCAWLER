# FFmpeg 찾기 및 환경 변수 설정 스크립트

Write-Host "🔍 FFmpeg 폴더 찾는 중..." -ForegroundColor Cyan

# 가능한 경로들 확인
$possiblePaths = @(
    "$env:USERPROFILE\Desktop\오픈소스파일",
    "$env:USERPROFILE\OneDrive\Desktop\오픈소스파일",
    "C:\Users\$env:USERNAME\Desktop\오픈소스파일",
    "C:\Users\$env:USERNAME\OneDrive\Desktop\오픈소스파일"
)

$ffmpegPath = $null

foreach ($path in $possiblePaths) {
    if (Test-Path $path) {
        Write-Host "✅ 폴더 발견: $path" -ForegroundColor Green
        
        # FFmpeg 폴더 찾기
        $dirs = Get-ChildItem $path -Directory -ErrorAction SilentlyContinue
        foreach ($dir in $dirs) {
            $binPath = Join-Path $dir.FullName "bin"
            $ffmpegExe = Join-Path $binPath "ffmpeg.exe"
            
            if (Test-Path $ffmpegExe) {
                $ffmpegPath = $binPath
                Write-Host "✅ FFmpeg 발견: $ffmpegPath" -ForegroundColor Green
                break
            }
        }
        
        if ($ffmpegPath) { break }
    }
}

if (-not $ffmpegPath) {
    Write-Host "❌ FFmpeg를 찾을 수 없습니다." -ForegroundColor Red
    Write-Host "`n바탕화면의 '오픈소스파일' 폴더 내에 FFmpeg 압축을 푼 폴더가 있는지 확인해주세요." -ForegroundColor Yellow
    Write-Host "예: 오픈소스파일\ffmpeg-6.1.1-essentials_build\bin\ffmpeg.exe" -ForegroundColor Yellow
    exit
}

Write-Host "`n📝 환경 변수에 추가하는 중..." -ForegroundColor Cyan

# 현재 사용자 PATH 확인
$currentPath = [Environment]::GetEnvironmentVariable("Path", "User")

if ($currentPath -notlike "*$ffmpegPath*") {
    # 환경 변수에 추가
    [Environment]::SetEnvironmentVariable("Path", "$currentPath;$ffmpegPath", "User")
    Write-Host "✅ 환경 변수에 추가되었습니다: $ffmpegPath" -ForegroundColor Green
    Write-Host "`n⚠️  새 터미널을 열어야 적용됩니다!" -ForegroundColor Yellow
} else {
    Write-Host "✅ 이미 환경 변수에 추가되어 있습니다." -ForegroundColor Green
}

Write-Host "`n🔍 설치 확인 중..." -ForegroundColor Cyan

# 현재 세션에 PATH 추가 (즉시 적용)
$env:Path = "$env:Path;$ffmpegPath"

# FFmpeg 버전 확인
try {
    $version = & ffmpeg -version 2>&1 | Select-Object -First 1
    Write-Host "✅ FFmpeg 설치 확인: $version" -ForegroundColor Green
    Write-Host "`n🎉 완료! 이제 FFmpeg를 사용할 수 있습니다." -ForegroundColor Green
} catch {
    Write-Host "⚠️  새 터미널을 열어서 확인해주세요: ffmpeg -version" -ForegroundColor Yellow
}

