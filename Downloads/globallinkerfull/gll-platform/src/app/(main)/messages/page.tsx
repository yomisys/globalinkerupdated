'use client'

import { Suspense, useState, useEffect, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { useSearchParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { Send, ArrowLeft, MessageSquare, Search } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import Avatar from '@/components/network/Avatar'

function MessagesContent() {
  const { data: session, status } = useSession()
  const sp = useSearchParams()
  const router = useRouter()
  const [conversations, setConversations] = useState<any[]>([])
  const [loadingConvos, setLoadingConvos] = useState(true)
  const [activeUserId, setActiveUserId] = useState<string | null>(sp.get('to'))
  const [other, setOther] = useState<any>(null)
  const [messages, setMessages] = useState<any[]>([])
  const [loadingThread, setLoadingThread] = useState(false)
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [error, setError] = useState('')
  const bottomRef = useRef<HTMLDivElement>(null)
  const activeRef = useRef<string | null>(activeUserId)
  activeRef.current = activeUserId

  const loadConversations = useCallback(async () => {
    const res = await fetch('/api/messages')
    if (res.ok) {
      const d = await res.json()
      setConversations(d.conversations ?? [])
    }
    setLoadingConvos(false)
  }, [])

  const loadThread = useCallback(async (userId: string, silent = false) => {
    if (!silent) setLoadingThread(true)
    const res = await fetch(`/api/messages/${userId}`)
    if (res.ok) {
      const d = await res.json()
      // Ignore stale responses after switching conversations
      if (activeRef.current !== userId) return
      setOther(d.other)
      setMessages(d.messages ?? [])
      // Thread fetch marks messages read — clear the unread badge locally
      setConversations(prev => prev.map(c => c.other?.id === userId ? { ...c, unreadCount: 0 } : c))
    } else if (!silent) {
      setError('User not found')
    }
    if (!silent) setLoadingThread(false)
  }, [])

  // Initial + periodic conversation list refresh
  useEffect(() => {
    if (status !== 'authenticated') return
    loadConversations()
    const t = setInterval(loadConversations, 15_000)
    return () => clearInterval(t)
  }, [status, loadConversations])

  // Load + poll the active thread
  useEffect(() => {
    if (status !== 'authenticated' || !activeUserId) return
    setError('')
    loadThread(activeUserId)
    const t = setInterval(() => loadThread(activeUserId, true), 5_000)
    return () => clearInterval(t)
  }, [status, activeUserId, loadThread])

  // Scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'instant' as ScrollBehavior })
  }, [messages.length, activeUserId])

  function openConversation(userId: string) {
    setActiveUserId(userId)
    setMessages([])
    setOther(null)
    router.replace(`/messages?to=${userId}`, { scroll: false })
  }

  async function send() {
    if (!draft.trim() || !activeUserId || sending) return
    setSending(true)
    const res = await fetch(`/api/messages/${activeUserId}`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: draft }),
    })
    if (res.ok) {
      const d = await res.json()
      setMessages(prev => [...prev, d.message])
      setDraft('')
      loadConversations()
    } else {
      const d = await res.json().catch(() => ({}))
      setError(d.error ?? 'Failed to send')
    }
    setSending(false)
  }

  if (status === 'unauthenticated') return (
    <div className="min-h-[70vh] flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="text-center card p-10">
        <MessageSquare size={40} className="mx-auto mb-4 opacity-20" />
        <p className="font-medium mb-4" style={{ color: 'var(--navy)' }}>Sign in to read your messages</p>
        <Link href="/login" className="btn-navy px-6 py-2.5 text-sm">Sign In</Link>
      </div>
    </div>
  )

  const showThreadOnMobile = !!activeUserId

  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)' }} className="mb-6">
          Messages
        </h1>

        <div className="card overflow-hidden flex" style={{ height: 'calc(100vh - 230px)', minHeight: 420 }}>

          {/* ─── Conversation list ─────────────────────────── */}
          <div className={`w-full md:w-80 md:flex-shrink-0 border-r flex-col ${showThreadOnMobile ? 'hidden md:flex' : 'flex'}`}
            style={{ borderColor: 'var(--border)' }}>
            <div className="overflow-y-auto flex-1">
              {loadingConvos ? (
                <div className="p-4 space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="flex gap-3 animate-pulse">
                      <div className="w-11 h-11 rounded-full bg-gray-200" />
                      <div className="flex-1 space-y-2 py-1">
                        <div className="h-3 bg-gray-200 rounded w-1/2" />
                        <div className="h-2.5 bg-gray-200 rounded w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : conversations.length === 0 && !activeUserId ? (
                <div className="text-center px-6 py-12">
                  <MessageSquare size={36} className="mx-auto mb-3 opacity-20" />
                  <p className="text-sm font-medium" style={{ color: 'var(--navy)' }}>No conversations yet</p>
                  <p className="text-xs mt-1 mb-4" style={{ color: 'var(--muted)' }}>
                    Find people in the network and send them a message.
                  </p>
                  <Link href="/network/people" className="btn-navy text-xs px-4 py-2 inline-flex items-center gap-1.5">
                    <Search size={12} /> Browse People
                  </Link>
                </div>
              ) : (
                conversations.map(c => (
                  <button key={c.id} onClick={() => openConversation(c.other.id)}
                    className="w-full flex items-start gap-3 px-4 py-3.5 text-left hover:bg-gray-50 transition-colors border-b"
                    style={{
                      borderColor: 'var(--border)',
                      background: activeUserId === c.other.id ? 'var(--bg)' : undefined,
                    }}>
                    <Avatar name={c.other?.name} url={c.other?.profile?.avatarUrl} size={44} />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm truncate" style={{ color: 'var(--navy)' }}>{c.other?.name}</p>
                        <span className="text-xs flex-shrink-0" style={{ color: 'var(--muted)' }}>{timeAgo(c.lastMessageAt)}</span>
                      </div>
                      <div className="flex items-center justify-between gap-2 mt-0.5">
                        <p className="text-xs truncate" style={{ color: c.unreadCount > 0 ? 'var(--text)' : 'var(--muted)', fontWeight: c.unreadCount > 0 ? 600 : 400 }}>
                          {c.lastMessage?.senderId === session?.user?.id ? 'You: ' : ''}{c.lastMessage?.content ?? ''}
                        </p>
                        {c.unreadCount > 0 && (
                          <span className="min-w-4 h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white flex-shrink-0"
                            style={{ background: 'var(--navy)' }}>
                            {c.unreadCount > 9 ? '9+' : c.unreadCount}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>

          {/* ─── Thread ─────────────────────────────────────── */}
          <div className={`flex-1 flex-col min-w-0 ${showThreadOnMobile ? 'flex' : 'hidden md:flex'}`}>
            {!activeUserId ? (
              <div className="flex-1 flex items-center justify-center">
                <div className="text-center px-6">
                  <MessageSquare size={40} className="mx-auto mb-3 opacity-15" />
                  <p className="text-sm" style={{ color: 'var(--muted)' }}>Select a conversation to start messaging</p>
                </div>
              </div>
            ) : (
              <>
                {/* Thread header */}
                <div className="flex items-center gap-3 px-4 py-3 border-b flex-shrink-0" style={{ borderColor: 'var(--border)' }}>
                  <button onClick={() => { setActiveUserId(null); router.replace('/messages', { scroll: false }) }}
                    className="md:hidden p-1 rounded-lg hover:bg-gray-100" style={{ color: 'var(--muted)' }}>
                    <ArrowLeft size={18} />
                  </button>
                  {other ? (
                    <Link href={`/profile/${other.id}`} className="flex items-center gap-3 min-w-0 hover:opacity-80">
                      <Avatar name={other.name} url={other.profile?.avatarUrl} size={38} />
                      <div className="min-w-0">
                        <p className="font-semibold text-sm truncate" style={{ color: 'var(--navy)' }}>{other.name}</p>
                        {other.profile?.headline && (
                          <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>{other.profile.headline}</p>
                        )}
                      </div>
                    </Link>
                  ) : (
                    <div className="h-10" />
                  )}
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto px-4 py-4 space-y-2">
                  {loadingThread ? (
                    <p className="text-xs text-center py-8" style={{ color: 'var(--muted)' }}>Loading…</p>
                  ) : error ? (
                    <p className="text-xs text-center py-8" style={{ color: '#ef4444' }}>{error}</p>
                  ) : messages.length === 0 ? (
                    <div className="text-center py-10">
                      <p className="text-sm" style={{ color: 'var(--muted)' }}>
                        No messages yet. Say hello to {other?.name?.split(' ')[0] ?? 'them'} 👋
                      </p>
                    </div>
                  ) : (
                    messages.map(m => {
                      const mine = m.senderId === session?.user?.id
                      return (
                        <div key={m.id} className={`flex ${mine ? 'justify-end' : 'justify-start'}`}>
                          <div className="max-w-[75%] px-3.5 py-2 rounded-2xl text-sm whitespace-pre-wrap break-words"
                            style={{
                              background: mine ? 'var(--navy)' : 'var(--bg)',
                              color: mine ? 'white' : 'var(--text)',
                              borderBottomRightRadius: mine ? 6 : undefined,
                              borderBottomLeftRadius: mine ? undefined : 6,
                            }}>
                            {m.content}
                            <p className="text-[10px] mt-1 text-right" style={{ color: mine ? 'rgba(255,255,255,0.6)' : 'var(--muted)' }}>
                              {new Date(m.createdAt).toLocaleTimeString('en-NG', { hour: 'numeric', minute: '2-digit' })}
                            </p>
                          </div>
                        </div>
                      )
                    })
                  )}
                  <div ref={bottomRef} />
                </div>

                {/* Composer */}
                <div className="flex gap-2 px-4 py-3 border-t flex-shrink-0" style={{ borderColor: 'var(--border)' }}>
                  <input value={draft} onChange={e => setDraft(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send()}
                    className="form-input flex-1 text-sm" placeholder="Write a message…" maxLength={5000} />
                  <button onClick={send} disabled={!draft.trim() || sending}
                    className="btn-navy px-4 text-sm disabled:opacity-50 flex items-center gap-1.5">
                    <Send size={14} /> Send
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function MessagesPage() {
  return (
    <Suspense>
      <MessagesContent />
    </Suspense>
  )
}
