'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Bell, CheckCheck } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import Avatar from '@/components/network/Avatar'

const NOTIF_TEXT: Record<string, string> = {
  LIKE: 'liked your post',
  COMMENT: 'commented on your post',
  REPLY: 'replied to your comment',
  FOLLOW: 'started following you',
  REPOST: 'reposted your post',
  MESSAGE: 'sent you a message',
}

function notifHref(n: any) {
  if (n.type === 'FOLLOW') return n.actorId ? `/profile/${n.actorId}` : '/network'
  if (n.type === 'MESSAGE') return n.actorId ? `/messages?to=${n.actorId}` : '/messages'
  return n.postId ? `/network/post/${n.postId}` : '/network'
}

export default function NotificationsPage() {
  const { data: session, status } = useSession()
  const [notifications, setNotifications] = useState<any[]>([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async (pageNum: number) => {
    setLoading(true)
    const res = await fetch(`/api/notifications?page=${pageNum}`)
    if (res.ok) {
      const d = await res.json()
      setNotifications(prev => pageNum === 1 ? d.notifications : [...prev, ...d.notifications])
      setUnreadCount(d.unreadCount ?? 0)
      setHasMore((d.notifications?.length ?? 0) === 15)
    }
    setLoading(false)
  }, [])

  useEffect(() => {
    if (status === 'authenticated') load(1)
    if (status === 'unauthenticated') setLoading(false)
  }, [status, load])

  async function markAllRead() {
    await fetch('/api/notifications', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
    })
    setNotifications(prev => prev.map(n => ({ ...n, read: true })))
    setUnreadCount(0)
  }

  if (status === 'unauthenticated') return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <div className="text-center card p-10">
        <Bell size={40} className="mx-auto mb-4 opacity-20" />
        <p className="font-medium mb-4" style={{ color: 'var(--navy)' }}>Sign in to see your notifications</p>
        <Link href="/login" className="btn-navy px-6 py-2.5 text-sm">Sign In</Link>
      </div>
    </div>
  )

  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-6">
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)' }}>
            Notifications
            {unreadCount > 0 && (
              <span className="ml-2 text-sm font-normal px-2 py-0.5 rounded-full text-white align-middle" style={{ background: '#ef4444' }}>
                {unreadCount} new
              </span>
            )}
          </h1>
          {unreadCount > 0 && (
            <button onClick={markAllRead} className="flex items-center gap-1.5 text-xs font-medium hover:underline" style={{ color: 'var(--navy)' }}>
              <CheckCheck size={14} /> Mark all as read
            </button>
          )}
        </div>

        <div className="card overflow-hidden">
          {loading && notifications.length === 0 ? (
            <div className="p-4 space-y-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="flex gap-3 animate-pulse">
                  <div className="w-10 h-10 rounded-full bg-gray-200" />
                  <div className="flex-1 space-y-2 py-1">
                    <div className="h-3 bg-gray-200 rounded w-2/3" />
                    <div className="h-2.5 bg-gray-200 rounded w-1/4" />
                  </div>
                </div>
              ))}
            </div>
          ) : notifications.length === 0 ? (
            <div className="text-center py-16">
              <Bell size={40} className="mx-auto mb-4 opacity-20" />
              <p className="font-medium" style={{ color: 'var(--navy)' }}>No notifications yet</p>
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                When people like, comment, follow or message you, it shows up here.
              </p>
              <Link href="/network" className="btn-navy mt-5 px-6 py-2 text-sm inline-block">Explore the Network</Link>
            </div>
          ) : (
            notifications.map(n => (
              <Link key={n.id} href={notifHref(n)}
                className="flex items-start gap-3 px-5 py-4 hover:bg-gray-50 transition-colors border-b last:border-0"
                style={{ borderColor: 'var(--border)', background: n.read ? 'white' : '#f0f6ff' }}>
                <Avatar name={n.actor?.name} url={n.actor?.profile?.avatarUrl} size={40} />
                <div className="flex-1 min-w-0">
                  <p className="text-sm" style={{ color: 'var(--text)' }}>
                    <span className="font-semibold" style={{ color: 'var(--navy)' }}>{n.actor?.name ?? 'Someone'}</span>{' '}
                    {NOTIF_TEXT[n.type] ?? 'interacted with you'}
                  </p>
                  {n.actor?.profile?.headline && (
                    <p className="text-xs truncate mt-0.5" style={{ color: 'var(--muted)' }}>{n.actor.profile.headline}</p>
                  )}
                  <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{timeAgo(n.createdAt)}</p>
                </div>
                {!n.read && <span className="w-2.5 h-2.5 rounded-full mt-2 flex-shrink-0" style={{ background: 'var(--navy)' }} />}
              </Link>
            ))
          )}
        </div>

        {hasMore && !loading && (
          <button onClick={() => { const next = page + 1; setPage(next); load(next) }}
            className="btn-outline w-full mt-4 py-2.5 text-sm justify-center">
            Load more
          </button>
        )}
      </div>
    </div>
  )
}
