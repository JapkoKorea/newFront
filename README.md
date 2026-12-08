# 잽코 택시투어

홋카이도 비에이·후라노 전세 택시투어 예약 사이트. 운영 도메인은 `japkokorea.com`.

손님은 상품을 고르고 경로·일정을 입력한 뒤 예약금만 결제하고, 택시 요금은 투어 당일 현지에서 낸다.
로그인은 카카오만 지원한다.

## 구성

| 레이어 | 기술 | 로컬 포트 | 위치 |
|---|---|---|---|
| 웹 | Next.js 15 (App Router), Tailwind v4, Radix UI | 3000 | `src/` |
| API | FastAPI, PyMySQL | 5000 | `backend/` |
| DB | MySQL 8 | 3306 | 로컬 설치 또는 compose |
| 지도 | Google Maps JavaScript API, Routes API | | `src/components/MapContainer.jsx` |
| 배포 | docker compose (Caddy + web + api + mysql) | | `docker-compose.yml`, `docs/DEPLOY.md` |
| 모바일 | Flutter (현재 보류) | | `mobile/` |

DB 는 LINE/카카오 상담 백엔드(`JapkoKorea/Backend`)와 같은 스키마를 쓴다.

## 처음 실행하기

준비물: Node 22, pnpm 10 (`corepack enable`), Python 3.13 + [uv](https://docs.astral.sh/uv/), MySQL 8.

### 1. 환경변수

```bash
cp .env.example .env
```

값은 담당자에게 따로 받는다. `.env` 는 절대 커밋하지 않는다. 웹과 API 가 같은 `.env` 를 읽는다.
`NEXT_PUBLIC_*` 는 브라우저에 그대로 노출되므로 비밀값을 넣지 않는다. 항목별 설명은 `.env.example` 주석에 있다.

### 2. DB

로컬 MySQL 에 `.env` 의 `MYSQL_DATABASE` 로 빈 DB 를 만들어 두면, API 가 처음 뜰 때 테이블을 만든다.
운영 데이터가 필요하면 담당자에게 덤프를 받아 넣는다
(`gunzip -c 덤프.sql.gz | mysql -u root -p japko_local`).
`scripts/backup-db.sh`, `scripts/restore-db.sh` 는 서버의 compose mysql 컨테이너용이다.

### 3. API (포트 5000)

```bash
cd backend
uv sync
uv run python main.py
```

### 4. 웹 (포트 3000)

```bash
pnpm install
pnpm dev
```

API 의 CORS 는 `http://localhost:3000` 만 허용한다. 다른 포트로 띄우면 API 호출이 막힌다.
카카오 로그인을 로컬에서 시험하려면 카카오 개발자 콘솔의 Redirect URI 에 `http://localhost:3000/login` 이 있어야 한다.

### 확인

```bash
pnpm lint
pnpm build
```

## 작업 규칙

- `main` 에서 브랜치를 따서 작업하고 PR 로 합친다. 브랜치 이름은 `feat/…`, `fix/…`
- 커밋 메시지: `<type>: <설명>` — `feat` `fix` `refactor` `docs` `style` `test`
- 금지: `.env` 커밋, API 키 하드코딩, 액세스 토큰을 `localStorage` 에 저장, 프로덕션에서 CORS 전체 허용
- UI 변경은 브라우저에서 흐름을 끝까지 눌러 보고 올린다
- 코딩 규칙과 화면별 파일 위치는 `CLAUDE.md`, `src/CLAUDE.md`, `src/components/CLAUDE.md`, `backend/routers/CLAUDE.md` 에 있다

## 폴더

```
src/app/          라우트 (홈, 상품, 예약, 요금, 결제, 예약 조회, 후기, 가이드, 관리자)
src/components/   화면 컴포넌트. ui/ 는 Radix 기반 공용 요소(직접 수정 금지)
src/products/     상품 정의 (registry.js, items/)
src/data/         정적 콘텐츠. 요금·규정 문장은 serviceFacts.js 한 곳에서 만든다
src/lib/          API 호출(api.js), 세션, 요금 계산, 앱 셸
backend/          FastAPI. routers/ 는 얇게, 로직은 services/
scripts/          DB 백업·복구
docs/             기획·정책·배포 문서
mobile/           Flutter 앱 (보류)
```

## 문서

| 문서 | 내용 |
|---|---|
| `docs/DEPLOY.md` | 서버 한 대(Oracle) 배포, 백업, 검색엔진 등록 |
| `docs/DB_DESIGN.md` | 테이블 설계 |
| `docs/PRICING_DEPOSIT_POLICY.md` | 요금·예약금·정산 정책 |
| `docs/PAYMENT_CHANNELS.md` | 결제 채널(계좌이체, 스마트스토어) 운영 |
| `docs/RESERVATION_CHANGE_PLAN.md` | 예약 변경·취소·환불 기획 |
| `docs/UX_REDESIGN.md`, `docs/WEB_REDESIGN.md` | 화면 재설계 방향과 와이어프레임 |
| `docs/SEO_GEO_PLAN.md` | 검색·AI 답변용 문구 원칙 |
| `docs/CHAT_PLAN.md`, `docs/SUPPORT_BOT_PLAN.md` | 상담 채팅과 상담 봇 |
| `docs/TODO_ADMIN_QUOTE.md` | 관리자 견적 기능(미구현) |
| `docs/MOBILE_HARNESS.md` | Flutter 앱 개발 환경 |
| `docs/references/` | 화면 참고 이미지 |
