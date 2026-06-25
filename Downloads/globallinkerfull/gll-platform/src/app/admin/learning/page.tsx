'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { BookOpen, Users, TrendingUp, Clock, Search, AlertCircle } from 'lucide-react'

interface Course {
  id: string
  title: string
  status: string
  category: string
  level: string
  isFree: boolean
  price: number | null
  createdAt: string
  instructor: { name: string; email: string } | null
  _count: { enrollments: number }
}

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge-amber', PENDING_REVIEW: 'badge-blue', PUBLISHED: 'badge-green', ARCHIVED: 'badge-red',
}
const STATUSES = ['', 'DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'ARCHIVED']

export default function AdminLearningPage() {
  const [courses, setCourses] = useState<Course[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [stats, setStats] = useState({ total: 0, published: 0, pending: 0 })

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (q) params.set('q', q)
      if (status) params.set('status', status)
      const res = await fetch(`/api/admin/courses?${params}`)
      if (!res.ok) throw new Error('Failed to load courses')
      const data = await res.json()
      setCourses(data.courses ?? [])
      setTotal(data.total ?? 0)
      setPages(data.pages ?? 1)
      if (data.stats) setStats(data.stats)
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }, [q, status, page])

  useEffect(() => { fetchCourses() }, [fetchCourses])

  return (
    <div className="p-8">
      <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }} className="mb-8">LMS Management</h1>

      <div className="grid grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Courses', value: stats.total, icon: BookOpen, color: '#1C3A6E' },
          { label: 'Published', value: stats.published, icon: TrendingUp, color: '#22c55e' },
          { label: 'Pending Review', value: stats.pending, icon: Clock, color: '#F5A623' },
          { label: 'Showing', value: total, icon: Users, color: '#8b5cf6' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'var(--navy)' }}>{value}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {stats.pending > 0 && (
        <div className="card p-4 mb-6 flex items-center gap-3" style={{ background: '#fef3c7', border: '1px solid #fcd34d' }}>
          <Clock size={16} style={{ color: '#92400e' }} />
          <p className="text-sm font-medium" style={{ color: '#92400e' }}>
            {stats.pending} course{stats.pending > 1 ? 's' : ''} waiting for your approval
          </p>
          <button onClick={() => setStatus('PENDING_REVIEW')} className="ml-auto text-xs underline" style={{ color: '#92400e' }}>
            Filter to pending
          </button>
        </div>
      )}

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-6 text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={16} /> {error}
          <button onClick={fetchCourses} className="ml-auto underline">Retry</button>
        </div>
      )}

      <div className="card p-4 mb-6 flex gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input value={q} onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchCourses()}
            placeholder="Search courses..." className="form-input pl-8 text-sm" />
        </div>
        <select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm w-44">
          <option value="">All Statuses</option>
          {STATUSES.filter(Boolean).map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={fetchCourses} className="btn-navy text-sm px-4">Search</button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--bg)' }}>
              <tr>
                {['Title', 'Instructor', 'Category', 'Level', 'Status', 'Enrollments', 'Price', 'Created', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>{Array(9).fill(0).map((_, j) => (
                    <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-200 rounded animate-pulse" /></td>
                  ))}</tr>
                ))
              ) : courses.map(course => (
                <tr key={course.id} style={{ borderTop: '1px solid var(--border)' }} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium max-w-48">
                    <div className="truncate" style={{ color: 'var(--navy)' }}>{course.title}</div>
                  </td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>
                    <div>{course.instructor?.name}</div>
                    <div className="opacity-60">{course.instructor?.email}</div>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{course.category}</td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{course.level}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${STATUS_BADGE[course.status] ?? 'badge-amber'}`} style={{ fontSize: '0.6rem' }}>
                      {course.status.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-center text-xs font-semibold" style={{ color: 'var(--navy)' }}>
                    {course._count?.enrollments ?? 0}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                    {course.isFree ? <span className="text-green-600 font-semibold">Free</span> : `₦${course.price?.toLocaleString()}`}
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                    {new Date(course.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: '2-digit' })}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/learning/${course.id}`}
                      className="text-xs font-semibold px-2 py-1 rounded-lg"
                      style={{ background: course.status === 'PENDING_REVIEW' ? 'var(--gold)' : 'var(--bg)', color: 'var(--navy)' }}>
                      {course.status === 'PENDING_REVIEW' ? 'Review !' : 'Manage →'}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && !error && courses.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--muted)' }}>
            No courses found. {status || q ? <button onClick={() => { setQ(''); setStatus('') }} className="underline">Clear filters</button> : 'Courses created by instructors appear here.'}
          </div>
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
        .form-input { width:100%; padding:0.625rem 0.875rem; border:1.5px solid var(--border); border-radius:0.625rem; font-size:0.875rem; color:var(--text); background:white; outline:none; }
        .form-input:focus { border-color:var(--navy); }
      `}</style>
    </div>
  )
}
