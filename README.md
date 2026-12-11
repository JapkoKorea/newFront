# 잽코 택시투어 — 웹

홋카이도 비에이·후라노 전세 택시투어 예약 사이트(`japkokorea.com`)의 웹 저장소.

손님은 상품을 고르고 경로·일정을 입력한 뒤 예약금만 결제하고, 택시 요금은 투어 당일 현지에서 낸다.
로그인은 카카오만 지원한다.

| 저장소 | 내용 |
|---|---|
| **newFront** (이 저장소) | 웹 화면(Next.js), Flutter 앱(`mobile/`, 보류) |
| [japko-api](https://github.com/JapkoKorea/japko-api) | API(FastAPI), DB, 서버 배포 구성 |

전체 구조, 요청 흐름, 배포는 japko-api 의 [docs/ARCHITECTURE.md](https://github.com/JapkoKorea/japko-api/blob/main/docs/ARCHITECTURE.md) 에 있다.
실제 서비스가 어떻게 돌아가는지(문의부터 배차 확정까지, 식당 예약 대행)는 [docs/SERVICE_FLOW.md](docs/SERVICE_FLOW.md) 에 있다.

## 구성

| 항목 | 기술 |
|---|---|
| 프레임워크 | Next.js 15 (App Router), React 19 |
| 스타일 | Tailwind CSS v4, Radix UI (`src/components/ui/`) |
| 아이콘 | lucide-react |
| 지도 | Google Maps JavaScript API (Places, Routes) |
| 인증 | 카카오 로그인. 액세스 토큰은 메모리, 리프레시 토큰은 API 가 심는 httpOnly 쿠키 |

## 처음 실행하기

준비물: Node 22, pnpm 10 (`corepack enable`). API 가 필요한 화면(로그인, 예약, 결제)을 보려면
japko-api 를 먼저 띄운다(포트 5000, 그 저장소 README 참고).

```bash
cp .env.example .env    # 값은 담당자에게 따로 받는다. 커밋 금지
pnpm install
pnpm dev                # http://localhost:3000
```

- 반드시 3000 포트로 띄운다. API 의 CORS 가 `http://localhost:3000` 만 허용한다
- `.env` 에는 `NEXT_PUBLIC_*` 만 들어간다. 브라우저에 그대로 노출되므로 비밀값을 넣지 않는다
- 카카오 로그인을 시험하려면 카카오 개발자 콘솔의 Redirect URI 에 `http://localhost:3000/login` 이 있어야 한다

올리기 전에:

```bash
pnpm lint
pnpm build
```

## 작업 규칙

- 브랜치(`feat/…`, `fix/…`)에서 작업한다. `main` 은 보호된다
- 커밋 메시지: `<type>: <설명>` — `feat` `fix` `refactor` `docs` `style` `test`
- 금지: `.env` 커밋, API 키 하드코딩, 액세스 토큰을 `localStorage`/`sessionStorage` 에 저장
- 인증이 필요한 API 는 `src/lib/api.js` 의 `apiFetch` 로 부른다(401 이면 갱신 후 한 번 재시도)
- 요금·예약금·규정 문장은 `src/data/serviceFacts.js` 에서 가져온다. 화면에 다시 적지 않는다
- 요금·규정·예약 상태를 바꾸면 API 쪽도 같이 고친다(japko-api `CLAUDE.md` 의 표)
- UI 변경은 브라우저에서 흐름을 끝까지 눌러 보고 올린다. 폰 폭(390px)도 본다
- 자세한 규칙: `CLAUDE.md` → `src/CLAUDE.md` → `src/components/CLAUDE.md`

## 폴더

```
src/app/          라우트 (홈, 상품, 예약, 요금, 이용 안내, 결제, 예약 조회, 후기, 가이드, 관리자)
src/components/   화면 컴포넌트. ui/ 는 Radix 기반 공용 요소(직접 수정 금지)
src/products/     상품 정의 (registry.js, items/)
src/data/         정적 콘텐츠. 요금·규정 문장은 serviceFacts.js
src/lib/          API 호출(api.js), 세션, 요금 계산, 지도, 앱 셸
public/           정적 파일과 상품 대표 이미지
docs/             화면 기획·정책 문서
mobile/           Flutter 앱 (보류)
```

## 문서

| 문서 | 내용 |
|---|---|
| `docs/SERVICE_FLOW.md` | 실제 서비스 흐름: 택시투어 문의·결제·배차 확정, 투어 전 알림(계획), 식당 예약 대행 |
| `docs/CUSTOMER_JOURNEY.md` | 택시투어 고객 여정 지도: 단계별 불편한 점과 개선 우선순위 |
| `docs/PRICING_DEPOSIT_POLICY.md` | 요금·예약금·정산 정책 |
| `docs/UX_REDESIGN.md`, `docs/WEB_REDESIGN.md` | 화면 재설계 방향과 와이어프레임 |
| `docs/SEO_GEO_PLAN.md` | 검색·AI 답변용 문구 원칙 |
| `docs/MOBILE_HARNESS.md` | Flutter 앱 개발 환경 |
| `docs/references/` | 화면 참고 이미지 |

DB 설계, 결제 확인 흐름, 예약 변경, 상담, 배포 문서는 japko-api 의 `docs/` 에 있다.
