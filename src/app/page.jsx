// 홈. 본문은 클라이언트 컴포넌트(HomePageClient)라 metadata 를 내보낼 수 없어서
// 서버 컴포넌트인 이 파일이 metadata 와 구조화 데이터를 맡는다.
// 본문도 서버에서 렌더링되므로 크롤러가 받는 HTML에 상품과 소개 문구가 들어간다.

import HomePageClient from '@/components/HomePageClient.jsx'
import { buildWebSiteSchema } from '@/components/JsonLd.jsx'

export const metadata = {
  alternates: { canonical: '/' },
}

export default function HomePage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(buildWebSiteSchema()) }}
      />
      <HomePageClient />
    </>
  )
}
