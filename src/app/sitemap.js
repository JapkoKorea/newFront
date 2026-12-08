import { listProducts } from '@/products/registry.js'
import { tourCourses } from '@/data/tourCourses.js'
import { guideIndex, guidePages as guideContent } from '@/data/guideContent.js'
import { SITE_URL } from '@/lib/site.js'

// 사이트맵은 반드시 웹 도메인에서 서빙되어야 유효하다.
// (백엔드 도메인의 /sitemap.xml 은 검색엔진이 무시한다)
// lastModified 는 실제 수정일을 아는 페이지(가이드)에만 넣는다. 빌드 시각을 넣으면
// 배포할 때마다 모든 페이지가 바뀐 것으로 보여서 검색엔진이 이 값을 무시하게 된다.
export default function sitemap() {
  const staticPages = [
    { path: '/', priority: 1.0, changeFrequency: 'weekly' },
    { path: '/products', priority: 0.9, changeFrequency: 'weekly' },
    { path: '/guide', priority: 0.9, changeFrequency: 'monthly' },
    { path: '/pricing', priority: 0.8, changeFrequency: 'monthly' },
    // 요금·예약·취소 문답을 모은 이용 안내. AI 답변이 인용하는 원문이 되는 페이지다.
    { path: '/faq', priority: 0.8, changeFrequency: 'monthly' },
    // 후기는 예약을 고민하는 사람이 찾는 글이라 자주 갱신된다.
    { path: '/reviews', priority: 0.8, changeFrequency: 'weekly' },
    { path: '/transfer-booking', priority: 0.7, changeFrequency: 'monthly' },
    { path: '/terms', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/privacy', priority: 0.3, changeFrequency: 'yearly' },
    { path: '/refund', priority: 0.3, changeFrequency: 'yearly' },
  ]

  const productPages = listProducts().map((product) => ({
    path: `/products/${product.slug}`,
    priority: 0.9,
    changeFrequency: 'weekly',
  }))

  const tourPages = tourCourses.map((course) => ({
    path: `/tours/${course.id}`,
    priority: 0.8,
    changeFrequency: 'monthly',
  }))

  const guidePages = guideIndex.map((guide) => ({
    path: `/guide/${guide.slug}`,
    lastModified: guideContent[guide.slug]?.lastModified,
    priority: 0.8,
    changeFrequency: 'monthly',
  }))

  return [...staticPages, ...productPages, ...tourPages, ...guidePages].map((entry) => ({
    url: `${SITE_URL}${entry.path}`,
    ...(entry.lastModified ? { lastModified: entry.lastModified } : {}),
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }))
}
