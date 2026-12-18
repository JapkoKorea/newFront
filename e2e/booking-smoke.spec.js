// 예약 흐름 스모크 (japko-api docs/VERIFY_PLAN.md 3.4).
//
// 홈 → 상품 목록 → 상세 → 코스 선택 → /booking?from=product → 예약자 정보 단계까지
// 390x844 폰 화면으로 누른다. 예약 제출(로그인·API 필요)은 하지 않는다.
//
// 기본 모드는 이 서버(baseURL) 밖으로 나가는 요청을 모두 끊는다(API, Google 지도 등).
// 운영 API 주소로 빌드한 채 돌려도 실서버에 요청이 가지 않는다. 지도는 실패 안내가 뜨고
// 화면이 이어지는지만 본다. 지도가 실제로 뜨는지는 E2E_LIVE=1 모드에서만 본다
// (로컬에서 API 와 지도 키를 띄웠을 때. 아무것도 막지 않는다).
import { expect, test } from '@playwright/test'

const LIVE = process.env.E2E_LIVE === '1'
const MAP_TIMEOUT = 20_000

// 지도 스크립트를 일부러 막은 기본 모드에서 @googlemaps/js-api-loader 가 재시도하며 찍는 메시지.
// 손님 화면은 실패 안내를 보이고 예약을 이어 가므로 해가 없다. 실제 모드에서는 지도가 안 뜬
// 것이니 잡는다.
const MAPS_RETRY_ERROR = /^Failed to load Google Maps script, retrying in \d+ ms\.$/

// 실제 모드에서 로그인하지 않은 브라우저의 세션 갱신은 401 이 정상이다(useSession 이 삼킨다).
function isExpectedLiveError(text, url) {
  return url.endsWith('/api/auth/refresh') && text.includes('status of 401')
}

test('상품 상세에서 코스를 골라 예약자 정보 단계까지 간다', async ({ page, context, baseURL }) => {
  const pageErrors = []
  const consoleErrors = []
  const blockedUrls = new Set()
  const appOrigin = new URL(baseURL).origin

  page.on('pageerror', (error) => pageErrors.push(error.message))
  page.on('console', (message) => {
    if (message.type() !== 'error') return
    const text = message.text()
    const sourceUrl = message.location().url
    // 막은 요청 때문에 브라우저가 찍는 "Failed to load resource ... net::ERR_FAILED" 만 뺀다.
    // 같은 서버의 404·500 은 막은 요청이 아니므로 잡힌다.
    if (blockedUrls.has(sourceUrl)) return
    if (!LIVE && MAPS_RETRY_ERROR.test(text)) return
    if (LIVE && isExpectedLiveError(text, sourceUrl)) return
    consoleErrors.push(`${text} (${sourceUrl || '위치 없음'})`)
  })

  if (!LIVE) {
    await context.route('**/*', (route) => {
      const url = route.request().url()
      if (new URL(url).origin === appOrigin) return route.continue()
      blockedUrls.add(url)
      return route.abort()
    })
  }

  // 1. 홈에 상품 링크가 보인다
  await page.goto('/')
  await expect(page.locator('a[href^="/products/"]').filter({ visible: true }).first()).toBeVisible()

  // 2. 상품 목록에 공개 상품 카드가 2개 이상 있다
  await page.goto('/products')
  const productLinks = page.locator('a[href^="/products/"]').filter({ visible: true })
  await expect(productLinks.first()).toBeVisible()
  const productHrefs = await productLinks.evaluateAll((links) => [
    ...new Set(links.map((link) => link.getAttribute('href'))),
  ])
  expect(productHrefs.length, `상품 카드 링크: ${productHrefs.join(', ')}`).toBeGreaterThanOrEqual(2)
  await productLinks.first().click()
  await expect(page).toHaveURL(/\/products\/[^/?#]+$/)
  // 링크로 들어오면 클라이언트 이동이라 상세의 서버 HTML 을 하이드레이션하지 않는다.
  // 새로 고쳐서 손님이 검색 결과에서 바로 들어온 경우처럼 연다. 하이드레이션 불일치
  // (React #418 등)는 이때 pageerror 로 잡힌다.
  await page.reload()

  // 3. 상세의 "예약 신청하기"는 손가락으로 누를 수 있는 높이다
  const bookButton = page.getByRole('button', { name: '예약 신청하기' }).filter({ visible: true })
  await expect(bookButton).toBeVisible()
  const box = await bookButton.boundingBox()
  expect(box?.height ?? 0).toBeGreaterThanOrEqual(44)
  await bookButton.click()

  // 4. 코스 시트에서 첫 코스를 고르면 예약 화면으로 간다
  const courseSheet = page.getByRole('dialog', { name: '코스 선택' })
  await expect(courseSheet).toBeVisible()
  await courseSheet.locator('button:not([aria-label])').first().click()
  await expect(page).toHaveURL(/\/booking\?from=product$/)

  // 5. 코스 단계는 완료로 표시되고, 경로는 코스 값으로 채워져 있다
  await expect(page.getByTitle('코스 선택(완료) 단계로 이동')).toBeVisible()
  await expect(page.getByRole('button', { name: '경로 수정' })).toBeVisible()
  await expect(page.getByText('출발지 미정')).toHaveCount(0)

  // 6. 경로를 펼쳐 지도를 확인한다
  await page.getByRole('button', { name: '경로 수정' }).click()
  if (LIVE) {
    await expect(page.getByText('지도 로딩 중...')).toBeHidden({ timeout: MAP_TIMEOUT })
    await expect(page.getByText('지도를 불러오지 못했습니다.')).toHaveCount(0)
    await expect(page.locator('.gm-style').first()).toBeVisible({ timeout: MAP_TIMEOUT })
  } else {
    await expect(page.getByText('지도를 불러오지 못했습니다.')).toBeVisible({ timeout: MAP_TIMEOUT })
  }
  await page.getByRole('button', { name: '접기', exact: true }).click()

  // 7. 날짜·시간·인원을 고르고 다음 단계로 간다
  await page.getByRole('button', { name: '다음 주', exact: true }).click()
  await page.getByRole('button', { name: '오전 10:00', exact: true }).click()
  const addPassenger = page.getByRole('button', { name: '인원 늘리기' })
  await addPassenger.click()
  await addPassenger.click()
  await page.getByRole('button', { name: '다음', exact: true }).click()

  // 8. 예약자 정보 단계가 열린다. 결제 버튼은 누르지 않는다
  await expect(page.getByText('예약자 정보를 입력하고 내용을 확인해 주세요')).toBeVisible()
  await expect(page.locator('#name')).toBeVisible()
  await expect(page.locator('#phone')).toBeVisible()
  await expect(page.getByRole('button', { name: '요금 확인 및 결제' })).toBeVisible()

  // 9·10. 처음부터 끝까지 처리되지 않은 예외와 console.error 가 없다
  expect(pageErrors, '처리되지 않은 페이지 오류').toEqual([])
  expect(consoleErrors, 'console.error (막은 요청 메시지 제외)').toEqual([])
})
