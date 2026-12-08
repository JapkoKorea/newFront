// 한눈에 보기 — 요금, 이용 시간, 예약금 같은 핵심 사실을 표 한 장으로 보여 준다.
//
// 훅을 쓰지 않아서 서버 컴포넌트(/faq)와 클라이언트 컴포넌트(홈, 상품 상세)
// 어디서든 그대로 쓸 수 있다. 어느 쪽이든 서버 HTML에 내용이 들어가므로
// 검색엔진과 AI 크롤러가 읽는다. 문장은 src/data/serviceFacts.js 에서 온다.

import { KEY_FACTS } from '@/data/serviceFacts.js'

export default function KeyFacts({ title = '한눈에 보기', facts = KEY_FACTS, className = '' }) {
  return (
    <section aria-label={title} className={className}>
      <h2 className="text-lg font-bold text-gray-900">{title}</h2>
      <dl className="mt-3 divide-y divide-gray-100 rounded-xl border border-gray-200 bg-white">
        {facts.map((fact) => (
          <div key={fact.label} className="grid grid-cols-[6.5rem_1fr] gap-3 px-4 py-3 text-sm sm:grid-cols-[8rem_1fr]">
            <dt className="font-medium text-gray-500">{fact.label}</dt>
            <dd className="text-gray-900">{fact.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}
