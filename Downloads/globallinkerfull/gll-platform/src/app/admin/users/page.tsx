'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, UserCheck, AlertCircle } from 'lucide-react'
import { timeAgo } from '@/lib/utils'

const ROLES = ['JOB_SEEKER', 'PROFESSIONAL', 'EMPLOYER', 'INSTRUCTOR', 'ADMIN']
const ROLE_BADGE: Record<string, string> = {
  JOB_SEEKER: 'badge-blue', PROFESSIONAL: 'badge-amber', EMPLOYER: 'badge-gold',
  INSTRUCTOR: 'badge-purple', ADMIN: 'badge-navy',
}

interface AdminUser {
  id: string
  name: string | null
  email: string
  role: string
  createdAt: string
  profile: { headline: string | null; avatarUrl: string | null } | null
  _count: { applications: number; enrollments: number }
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUser[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [roleFilter, setRoleFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [msg, setMsg] = useState('')

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (q) params.set('q', q)
      if (roleFilter) params.set('role', roleFilter)
      const res = await fetch(`/api/admin/users?${params}`)
      if (!res.ok) throw new Error('Failed to load users')
      const data = await res.json()
      setUsers(data.users ?? [])
      setTotal(data.total ?? 0)
      setPages(data.pages ?? 1)
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }, [q, roleFilter, page])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  async function changeRole(id: string, name: string, role: string) {
    if (!confirm(`Change ${name}'s role to ${role}?`)) return
    setUpdating(id)
    try {
      const res = await fetch(`/api/admin/users/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role }),
      })
      if (!res.ok) { const d = await res.json(); setMsg(d.error ?? 'Failed'); }
      else setMsg(`${name}'s role changed to ${role}.`)
      fetchUsers()
    } catch {
      setMsg('Failed to update role')
    }
    setUpdating(null)
    setTimeout(() => setMsg(''), 3000)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          Users <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({total})</span>
        </h1>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-4 text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={16} /> {error}
          <button onClick={fetchUsers} className="ml-auto underline">Retry</button>
        </div>
      )}

      {msg && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium" style={{ background: '#d1fae5', color: '#065f46' }}>
          {msg}
        </div>
      )}

      <div className="card p-4 mb-6 flex gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input value={q} onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchUsers()}
            placeholder="Search name or email..." className="form-input pl-8 text-sm" />
        </div>
        <select value={roleFilter} onChange={e => setRoleFilter(e.target.value)} className="form-input text-sm w-40">
          <option value="">All Roles</option>
          {ROLES.map(r => <option key={r}>{r}</option>)}
        </select>
        <button onClick={fetchUsers} className="btn-navy text-sm px-4">Search</button>
      </div>

      <div className="card overflow-hidden mb-4">
        <div className="px-4 py-3 border-b text-xs" style={{ background: 'var(--gold-pale)', borderColor: 'var(--border)', color: 'var(--navy)' }}>
          <strong>Role guide:</strong> JOB_SEEKER (default) · PROFESSIONAL (networking) · EMPLOYER (post jobs) · INSTRUCTOR (create courses) · ADMIN (full access)
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--bg)' }}>
              <tr>
                {['Name', 'Email', 'Role', 'Applications', 'Enrollments', 'Joined', 'Change Role'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>{Array(7).fill(0).map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-200 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : users.map(user => (
                <tr key={user.id} style={{ borderTop: '1px solid var(--border)' }} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium">{user.name ?? '—'}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>{user.email}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${ROLE_BADGE[user.role] ?? 'badge-blue'}`} style={{ fontSize: '0.6rem' }}>{user.role}</span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs">{user._count?.applications ?? 0}</td>
                  <td className="px-4 py-3 text-center text-xs">{user._count?.enrollments ?? 0}</td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                    {new Date(user.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td className="px-4 py-3">
                    <select value={user.role} disabled={updating === user.id}
                      onChange={e => changeRole(user.id, user.name ?? user.email, e.target.value)}
                      className="form-input text-xs py-1 px-2 w-36 disabled:opacity-50">
                      {ROLES.map(r => <option key={r}>{r}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && users.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--muted)' }}>No users found.</div>
        )}
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
          <span className="px-4 py-2 text-sm" style={{ color: 'var(--muted)' }}>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">Next →</button>
        </div>
      )}

      <style>{`
        .form-input { width:100%; padding:0.5rem 0.75rem; border:1.5px solid var(--border); border-radius:0.625rem; font-size:0.875rem; color:var(--text); background:white; outline:none; }
        .form-input:focus { border-color:var(--navy); }
      `}</style>
    </div>
  )
}
