'use client'

import { useState, useEffect, useCallback } from 'react'
import { timeAgo } from '@/lib/utils'

const STATUSES = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED']

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: 'badge-blue', REVIEWING: 'badge-amber', SHORTLISTED: 'badge-gold',
  INTERVIEW: 'badge-purple', OFFERED: 'badge-green', HIRED: 'badge-green',
  REJECTED: 'badge-red',
}

export default function AdminApplicationsPage() {
  const [applications, setApplications] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [statusFilter, setStatusFilter] = useState('')
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState<string | null>(null)

  const fetchApplications = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (statusFilter) params.set('status', statusFilter)
    const res = await fetch(`/api/admin/applications?${params}`)
    const data = await res.json()
    setApplications(data.applications ?? [])
    setTotal(data.total ?? 0)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [page, statusFilter])

  useEffect(() => { fetchApplications() }, [fetchApplications])

  async function updateStatus(id: string, status: string) {
    setUpdating(id)
    await fetch(`/api/admin/applications/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setUpdating(null)
    fetchApplications()
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          Applications <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({total})</span>
        </h1>
      </div>

      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)} className="form-input text-sm w-44">
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={fetchApplications} className="btn-navy text-sm px-4">Filter</button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--bg)' }}>
              <tr>
                {['Applicant', 'Email', 'Job', 'Company', 'Applied', 'Status', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(7).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-200 rounded animate-pulse" /></td>
                    ))}
                  </tr>
                ))
              ) : applications.map(app => (
                <tr key={app.id} style={{ borderTop: '1px solid var(--border)' }} className="hover:bg-gray-50">
                  <td className="px-4 py-3 font-medium whitespace-nowrap">{app.applicant?.name ?? 'â€”'}</td>
                  <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>{app.applicant?.email}</td>
                  <td className="px-4 py-3 max-w-40">
                    <div className="truncate font-medium text-xs">{app.job?.title}</div>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{app.job?.companyName}</td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>{timeAgo(app.appliedAt)}</td>
                  <td className="px-4 py-3">
                    <span className={`badge ${STATUS_COLORS[app.status] ?? 'badge-blue'}`} style={{ fontSize: '0.65rem' }}>
                      {app.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <select value={app.status}
                      onChange={e => updateStatus(app.id, e.target.value)}
                      disabled={updating === app.id}
                      className="form-input text-xs py-1 px-2 w-36 disabled:opacity-50">
                      {STATUSES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && applications.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--muted)' }}>No applications yet.</div>
        )}
      </div>

      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">â† Prev</button>
          <span className="px-4 py-2 text-sm" style={{ color: 'var(--muted)' }}>Page {page} of {pages}</span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">Next â†’</button>
        </div>
      )}
    </div>
  )
}

