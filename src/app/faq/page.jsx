// 이용 안내 — 요금, 예약, 취소, 이용 조건을 문답으로 모은 페이지.
//
// 검색엔진과 AI 답변이 인용할 원문이 되는 페이지라 서버 컴포넌트로 둔다.
// 모든 문답이 서버 HTML에 들어가야 JS를 실행하지 않는 크롤러도 읽는다.
// 문장은 src/data/serviceFacts.js 에서 온다. 여기서 사실을 새로 적지 않는다.

import Link from 'next/link'
import { ChevronRight } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import KeyFacts from '@/components/KeyFacts.jsx'
import { buildFaqSchema, buildBreadcrumbSchema } from '@/components/JsonLd.jsx'
import { FAQ_GROUPS, ALL_FAQ, SERVICE_SUMMARY, SERVICE_META_DESCRIPTION } from '@/data/serviceFacts.js'

export const metadata = {
  title: '이용 안내 — 요금, 예약금, 취소 규정 자주 묻는 질문',
  description: SERVICE_META_DESCRIPTION,
  alternates: { canonical: '/faq' },
  openGraph: {
    title: '비에이 택시투어 이용 안내 | 잽코 택시투어',
    description: SERVICE_META_DESCRIPTION,
    url: '/faq',
  },
}

export default function FaqPage() {
  const schemas = [
    buildFaqSchema(ALL_FAQ),
    buildBreadcrumbSchema([
      { name: '홈', url: '/' },
      { name: '이용 안내', url: '/faq' },
    ]),
  ]

  return (
    <div className="min-h-screen bg-white px-4 pt-20 pb-16">
      {schemas.map((schema, index) => (
        <script
          key={index}
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
        />
      ))}

      <div className="mx-auto max-w-3xl">
        <nav aria-label="현재 위치" className="mb-6 flex flex-wrap items-center gap-1 text-sm text-gray-500">
          <Link href="/" className="hover:text-yellow-600">홈</Link>
          <ChevronRight className="h-4 w-4" aria-hidden="true" />
          <span className="text-gray-900">이용 안내</span>
        </nav>

        <h1 className="text-3xl font-bold text-gray-900">비에이 택시투어 이용 안내</h1>
        <p className="mt-4 leading-relaxed text-gray-700">{SERVICE_SUMMARY}</p>

        <KeyFacts className="mt-8" />

        {/* 주제 바로가기. 다른 화면에서 /faq#booking 처럼 바로 들어온다. */}
        <nav aria-label="주제" className="mt-10 flex flex-wrap gap-2">
          {FAQ_GROUPS.map((group) => (
            <a
              key={group.id}
              href={`#${group.id}`}
              className="inline-flex min-h-11 items-center rounded-full border border-gray-200 px-4 text-sm text-gray-700 hover:border-yellow-300 hover:bg-yellow-50"
            >
              {group.title}
            </a>
          ))}
        </nav>

        <div className="mt-6 space-y-12">
          {FAQ_GROUPS.map((group) => (
            <section key={group.id} id={group.id} className="scroll-mt-24">
              <h2 className="border-b border-gray-200 pb-2 text-xl font-bold text-gray-900">{group.title}</h2>
              <dl className="divide-y divide-gray-100">
                {group.items.map((item) => (
                  <div key={item.q} className="py-5">
                    <dt className="font-semibold text-gray-900">{item.q}</dt>
                    <dd className="mt-2 leading-relaxed text-gray-700">{item.a}</dd>
                  </div>
                ))}
              </dl>
            </section>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 rounded-2xl bg-gray-50 p-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-gray-700">코스를 골라 바로 예약할 수 있습니다.</p>
          <div className="flex flex-col gap-2 sm:flex-row">
            <Button asChild size="touch" className="bg-yellow-500 hover:bg-yellow-600">
              <Link href="/products">투어 상품 보기</Link>
            </Button>
            <Button asChild size="touch" variant="outline">
              <Link href="/pricing">요금표 보기</Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
