# DataCrawler

범용 데이터 크롤링 도구 - 웹, 이미지, 영상에서 데이터를 수집하여 CSV 파일로 변환합니다.

## 🚀 주요 기능

- **웹 크롤링**: HTML 페이지에서 데이터 추출 (Playwright)
- **이미지 OCR**: 이미지 내 텍스트 인식 (Tesseract.js)
- **영상 처리**: 자막 추출 또는 음성 인식 (FFmpeg + Whisper)
- **CSV 출력**: 수집한 데이터를 정의된 구조에 맞춰 CSV로 저장

## 📦 설치

```bash
npm install
```

## 🛠 사용 방법

### 1. 대화형 모드 (추천)

```bash
npm run dev
# 또는
npm run crawl
```

대화형 프롬프트에서:
1. 테이블 이름 입력
2. 컬럼 추가 (이름, 타입, 소스 타입 등)
3. 크롤링 소스 지정
4. 출력 파일 경로 입력

### 2. 스키마 파일 사용 (향후 지원)

```bash
npm run crawl -- --schema schema.yaml --output output.csv
```

## 📋 예시

### 웹 크롤링 예시
```
테이블 이름: product_reviews
컬럼:
  - title (string) → 웹 선택자: h1.product-title
  - review (string) → 웹 선택자: .review-content
```

### 이미지 OCR 예시
```
테이블 이름: document_texts
컬럼:
  - text (string) → 이미지: ./images/doc1.jpg
```

### 영상 처리 예시
```
테이블 이름: video_transcripts
컬럼:
  - transcript (string) → 영상: ./videos/video1.mp4
```

## ⚙️ 필수 도구

### FFmpeg 설치 (영상 처리용)

**Windows:**
1. [FFmpeg 다운로드](https://ffmpeg.org/download.html)
2. 압축 해제 후 `ffmpeg.exe`를 PATH에 추가

**macOS:**
```bash
brew install ffmpeg
```

**Linux:**
```bash
sudo apt-get install ffmpeg
```

### Whisper 설치 (음성 인식용)

Python이 설치되어 있어야 합니다:

```bash
pip install openai-whisper
```

또는 시스템에 직접 설치:
```bash
# macOS/Linux
pip3 install openai-whisper

# Windows
pip install openai-whisper
```

## 📝 환경 변수

`.env` 파일 (선택적):
```
# Whisper 모델 크기 (tiny, base, small, medium, large)
WHISPER_MODEL=base
```

## 🐛 문제 해결

### Playwright 브라우저 설치
```bash
npx playwright install
```

### Tesseract 언어 데이터 (한글 지원)
Tesseract.js는 브라우저에서 자동 다운로드하지만, 로컬 Tesseract가 필요할 경우:
- [Tesseract 언어 데이터](https://github.com/tesseract-ocr/tessdata)

## 📄 라이선스

MIT



