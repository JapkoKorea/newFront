'use client'

import { useRouter } from 'next/navigation'
import TransferBooking from '@/components/TransferBooking.jsx'
import { useHideFloatingActions } from '@/lib/appShell.jsx'

export default function TransferBookingPageClient() {
  const router = useRouter()
  useHideFloatingActions()

  return (
    <div className="min-h-screen bg-gray-50 pt-16 pb-12 sm:px-4 sm:pt-20">
      <div className="max-w-6xl mx-auto">
        <TransferBooking
          displayMode="page"
          isOpen
          onClose={() => router.push('/tours')}
        />
      </div>
    </div>
  )
}
