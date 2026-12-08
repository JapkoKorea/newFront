import './globals.css'
import { Toaster } from 'react-hot-toast'
import Navigation from '@/components/Navigation'
import Footer from '@/components/Footer.jsx'
import { AppShellProvider } from '@/lib/appShell.jsx'
import { SITE_URL } from '@/lib/site.js'
import { SERVICE_META_DESCRIPTION } from '@/data/serviceFacts.js'
import { buildOrganizationSchema } from '@/components/JsonLd.jsx'

const GOOGLE_SITE_VERIFICATION = (process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION || '').trim()
const NAVER_SITE_VERIFICATION = (process.env.NEXT_PUBLIC_NAVER_SITE_VERIFICATION || '').trim()

// viewportFit: 'cover' 가 있어야 env(safe-area-inset-*) 값이 0 이 아닌 실제 값으로 들어온다.
// 홈 인디케이터가 있는 기기에서 하단 고정 요소가 제스처 바에 깔리는 것을 막기 위해 필요하다.
export const viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#ffffff',
}

export const metadata = {
  // metadataBase 가 있어야 OG 이미지와 canonical 이 절대 URL 로 생성된다.
  metadataBase: new URL(SITE_URL),
  title: {
    default: '잽코 택시투어 — 비에이·후라노 전문 택시투어',
    template: '%s | 잽코 택시투어',
  },
  // 사실 문장은 data/serviceFacts.js 에서 온다. 예전 문구의 "현지 가이드와 함께"는 사실이 아니었다.
  description: SERVICE_META_DESCRIPTION,
  // canonical 은 여기 두지 않는다. 레이아웃에 두면 따로 지정하지 않은 모든 페이지가
  // 홈을 원본으로 선언해서, 상품·가이드 페이지가 홈의 중복으로 취급된다.
  // 각 페이지의 metadata 에서 자기 주소를 지정한다.
  //
  // 검색엔진 소유 확인 태그. 구글 서치 콘솔·네이버 서치어드바이저에서 "HTML 태그" 방식으로
  // 받은 content 값을 환경변수에 넣으면 모든 페이지 <head> 에 들어간다. 비어 있으면 태그를 만들지 않는다.
  verification: {
    ...(GOOGLE_SITE_VERIFICATION ? { google: GOOGLE_SITE_VERIFICATION } : {}),
    ...(NAVER_SITE_VERIFICATION ? { other: { 'naver-site-verification': NAVER_SITE_VERIFICATION } } : {}),
  },
  openGraph: {
    siteName: '잽코 택시투어',
    title: '잽코 택시투어 — 비에이·후라노 전문 택시투어',
    description: SERVICE_META_DESCRIPTION,
    locale: 'ko_KR',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: '잽코 택시투어',
    description: SERVICE_META_DESCRIPTION,
  },
}

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(buildOrganizationSchema()) }}
        />
        <AppShellProvider>
          <Navigation />
          {children}
          <Footer />
          <Toaster position="top-center" />
        </AppShellProvider>
      </body>
    </html>
  )
}
