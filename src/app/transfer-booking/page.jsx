import TransferBookingPageClient from '@/components/TransferBookingPageClient.jsx'

export const metadata = {
  title: '송영서비스 예약',
  description: '공항·역 송영서비스를 요청하고 기사 확인 후 견적을 받아보세요.',
  alternates: { canonical: '/transfer-booking' },
}

export default function TransferBookingPage() {
  return <TransferBookingPageClient />
}
