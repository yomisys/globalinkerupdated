'use client'

import { useState, useEffect, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { Search, UserPlus, UserCheck, MapPin, Briefcase } from 'lucide-react'
import { INDUSTRIES } from '@/lib/utils'

function Avatar({ name, url, size = 64 }: { name?: string | null; url?: string | null; size?: number }) {
  const initials = (name ?? '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  if (url) return <img src={url} alt={name ?? ''} style={{ width: size, height: size }} className="rounded-full object-cover" />
  return (
    <div style={{ width: size, height: size, background: 'var(--navy)', fontSize: size * 0.35 }}
      className="rounded-full flex items-center justify-center font-bold text-white flex-shrink-0">
      {initials}
    </div>
  )
}

export default function PeoplePage() {
  const { data: session } = useSession()
  const [users, setUsers] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [industry, setIndustry] = useState('')
  const [loading, setLoading] = useState(true)
  const [toggling, setToggling] = useState<string | null>(null)

  const fetchPeople = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (q) params.set('q', q)
    if (industry) params.set('industry', industry)
    const res = await fetch(`/api/users?${params}`)
    const data = await res.json()
    setUsers(data.users ?? [])
    setTotal(data.total ?? 0)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [q, industry, page])

  useEffect(() => { fetchPeople() }, [fetchPeople])

  async function toggleFollow(userId: string) {
    if (!session) return
    setToggling(userId)
    const res = await fetch(`/api/users/${userId}/follow`, { method: 'POST' })
    const d = await res.json()
    setUsers(prev => prev.map(u => u.id === userId ? { ...u, isFollowing: d.following } : u))
    setToggling(null)
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
            GLL Network Members
          </h1>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted)' }}>
            {total} professionals on the platform
          </p>
        </div>

        {/* Filters */}
        <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-56">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
            <input value={q} onChange={e => setQ(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && fetchPeople()}
              placeholder="Search by name or headlineâ€¦" className="form-input pl-8 text-sm" />
          </div>
          <select value={industry} onChange={e => setIndustry(e.target.value)} className="form-input text-sm w-48">
            <option value="">All Industries</option>
            {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
          </select>
          <button onClick={fetchPeople} className="btn-navy text-sm px-5">Search</button>
        </div>

        {/* Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array(9).fill(0).map((_, i) => (
              <div key={i} className="card p-5 animate-pulse">
                <div className="flex gap-3 items-center mb-3">
                  <div className="w-16 h-16 rounded-full bg-gray-200" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 bg-gray-200 rounded w-3/4" />
                    <div className="h-3 bg-gray-200 rounded w-1/2" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="text-center py-20 card">
            <p className="text-4xl mb-4">ðŸ”</p>
            <p className="font-medium" style={{ color: 'var(--navy)' }}>No members found</p>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Try a different search or industry filter</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {users.map(user => (
              <div key={user.id} className="card p-5 flex flex-col">
                <div className="flex gap-3 mb-3">
                  <Link href={`/profile/${user.id}`}>
                    <Avatar name={user.name} url={user.profile?.avatarUrl} size={56} />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link href={`/profile/${user.id}`}
                      className="font-semibold text-sm hover:underline block truncate" style={{ color: 'var(--navy)' }}>
                      {user.name}
                    </Link>
                    {user.profile?.headline && (
                      <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--muted)' }}>
                        {user.profile.headline}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 text-xs mb-4" style={{ color: 'var(--muted)' }}>
                  {user.profile?.location && (
                    <span className="flex items-center gap-1"><MapPin size={11} />{user.profile.location}</span>
                  )}
                  {user.profile?.industry && (
                    <span className="flex items-center gap-1"><Briefcase size={11} />{user.profile.industry}</span>
                  )}
                </div>

                {user.profile?.skills?.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {user.profile.skills.slice(0, 3).map((s: string) => (
                      <span key={s} className="badge badge-gold" style={{ fontSize: '0.6rem' }}>{s}</span>
                    ))}
                    {user.profile.skills.length > 3 && (
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>+{user.profile.skills.length - 3}</span>
                    )}
                  </div>
                )}

                <div className="flex items-center justify-between mt-auto pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>
                    {user._count?.followers ?? 0} followers
                  </span>
                  {session?.user && session.user.id !== user.id && (
                    <button onClick={() => toggleFollow(user.id)} disabled={toggling === user.id}
                      className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-xl font-medium transition-all disabled:opacity-50"
                      style={{
                        background: user.isFollowing ? 'var(--bg)' : 'var(--navy)',
                        color: user.isFollowing ? 'var(--navy)' : 'white',
                        border: user.isFollowing ? '1px solid var(--border)' : 'none',
                      }}>
                      {user.isFollowing ? <><UserCheck size={12} /> Following</> : <><UserPlus size={12} /> Follow</>}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Pagination */}
        {pages > 1 && (
          <div className="flex justify-center gap-2 mt-8">
            <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
              className="btn-outline px-5 py-2 text-sm disabled:opacity-40">â† Prev</button>
            <span className="px-4 py-2 text-sm" style={{ color: 'var(--muted)' }}>Page {page} of {pages}</span>
            <button disabled={page >= pages} onClick={() => setPage(p => p + 1)}
              className="btn-outline px-5 py-2 text-sm disabled:opacity-40">Next â†’</button>
          </div>
        )}
      </div>
    </div>
  )
}

