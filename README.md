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
corepack enable         # pnpm 을 package.json 의 packageManager(pnpm@10.4.1)로 맞춘다
cp .env.example .env    # 값은 담당자에게 따로 받는다. 커밋 금지
pnpm install
pnpm dev                # http://localhost:3000
```

- 예전에 pnpm 8 로 깐 `node_modules` 가 있으면 `pnpm install` 이 실패한다. `rm -rf node_modules` 후 다시 설치한다

- 반드시 3000 포트로 띄운다. API 의 CORS 가 `http://localhost:3000` 만 허용한다
- `.env` 에는 `NEXT_PUBLIC_*` 만 들어간다. 브라우저에 그대로 노출되므로 비밀값을 넣지 않는다
- 카카오 로그인을 시험하려면 카카오 개발자 콘솔의 Redirect URI 에 `http://localhost:3000/login` 이 있어야 한다

올리기 전에:

```bash
pnpm lint
pnpm build
pnpm e2e                # 390px 예약 흐름 스모크. 이 서버 밖 요청(API·지도)을 끊고 돈다(로컬은 시스템 Chrome)
E2E_LIVE=1 pnpm e2e     # API·지도 키를 띄웠을 때 지도까지 본다. 아래 조건 참고
```

- `E2E_LIVE=1` 은 스모크 서버가 `http://127.0.0.1:3100` 이라 API 의 CORS(기본 `http://localhost:3000` 만 허용)에 막힌다. API 를 `CORS_ALLOW_ORIGINS=http://localhost:3000,http://127.0.0.1:3100` 으로 띄우고, 지도 키의 HTTP 리퍼러 제한에도 이 주소가 있어야 한다

검사(GitHub Actions `check`, `.github/workflows/check.yml`)는 main push 와 PR 때 돈다. 위 검사와 API 저장소와의 값 비교를 한다.

## 배포

**아직 운영 서버는 없다.** 구성만 정해 두었고, 지금 돌아가는 것은 검사(`check`)까지다.

```
개발자 ─push→ GitHub Actions ─검사 통과→ 이미지 빌드 → GHCR(공개)
                                              │
                         SSH 로 서버의 deploy.sh 실행 (이미지 pull)
                                              ↓
손님 ─HTTPS→ AWS Lightsail(서울, 2GB 한 대)
             nginx + Let's Encrypt ─→ docker compose: web(3000) · api(8000) · chat-worker · mysql
                                       DB 백업 → Lightsail 버킷(서울, 암호화)
```

- 도메인 `japkokorea.com`(웹), `api.japkokorea.com`(API). Lightsail 에서 등록하고 DNS 도 Lightsail 에 둔다
- 웹 이미지는 `ghcr.io/japkokorea/newfront-web:<커밋 SHA>`. 이 저장소의 `Dockerfile` 로 빌드한다
- 배포 관문은 검사다. main 에 바로 push 하되, 검사가 빨간불인 커밋은 서버에 올라가지 않는다(배포 단계를 만들 때 이렇게 묶는다)
- 웹 빌드 값 `NEXT_PUBLIC_*` 는 GitHub 저장소 수준 Variables 에 둔다. 브라우저에 그대로 보이는 값이라 비밀값은 넣지 않는다
- 배포용 서버 주소와 SSH 키는 GitHub Environment `production` 의 Secrets 에 둔다(main 에서만 쓸 수 있다)
- 요금·예약금·취소 규정을 바꿀 때는 **API 를 먼저 push 하고 웹을 나중에** push 한다. 반대로 하면 값 비교 검사가 실패한다

| 문서 (japko-api 저장소) | 내용 |
|---|---|
| [docs/DEPLOY.md](https://github.com/JapkoKorea/japko-api/blob/main/docs/DEPLOY.md) | 서버 만들기, nginx, CI·CD, 백업·복구, 감시. 앞부분 "진행 상태" 표에 남은 일이 있다 |
| [docs/VERIFY_PLAN.md](https://github.com/JapkoKorea/japko-api/blob/main/docs/VERIFY_PLAN.md) | 자동 검사가 무엇을 왜 보는지 |
| [CLAUDE.md](https://github.com/JapkoKorea/japko-api/blob/main/CLAUDE.md) | 웹과 API 에서 같이 고쳐야 하는 값 목록 |

## 작업 규칙

- `main` 에 직접 push 한다(관리자 우회). 검사(`check`)는 main push 와 PR 때 돈다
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
