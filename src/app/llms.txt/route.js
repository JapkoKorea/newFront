// /llms.txt — AI 답변 엔진이 사이트를 빠르게 이해하도록 돕는 요약 문서(llmstxt.org 형식).
//
// 화면과 같은 원본(data/serviceFacts.js, 상품 레지스트리, 가이드 목록)에서 만든다.
// 손으로 쓴 별도 문서를 두면 요금이 바뀌었을 때 여기만 옛 숫자로 남는다.

import { SITE_URL } from '@/lib/site.js'
import { SERVICE_SUMMARY, KEY_FACTS, FAQ_GROUPS } from '@/data/serviceFacts.js'
import { listProducts } from '@/products/registry.js'
import { guideIndex } from '@/data/guideContent.js'

export const dynamic = 'force-static'

function buildLlmsTxt() {
  const lines = [
    '# 잽코 택시투어',
    '',
    `> ${SERVICE_SUMMARY}`,
    '',
    '## 한눈에 보기',
    '',
    ...KEY_FACTS.map((fact) => `- ${fact.label}: ${fact.value}`),
    '',
    '## 주요 페이지',
    '',
    `- [이용 안내](${SITE_URL}/faq): 요금, 예약금, 예약·변경·취소, 출발 조건, 차량과 언어에 대한 문답`,
    `- [요금 안내](${SITE_URL}/pricing): 차량별 시간당 요금표와 예약금`,
    `- [투어 상품](${SITE_URL}/products): 계절별 택시투어 상품 목록`,
    `- [취소 및 환불 정책](${SITE_URL}/refund): 취소·환불 기준과 절차`,
    '',
    '## 투어 상품',
    '',
    ...listProducts().map((product) => `- [${product.name}](${SITE_URL}/products/${product.slug}): ${product.summary}`),
    '',
    '## 관광 가이드',
    '',
    ...guideIndex.map((guide) => `- [${guide.title}](${SITE_URL}/guide/${guide.slug}): ${guide.description}`),
    '',
  ]

  for (const group of FAQ_GROUPS) {
    lines.push(`## 자주 묻는 질문: ${group.title}`, '')
    for (const item of group.items) {
      lines.push(`### ${item.q}`, '', item.a, '')
    }
  }

  return lines.join('\n')
}

export function GET() {
  return new Response(buildLlmsTxt(), {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  })
}
