'use client'

import { useCallback, useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Eye, EyeOff, Loader2, RefreshCw, Send, Star, Wallet } from 'lucide-react'
import { Button } from '@/components/ui/button.jsx'
import {
  addExternalReview,
  fetchAdminMe,
  fetchAdminReservations,
  fetchAdminReviews,
  fetchChangeRequests,
  fetchNaverIntegration,
  fetchStatusHistory,
  fetchConversationMessages,
  fetchConversations,
  replyToConversation,
  resolveChangeRequest,
  setReservationPaymentStatus,
  setReviewVisibility,
  verifyNaverPayment,
  updateReservationStatus,
} from '@/lib/admin.js'
import { paymentLabel, paymentTone, statusLabel, statusTone } from '@/lib/reservationStatus.js'
import { formatDateTime, timeAgo } from '@/lib/datetime.js'

const TABS = [
  { key: 'reservations', label: '예약' },
  { key: 'changes', label: '변경 요청' },
  { key: 'chats', label: '상담' },
  { key: 'reviews', label: '후기' },
  { key: 'history', label: '처리 내역' },
]

function Badge({ status }) {
  return (
    <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusTone(status)}`}>
      {statusLabel(status)}
    </span>
  )
}

function Empty({ children }) {
  return <p className="py-12 text-center text-sm text-gray-500">{children}</p>
}

export default function AdminDashboard() {
  const router = useRouter()
  const [admin, setAdmin] = useState(null)
  const [authError, setAuthError] = useState('')
  const [tab, setTab] = useState('reservations')

  const [reservations, setReservations] = useState([])
  const [changes, setChanges] = useState([])
  const [conversations, setConversations] = useState([])
  const [reviews, setReviews] = useState([])
  const [history, setHistory] = useState([])
  // 네이버 후기를 옮겨 담는 입력값. 스토어에서 복사해 붙여 넣는다.
  const [naverReview, setNaverReview] = useState({
    external_id: '', author_display: '', rating: 5, body: '',
    product_slug: 'winter-taxi-tour', external_url: '',
  })
  // 네이버 커머스 API 가 붙어 있을 때만 자동 확인 버튼을 보여준다.
  const [naverReady, setNaverReady] = useState(false)
  const [activeChat, setActiveChat] = useState(null)
  const [chatMessages, setChatMessages] = useState([])
  const [reply, setReply] = useState('')

  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState('')

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [r, c, v, w] = await Promise.all([
        fetchAdminReservations(),
        fetchChangeRequests(),
        fetchConversations(),
        fetchAdminReviews(),
      ])
      fetchStatusHistory()
        .then((h) => setHistory(h.history || []))
        .catch(() => setHistory([]))
      fetchNaverIntegration()
        .then((info) => setNaverReady(Boolean(info?.connected)))
        .catch(() => setNaverReady(false))
      setReservations(r.reservations || [])
      setChanges(c.requests || [])
      setConversations(v.conversations || [])
      setReviews(w.reviews || [])
    } catch (error) {
      if (error.status === 401 || error.status === 403) setAuthError(error.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    let cancelled = false
    fetchAdminMe()
      .then((me) => {
        if (cancelled) return
        setAdmin(me)
        loadAll()
      })
      .catch((error) => {
        if (cancelled) return
        setAuthError(
          error.status === 401
            ? '로그인이 필요합니다.'
            : error.status === 403
              ? '관리자 권한이 필요합니다.'
              : error.message,
        )
        setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [loadAll])

  const act = async (key, fn) => {
    setBusy(key)
    try {
      await fn()
      await loadAll()
    } catch (error) {
      alert(error.message)
    } finally {
      setBusy('')
    }
  }

  const hideReview = (reviewId, status) =>
    act(`review-${reviewId}`, () => setReviewVisibility(reviewId, status))

  const openChat = async (conversation) => {
    setActiveChat(conversation)
    setChatMessages([])
    try {
      const data = await fetchConversationMessages(conversation.id)
      setChatMessages(data.messages || [])
    } catch (error) {
      alert(error.message)
    }
  }

  const sendReply = async () => {
    const body = reply.trim()
    if (!body || !activeChat) return
    setBusy('reply')
    try {
      await replyToConversation(activeChat.id, body)
      setReply('')
      const data = await fetchConversationMessages(activeChat.id)
      setChatMessages(data.messages || [])
      const list = await fetchConversations()
      setConversations(list.conversations || [])
    } catch (error) {
      alert(error.message)
    } finally {
      setBusy('')
    }
  }

  if (authError) {
    return (
      <div className="min-h-screen bg-gray-50 px-4 pt-24">
        <div className="mx-auto max-w-md rounded-xl border border-gray-200 bg-white p-8 text-center">
          <h1 className="text-lg font-semibold text-gray-900">운영자 화면</h1>
          <p className="mt-2 text-sm text-gray-600">{authError}</p>
          <Button className="mt-6 bg-yellow-500 hover:bg-yellow-600" onClick={() => router.push('/login')}>
            로그인
          </Button>
        </div>
      </div>
    )
  }

  const pendingReservations = reservations.filter((r) => r.status === 'pending').length
  const pendingChanges = changes.filter((c) => c.status === 'pending').length
  const unansweredChats = conversations.filter((c) => c.unanswered).length
  // 신고된 후기가 먼저 눈에 띄어야 한다. 나머지는 배지로 알리지 않는다.
  const reportedReviews = reviews.filter((r) => r.status === 'reported').length
  const counts = {
    reservations: pendingReservations,
    changes: pendingChanges,
    chats: unansweredChats,
    reviews: reportedReviews,
  }

  return (
    <div className="min-h-screen bg-gray-50 px-4 pt-24 pb-16">
      <div className="mx-auto max-w-5xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">운영자</h1>
            <p className="mt-1 text-sm text-gray-600">
              {admin ? `${admin.displayName} (${admin.role})` : ' '}
            </p>
          </div>
          <Button variant="outline" onClick={loadAll} disabled={loading}>
            <RefreshCw className={`mr-2 h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            새로고침
          </Button>
        </div>

        <div className="mt-6 flex gap-2 border-b border-gray-200">
          {TABS.map((item) => (
            <button
              key={item.key}
              type="button"
              onClick={() => setTab(item.key)}
              className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${
                tab === item.key
                  ? 'border-yellow-500 text-gray-900'
                  : 'border-transparent text-gray-500 hover:text-gray-800'
              }`}
            >
              {item.label}
              {counts[item.key] > 0 ? (
                <span className="ml-2 rounded-full bg-rose-500 px-1.5 py-0.5 text-[11px] text-white">
                  {counts[item.key]}
                </span>
              ) : null}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="h-6 w-6 animate-spin text-yellow-500" />
          </div>
        ) : (
          <div className="mt-6">
            {tab === 'reservations' ? (
              reservations.length === 0 ? (
                <Empty>예약이 없습니다.</Empty>
              ) : (
                <div className="space-y-3">
                  {reservations.map((item) => (
                    <div key={item.reservation_number} className="rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge status={item.status} />
                          <span className="font-semibold text-gray-900">{item.english_name}</span>
                          <span className="text-sm text-gray-500">{item.user_display_name}</span>
                          {item.pending_change_requests > 0 ? (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs text-amber-800">
                              변경 요청 {item.pending_change_requests}건
                            </span>
                          ) : null}
                        </div>
                        <span className="font-mono text-xs text-gray-400">
                          {item.reservation_number.slice(0, 8)}
                        </span>
                      </div>

                      <div className="mt-3 grid gap-1 text-sm text-gray-700 sm:grid-cols-2">
                        <p>{item.tour_date} {item.tour_start_time} · {item.tour_duration_hours}시간 · {item.number_of_people}명</p>
                        <p className="text-gray-600">{item.departure} → {item.destination}</p>
                        <p className="text-gray-600 sm:col-span-2">{item.desired_course}</p>
                        <p className="text-xs text-gray-500 sm:col-span-2">
                          연락처 {item.contact_number}
                          <span className={`ml-2 rounded-full border px-2 py-0.5 ${paymentTone(item.payment_status)}`}>
                            {paymentLabel(item.payment_status)}
                          </span>
                        </p>
                      </div>

                      {/* 고객이 어디서 결제했다고 알렸는지. 통장을 볼지 스토어를
                          볼지 여기서 바로 알 수 있어야 한다. */}
                      {item.payment_record ? (
                        <div className="mt-3 rounded-lg bg-gray-50 p-3 text-xs text-gray-700">
                          <span className="font-medium text-gray-900">
                            {item.payment_record.channelLabel}
                          </span>
                          {' · '}
                          {Number(item.payment_record.amount_krw || 0).toLocaleString()}원
                          {item.payment_record.external_order_no ? (
                            <> · 주문번호 {item.payment_record.external_order_no}</>
                          ) : null}
                          {item.payment_record.declared_at ? (
                            <> · 알림 {String(item.payment_record.declared_at).replace('T', ' ').slice(0, 16)}</>
                          ) : null}
                        </div>
                      ) : null}

                      {/* 결제 확인. 확정까지 한 번에 하는 버튼과, 결제만 확인하는
                          버튼을 나눠 둔다 — 입금은 됐는데 배차가 안 되는 경우가 있다. */}
                      {item.payment_status !== 'paid' ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            disabled={busy === `pay-${item.reservation_number}`}
                            onClick={() =>
                              act(`pay-${item.reservation_number}`, () =>
                                setReservationPaymentStatus(item.reservation_number, 'paid', false),
                              )
                            }
                          >
                            <Wallet className="mr-1 h-4 w-4" />
                            입금 확인
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy === `pay-${item.reservation_number}`}
                            onClick={() =>
                              act(`pay-${item.reservation_number}`, () =>
                                setReservationPaymentStatus(item.reservation_number, 'paid', true),
                              )
                            }
                          >
                            입금 확인 + 예약 확정
                          </Button>
                          {/* 스마트스토어 주문번호가 있으면 사람이 스토어를 열어
                              확인하는 대신 판매자 API 로 대조한다. */}
                          {naverReady
                            && item.payment_record?.channel === 'naver'
                            && item.payment_record?.external_order_no ? (
                            <Button
                              size="sm"
                              variant="outline"
                              className="border-sky-300 text-sky-800 hover:bg-sky-50"
                              disabled={busy === `pay-${item.reservation_number}`}
                              onClick={() =>
                                act(`pay-${item.reservation_number}`, async () => {
                                  const result = await verifyNaverPayment(item.reservation_number)
                                  if (!result.confirmed) {
                                    throw new Error(result.message || '주문을 확인하지 못했습니다.')
                                  }
                                })
                              }
                            >
                              스토어 주문 자동 확인
                            </Button>
                          ) : null}
                          {item.payment_status === 'ready' ? (
                            <span className="text-xs text-amber-700">고객이 결제했다고 알렸습니다</span>
                          ) : null}
                        </div>
                      ) : (
                        <div className="mt-3">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy === `pay-${item.reservation_number}`}
                            onClick={() =>
                              act(`pay-${item.reservation_number}`, () =>
                                setReservationPaymentStatus(item.reservation_number, 'unpaid'),
                              )
                            }
                          >
                            결제 확인 취소
                          </Button>
                        </div>
                      )}

                      {item.status === 'pending' ? (
                        <div className="mt-4 flex gap-2">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            disabled={busy === item.reservation_number}
                            onClick={() =>
                              act(item.reservation_number, () =>
                                updateReservationStatus(item.reservation_number, 'confirmed', '배차 확인'),
                              )
                            }
                          >
                            확정
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy === item.reservation_number}
                            onClick={() => {
                              const reason = window.prompt('반려 사유를 입력해 주세요.', '해당 일자 배차 불가')
                              if (reason === null) return
                              act(item.reservation_number, () =>
                                updateReservationStatus(item.reservation_number, 'rejected', reason),
                              )
                            }}
                          >
                            반려
                          </Button>
                        </div>
                      ) : item.status === 'confirmed' ? (
                        <div className="mt-4">
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy === item.reservation_number}
                            onClick={() =>
                              act(item.reservation_number, () =>
                                updateReservationStatus(item.reservation_number, 'completed', '투어 종료'),
                              )
                            }
                          >
                            이용 완료 처리
                          </Button>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              )
            ) : null}

            {tab === 'changes' ? (
              changes.length === 0 ? (
                <Empty>변경 요청이 없습니다.</Empty>
              ) : (
                <div className="space-y-3">
                  {changes.map((item) => (
                    <div key={item.id} className="rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Badge status={item.status === 'pending' ? 'pending' : item.status === 'approved' ? 'confirmed' : 'rejected'} />
                          <span className="font-semibold text-gray-900">{item.english_name}</span>
                          <span className="text-sm text-gray-500">{item.user_display_name}</span>
                        </div>
                        <span className="font-mono text-xs text-gray-400">#{item.id}</span>
                      </div>

                      <p className="mt-3 text-sm text-gray-900">
                        {item.current_tour_date} {item.current_tour_start_time}
                        <span className="mx-2 text-gray-400">→</span>
                        <span className="font-semibold">
                          {item.requested_tour_date || item.current_tour_date}{' '}
                          {item.requested_tour_start_time || item.current_tour_start_time}
                        </span>
                      </p>
                      <p className="mt-1 text-sm text-gray-600">
                        사유: {item.reason || '(없음)'}
                      </p>

                      {item.status === 'pending' ? (
                        <div className="mt-4 flex gap-2">
                          <Button
                            size="sm"
                            className="bg-emerald-600 hover:bg-emerald-700"
                            disabled={busy === `cr-${item.id}`}
                            onClick={() =>
                              act(`cr-${item.id}`, () => resolveChangeRequest(item.id, 'approved', '배차 확인'))
                            }
                          >
                            승인
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            disabled={busy === `cr-${item.id}`}
                            onClick={() => {
                              const note = window.prompt('거절 사유를 입력해 주세요.', '해당 일자 배차 불가')
                              if (note === null) return
                              act(`cr-${item.id}`, () => resolveChangeRequest(item.id, 'rejected', note))
                            }}
                          >
                            거절
                          </Button>
                        </div>
                      ) : item.admin_note ? (
                        <p className="mt-3 text-xs text-gray-500">처리 메모: {item.admin_note}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              )
            ) : null}

            {tab === 'chats' ? (
              <div className="grid gap-4 lg:grid-cols-5">
                <div className="space-y-2 lg:col-span-2">
                  {conversations.length === 0 ? (
                    <Empty>상담이 없습니다.</Empty>
                  ) : (
                    [...conversations]
                      .sort((a, b) => {
                        // 봇이 담당자에게 넘긴 대화가 먼저, 그다음 운영자 답이 아직 없는 대화,
                        // 그다음은 최근 순. 봇이 규칙으로 답한 대화는 한 번 훑어보면 된다.
                        if (Boolean(a.needsAdmin) !== Boolean(b.needsAdmin)) return a.needsAdmin ? -1 : 1
                        if (a.unanswered !== b.unanswered) return a.unanswered ? -1 : 1
                        return String(b.lastMessageAt || '').localeCompare(String(a.lastMessageAt || ''))
                      })
                      .map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => openChat(item)}
                        className={`w-full rounded-xl border p-3 text-left transition ${
                          activeChat?.id === item.id
                            ? 'border-yellow-400 bg-yellow-50'
                            : 'border-gray-200 bg-white hover:border-yellow-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-medium text-gray-900">{item.userDisplayName}</span>
                          {item.needsAdmin ? (
                            <span className="rounded-full bg-rose-500 px-2 py-0.5 text-[11px] text-white">
                              답변 필요
                            </span>
                          ) : item.unanswered ? (
                            <span className="rounded-full bg-gray-200 px-2 py-0.5 text-[11px] text-gray-700">
                              자동 안내함
                            </span>
                          ) : null}
                        </div>
                        <p className="mt-1 truncate text-sm text-gray-600">{item.lastBody}</p>
                        <p className="mt-1 text-xs text-gray-400">
                          {item.messageCount}개 · 마지막 {item.lastSender}
                          {item.reservationNumber ? ` · 예약 ${item.reservationNumber.slice(0, 8)}` : ''}
                        </p>
                        <p className="mt-1 text-xs text-gray-500">
                          문의 {formatDateTime(item.createdAt)}
                          {item.lastMessageAt ? ` · 마지막 ${timeAgo(item.lastMessageAt)}` : ''}
                        </p>
                      </button>
                    ))
                  )}
                </div>

                <div className="lg:col-span-3">
                  {activeChat ? (
                    <div className="flex h-[520px] flex-col rounded-xl border border-gray-200 bg-white">
                      <div className="flex-1 space-y-3 overflow-y-auto p-4">
                        {chatMessages.map((msg) => (
                          <div key={msg.id} className={`flex ${msg.sender === 'admin' ? 'justify-end' : 'justify-start'}`}>
                            <div
                              className={`max-w-[80%] rounded-lg p-3 text-sm ${
                                msg.sender === 'admin'
                                  ? 'bg-yellow-500 text-white'
                                  : msg.sender === 'bot'
                                    ? 'bg-gray-100 text-gray-700'
                                    : 'bg-blue-50 text-gray-900'
                              }`}
                            >
                              <p className="mb-1 flex items-center gap-2 text-[11px] opacity-70">
                                <span>{msg.sender === 'admin' ? '나' : msg.sender === 'bot' ? '자동 안내' : '고객'}</span>
                                {/* 언제 온 말인지 알아야 답변이 늦었는지 판단할 수 있다 */}
                                <span>{formatDateTime(msg.createdAt)}</span>
                              </p>
                              <p className="whitespace-pre-wrap">{msg.body}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="flex gap-2 border-t p-3">
                        <input
                          value={reply}
                          onChange={(event) => setReply(event.target.value)}
                          onKeyDown={(event) => {
                            if (event.key === 'Enter' && !event.shiftKey) {
                              event.preventDefault()
                              sendReply()
                            }
                          }}
                          placeholder="답변을 입력하세요"
                          className="flex-1 rounded-md border border-gray-300 px-3 py-2 text-sm"
                        />
                        <Button
                          className="bg-yellow-500 hover:bg-yellow-600"
                          onClick={sendReply}
                          disabled={!reply.trim() || busy === 'reply'}
                        >
                          <Send className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <Empty>왼쪽에서 대화를 선택하세요.</Empty>
                  )}
                </div>
              </div>
            ) : null}

            {tab === 'history' ? (
              history.length === 0 ? (
                <Empty>아직 처리한 내역이 없습니다.</Empty>
              ) : (
                <ul className="space-y-2">
                  {history.map((item) => (
                    <li key={item.id} className="rounded-xl border border-gray-200 bg-white p-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          {item.from_label ? (
                            <>
                              <span className={`rounded-full border px-2 py-0.5 text-xs ${statusTone(item.from_status)}`}>
                                {item.from_label}
                              </span>
                              <span className="text-xs text-gray-400">→</span>
                            </>
                          ) : null}
                          <span className={`rounded-full border px-2 py-0.5 text-xs font-medium ${statusTone(item.to_status)}`}>
                            {item.to_label}
                          </span>
                          <span className="text-sm text-gray-900">{item.english_name}</span>
                          <span className="text-xs text-gray-500">{item.user_display_name}</span>
                        </div>
                        <span className="text-xs text-gray-500">
                          {formatDateTime(item.created_at)}
                          <span className="ml-1 text-gray-400">({timeAgo(item.created_at)})</span>
                        </span>
                      </div>

                      <p className="mt-2 text-xs text-gray-500">
                        투어 {item.tour_date} · 예약 {String(item.reservation_number).slice(0, 8)}
                        {item.changed_by_name ? ` · 처리 ${item.changed_by_name}` : ' · 고객 요청'}
                      </p>

                      {item.reason ? (
                        <p className="mt-2 rounded-lg bg-gray-50 px-3 py-2 text-sm text-gray-700">
                          사유: {item.reason}
                        </p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )
            ) : null}

            {tab === 'reviews' ? (
              <>
              {/* 스마트스토어 후기를 옮겨 담는다. 자동으로 가져올 방법이 없어
                  손으로 넣되, 같은 식별자로 다시 넣으면 갱신만 된다. */}
              <details className="mb-4 rounded-xl border border-gray-200 bg-white p-4">
                <summary className="cursor-pointer text-sm font-semibold text-gray-900">
                  네이버 후기 옮겨 담기
                </summary>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  <input
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="스토어 리뷰 식별자 (중복 방지)"
                    value={naverReview.external_id}
                    onChange={(e) => setNaverReview((v) => ({ ...v, external_id: e.target.value }))}
                  />
                  <input
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    placeholder="작성자 (예: 김민수)"
                    value={naverReview.author_display}
                    onChange={(e) => setNaverReview((v) => ({ ...v, author_display: e.target.value }))}
                  />
                  <select
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    value={naverReview.product_slug}
                    onChange={(e) => setNaverReview((v) => ({ ...v, product_slug: e.target.value }))}
                  >
                    <option value="winter-taxi-tour">겨울 택시투어</option>
                    <option value="summer-taxi-tour">여름 택시투어</option>
                  </select>
                  <select
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm"
                    value={naverReview.rating}
                    onChange={(e) => setNaverReview((v) => ({ ...v, rating: Number(e.target.value) }))}
                  >
                    {[5, 4, 3, 2, 1].map((n) => (
                      <option key={n} value={n}>{n}점</option>
                    ))}
                  </select>
                  <input
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm sm:col-span-2"
                    placeholder="원문 링크 (선택)"
                    value={naverReview.external_url}
                    onChange={(e) => setNaverReview((v) => ({ ...v, external_url: e.target.value }))}
                  />
                  <textarea
                    rows={3}
                    className="rounded-lg border border-gray-200 px-3 py-2 text-sm sm:col-span-2"
                    placeholder="후기 내용"
                    value={naverReview.body}
                    onChange={(e) => setNaverReview((v) => ({ ...v, body: e.target.value }))}
                  />
                </div>
                <Button
                  size="sm"
                  className="mt-3 bg-yellow-500 hover:bg-yellow-600"
                  disabled={!naverReview.external_id.trim() || busy === 'ext-review'}
                  onClick={() =>
                    act('ext-review', async () => {
                      await addExternalReview({ source: 'naver', ...naverReview })
                      setNaverReview((v) => ({ ...v, external_id: '', author_display: '', body: '', external_url: '' }))
                    })
                  }
                >
                  등록
                </Button>
                <p className="mt-2 text-xs text-gray-500">
                  외부 후기는 목록에만 함께 보이고, 우리 평점 평균에는 넣지 않습니다.
                </p>
              </details>

              {reviews.length === 0 ? (
                <Empty>등록된 후기가 없습니다.</Empty>
              ) : (
                <ul className="space-y-3">
                  {reviews.map((item) => (
                    <li
                      key={item.id}
                      className={`rounded-xl border bg-white p-4 ${
                        item.status === 'reported' ? 'border-rose-200' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="inline-flex items-center gap-1 text-sm font-semibold text-gray-900">
                              <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                              {item.rating}
                            </span>
                            <span className="text-sm text-gray-700">{item.author_display}</span>
                            {item.status === 'reported' ? (
                              <span className="rounded-full bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
                                신고됨
                              </span>
                            ) : item.status === 'hidden' ? (
                              <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600">
                                숨김
                              </span>
                            ) : null}
                          </div>
                          <p className="mt-1 text-xs text-gray-400">
                            {String(item.created_at || '').slice(0, 10)}
                            {item.reservation_number ? ` · ${item.reservation_number}` : ''}
                            {item.product_slug ? ` · ${item.product_slug}` : ''}
                          </p>
                        </div>

                        {item.status === 'visible' ? (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy === `review-${item.id}`}
                            onClick={() => hideReview(item.id, 'hidden')}
                          >
                            <EyeOff className="mr-1 h-4 w-4" />
                            숨기기
                          </Button>
                        ) : (
                          <Button
                            variant="outline"
                            size="sm"
                            disabled={busy === `review-${item.id}`}
                            onClick={() => hideReview(item.id, 'visible')}
                          >
                            <Eye className="mr-1 h-4 w-4" />
                            노출하기
                          </Button>
                        )}
                      </div>

                      {item.tags?.length > 0 ? (
                        <div className="mt-2 flex flex-wrap gap-1.5">
                          {item.tags.map((tag) => (
                            <span
                              key={tag}
                              className="rounded-full bg-yellow-50 px-2 py-0.5 text-xs text-yellow-800"
                            >
                              {tag}
                            </span>
                          ))}
                        </div>
                      ) : null}

                      {item.body ? (
                        <p className="mt-2 whitespace-pre-line text-sm text-gray-700">{item.body}</p>
                      ) : null}
                    </li>
                  ))}
                </ul>
              )}
              </>
            ) : null}
          </div>
        )}
      </div>
    </div>
  )
}
