'use client'

import { useState, useEffect, useMemo } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button.jsx'
import { ChevronDown, MapPin, Clock, Car, MessageCircle, Star, ChevronRight, Search, Plane } from 'lucide-react'
import RecentReviews from '@/components/RecentReviews.jsx'
import ProductCard from '@/components/ProductCard.jsx'
import { fetchReviewSummaries } from '@/lib/reviews.js'
import { listProducts } from '@/products/registry.js'
import { HOURLY_RATE } from '@/lib/pricing.js'
import { MIN_HOURS } from '@/data/serviceFacts.js'

const FEATURED_PRODUCTS = listProducts().slice(0, 3)

const SEASON_CHIPS = [
  { season: null, label: '전체' },
  { season: 'winter', label: '겨울' },
  { season: 'summer', label: '여름' },
]

// 확인된 사실만 쓴다. 예전의 "전문 가이드 동행"은 사실이 아니었다(기사님은 번역기로 소통).
// 숫자는 lib/pricing.js 와 data/serviceFacts.js 에서 온다.
const STANDARD_RATE = HOURLY_RATE['일반차량'].toLocaleString('ko-KR')
const FEATURES = [
  { Icon: MapPin, title: '고른 곳만 도는 코스', body: '가고 싶은 관광지를 고르면 그 순서대로 돕니다. 현지에서 바꿔도 됩니다.' },
  { Icon: Clock, title: '시간 단위 요금', body: `일반 택시 시간당 ${STANDARD_RATE}엔, 최소 ${MIN_HOURS}시간. 현지에서 1시간씩 추가할 수 있습니다.` },
  { Icon: Car, title: '현지 기사님 운전', body: '비에이 길을 잘 아는 현지 기사님이 운전합니다. 겨울 눈길도 맡기세요.' },
  { Icon: MessageCircle, title: '한국어로 예약', body: '예약과 상담은 한국어로 합니다. 현지에서는 번역기로 소통합니다.' },
]

/** 이 수보다 후기가 적으면 평점 배지를 아예 띄우지 않는다. 표본이 적은 평균은 오해를 부른다. */
const MIN_REVIEWS_FOR_BADGE = 5

import biei1 from '@/assets/aDohz2bMGHYN.jpg'

export default function HomePageClient() {
  const router = useRouter()
  const [homeQuery, setHomeQuery] = useState('')
  const [productRatings, setProductRatings] = useState({})

  // 추천 카드 평점. 상품별 요약을 한 번에 받아 나눠 준다.
  useEffect(() => {
    fetchReviewSummaries().then(setProductRatings)
  }, [])

  // 전체 평점은 상품별 요약을 가중평균해서 만든다. 별도 API를 두지 않기 위함.
  const overallRating = useMemo(() => {
    const summaries = Object.values(productRatings).filter((s) => s && s.count > 0)
    const count = summaries.reduce((sum, s) => sum + s.count, 0)
    if (count < MIN_REVIEWS_FOR_BADGE) return null
    const weighted = summaries.reduce((sum, s) => sum + s.average * s.count, 0)
    return { average: weighted / count, count }
  }, [productRatings])

  const submitSearch = (e) => {
    e.preventDefault()
    const q = homeQuery.trim()
    router.push(q ? `/products?q=${encodeURIComponent(q)}` : '/products')
  }

  return (
    <div>
      {/* 히어로. 화면을 다 채우지 않아야 아래 상품 피드가 살짝 보여 스크롤을 유도한다. */}
      <section className="relative flex min-h-[78svh] items-center justify-center md:min-h-[70svh]">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${biei1.src})` }}
        >
          <div className="absolute inset-0 bg-black/40"></div>
        </div>

        <div className="relative z-10 mx-auto max-w-4xl px-4 py-24 text-center text-white">
          {/* H1 에 서비스가 무엇인지(비에이·후라노 택시투어)를 둔다. 검색엔진과 AI가
              이 페이지를 무엇으로 분류할지 가장 먼저 보는 문장이다. 브랜드는 윗줄에 둔다. */}
          <p className="mb-5 text-sm font-medium tracking-[0.25em] text-yellow-300 md:text-base">
            잽코 택시투어 · 홋카이도
          </p>
          <h1 className="mb-6 text-4xl font-bold tracking-tight text-balance md:text-6xl">
            비에이·후라노
            <br />
            <span className="text-yellow-400">택시투어</span>
          </h1>
          <p className="mx-auto mb-9 max-w-2xl text-lg text-pretty opacity-90 md:text-xl">
            가고 싶은 관광지만 골라 전세 택시로 둘러보세요.
            일반 택시 시간당 {STANDARD_RATE}엔, 최소 {MIN_HOURS}시간부터입니다.
          </p>
          <Button
            asChild
            size="lg"
            className="bg-yellow-500 px-8 py-6 text-base font-semibold text-white hover:bg-yellow-600"
          >
            <Link href="#products">택시투어 예약하기</Link>
          </Button>
        </div>

        <ChevronDown
          size={32}
          aria-hidden="true"
          className="absolute bottom-6 left-1/2 -translate-x-1/2 animate-bounce text-white motion-reduce:animate-none"
        />
      </section>

      {/* 상품 피드. commerce-first라 히어로 바로 다음에 둔다. */}
      <section id="products" className="scroll-mt-20 bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-900 md:text-4xl">어디로 가세요?</h2>
            <p className="mt-2 text-gray-600">비에이의 계절별 인기 택시투어를 만나보세요.</p>
          </div>

          {/* 검색바 */}
          <form onSubmit={submitSearch} className="relative max-w-2xl">
            <label htmlFor="home-search" className="sr-only">
              코스, 지역, 관광지 검색
            </label>
            <Search
              aria-hidden="true"
              className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
            />
            <input
              id="home-search"
              name="q"
              type="search"
              autoComplete="off"
              value={homeQuery}
              onChange={(e) => setHomeQuery(e.target.value)}
              placeholder="코스, 지역, 관광지 검색"
              className="h-14 w-full rounded-full border border-gray-300 pl-12 pr-28 text-base outline-none focus:border-yellow-400 lg:h-12"
            />
            <Button
              type="submit"
              className="absolute right-1.5 top-1/2 h-11 -translate-y-1/2 rounded-full bg-yellow-500 px-6 text-white hover:bg-yellow-600 lg:h-9"
            >
              검색
            </Button>
          </form>

          {/* 시즌 필터칩 */}
          <div className="mt-4 flex flex-wrap gap-2">
            {SEASON_CHIPS.map((chip) => (
              <Link
                key={chip.label}
                href={chip.season ? `/products?season=${chip.season}` : '/products'}
                className="inline-flex min-h-11 items-center rounded-full border border-gray-200 px-4 text-sm font-medium text-gray-600 transition hover:bg-yellow-50 hover:text-yellow-700"
              >
                {chip.label}
              </Link>
            ))}
          </div>

          <div className="mb-4 mt-8 flex items-center justify-between">
            <h3 className="text-xl font-bold text-gray-900">추천 상품</h3>
            <Link
              href="/products"
              className="flex min-h-11 items-center text-sm font-medium text-yellow-600 hover:text-yellow-700"
            >
              전체보기
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>

          {/* 상품이 둘뿐일 때 3열이면 오른쪽 한 칸이 빈다. 개수에 맞춰 열을 정한다. */}
          <div
            className={`grid grid-cols-1 gap-6 sm:grid-cols-2 ${
              FEATURED_PRODUCTS.length > 2 ? 'lg:grid-cols-3' : 'lg:max-w-4xl'
            }`}
          >
            {FEATURED_PRODUCTS.map((product) => (
              <ProductCard key={product.slug} product={product} rating={productRatings[product.slug]} />
            ))}
          </div>
        </div>
      </section>

      {/* 신뢰 스트립. 예전 소개 섹션을 한 줄 밴드로 압축한 것. */}
      <section className="border-y border-gray-100 bg-gray-50">
        <div className="mx-auto w-full max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-baseline justify-between gap-3">
            <p className="max-w-2xl text-gray-600">
              비에이·후라노의 언덕과 꽃밭은 버스로 돌기 어렵습니다. 잽코 택시투어는 전세 택시 한 대로
              원하는 곳만 골라 둘러보도록 예약을 도와 드립니다.
            </p>
            {overallRating && (
              <p className="flex items-center gap-1.5 text-sm text-gray-700">
                <Star className="h-4 w-4 fill-current text-yellow-400" aria-hidden="true" />
                <span className="font-semibold tabular-nums">{overallRating.average.toFixed(1)}</span>
                <span className="text-gray-500 tabular-nums">후기 {overallRating.count}건</span>
              </p>
            )}
          </div>

          {/* 360px 에서 두 칸이면 제목이 한 글자씩 꺾여서, 폰은 한 칸으로 둔다 */}
          <ul className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
            {FEATURES.map(({ Icon, title, body }) => (
              <li key={title} className="flex items-start gap-3">
                <Icon className="h-6 w-6 shrink-0 text-yellow-500" aria-hidden="true" />
                <div className="min-w-0">
                  <h3 className="font-semibold text-gray-900">{title}</h3>
                  <p className="text-sm text-gray-600">{body}</p>
                </div>
              </li>
            ))}
          </ul>

          <Link
            href="/faq"
            className="mt-6 inline-flex min-h-11 items-center gap-1 text-sm font-medium text-yellow-700 underline-offset-4 hover:underline"
          >
            요금·예약금·이용 조건 자세히 보기
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </section>

      {/* 후기 — 예약을 고민할 때 가장 먼저 찾는 것이라 상품 가까이 둔다. */}
      <section className="bg-white">
        <div className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
          <RecentReviews />

          {/* 송영(공항 이동) 배너. 후기가 없으면 첫 요소가 되므로 위 여백을 없앤다. */}
          <button
            type="button"
            onClick={() => router.push('/transfer-booking')}
            className="mt-8 first:mt-0 flex w-full items-center justify-between rounded-2xl border border-gray-200 bg-gray-50 px-6 py-5 text-left transition hover:bg-gray-100"
          >
            <div className="flex items-center gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-yellow-100">
                <Plane className="h-5 w-5 text-yellow-600" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="font-semibold text-gray-900">공항 송영이 필요하세요?</p>
                <p className="text-sm text-gray-600">신치토세·아사히카와 공항과 호텔 간 편안한 이동</p>
              </div>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-gray-400" aria-hidden="true" />
          </button>
        </div>
      </section>
    </div>
  )
}
