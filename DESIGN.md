# 데이터 크롤링 프로그램 설계 문서

## 📋 프로젝트 개요

### 목표
사용자가 정의한 테이블 구조에 맞춰 다양한 소스(웹, 이미지, 영상)에서 데이터를 수집하여 CSV 파일로 출력하는 범용 데이터 크롤링 도구

---

## 🎯 핵심 기능

1. **테이블 구조 정의**: 사용자가 컬럼 구조를 입력받음
2. **웹 크롤링**: HTML 페이지에서 데이터 추출
3. **이미지 OCR**: 이미지 내 텍스트 인식 및 추출
4. **영상 처리**: 자막 추출 또는 음성 인식을 통한 텍스트 추출
5. **CSV 출력**: 수집한 데이터를 정의된 구조에 맞춰 CSV로 저장

---

## 🛠 기술 스택 설계

### 언어/플랫폼
- **TypeScript + Node.js** (CLI 도구로 시작, 추후 웹 UI 확장 가능)
- 이유: 크로스 플랫폼, 풍부한 라이브러리 생태계, 타입 안정성

### 핵심 라이브러리

#### 1. 웹 크롤링
- **Puppeteer** 또는 **Playwright**
  - 이유: JavaScript 기반, 헤드리스 브라우저 지원, 동적 페이지 처리 가능
  - 선택: **Playwright** (더 나은 성능, 크로스 브라우저 지원)

#### 2. 이미지 OCR (광학 문자 인식)
- **옵션 A: 오픈소스 (무료)**
  - `tesseract.js` + `node-tesseract-ocr`
  - 장점: 완전 무료, 오프라인 가능
  - 단점: 정확도 낮음 (약 70-85%), 한글 인식 제한적
  
- **옵션 B: AI API (유료, 높은 정확도)**
  - **Google Cloud Vision API** (추천)
    - 한글 인식 우수 (95%+), 다양한 이미지 형식 지원
    - 가격: 1000회당 $1.50
  - **Azure Computer Vision** (대안)
  - **AWS Textract** (대안)

- **추천 전략**: 하이브리드
  - 기본: `tesseract.js` (무료)
  - 옵션: Google Cloud Vision API (정확도가 중요한 경우)
  - 사용자가 API 키를 제공하면 API 우선 사용

#### 3. 영상/음성 처리
- **자막 추출**
  - `ffmpeg` (Node.js: `fluent-ffmpeg`)
  - `.srt`, `.vtt`, `.ass` 등 자막 파일에서 텍스트 추출
  
- **음성 인식 (자막 없을 때)**
  - **옵션 A: 오픈소스 (무료)**
    - **Whisper** (OpenAI, 오픈소스)
      - `whisper-node` 또는 Python 서브프로세스 호출
      - 장점: 무료, 오프라인 가능, 다국어 지원 우수
      - 단점: 처리 속도 느림 (CPU/GPU 의존)
  
  - **옵션 B: AI API (유료, 빠름)**
    - **Azure Speech-to-Text** (추천)
      - 실시간 처리 가능, 한글 지원 우수
      - 가격: 시간당 $1.00
    - **Google Speech-to-Text** (대안)
    - **AWS Transcribe** (대안)

- **추천 전략**: 
  - 우선순위: 자막 파일 → Whisper (오픈소스) → API (사용자 선택)

#### 4. 데이터 처리
- **CSV 생성**: `csv-writer` 또는 `papaparse`
- **스키마 검증**: `zod` (TypeScript 스키마 검증)
- **설정 관리**: `dotenv` (.env 파일)
- **CLI 인터페이스**: `commander` + `inquirer` (대화형 입력)

#### 5. 영상/오디오 파일 처리
- **FFmpeg**: `fluent-ffmpeg`
  - 비디오/오디오 추출, 자막 추출, 오디오 분리

---

## 📂 프로젝트 구조

```
DataCrawler/
├── src/
│   ├── config/
│   │   ├── schema.ts          # 테이블 스키마 정의 및 검증
│   │   └── env.ts             # 환경 변수 관리
│   ├── crawlers/
│   │   ├── base/
│   │   │   └── BaseCrawler.ts      # 크롤러 기본 클래스
│   │   ├── web/
│   │   │   ├── WebCrawler.ts       # 웹 크롤링
│   │   │   └── SelectorEngine.ts   # CSS/XPath 선택자 처리
│   │   ├── image/
│   │   │   ├── ImageCrawler.ts     # 이미지 처리
│   │   │   ├── OCRTesseract.ts     # Tesseract OCR
│   │   │   └── OCRGoogleVision.ts  # Google Vision API
│   │   └── video/
│   │       ├── VideoCrawler.ts     # 영상 처리
│   │       ├── SubtitleExtractor.ts # 자막 추출
│   │       └── SpeechRecognizer.ts  # 음성 인식 (Whisper/API)
│   ├── processors/
│   │   ├── DataProcessor.ts        # 데이터 변환/정규화
│   │   └── CSVWriter.ts            # CSV 생성
│   ├── utils/
│   │   ├── file.ts                 # 파일 I/O
│   │   ├── logger.ts               # 로깅
│   │   └── error.ts                # 에러 처리
│   └── cli/
│       ├── index.ts                # CLI 진입점
│       ├── commands/
│       │   ├── init.ts             # 프로젝트 초기화
│       │   ├── crawl.ts            # 크롤링 실행
│       │   └── validate.ts         # 스키마 검증
│       └── prompts/
│           └── schema.ts           # 스키마 입력 프롬프트
├── .env.example                   # 환경 변수 예시
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## 🔄 데이터 흐름

```
1. 사용자 입력 (테이블 스키마 정의)
   ↓
2. 크롤링 소스 선택 (웹 URL, 이미지 파일, 영상 파일)
   ↓
3. 소스 타입별 처리
   ├─ 웹: Playwright로 페이지 로드 → 선택자로 데이터 추출
   ├─ 이미지: OCR 실행 (Tesseract 또는 API)
   └─ 영상: 자막 추출 → 없으면 음성 인식
   ↓
4. 데이터 정규화 및 검증
   ↓
5. CSV 파일 생성
```

---

## 📊 테이블 스키마 정의 형식

### 예시: JSON 형식
```json
{
  "tableName": "product_reviews",
  "columns": [
    {
      "name": "title",
      "type": "string",
      "required": true,
      "source": {
        "type": "web",
        "selector": "h1.product-title"
      }
    },
    {
      "name": "review_text",
      "type": "string",
      "required": true,
      "source": {
        "type": "web",
        "selector": ".review-content"
      }
    },
    {
      "name": "image_text",
      "type": "string",
      "source": {
        "type": "image",
        "path": "./images/review-{index}.jpg",
        "ocr": {
          "provider": "tesseract",
          "language": "kor+eng"
        }
      }
    },
    {
      "name": "video_transcript",
      "type": "string",
      "source": {
        "type": "video",
        "path": "./videos/review-{index}.mp4",
        "extract": "subtitle",
        "fallback": "speech"
      }
    }
  ]
}
```

### 예시: YAML 형식 (더 읽기 쉬움)
```yaml
tableName: product_reviews
columns:
  - name: title
    type: string
    required: true
    source:
      type: web
      selector: h1.product-title
  
  - name: review_text
    type: string
    required: true
    source:
      type: web
      selector: .review-content
  
  - name: image_text
    type: string
    source:
      type: image
      path: ./images/review-{index}.jpg
      ocr:
        provider: tesseract
        language: kor+eng
  
  - name: video_transcript
    type: string
    source:
      type: video
      path: ./videos/review-{index}.mp4
      extract: subtitle
      fallback: speech
```

---

## 🚀 구현 단계

### Phase 1: 기본 인프라
1. 프로젝트 초기화 (TypeScript, 패키지 설치)
2. 기본 클래스 구조 (BaseCrawler, DataProcessor)
3. CLI 인터페이스 (commander, inquirer)
4. 스키마 정의 및 검증 (Zod)

### Phase 2: 웹 크롤링
1. Playwright 설정
2. 웹 크롤러 구현
3. 선택자 엔진 (CSS/XPath)
4. 데이터 추출 및 정규화

### Phase 3: 이미지 OCR
1. Tesseract.js 통합
2. 이미지 전처리 (크기 조정, 밝기 조정)
3. Google Vision API 통합 (선택적)
4. OCR 결과 후처리

### Phase 4: 영상 처리
1. FFmpeg 통합 (자막 추출)
2. Whisper 통합 (음성 인식)
3. API 통합 (Azure/Google Speech, 선택적)
4. 영상/오디오 전처리

### Phase 5: CSV 생성 및 통합
1. CSV Writer 구현
2. 데이터 매핑 및 검증
3. 에러 처리 및 로깅
4. 통합 테스트

---

## 💰 비용 고려사항

### 무료 옵션
- Tesseract.js: 완전 무료
- Whisper: 완전 무료 (로컬 실행)
- FFmpeg: 완전 무료

### 유료 옵션 (선택적)
- Google Cloud Vision API: $1.50 / 1000회
- Azure Speech-to-Text: $1.00 / 시간
- Google Speech-to-Text: $0.006 / 15초

**권장**: 무료 오픈소스 우선 사용, 필요시 API 옵션 제공

---

## 🔒 제약사항 및 고려사항

### 1. 법적/윤리적 고려
- robots.txt 준수
- 저작권 존중
- 과도한 요청 방지 (Rate Limiting)

### 2. 성능
- 병렬 처리 지원 (여러 소스 동시 처리)
- 대용량 파일 처리 (스트리밍)

### 3. 에러 처리
- 네트워크 오류
- 파일 읽기 실패
- OCR/음성 인식 실패
- 부분 실패 시 복구 전략

### 4. 확장성
- 새로운 소스 타입 추가 용이
- 플러그인 구조 고려

---

## 📝 사용 예시

### CLI 명령어
```bash
# 프로젝트 초기화
npm run crawl init

# 스키마 파일로 크롤링 실행
npm run crawl -- --schema schema.yaml --output output.csv

# 대화형 모드
npm run crawl interactive
```

---

## ✅ 다음 단계

이 설계가 승인되면 다음을 구현합니다:
1. 프로젝트 초기화 및 기본 구조
2. 웹 크롤링 기능
3. 이미지 OCR 기능
4. 영상 처리 기능
5. CSV 출력 기능

준비되면 "만들어줘"라고 말씀해 주세요!



