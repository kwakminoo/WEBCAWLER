# 설치 가이드

## ✅ 이미 설치된 것들

다음 npm 패키지들은 `npm install`로 자동 설치되었습니다:
- ✅ Playwright (웹 크롤링)
- ✅ Tesseract.js (이미지 OCR)
- ✅ fluent-ffmpeg (FFmpeg Node.js 래퍼)
- ✅ 기타 유틸리티 패키지들

이들은 **프로젝트 폴더의 `node_modules` 폴더**에 자동으로 설치되어 있으며, 별도로 다운로드할 필요가 없습니다.

---

## ⚠️ 별도로 설치해야 하는 것들

### 1. FFmpeg (영상 처리용)

**Windows 설치 방법:**

1. **다운로드:**
   - https://ffmpeg.org/download.html 방문
   - 또는 직접 다운로드: https://www.gyan.dev/ffmpeg/builds/
   - `ffmpeg-release-essentials.zip` 다운로드

2. **설치:**
   - 압축 해제 (예: `C:\ffmpeg`)
   - 환경 변수 PATH에 추가:
     - `시작` → `환경 변수` 검색
     - `시스템 환경 변수 편집` → `환경 변수` 클릭
     - `시스템 변수`에서 `Path` 선택 → `편집`
     - `새로 만들기` → `C:\ffmpeg\bin` 추가
     - 확인 후 터미널 재시작

3. **확인:**
   ```powershell
   ffmpeg -version
   ```

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt-get update
sudo apt-get install ffmpeg
```

---

### 2. Whisper (음성 인식용)

✅ **이미 설치되어 있는 것으로 확인됨!**

Python이 설치되어 있고 `python -m whisper` 명령어가 작동합니다.

**만약 설치되어 있지 않다면:**
```bash
pip install openai-whisper
```

**확인:**
```bash
python -m whisper --help
```

---

## 🚀 빠른 설치 스크립트 (Windows)

FFmpeg만 빠르게 설치하고 싶다면:

1. **Chocolatey 사용 (권장):**
   ```powershell
   # Chocolatey 설치 (관리자 권한 필요)
   Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
   
   # FFmpeg 설치
   choco install ffmpeg
   ```

2. **Scoop 사용:**
   ```powershell
   # Scoop 설치
   Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
   irm get.scoop.sh | iex
   
   # FFmpeg 설치
   scoop install ffmpeg
   ```

---

## ✅ 설치 확인

모든 것이 설치되었는지 확인:

```powershell
# Node.js 패키지 확인
node -e "console.log('Playwright:', require('playwright') ? 'OK' : 'NO'); console.log('Tesseract:', require('tesseract.js') ? 'OK' : 'NO');"

# FFmpeg 확인
ffmpeg -version

# Whisper 확인
python -m whisper --help
```

---

## 📝 참고

- **npm 패키지들**은 프로젝트 폴더에만 설치되며, 전역적으로 설치할 필요가 없습니다.
- **FFmpeg와 Whisper**는 시스템 도구이므로 전역적으로 설치해야 합니다.
- 프로젝트를 다른 컴퓨터로 옮겨도 `npm install`만 실행하면 npm 패키지들은 자동 설치됩니다.


