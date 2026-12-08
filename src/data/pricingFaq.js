// 요금 안내 페이지의 문답.
//
// 문장은 src/data/serviceFacts.js 에서 만든다. 이용 안내(/faq), FAQ 모달과
// 같은 문장을 써야 검색엔진과 AI 답변이 서로 다른 답을 보지 않는다.
//
// 이 목록은 화면에 그대로 렌더되고, 같은 내용이 FAQPage 구조화 데이터로도 나간다.

import { PRICING_GROUP } from '@/data/serviceFacts.js'

export const PRICING_FAQ = PRICING_GROUP.items
