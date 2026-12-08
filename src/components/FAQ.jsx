'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button.jsx'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card.jsx'
import Link from 'next/link'
import { ChevronDown, ChevronUp, X, HelpCircle, CreditCard, CalendarCheck, MapPin, Car, ExternalLink } from 'lucide-react'
import { useModalDismiss } from '@/lib/useModalDismiss.js'
import { SHEET_OVERLAY, SHEET_PANEL } from '@/lib/sheet.js'
import { KAKAO_CHANNEL_CHAT, hasKakaoChannel } from '@/lib/kakaoChannel.js'
import { FAQ_GROUPS } from '@/data/serviceFacts.js'

const GROUP_ICONS = {
  pricing: <CreditCard className="h-5 w-5" />,
  booking: <CalendarCheck className="h-5 w-5" />,
  conditions: <MapPin className="h-5 w-5" />,
  vehicle: <Car className="h-5 w-5" />,
}

// 문답은 이용 안내(/faq)와 같은 원본을 쓴다. 예전에는 템플릿 문구(한국어 가이드 동행,
// 삿포로 픽업, 가짜 연락처 등)가 그대로 남아 있었다.
const FAQ_DATA = FAQ_GROUPS.map((group) => ({
  id: group.id,
  category: group.title,
  icon: GROUP_ICONS[group.id] || <HelpCircle className="h-5 w-5" />,
  items: group.items.map((item) => ({ question: item.q, answer: item.a })),
}))

const FAQ = ({ isOpen, onClose, onStartChat }) => {
  const overlay = useModalDismiss(isOpen, onClose)
  const [openItems, setOpenItems] = useState({})

  const toggleItem = (categoryIndex, itemIndex) => {
    const key = `${categoryIndex}-${itemIndex}`
    setOpenItems(prev => ({
      ...prev,
      [key]: !prev[key]
    }))
  }

  if (!isOpen) return null

  return (
    <div className={SHEET_OVERLAY} {...overlay}>
      <div className={`${SHEET_PANEL} max-w-4xl`}>
        <div className="flex items-center justify-between border-b p-4 sm:p-6">
          <div className="flex items-center gap-3">
            <HelpCircle className="h-6 w-6 text-yellow-500" />
            <h2 className="text-xl font-bold text-gray-900 sm:text-2xl">자주 묻는 질문</h2>
          </div>
          <Button variant="ghost" size="touchIcon" aria-label="닫기" onClick={onClose}>
            <X className="h-5 w-5" />
          </Button>
        </div>

        <div className="p-4 sm:p-6">
          <div className="space-y-6">
            {FAQ_DATA.map((category, categoryIndex) => (
              <Card key={categoryIndex} className="border-l-4 border-l-yellow-500">
                <CardHeader className="px-4 pb-4 sm:px-6">
                  <CardTitle className="flex items-center gap-2 text-lg">
                    {category.icon}
                    {category.category}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 px-4 sm:px-6">
                  {category.items.map((item, itemIndex) => {
                    const key = `${categoryIndex}-${itemIndex}`
                    const isOpen = openItems[key]
                    
                    return (
                      <div key={itemIndex} className="border rounded-lg">
                        <button
                          className="w-full p-4 text-left flex justify-between items-center hover:bg-gray-50 transition-colors"
                          onClick={() => toggleItem(categoryIndex, itemIndex)}
                        >
                          <span className="font-medium text-gray-900">{item.question}</span>
                          {isOpen ? (
                            <ChevronUp className="h-5 w-5 text-gray-500" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-500" />
                          )}
                        </button>
                        {isOpen && (
                          <div className="px-4 pb-4 text-gray-600 leading-relaxed">
                            {item.answer}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </CardContent>
              </Card>
            ))}
          </div>

          <div className="mt-8 rounded-lg bg-yellow-50 p-4 sm:p-6">
            <h3 className="font-semibold text-gray-900 mb-2">더 궁금한 점이 있으신가요?</h3>
            <p className="text-gray-600 mb-4">
              위에서 답을 찾지 못하셨다면 언제든지 문의해 주세요. 순차적으로 답변드립니다.
            </p>
            <Link
              href="/faq"
              onClick={onClose}
              className="mb-4 inline-flex min-h-11 items-center text-sm font-medium text-yellow-700 underline-offset-4 hover:underline"
            >
              전체 이용 안내 페이지로 보기
            </Link>
            <div className="flex flex-col gap-2 sm:flex-row">
              {/* onClick 이 없어서 눌러도 아무 일도 일어나지 않던 버튼이다. */}
              <Button
                className="bg-green-500 text-white hover:bg-green-600"
                onClick={() => onStartChat?.()}
              >
                채팅 상담 시작하기
              </Button>
              {hasKakaoChannel() ? (
                <Button variant="outline" asChild>
                  <a href={KAKAO_CHANNEL_CHAT} target="_blank" rel="noopener noreferrer">
                    <ExternalLink className="mr-1 h-4 w-4" aria-hidden="true" />
                    카카오톡 채널로 문의
                  </a>
                </Button>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default FAQ

