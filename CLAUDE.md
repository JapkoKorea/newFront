# Japan Taxi Tour — Claude 작업 가이드

비에이(美瑛) 지역 전문 택시투어 예약 서비스의 **웹 저장소**(Next.js).
API(FastAPI)와 서버 배포 구성은 별도 저장소 `JapkoKorea/japko-api` 에 있다. 전체 구조는 그 저장소의 `docs/ARCHITECTURE.md`.

## 아키텍처 요약

| 레이어 | 기술 | 포트 |
|--------|------|------|
| Frontend | Next.js 15 + App Router | 3000 |
| API | FastAPI (별도 저장소 japko-api) | 5000 (로컬) |
| UI | Tailwind CSS + Radix UI (`@/components/ui/`) | — |
| 지도 | Google Maps JavaScript API | — |
| 인증 | Kakao OAuth + JWT | — |
| DB | MySQL (API 저장소가 관리) | — |

## 개발 명령어

```bash
# 준비 (pnpm 은 package.json 의 packageManager = pnpm@10.4.1 을 corepack 이 맞춰 준다)
corepack enable
pnpm install      # pnpm 8 로 깔린 node_modules 가 남아 있으면 실패한다. rm -rf node_modules 후 다시

# 프론트엔드
pnpm dev          # Next.js 개발 서버 (port 3000)
pnpm build        # 프로덕션 빌드 → .next/
pnpm start        # 프로덕션 서버 실행
pnpm lint         # ESLint 검사 (경고는 남아 있다. 오류 0 이면 통과)

# 예약 흐름 스모크 (pnpm build 다음에. 390px, 3100 포트의 standalone 서버)
pnpm e2e              # 이 서버 밖 요청(API·지도)을 끊고 예약자 정보 단계까지. 로컬은 시스템 Chrome
E2E_LIVE=1 pnpm e2e   # API(5000)와 지도 키를 띄웠을 때. 지도가 실제로 뜨는지까지 본다
                      # 조건: API 를 CORS_ALLOW_ORIGINS=http://localhost:3000,http://127.0.0.1:3100 으로 띄우고,
                      # 지도 키의 HTTP 리퍼러 제한에 http://127.0.0.1:3100 이 있어야 한다
```

- 설치 스크립트가 있는 의존성을 새로 넣으면 CI 의 `pnpm install --frozen-lockfile --config.strict-dep-builds=true` 가 실패한다.
  `package.json` 의 `pnpm.onlyBuiltDependencies`(허용) 나 `pnpm.ignoredBuiltDependencies`(무시) 중 하나에 넣는다.
- CI 는 `.github/workflows/check.yml`: install·lint·build·스모크(`web`), 두 저장소 값 비교(`shared-values`).
  설계는 japko-api 의 `docs/VERIFY_PLAN.md`. 요금·규정 값을 바꿀 때는 API 를 먼저 push 하고 웹을 나중에 push 한다.

API 는 japko-api 저장소에서 `uv run python main.py` 로 띄운다(port 5000).

## 절대 금지 사항

- `.env` / `.env.local` 파일 커밋 금지 (API 키 포함)
- Kakao Client ID / Google Maps API 키 소스코드 하드코딩 금지
- 프로덕션에서 `allow_origins=["*"]` CORS 전체 허용 금지
- 액세스 토큰을 `localStorage` / `sessionStorage` 에 저장 금지 (메모리만)
- JWT secret / 사용자 토큰 로그 출력 금지
- `.next/` 빌드 산출물 버전 관리 금지

## 필수 준수 사항

- 프론트엔드 환경변수: `NEXT_PUBLIC_*` 접두어 + `process.env.NEXT_PUBLIC_*`
- Google Maps API 응답은 좌표 사용 전 반드시 유효성 검사
- Kakao OAuth 리디렉션 URI: 프론트/백 양쪽 동기화 유지

## 코딩 규칙

### Frontend (Next.js App Router)
- 함수형 컴포넌트 + 훅만 사용 (클래스 컴포넌트 금지)
- 브라우저 API / 훅 사용 컴포넌트는 파일 상단에 `'use client'` 추가 필수
- SSG 대상 페이지(tours, guide)는 서버 컴포넌트로 유지
- 클라이언트 전용 페이지(payments, reservations)는 `dynamic({ ssr: false })` 사용
- 스타일링: Tailwind CSS만 사용 (인라인 스타일 금지)
- UI 컴포넌트: `@/components/ui/`에서 import (Radix 기반)
- 아이콘: `lucide-react` 일관 사용
- 폼 상태: React `useState`로 직접 관리
- 라우팅: `next/link`, `next/navigation` 사용 (react-router-dom 금지)

### Git 커밋 형식
```
<type>: <description>
```
`feat` | `fix` | `refactor` | `docs` | `style` | `test`

예: `feat: add multi-step booking form validation`

## API 계약

API 응답 모양을 바꾸는 변경은 두 저장소를 같이 고친다. 요금·규정처럼 API 가 웹의 값을
옮겨 적은 곳은 japko-api 의 `CLAUDE.md` "웹 저장소와 함께 고쳐야 하는 것" 표에 있다.

- 모든 API 라우트: `/api` 접두어
- Kakao OAuth 콜백: `POST /api/auth/kakao/callback`
- CORS: 개발 환경 `localhost:3000`, 프로덕션은 실제 도메인 (`CORS_ALLOW_ORIGINS`)

## 주요 기능 흐름

### 예약 흐름 (TaxiBooking.jsx)
3단계 폼: 코스 선택 → 예약 입력(경로 · 일정 · 조건) → 예약자 정보

상품 상세에서 코스를 골라 들어오면(`?from=product`) 1단계를 건너뛰고,
경로 섹션은 요약으로 접힌 채 시작한다.

### 인증 (Kakao OAuth)
- 카카오 소셜 로그인만 지원 (로컬 인증 없음)
- 액세스 토큰(30분)은 **메모리에만** 둔다 (`src/lib/session.js`). localStorage 저장 금지
- 리프레시 토큰(30일)은 **httpOnly 쿠키** — JS 가 읽을 수 없다. `POST /api/auth/refresh` 로 회전
- localStorage 에는 표시용 `user` 힌트만 둔다. 로그인 여부의 근거가 아니다
- 인증 API 호출은 `apiFetch` / `apiFetchJson` (`src/lib/api.js`) — 401 시 자동 갱신 후 1회 재시도
- 화면에서 로그인 상태는 `useSession()` (`src/lib/useSession.js`). `settled` 가 true 가 된 뒤에 판단할 것

### 지도 (Google Maps)
- 비에이/아사히카와 지역으로 제한
- 픽업/드롭오프 커스텀 마커
- 경로 시각화

## 디렉토리 구조

```
japan-taxi-tour/
├── src/                        # 프론트엔드 (Next.js App Router)
│   ├── app/                    # 라우트 (page.jsx 20개)
│   │   ├── layout.jsx          # 루트 레이아웃 (Navigation/Footer/AppShellProvider)
│   │   ├── globals.css         # Tailwind v4 + 세이프 에어리어 유틸
│   │   ├── page.jsx            # 홈 (히어로 → 상품 피드 → 신뢰 스트립 → 후기)
│   │   ├── products/           # 상품 카탈로그, 상품 상세
│   │   ├── booking/            # 예약 입력
│   │   ├── pricing/            # 요금 확인
│   │   ├── payments/           # 계좌이체 / 스마트스토어
│   │   ├── reservations/       # 예약 조회·변경·취소·후기
│   │   ├── reviews/            # 이용 후기
│   │   ├── admin/              # 운영자 화면
│   │   └── guide/              # 관광 가이드 (SSG)
│   ├── components/             # 기능 컴포넌트 + ui/ (Radix 기반)
│   ├── products/               # 상품 레지스트리 (registry.js, items/)
│   ├── data/                   # 정적 콘텐츠 (tourCourses, company, guideContent)
│   ├── lib/                    # api, appShell, sheet, reservationStatus 등
│   └── assets/                 # 정적 이미지
├── e2e/                        # 예약 흐름 스모크 (Playwright, playwright.config.js)
├── .github/workflows/check.yml # CI: install·lint·build·스모크, 두 저장소 값 비교
├── mobile/                     # Flutter 앱 (현재 보류)
├── public/assets/              # 상품 대표 이미지
├── docs/                       # 화면 기획·정책 문서 (UX, SEO, 요금 정책)
├── package.json
└── .env / .env.local           # git 제외
```

## 컨텍스트 맵 (작업별 위치)

| 작업 | 위치 |
|------|------|
| 예약 UI 수정 | `src/components/TaxiBooking.jsx` |
| 지도 기능 | `src/components/MapContainer.jsx` |
| 결제 흐름 | `src/components/PaymentPage.jsx` (API: japko-api `routers/payments.py`) |
| 예약 조회/취소 | `src/components/ReservationCheckPage.jsx` (API: japko-api `routers/reservations.py`) |
| 요금 안내 | `src/components/PricingDepositPage.jsx` |
| 카카오 인증 | `src/components/LoginKakao.jsx`, `src/app/login/page.jsx` (API: japko-api `routers/auth/kakao.py`) |
| 공통 UI 컴포넌트 | `src/components/ui/` (직접 수정 금지, variant 추가로) |
| 모바일 시트/세이프에어리어 | `src/lib/sheet.js`, `src/app/globals.css` |
| 라우팅/전역 상태 | `src/app/layout.jsx`, `src/lib/appShell.jsx` |
| 상품 정의 | `src/products/items/`, `src/products/registry.js` |
| 환경변수 | `.env` (gitignored, `.env.example` 참고. `NEXT_PUBLIC_*` 만) |
