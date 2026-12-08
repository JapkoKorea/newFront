// 서비스 사실 정보 — 요금, 예약금, 규정, 이용 조건의 문장을 한 곳에서 만든다.
//
// 이용 안내(/faq), FAQ 모달, 요금 안내, 홈, 상품 상세의 한눈에 보기, 구조화 데이터,
// /llms.txt 가 모두 여기서 가져간다. 검색엔진과 AI 답변은 이 문장들을 그대로 인용하므로,
// 같은 사실을 다른 파일에 손으로 다시 적지 않는다.
//
// 숫자는 src/lib/pricing.js 에서 온다. 요금이 바뀌면 그 파일만 고친다.
// 확인되지 않은 약속(보험, 카시트 준비, 우천 환불 등)은 넣지 않는다. 운영에서 확인되면
// FAQ_GROUPS 에 문답을 하나 추가한다. 기획 배경은 docs/SEO_GEO_PLAN.md 참고.

import {
  HOURLY_RATE,
  BASE_DEPOSIT_KRW,
  LAST_MINUTE_DEPOSIT_KRW,
} from '@/lib/pricing.js'

const yen = (value) => `${value.toLocaleString('ko-KR')}엔`
const won = (value) => `${value.toLocaleString('ko-KR')}원`

export const MIN_HOURS = 2
export const MAX_ONLINE_PASSENGERS = 8
export const NO_SHOW_FEE_JPY = 13000
export const FULL_REFUND_DAYS = 5

const STANDARD = yen(HOURLY_RATE['일반차량'])
const JUMBO = yen(HOURLY_RATE['점보택시'])
const FOUR_WD = yen(HOURLY_RATE['사륜구동 차량'])
const DEPOSIT = won(BASE_DEPOSIT_KRW)
const DEPOSIT_LAST_MINUTE = won(LAST_MINUTE_DEPOSIT_KRW)

/** 서비스를 한 문단으로 설명한다. 메타 설명, /faq 첫 문단, llms.txt 에 쓴다. */
export const SERVICE_SUMMARY =
  `잽코 택시투어는 홋카이도 비에이·후라노를 전세 택시로 둘러보는 투어를 예약하는 서비스입니다. `
  + `가고 싶은 관광지를 골라 시간 단위로 이용하며, 일반 택시는 시간당 ${STANDARD}, 최소 ${MIN_HOURS}시간부터입니다. `
  + `예약할 때는 예약금(${DEPOSIT})만 결제하고, 택시 요금은 투어 당일 현지에서 기사님께 현금으로 냅니다.`

/** 메타 description 용 짧은 설명(160자 안쪽). */
export const SERVICE_META_DESCRIPTION =
  `홋카이도 비에이·후라노 전세 택시투어. 원하는 관광지를 골라 시간 단위로 이용합니다. `
  + `일반 택시 시간당 ${STANDARD}, 최소 ${MIN_HOURS}시간, 예약금 ${DEPOSIT}.`

/** 한눈에 보기. 홈, 상품 상세, /faq 상단에 표로 보여 준다. */
export const KEY_FACTS = [
  { label: '요금', value: `일반 택시 시간당 ${STANDARD} · 5인 이상 점보 택시 ${JUMBO}` },
  { label: '이용 시간', value: `최소 ${MIN_HOURS}시간 · 현지에서 1시간 단위로 추가` },
  { label: '예약금', value: `${DEPOSIT} · 투어 당일·하루 전 예약은 ${DEPOSIT_LAST_MINUTE}` },
  { label: '출발·도착', value: '둘 중 한 곳은 아사히카와 지역 (숙소 출발 가능)' },
  { label: '택시 요금 결제', value: '투어 당일 기사님께 현금' },
  { label: '언어', value: '예약·상담은 한국어 · 현지에서는 번역기로 소통' },
]

/** 주제별 문답. id 는 /faq 의 앵커가 된다(/faq#pricing). */
export const FAQ_GROUPS = [
  {
    id: 'pricing',
    title: '요금·결제',
    items: [
      {
        q: '비에이 택시투어 요금은 얼마인가요?',
        a: `시간당 요금에 이용 시간을 곱해 계산합니다. 일반 택시(4인까지)는 시간당 ${STANDARD}, 5인 이상이 타는 점보 택시는 ${JUMBO}입니다. 최소 이용 시간은 ${MIN_HOURS}시간이라 일반 택시 ${MIN_HOURS}시간이면 ${yen(HOURLY_RATE['일반차량'] * MIN_HOURS)}입니다.`,
      },
      {
        q: '예약할 때 결제하는 금액은 얼마인가요?',
        a: `예약금 ${DEPOSIT}만 결제합니다. 투어 당일이나 하루 전에 예약하면 ${DEPOSIT_LAST_MINUTE}입니다. 택시 요금은 예약금에 포함되지 않습니다.`,
      },
      {
        q: '택시 요금은 언제 어떻게 내나요?',
        a: '투어 당일 현지에서 기사님께 현금으로 직접 냅니다. 엔화 현금을 준비해 주세요. 예약 때 결제한 예약금과는 별도입니다.',
      },
      {
        q: '예약금은 어떻게 결제하나요?',
        a: '예약을 마치면 결제 화면으로 이동합니다. 계좌이체나 네이버 스마트스토어 중 편한 방법으로 결제하시면 됩니다.',
      },
      {
        q: '계절에 따라 요금이 달라지나요?',
        a: '아닙니다. 시간당 요금은 겨울과 여름 구분 없이 연중 같습니다.',
      },
      {
        q: '투어 중에 시간을 더 쓸 수 있나요?',
        a: '네. 현지에서 1시간 단위로 추가할 수 있고, 추가 시간도 같은 시간당 요금으로 계산합니다.',
      },
    ],
  },
  {
    id: 'booking',
    title: '예약·변경·취소',
    items: [
      {
        q: '예약은 어떻게 하나요?',
        a: '사이트에서 코스를 고르고 날짜, 시작 시간, 인원, 출발지와 도착지를 입력한 뒤 예약금을 결제하면 예약 요청이 접수됩니다. 배차를 조율한 뒤 입력하신 연락처로 확정 안내를 드립니다.',
      },
      {
        q: '코스를 예약할 때 꼭 정해야 하나요?',
        a: '아닙니다. 예약 후에 정하거나 현지에서 기사님께 전달하셔도 되고, 투어 중에 바꿀 수도 있습니다.',
      },
      {
        q: '예약을 취소하면 환불되나요?',
        a: `투어 ${FULL_REFUND_DAYS}일 전까지 취소하면 예약금을 전액 환불합니다. 그 이후에는 예약금을 환불하지 않습니다. 투어 당일 취소와 노쇼는 택시 이용요금 ${yen(NO_SHOW_FEE_JPY)}과 해외송금 수수료가 청구됩니다.`,
      },
      {
        q: '날짜나 시간을 바꿀 수 있나요?',
        a: `날짜는 투어 ${FULL_REFUND_DAYS}일 전까지, 시작 시간은 하루 전까지 예약 확인 화면에서 변경을 요청할 수 있습니다. 당일 변경은 상황에 따라 가능하니 문의해 주세요.`,
      },
      {
        q: '당일이나 내일 투어도 예약할 수 있나요?',
        a: `네. 투어 당일이나 하루 전 예약은 배차 조율이 급해서 예약금이 ${DEPOSIT_LAST_MINUTE}입니다.`,
      },
    ],
  },
  {
    id: 'conditions',
    title: '이용 조건',
    items: [
      {
        q: '어디서 출발하고 어디서 끝낼 수 있나요?',
        a: '일본 교통 법규상 출발지나 도착지 중 한 곳은 아사히카와 지역이어야 합니다. 이 조건만 맞으면 숙소에서 출발하거나 숙소에서 끝낼 수 있습니다.',
      },
      {
        q: '비에이역에서 출발해 비에이역으로 돌아올 수 있나요?',
        a: '비에이역에서 비에이역으로는 운행할 수 없습니다. 비에이역에서 두 정거장 떨어진 지요가오카역을 출발지나 도착지로 쓰면 됩니다.',
      },
      {
        q: '삿포로에서 출발할 수 있나요?',
        a: '삿포로 출발은 교통 법규와 통행료, 장거리 이동 비용 때문에 권장하지 않습니다. 필요하시면 상담으로 문의해 주세요.',
      },
      {
        q: '조금 늦을 것 같으면 어떻게 하나요?',
        a: '가능한 한 빨리 알려 주세요. 연락이 늦으면 그만큼 투어 시간이 줄어들 수 있습니다.',
      },
    ],
  },
  {
    id: 'vehicle',
    title: '차량·언어',
    items: [
      {
        q: '몇 명까지 탈 수 있나요?',
        a: `4인까지는 일반 택시, 5인 이상은 점보 택시로 배차합니다. 사이트에서는 ${MAX_ONLINE_PASSENGERS}인까지 예약할 수 있고, 그보다 많으면 상담으로 문의해 주세요.`,
      },
      {
        q: '캐리어가 있어도 되나요?',
        a: `4인 이하라도 캐리어가 있으면 짐을 실을 공간 때문에 점보 택시(시간당 ${JUMBO})로 배차합니다.`,
      },
      {
        q: '겨울 눈길에도 다닐 수 있나요?',
        a: `현지 기사님이 겨울 도로를 운전합니다. 1~3월에 시로가네 온천 방면(백은장)을 들르는 일정은 사륜구동 차량(시간당 ${FOUR_WD})으로 배차합니다.`,
      },
      {
        q: '기사님과 한국어로 대화할 수 있나요?',
        a: '기사님은 일본분이고, 현지에서는 번역기로 소통합니다. 예약과 상담은 한국어로 진행하며, 가고 싶은 곳을 예약 때 적어 두시면 기사님께 그대로 전달됩니다.',
      },
    ],
  },
]

/** 모든 문답을 한 줄로. FAQPage 구조화 데이터에 쓴다. */
export const ALL_FAQ = FAQ_GROUPS.flatMap((group) => group.items)

/** 요금 안내 화면용 문답. */
export const PRICING_GROUP = FAQ_GROUPS.find((group) => group.id === 'pricing')
