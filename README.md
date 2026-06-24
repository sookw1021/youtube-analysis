# YouTube 채널·댓글 분석 대시보드

> YouTube 채널 전체 지표를 즉시 파악하고, 선택한 영상의 댓글을 AI(GPT-5.5)로 분석해 인사이트를 시각화하는 Next.js 웹 애플리케이션

---

## 주요 기능

### 1. 채널 전체 분석 (YouTube 데이터 기반, AI 불필요)
- 채널 URL / `@핸들` / 채널명으로 검색
- **일반·라이브 / Shorts 탭 분리** 분석
  - 영상 길이(≤60초)를 YouTube API `contentDetails`로 자동 감지
  - 탭별 독립 지표: 평균 조회수·참여율·좋아요율·댓글율
  - 조회수 TOP 10 / 참여율 TOP 10 차트
  - 최근 12개월 업로드 빈도 차트

### 2. 채널 AI 자동 분석 (채널 페이지 인라인)
- 조회수 상위 5개 영상을 자동 선택해 GPT-5.5로 분석
- 결과를 채널 페이지에 바로 표시
  - 긍정 비율 / NPS 지수 / 총 댓글 수
  - 감성 분포 파이 차트 / 주제 분포 막대 차트
  - AI 인사이트: 종합 요약·칭찬·불만·개선 제안
  - 대표 댓글 목록

### 3. 선택 영상 심층 분석 (별도 대시보드)
- 영상 썸네일 그리드에서 분석할 영상 다중 선택
- 선택 영상의 댓글을 수집·분류·요약
- 결과 대시보드: 지표 카드 / 영상별 비교 차트 / AI 인사이트 / 대표 댓글

---

## 기술 스택

| 영역 | 기술 |
|---|---|
| 프레임워크 | Next.js 16 (App Router, TypeScript) |
| 스타일 | Tailwind CSS |
| 차트 | Recharts |
| YouTube API | YouTube Data API v3 (서버측 fetch) |
| AI | OpenAI SDK ^6.44.0 / **GPT-5.5** (`temperature` 미지원, 기본값 사용) |
| 테스트 | Playwright |

---

## 시작하기

### 1. 의존성 설치

```bash
npm install
```

### 2. 환경 변수 설정

`.env.local` 파일을 프로젝트 루트에 생성합니다.  
이 파일은 `.gitignore`에 포함되어 있으므로 **절대 저장소에 커밋되지 않습니다.**

```bash
# .env.local
YOUTUBE_API_KEY=your_youtube_data_api_v3_key
OPENAI_API_KEY=your_openai_api_key
```

> ⚠️ `NEXT_PUBLIC_` 접두사를 사용하지 마세요. 모든 API 호출은 서버측에서만 실행됩니다.

### 3. 개발 서버 실행

```bash
npm run dev
```

브라우저에서 [http://localhost:3000](http://localhost:3000)을 엽니다.

### 4. 프로덕션 빌드

```bash
npm run build
npm start
```

---

## 프로젝트 구조

```
app/
  page.tsx                    # 채널 검색 메인
  channel/[id]/page.tsx       # 채널 분석 + 영상 선택
  dashboard/page.tsx          # AI 댓글 분석 대시보드
  api/
    channel/route.ts          # 채널 조회
    videos/route.ts           # 영상 목록 조회
    comments/route.ts         # 댓글 수집
    analyze/route.ts          # OpenAI 분석

components/
  ChannelSearch.tsx           # 채널 검색 입력
  ChannelHeader.tsx           # 채널 헤더
  ChannelOverview.tsx         # 채널 전체 분석 (탭: 일반·라이브 / Shorts)
  ChannelAIAnalysis.tsx       # 채널 내 AI 분석 섹션
  VideoGrid.tsx               # 영상 그리드 + 체크박스
  MetricCard.tsx              # 지표 카드
  SentimentChart.tsx          # 감성 분포 파이 차트
  TopicChart.tsx              # 주제 빈도 막대 차트
  EngagementChart.tsx         # 영상 간 참여율 비교
  InsightSummary.tsx          # AI 인사이트 블록
  CommentList.tsx             # 대표 댓글 목록
  ProgressBar.tsx             # 분석 진행 상태

lib/
  youtube.ts                  # YouTube API 래퍼 (Shorts 감지 포함)
  openai.ts                   # OpenAI 분석 래퍼 (GPT-5.5)
  metrics.ts                  # 지표 계산 유틸

types/
  index.ts                    # 공용 타입 정의

tests/
  app.spec.ts                 # Playwright E2E 테스트
```

---

## 사용자 흐름

```
채널 검색
    ↓
채널 헤더 표시
    ↓
채널 전체 분석 자동 표시
  [🎬 일반·라이브 탭] / [⚡ Shorts 탭]
  지표 카드 · TOP 10 차트 · 업로드 빈도
  ── ✨ AI 전체 분석 (버튼 클릭 → 즉시 결과) ──
    ↓
영상 선택 섹션 (Shorts 배지 포함)
    ↓
[✨ N개 영상 AI 댓글 분석] 버튼
    ↓
별도 대시보드: 지표 · 차트 · 인사이트 · 대표 댓글
```

---

## GPT-5.5 사용 시 주의사항

GPT-5.5 모델은 `temperature` 파라미터를 지원하지 않습니다 (기본값 1만 허용).  
`openai.ts`에서 `temperature` 없이 호출하도록 구성되어 있습니다.

---

## API 키 발급

- **YouTube Data API v3**: [Google Cloud Console](https://console.cloud.google.com/) → API 및 서비스 → YouTube Data API v3 활성화
- **OpenAI API**: [OpenAI Platform](https://platform.openai.com/) → API Keys

---

## 테스트 실행

```bash
# Playwright E2E 테스트 (개발 서버 자동 실행)
npx playwright test

# 결과 리포트 확인
npx playwright show-report
```

---

## YouTube API 할당량

YouTube Data API 기본 제공: **하루 10,000 유닛**

| 작업 | 소모 유닛 |
|---|---|
| 채널 정보 조회 | 1 |
| 영상 목록 50개 | 1 (duration 포함) |
| 댓글 100개 | 1 |

> 영상 500개 채널 전체 조회 ≈ 30~40유닛, 영상 5개 댓글 수집 ≈ 10유닛
