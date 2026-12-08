// 홋카이도 관광 가이드 페이지 콘텐츠 데이터
// 각 항목은 /guide/:slug 라우트에서 사용됨
//
// 요금·이용 조건 같은 사실은 lib/pricing.js, data/serviceFacts.js 에서 가져온다.
// 내용을 고치면 해당 페이지의 lastModified 도 고친다(사이트맵과 Article 구조화 데이터에 쓰인다).

import { HOURLY_RATE } from '@/lib/pricing.js'
import { MIN_HOURS } from '@/data/serviceFacts.js'

const STANDARD = `${HOURLY_RATE['일반차량'].toLocaleString('ko-KR')}엔`
const JUMBO = `${HOURLY_RATE['점보택시'].toLocaleString('ko-KR')}엔`

export const guidePages = {
  biei: {
    slug: 'biei',
    title: '비에이(美瑛) 관광 완전 가이드',
    description: '홋카이도 비에이의 관광 명소, 베스트 시즌, 이동 방법, 사진 명소까지 총정리. 패치워크 언덕부터 청의 호수까지.',
    lastModified: '2026-11-03',
    hero: '비에이는 홋카이도 중앙부에 위치한 소도시로, 완만한 구릉지대에 펼쳐진 꽃밭과 나무들이 어우러진 파스텔 풍경으로 유명합니다. 아사히카와에서 차로 30분 거리에 있어 당일치기로도 충분히 둘러볼 수 있습니다.',
    sections: [
      {
        heading: '대표 관광 명소',
        items: [
          {
            name: '패치워크의 길 (パッチワークの路)',
            description: '크리스마스 나무, 켄과 메리 나무, 세븐스타 나무 등이 모여 있는 구릉지 드라이브 루트. 계절마다 색이 바뀌는 밭 풍경이 일품입니다.',
            bestSeason: '여름(6~9월), 사계절',
          },
          {
            name: '청의 호수 (青い池)',
            description: '알루미늄 성분이 물빛을 코발트블루로 만드는 신비로운 호수. 겨울 라이트업 시즌(11~2월)에는 밤에도 방문할 수 있습니다.',
            bestSeason: '연중 (겨울 라이트업 특히 인기)',
          },
          {
            name: '흰수염폭포 (白ひげの滝)',
            description: '청의 호수 근처에 위치한 폭포로, 겨울에는 일부 얼어붙는 빙결 폭포를 볼 수 있습니다.',
            bestSeason: '겨울(빙결), 여름',
          },
          {
            name: '사계채언덕 (四季彩の丘)',
            description: '여름이면 꽃의 띠가 층층이 펼쳐지는 대형 꽃밭 공원. 트랙터 버스로 언덕을 일주할 수 있습니다.',
            bestSeason: '여름(7~8월 절정)',
          },
        ],
      },
      {
        heading: '계절별 베스트 타이밍',
        items: [
          {
            name: '겨울 (12~3월)',
            description: '순백의 설원과 눈 쌓인 나무들. 청의 호수 라이트업, 흰수염폭포 빙결. 관광객이 적어 여유롭습니다.',
            bestSeason: null,
          },
          {
            name: '여름 (7~8월)',
            description: '꽃밭 최성수기. 사계채언덕과 패치워크의 길이 형형색색으로 물듭니다. 관광객이 가장 많습니다.',
            bestSeason: null,
          },
          {
            name: '봄·가을 (4~5월, 10월)',
            description: '비교적 혼잡하지 않아 여유로운 관광 가능. 봄에는 파종 직후 가지런한 밭 풍경, 가을에는 수확 색감이 특징입니다.',
            bestSeason: null,
          },
        ],
      },
      {
        heading: '이동 방법',
        items: [
          {
            name: '택시·전세차',
            description: `가장 효율적인 방법. 대중교통으로 가기 어려운 명소까지 바로 이동합니다. 잽코 택시투어는 일반 택시 시간당 ${STANDARD}, 최소 ${MIN_HOURS}시간부터이며, 예약은 한국어로 하고 현지에서는 번역기로 기사님과 소통합니다.`,
            bestSeason: null,
          },
          {
            name: '렌터카',
            description: '아사히카와공항 또는 아사히카와역 근처에서 대여 가능. 자유도가 높지만 겨울 설길 운전에 주의가 필요합니다.',
            bestSeason: null,
          },
          {
            name: '후라노·비에이 노롯코호',
            description: '여름 시즌(6~9월)에만 운행하는 관광열차. 차창 풍경을 즐기기 좋지만 명소 간 이동은 여전히 불편합니다.',
            bestSeason: null,
          },
        ],
      },
    ],
  },

  furano: {
    slug: 'furano',
    title: '후라노(富良野) 관광 완전 가이드',
    description: '홋카이도 후라노의 라벤더 명소, 팜 토미타, 치즈 공방, 최적 방문 시기까지. 비에이와 함께하는 완벽한 하루 코스.',
    lastModified: '2025-03-01',
    hero: '후라노는 홋카이도 중부의 분지 지형 도시로, 7~8월 라벤더 시즌에 전국에서 관광객이 몰리는 홋카이도 여름 여행의 하이라이트입니다. 비에이와 차로 30~40분 거리라 함께 묶어 당일 투어로 구성하기 좋습니다.',
    sections: [
      {
        heading: '대표 관광 명소',
        items: [
          {
            name: '팜 토미타 (ファーム富田)',
            description: '홋카이도 라벤더 관광의 상징. 라벤더 밭 외에도 다양한 꽃밭이 조성되어 있고, 라벤더 소프트아이스크림이 유명합니다. 입장 무료.',
            bestSeason: '여름(7월 절정)',
          },
          {
            name: '닝구르 테라스 (ニングルテラス)',
            description: '숲속 공방 마을. 수공예품, 잡화, 카페가 모여 있으며 저녁 라이트업이 특히 아름답습니다. 신후라노프린스호텔 인접.',
            bestSeason: '연중',
          },
          {
            name: '후라노 치즈 공방',
            description: '홋카이도 유제품의 본고장 답게 직접 치즈·버터를 만들어 볼 수 있는 체험 공방.',
            bestSeason: '연중',
          },
        ],
      },
      {
        heading: '라벤더 시즌 완전 정복',
        items: [
          {
            name: '최성수기',
            description: '7월 초~중순이 라벤더 만개 시기. 이 시기에는 사전 예약이 필수이며 숙소 및 렌터카 조기 마감이 일반적입니다.',
            bestSeason: null,
          },
          {
            name: '라벤더 시즌 전후',
            description: '6월 하순과 8월은 라벤더가 일부만 피어 있지만 관광객이 적고 가격도 저렴합니다. 팜 토미타는 6월부터 운영합니다.',
            bestSeason: null,
          },
        ],
      },
    ],
  },

  'best-season': {
    slug: 'best-season',
    title: '비에이·후라노 베스트 시즌 — 계절별 추천 가이드',
    description: '언제 가야 비에이·후라노가 가장 아름다울까? 겨울 설경, 여름 꽃밭, 봄·가을 여유 여행까지 계절별 장단점 비교.',
    lastModified: '2025-03-01',
    hero: '비에이·후라노는 사계절 내내 다른 매력이 있습니다. 방문 목적과 일정에 따라 최적 시즌이 다릅니다.',
    sections: [
      {
        heading: '겨울 (12월~3월) — 설경 드라이브',
        items: [
          {
            name: '장점',
            description: '관광객이 적어 여유롭습니다. 순백의 설원과 눈 쌓인 나무가 만드는 고요한 풍경은 여름과는 전혀 다른 비에이입니다. 청의 호수 라이트업(12~2월), 흰수염폭포 빙결도 겨울 한정입니다.',
            bestSeason: null,
          },
          {
            name: '단점 및 주의사항',
            description: '기온이 -10도 이하로 내려가는 날도 있습니다. 설길 렌터카 운전은 경험자가 아니면 위험합니다. 관광지 중 겨울에 문 닫는 곳도 있습니다.',
            bestSeason: null,
          },
        ],
      },
      {
        heading: '여름 (6월~9월) — 꽃밭 파노라마',
        items: [
          {
            name: '장점',
            description: '팜 토미타 라벤더(7월), 사계채언덕 꽃밭, 패치워크의 길 녹음이 절정입니다. 후라노·비에이 노롯코호도 운행합니다.',
            bestSeason: null,
          },
          {
            name: '단점 및 주의사항',
            description: '성수기라 숙소·렌터카 가격이 오릅니다. 주요 명소는 주차 대기, 줄 서기가 일반적입니다.',
            bestSeason: null,
          },
        ],
      },
      {
        heading: '봄·가을 (4~5월, 10월) — 여유 여행',
        items: [
          {
            name: '장점',
            description: '비수기라 여행 비용이 저렴하고 혼잡이 덜합니다. 봄에는 갓 파종된 가지런한 밭과 연두빛 풍경, 가을에는 수확기의 따뜻한 색감이 인상적입니다.',
            bestSeason: null,
          },
          {
            name: '단점 및 주의사항',
            description: '팜 토미타 등 일부 꽃밭 관광지는 비수기에 운영하지 않거나 축소 운영합니다. 4~5월은 눈이 남아 있는 경우도 있습니다.',
            bestSeason: null,
          },
        ],
      },
    ],
  },

  'taxi-vs-rental-car': {
    slug: 'taxi-vs-rental-car',
    title: '비에이·후라노 택시투어 vs 렌터카 — 직접 비교',
    description: '비에이·후라노 여행, 렌터카와 택시투어 중 어떤 게 나을까? 비용, 편의성, 겨울 안전성, 언어 문제 등 실질적인 비교.',
    lastModified: '2026-11-03',
    hero: '비에이·후라노는 대중교통으로 다니기 어려운 지역입니다. 결국 렌터카 아니면 택시/전세차 중 선택해야 합니다. 어떤 상황에 어떤 선택이 맞는지 정리합니다.',
    sections: [
      {
        heading: '비용 비교',
        items: [
          {
            name: '렌터카',
            description: '차량 대여비 + 휘발유 + 주차비 + 고속도로비. 1일 기준 소형차 기준 약 ¥6,000~12,000 + 연료비. 2인 이상이면 1인당 비용은 낮아집니다. 단, 겨울 스터드리스 타이어 옵션 필수(추가 비용).',
            bestSeason: null,
          },
          {
            name: '택시투어',
            description: `차량과 기사님이 함께 오는 전세 택시. 4인까지는 일반 택시 시간당 ${STANDARD}, 5인 이상은 점보 택시 ${JUMBO}로 인원이 늘어도 요금이 크게 오르지 않습니다. 주차비·연료비는 따로 없습니다. 인원이 많을수록 1인당 비용이 낮아져 3인 이상부터는 렌터카와 비슷해지는 경우도 있습니다.`,
            bestSeason: null,
          },
        ],
      },
      {
        heading: '편의성 비교',
        items: [
          {
            name: '렌터카가 유리한 경우',
            description: '자유롭게 일정을 바꾸고 싶을 때. 일본 도로 운전 경험이 있을 때. 여름 비수기나 여유 있는 일정일 때.',
            bestSeason: null,
          },
          {
            name: '택시투어가 유리한 경우',
            description: '겨울 설길이 걱정될 때. 일본어를 못할 때(네비, 현장 안내 모두 언어 장벽). 3인 이상 가족·단체일 때. 운전과 길 찾기를 맡기고 사진 명소만 골라 돌고 싶을 때. 아이나 어르신 동반 여행.',
            bestSeason: null,
          },
        ],
      },
      {
        heading: '겨울 안전성',
        items: [
          {
            name: '겨울 렌터카의 위험',
            description: '비에이 일대는 12~3월 사이 노면이 블랙아이스(겉으로 보이지 않는 결빙)가 형성되는 경우가 많습니다. 스터드리스 타이어를 장착해도 미끄러짐 사고가 빈번합니다. 겨울 북해도 운전 경험이 없다면 택시투어를 강력히 권장합니다.',
            bestSeason: null,
          },
          {
            name: '택시투어의 겨울 장점',
            description: '현지 기사는 겨울 도로를 매일 운전하는 전문가입니다. 안전한 이동을 보장하면서 청의 호수 라이트업, 흰수염폭포 빙결 같은 겨울 한정 명소를 편하게 방문할 수 있습니다.',
            bestSeason: null,
          },
        ],
      },
      {
        heading: '결론',
        items: [
          {
            name: '이런 분께 렌터카 추천',
            description: '일본 운전 경험 있음 + 여름 방문 + 자유로운 일정 원함 + 2인 이하 소수 여행.',
            bestSeason: null,
          },
          {
            name: '이런 분께 택시투어 추천',
            description: '겨울 방문 / 3인 이상 / 일본 운전이 부담됨 / 아이·어르신 동반 / 사진 명소 효율적으로 돌고 싶음.',
            bestSeason: null,
          },
        ],
      },
    ],
  },
}

export const guideIndex = [
  {
    slug: 'biei',
    title: '비에이 관광 완전 가이드',
    description: '패치워크의 길, 청의 호수, 흰수염폭포. 비에이 명소와 이동 방법 총정리.',
    iconName: 'Mountain',
  },
  {
    slug: 'furano',
    title: '후라노 관광 완전 가이드',
    description: '팜 토미타 라벤더, 닝구르 테라스, 라벤더 시즌 타이밍 가이드.',
    iconName: 'Flower2',
  },
  {
    slug: 'best-season',
    title: '계절별 베스트 시즌 가이드',
    description: '겨울 설경 vs 여름 꽃밭. 언제 가야 가장 아름다운지 비교.',
    iconName: 'CalendarDays',
  },
  {
    slug: 'taxi-vs-rental-car',
    title: '택시투어 vs 렌터카 비교',
    description: '비용, 편의성, 겨울 안전성. 당신의 상황에 맞는 선택은?',
    iconName: 'Car',
  },
]
