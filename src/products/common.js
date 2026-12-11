// 계절 상품이 공통으로 쓰는 내용.
//
// 요금·예약금·약관·FAQ 는 계절과 무관하게 같다. 상품마다 복사해 두면
// 한쪽만 고쳐지는 일이 생기므로 한 곳에 모아 둔다.

import { HOURLY_RATE } from '@/lib/pricing.js'
import { BASE_DEPOSIT_KRW, LAST_MINUTE_DEPOSIT_KRW } from '@/lib/pricing.js'

/** 시간당 요금표. 요금이 바뀌면 src/lib/pricing.js 만 고치면 된다. */
export const VEHICLE_TIERS = [
  {
    name: '일반 택시 (5인승 소형)',
    capacity: '4인 이하',
    regularPerHourJpy: HOURLY_RATE['일반차량'],
    note: '4인 예약 시 캐리어가 있으면 점보 택시를 이용해야 합니다.',
  },
  {
    name: '점보 택시 (12인승 미니 밴)',
    capacity: '5인 이상',
    regularPerHourJpy: HOURLY_RATE['점보택시'],
    note: '점보 택시는 배차가 어려운 날이 있어, 확인한 뒤 확정을 안내드립니다. 배차가 안 되면 예약금은 전액 환불합니다.',
  },
]

/** 예약 수수료(예약금). 금액 기준은 src/lib/pricing.js 와 동일하게 유지한다. */
export const RESERVATION_FEES = [
  { label: '일반 예약', krw: BASE_DEPOSIT_KRW, desc: '투어 2일 전까지 예약 시' },
  { label: '전일 예약', krw: LAST_MINUTE_DEPOSIT_KRW, desc: '투어 당일 또는 하루 전 예약 시' },
]

export const RESERVATION_STEPS = [
  {
    title: '1. 희망 코스 선택',
    body: '가고 싶은 코스를 확인해서 선택해 주세요. 코스는 예약 후에 결정하셔도 괜찮습니다.',
  },
  {
    title: '2. 예약 정보 입력',
    body: '아래 항목을 채워 예약을 진행해 주세요.',
    points: [
      '성함(영문)',
      '희망 투어 일자 / 출발 시각 / 이용 시간',
      '투어 인원',
      '출발지 / 도착지(투어 후)',
      '희망하는 코스 (수정 가능)',
    ],
  },
  {
    title: '3. 예약 신청 또는 상담',
    body: '예약금을 결제하면 예약 요청이 접수됩니다. 코스·시간·픽업 관련 궁금한 점은 상담으로 문의해 주세요.',
  },
]

export const ROUTE_RULES = [
  '교통권 법규상 출발지 또는 도착지에 아사히카와 지역이 포함되어야 합니다.',
  '아사히카와 지역이 포함되면 숙소 출발·도착도 가능합니다.',
  '비에이역 -> 비에이역은 불가하며, 비에이역 2전 역인 지요가오카역을 이용해 비에이역 <-> 지요가오카역으로 진행할 수 있습니다.',
]

export const POLICIES = [
  '투어 일자 5일 전까지 날짜를 변경할 수 있습니다.',
  '투어 일자 1일 전까지 이용 시간 변경을 신청할 수 있습니다 (변경이 어려울 수 있습니다).',
  '투어 당일 시간 변경은 상황에 따라 가능할 수 있습니다.',
  '투어 일자 5일 전까지 취소 시 예약 수수료를 전액 환불합니다.',
  '투어 일자 5일 이내에는 예약 수수료 환불이 어렵습니다.',
  '투어 당일 취소와 노쇼의 경우 택시 이용요금 13,000엔과 해외송금 수수료가 청구됩니다.',
]

export const FAQ = [
  { q: '코스는 꼭 예약할 때 미리 정해야 하나요?', a: '미리 주시면 좋지만, 현지에서 기사님께 전달하셔도 괜찮습니다.' },
  { q: '현지에서 투어 중에 코스를 변경할 수 있나요?', a: '네, 현지에서 코스를 변경할 수 있습니다.' },
  { q: '투어 중에 시간을 늘릴 수 있나요?', a: '시간이 부족하면 1시간 단위로 추가할 수 있습니다.' },
  { q: '비용은 현금으로 지불해야 하나요?', a: '현금이 기본이라 엔화 현금을 준비해 현지에서 기사님께 직접 결제해 주세요. 카드 결제를 원하시면 예약 때 말씀해 주세요. 가능한지 확인해 안내드립니다.' },
  { q: '조금 늦을 것 같은데 어떻게 하나요?', a: '가능한 한 빨리 알려주시면 조치해 드립니다. 다만 너무 늦게 전달되면 투어 시간이 줄어들 수 있습니다.' },
]

// 리뷰 이벤트 — 지금은 상품에 붙이지 않는다(화면에 노출 안 함).
// 다시 진행할 때 각 상품의 reviewEvent 주석을 풀면 된다.
export const REVIEW_EVENT = {
  title: '잽코 리뷰 이벤트',
  body: '택시 투어 후 정성스러운 포토 리뷰를 작성하시면 잽코 예약권과 커피 기프티콘을 드립니다.',
}

// 존재하지 않는 채널을 하드코딩해 두면 문의 버튼이 전부 죽은 페이지로 간다.
// 실제 주소는 환경변수에서 온다(src/lib/kakaoChannel.js).
export const KAKAO_URL = (process.env.NEXT_PUBLIC_KAKAO_CHANNEL_URL || '').trim()
  || (process.env.NEXT_PUBLIC_KAKAO_CHANNEL_ID
    ? `https://pf.kakao.com/${process.env.NEXT_PUBLIC_KAKAO_CHANNEL_ID}/chat`
    : '')
