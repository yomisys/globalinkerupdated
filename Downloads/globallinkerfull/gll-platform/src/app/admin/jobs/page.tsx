'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Plus, Edit, Trash2, ToggleLeft, ToggleRight, Star } from 'lucide-react'
import { formatSalary, timeAgo } from '@/lib/utils'

export default function AdminJobsPage() {
  const [jobs, setJobs] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [q, setQ] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [deleting, setDeleting] = useState<string | null>(null)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (q) params.set('q', q)
    if (status) params.set('status', status)
    const res = await fetch(`/api/admin/jobs?${params}`)
    const data = await res.json()
    setJobs(data.jobs ?? [])
    setTotal(data.total ?? 0)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [q, status, page])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  async function toggleActive(id: string, current: boolean) {
    await fetch(`/api/admin/jobs/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isActive: !current }),
    })
    fetchJobs()
  }

  async function toggleFeatured(id: string, current: boolean) {
    await fetch(`/api/admin/jobs/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ isFeatured: !current }),
    })
    fetchJobs()
  }

  async function deleteJob(id: string) {
    if (!confirm('Delete this job? This cannot be undone.')) return
    setDeleting(id)
    await fetch(`/api/admin/jobs/${id}`, { method: 'DELETE' })
    setDeleting(null)
    fetchJobs()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          Job Listings <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({total})</span>
        </h1>
        <Link href="/admin/jobs/new" className="btn-gold flex items-center gap-2">
          <Plus size={16} /> Add Job
        </Link>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <input value={q} onChange={e => setQ(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && fetchJobs()}
          placeholder="Search title or company…" className="form-input flex-1 min-w-48 text-sm" />
        <select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm w-36">
          <option value="">All Status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        <button onClick={fetchJobs} className="btn-navy text-sm px-4">Search</button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--bg)' }}>
              <tr>
                {['Title', 'Company', 'Type', 'Level', 'Salary', 'Apps', 'Featured', 'Status', 'Posted', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(10).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-200 rounded animate-pulse w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : jobs.map(job => (
                <tr key={job.id} style={{ borderTop: '1px solid var(--border)' }} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 max-w-48">
                    <div className="font-medium truncate">{job.title}</div>
                    {job.isGllManaged && <span className="badge badge-navy" style={{ fontSize: '0.6rem' }}>GLL</span>}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap" style={{ color: 'var(--muted)' }}>{job.companyName}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs">{job.jobType}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs">{job.experienceLevel}</td>
                  <td className="px-4 py-3 whitespace-nowrap text-xs">
                    {job.salaryVisible ? formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency) : '—'}
                  </td>
                  <td className="px-4 py-3 text-center">
                    <Link href={`/admin/applications?jobId=${job.id}`}
                      className="font-semibold hover:underline" style={{ color: 'var(--navy)' }}
                      title="View applicants">
                      {job._count?.applications ?? 0}
                    </Link>
                  </td>
                  <td className="px-4 py-3 text-center">
                    <button onClick={() => toggleFeatured(job.id, job.isFeatured)}
                      title={job.isFeatured ? 'Remove featured' : 'Mark featured'}
                      style={{ color: job.isFeatured ? '#F5A623' : 'var(--muted)' }}>
                      <Star size={16} fill={job.isFeatured ? '#F5A623' : 'none'} />
                    </button>
                  </td>
                  <td className="px-4 py-3">
                    <button onClick={() => toggleActive(job.id, job.isActive)}
                      className="flex items-center gap-1 text-xs"
                      style={{ color: job.isActive ? '#10b981' : '#ef4444' }}>
                      {job.isActive ? <ToggleRight size={16} /> : <ToggleLeft size={16} />}
                      {job.isActive ? 'Active' : 'Inactive'}
                    </button>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                    {timeAgo(job.createdAt)}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <Link href={`/admin/jobs/${job.id}/edit`}
                        className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors"
                        style={{ color: 'var(--navy)' }} title="Edit">
                        <Edit size={14} />
                      </Link>
                      <button onClick={() => deleteJob(job.id)} disabled={deleting === job.id}
                        className="p-1.5 rounded-lg hover:bg-red-50 transition-colors disabled:opacity-50"
                        style={{ color: '#ef4444' }} title="Delete">
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && jobs.length === 0 && (
          <div className="text-center py-12" style={{ color: 'var(--muted)' }}>
            No jobs found.{' '}
            <Link href="/admin/jobs/new" style={{ color: 'var(--gold)' }}>Add the first one →</Link>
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
    </div>
  )
}

