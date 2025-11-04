# FFmpeg 설치 가이드 (Windows)

## 방법 1: Chocolatey 사용 (가장 쉬움) ⭐ 권장

### 1단계: Chocolatey 설치 (처음 한 번만)

**관리자 권한 PowerShell에서 실행:**

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
```

### 2단계: FFmpeg 설치

```powershell
choco install ffmpeg
```

### 3단계: 확인

터미널을 닫고 다시 열어서:

```powershell
ffmpeg -version
```

정상적으로 설치되면 버전 정보가 출력됩니다.

---

## 방법 2: Scoop 사용

### 1단계: Scoop 설치 (처음 한 번만)

**일반 PowerShell에서 실행:**

```powershell
Set-ExecutionPolicy RemoteSigned -Scope CurrentUser
irm get.scoop.sh | iex
```

### 2단계: FFmpeg 설치

```powershell
scoop install ffmpeg
```

### 3단계: 확인

```powershell
ffmpeg -version
```

---

## 방법 3: 수동 설치 (직접 다운로드)

### 1단계: 다운로드

1. https://www.gyan.dev/ffmpeg/builds/ 방문
2. **"ffmpeg-release-essentials.zip"** 다운로드
   - 또는 직접 링크: https://www.gyan.dev/ffmpeg/builds/ffmpeg-release-essentials.zip

### 2단계: 압축 해제

1. 다운로드한 `ffmpeg-release-essentials.zip` 압축 해제
2. `ffmpeg-xxxx-essentials_build` 폴더가 생성됨
3. 이 폴더를 원하는 위치로 이동 (예: `C:\ffmpeg`)

### 3단계: 환경 변수 설정

1. **Windows 키 + R** → `sysdm.cpl` 입력 → Enter
2. **고급** 탭 → **환경 변수** 클릭
3. **시스템 변수** 섹션에서 **Path** 선택 → **편집** 클릭
4. **새로 만들기** 클릭
5. FFmpeg의 `bin` 폴더 경로 입력 (예: `C:\ffmpeg\bin`)
6. **확인** 클릭 (모든 창 닫기)

### 4단계: 확인

**새 터미널을 열어서:**

```powershell
ffmpeg -version
```

정상적으로 설치되면 버전 정보가 출력됩니다.

---

## 설치 확인

설치 후 다음 명령어로 확인:

```powershell
ffmpeg -version
```

정상적으로 설치되었다면 다음과 같은 정보가 출력됩니다:
```
ffmpeg version 6.x.x ...
```

---

## 문제 해결

### "ffmpeg를 찾을 수 없습니다" 오류

1. **터미널을 완전히 닫고 다시 열어보세요** (환경 변수 적용)
2. 환경 변수가 제대로 설정되었는지 확인:
   ```powershell
   $env:Path
   ```
   출력에 `ffmpeg\bin` 경로가 포함되어 있어야 합니다.

3. 수동으로 PATH에 추가했다면, 컴퓨터를 재시작해보세요.

---

## 추천 방법

**Chocolatey 방법을 추천합니다:**
- ✅ 가장 간단하고 빠름
- ✅ 자동으로 PATH 설정
- ✅ 업데이트 관리 용이


