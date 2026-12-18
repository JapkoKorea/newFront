// 예약 흐름 스모크 테스트 설정 (japko-api docs/VERIFY_PLAN.md 3.4).
//
// pnpm build 로 만든 운영 빌드를 standalone 서버로 띄워 390px 폰 화면으로 누른다.
// 개발 서버(3000)와 겹치지 않게 3100 을 쓰고, 이미 떠 있는 서버는 재사용하지 않는다
// (옛 빌드를 시험하게 된다).
//
// 로컬은 시스템 Chrome(channel: 'chrome')을 쓰고, CI 는
// `pnpm exec playwright install --with-deps chromium` 으로 받은 Chromium 을 쓴다.
import { defineConfig } from '@playwright/test'

const PORT = 3100
const isCI = Boolean(process.env.CI)

export default defineConfig({
  testDir: './e2e',
  timeout: 120_000,
  expect: { timeout: 10_000 },
  retries: isCI ? 1 : 0,
  workers: 1,
  forbidOnly: isCI,
  // CI 는 JSON 결과도 남겨 재시도 끝에 통과(flaky)한 실행을 워크플로가 구별하게 한다.
  reporter: isCI
    ? [['github'], ['list'], ['json', { outputFile: 'playwright-report/results.json' }]]
    : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    browserName: 'chromium',
    channel: isCI ? undefined : 'chrome',
    viewport: { width: 390, height: 844 },
    isMobile: true,
    hasTouch: true,
    locale: 'ko-KR',
    // "내일", "다음 주" 버튼과 임박 예약금은 기기 시간대로 정해진다. CI 러너는 UTC 다.
    timezoneId: 'Asia/Seoul',
    // 실패할 때만 남긴다. 공개 저장소의 artifact 는 누구나 받을 수 있으므로 시험 입력은 가짜 값만 쓴다.
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  webServer: {
    command: 'node e2e/serve-standalone.mjs',
    url: `http://127.0.0.1:${PORT}/`,
    reuseExistingServer: false,
    timeout: 60_000,
    env: {
      HOSTNAME: '127.0.0.1',
      PORT: String(PORT),
      NODE_ENV: 'production',
    },
  },
})
