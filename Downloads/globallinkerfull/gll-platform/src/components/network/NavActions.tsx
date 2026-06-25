'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import Link from 'next/link'
import { Bell, MessageSquare } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import Avatar from './Avatar'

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

function Badge({ count }: { count: number }) {
  if (count <= 0) return null
  return (
    <span className="absolute -top-1 -right-1 min-w-4 h-4 px-1 rounded-full text-[10px] font-bold flex items-center justify-center text-white"
      style={{ background: '#ef4444' }}>
      {count > 9 ? '9+' : count}
    </span>
  )
}

// Notification bell + messages icon for the navbar. Polls every 60s.
export default function NavActions() {
  const [unreadNotifs, setUnreadNotifs] = useState(0)
  const [unreadMessages, setUnreadMessages] = useState(0)
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  const poll = useCallback(() => {
    fetch('/api/notifications?page=1').then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setUnreadNotifs(d.unreadCount ?? 0) }).catch(() => {})
    fetch('/api/messages').then(r => r.ok ? r.json() : null)
      .then(d => { if (d) setUnreadMessages(d.totalUnread ?? 0) }).catch(() => {})
  }, [])

  useEffect(() => {
    poll()
    const t = setInterval(poll, 60_000)
    return () => clearInterval(t)
  }, [poll])

  // Close dropdown on outside click
  useEffect(() => {
    if (!open) return
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [open])

  async function toggleDropdown() {
    if (open) { setOpen(false); return }
    setOpen(true)
    setLoading(true)
    const res = await fetch('/api/notifications?page=1')
    if (res.ok) {
      const d = await res.json()
      setNotifications(d.notifications ?? [])
      if ((d.unreadCount ?? 0) > 0) {
        fetch('/api/notifications', {
          method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}',
        }).then(() => setUnreadNotifs(0)).catch(() => {})
      }
    }
    setLoading(false)
  }

  return (
    <div className="flex items-center gap-1">
      <Link href="/messages" className="relative p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
        title="Messages">
        <MessageSquare size={18} />
        <Badge count={unreadMessages} />
      </Link>

      <div className="relative" ref={ref}>
        <button onClick={toggleDropdown}
          className="relative p-2 rounded-lg text-white/80 hover:text-white hover:bg-white/10 transition-colors"
          title="Notifications">
          <Bell size={18} />
          <Badge count={unreadNotifs} />
        </button>

        {open && (
          <div className="absolute right-0 top-11 w-80 rounded-xl shadow-xl z-50 bg-white overflow-hidden"
            style={{ border: '1px solid var(--border)' }}>
            <div className="px-4 py-3 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
              <h4 className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>Notifications</h4>
              <Link href="/notifications" onClick={() => setOpen(false)}
                className="text-xs hover:underline" style={{ color: 'var(--gold)' }}>View all</Link>
            </div>
            <div className="max-h-96 overflow-y-auto">
              {loading ? (
                <p className="text-xs text-center py-8" style={{ color: 'var(--muted)' }}>Loading…</p>
              ) : notifications.length === 0 ? (
                <p className="text-xs text-center py-8" style={{ color: 'var(--muted)' }}>No notifications yet.</p>
              ) : (
                notifications.map(n => (
                  <Link key={n.id} href={notifHref(n)} onClick={() => setOpen(false)}
                    className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-b last:border-0"
                    style={{ borderColor: 'var(--border)', background: n.read ? 'white' : '#f0f6ff' }}>
                    <Avatar name={n.actor?.name} url={n.actor?.profile?.avatarUrl} size={36} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm" style={{ color: 'var(--text)' }}>
                        <span className="font-semibold" style={{ color: 'var(--navy)' }}>{n.actor?.name ?? 'Someone'}</span>{' '}
                        {NOTIF_TEXT[n.type] ?? 'interacted with you'}
                      </p>
                      <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{timeAgo(n.createdAt)}</p>
                    </div>
                    {!n.read && <span className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ background: 'var(--navy)' }} />}
                  </Link>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
