'use client'

import { Fragment, Suspense, useState, useEffect, useCallback } from 'react'
import { useSearchParams } from 'next/navigation'
import { Search, ChevronDown, ChevronUp, ExternalLink, AlertCircle, Download, Trash2, Send, X, CheckCircle, Users } from 'lucide-react'
import { timeAgo } from '@/lib/utils'

const STATUSES = ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED']

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: 'badge-blue', REVIEWING: 'badge-amber', SHORTLISTED: 'badge-gold',
  INTERVIEW: 'badge-purple', OFFERED: 'badge-green', HIRED: 'badge-green',
  REJECTED: 'badge-red',
}

const BULK_ACTIONS: [string, string][] = [
  ['REVIEWING', 'Move to Reviewing'],
  ['SHORTLISTED', 'Shortlist'],
  ['INTERVIEW', 'Invite to Interview / Test'],
  ['OFFERED', 'Send Offer'],
  ['HIRED', 'Mark as Hired'],
  ['REJECTED', 'Reject'],
]

interface Application {
  id: string
  applicant: { id: string; name: string; email: string } | null
  job: { id: string; title: string; companyName: string; slug: string | null } | null
  status: string
  appliedAt: string
  coverLetter: string | null
  cvUrl: string | null
  notes: string | null
}

function AdminApplicationsContent() {
  const sp = useSearchParams()
  const [applications, setApplications] = useState<Application[]>([])
  const [total, setTotal] = useState(0)
  const [page, setPage] = useState(1)
  const [pages, setPages] = useState(1)
  const [q, setQ] = useState('')
  const [statusFilter, setStatusFilter] = useState('')
  const [jobFilter, setJobFilter] = useState(sp.get('jobId') ?? '')
  const [jobs, setJobs] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})

  // Bulk selection
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [bulkStatus, setBulkStatus] = useState('INTERVIEW')
  const [bulkMessage, setBulkMessage] = useState('')
  const [bulkMessageOpen, setBulkMessageOpen] = useState(false)
  const [bulkSending, setBulkSending] = useState(false)
  const [bulkResult, setBulkResult] = useState<string | null>(null)

  useEffect(() => {
    fetch('/api/admin/jobs?limit=200')
      .then(r => r.json())
      .then(d => setJobs(d.jobs ?? []))
      .catch(() => {})
  }, [])

  const fetchApplications = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (statusFilter) params.set('status', statusFilter)
      if (jobFilter) params.set('jobId', jobFilter)
      if (q) params.set('q', q)
      const res = await fetch(`/api/admin/applications?${params}`)
      if (!res.ok) throw new Error('Failed to load applications')
      const data = await res.json()
      setApplications(data.applications ?? [])
      setTotal(data.total ?? 0)
      setPages(data.pages ?? 1)
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }, [page, statusFilter, jobFilter, q])

  useEffect(() => { fetchApplications() }, [fetchApplications])

  async function updateStatus(id: string, status: string) {
    setUpdating(id)
    try {
      await fetch(`/api/admin/applications/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, notes: notes[id] }),
      })
      fetchApplications()
    } catch {
      // silently ignore — list will be stale but not crash
    }
    setUpdating(null)
  }

  async function deleteApplication(id: string) {
    if (!window.confirm('Delete this application permanently? This cannot be undone.')) return
    setUpdating(id)
    try {
      await fetch(`/api/admin/applications/${id}`, { method: 'DELETE' })
      setExpanded(null)
      setSelected(prev => { const n = new Set(prev); n.delete(id); return n })
      fetchApplications()
    } catch {
      // silently ignore — list will be stale but not crash
    }
    setUpdating(null)
  }

  function exportCsv() {
    const params = new URLSearchParams()
    if (statusFilter) params.set('status', statusFilter)
    if (jobFilter) params.set('jobId', jobFilter)
    window.open(`/api/admin/export/applications?${params}`, '_blank')
  }

  function toggleSelect(id: string) {
    setSelected(prev => {
      const n = new Set(prev)
      if (n.has(id)) n.delete(id); else n.add(id)
      return n
    })
  }

  const allOnPageSelected = applications.length > 0 && applications.every(a => selected.has(a.id))
  function toggleSelectAll() {
    setSelected(prev => {
      const n = new Set(prev)
      if (allOnPageSelected) applications.forEach(a => n.delete(a.id))
      else applications.forEach(a => n.add(a.id))
      return n
    })
  }

  async function applyBulk() {
    if (selected.size === 0 || bulkSending) return
    const label = BULK_ACTIONS.find(([s]) => s === bulkStatus)?.[1] ?? bulkStatus
    if (!window.confirm(`${label} — apply to ${selected.size} candidate${selected.size > 1 ? 's' : ''}? Each will receive an email.`)) return
    setBulkSending(true)
    setBulkResult(null)
    try {
      const res = await fetch('/api/admin/applications/bulk', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ids: [...selected], status: bulkStatus, message: bulkMessage }),
      })
      const d = await res.json()
      if (!res.ok) throw new Error(d.error ?? 'Bulk update failed')
      setBulkResult(`Updated ${d.updated} application${d.updated !== 1 ? 's' : ''}, ${d.emailed} email${d.emailed !== 1 ? 's' : ''} sent.`)
      setSelected(new Set())
      setBulkMessage('')
      setBulkMessageOpen(false)
      fetchApplications()
    } catch (e: any) {
      setBulkResult(e.message)
    }
    setBulkSending(false)
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          Applications <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({total})</span>
        </h1>
        <button onClick={exportCsv} className="btn-outline text-sm px-4 py-2 flex items-center gap-2">
          <Download size={14} /> Export CSV
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-6 text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={16} /> {error}
          <button onClick={fetchApplications} className="ml-auto underline">Retry</button>
        </div>
      )}

      {bulkResult && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-6 text-sm" style={{ background: '#f0fdf4', color: '#15803d' }}>
          <CheckCircle size={16} /> {bulkResult}
          <button onClick={() => setBulkResult(null)} className="ml-auto"><X size={14} /></button>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input value={q} onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchApplications()}
            placeholder="Search applicant, job, company..." className="form-input pl-8 text-sm" />
        </div>
        <select value={jobFilter} onChange={e => { setJobFilter(e.target.value); setPage(1) }} className="form-input text-sm w-56">
          <option value="">All Jobs</option>
          {jobs.map(j => (
            <option key={j.id} value={j.id}>{j.title} — {j.companyName} ({j._count?.applications ?? 0})</option>
          ))}
        </select>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setPage(1) }} className="form-input text-sm w-44">
          <option value="">All Status</option>
          {STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={fetchApplications} className="btn-navy text-sm px-4">Filter</button>
      </div>

      {/* Bulk action bar */}
      {selected.size > 0 && (
        <div className="card p-4 mb-6" style={{ border: '1.5px solid var(--navy)' }}>
          <div className="flex flex-wrap gap-3 items-center">
            <span className="flex items-center gap-1.5 text-sm font-semibold" style={{ color: 'var(--navy)' }}>
              <Users size={15} /> {selected.size} selected
            </span>
            <select value={bulkStatus} onChange={e => setBulkStatus(e.target.value)} className="form-input text-sm w-56">
              {BULK_ACTIONS.map(([s, label]) => <option key={s} value={s}>{label}</option>)}
            </select>
            <button onClick={() => setBulkMessageOpen(!bulkMessageOpen)}
              className="btn-outline text-xs px-3 py-2">
              {bulkMessageOpen ? 'Hide details' : 'Add interview / test details'}
            </button>
            <button onClick={applyBulk} disabled={bulkSending}
              className="btn-navy text-sm px-5 py-2 flex items-center gap-2 disabled:opacity-60">
              <Send size={13} /> {bulkSending ? 'Sending…' : `Apply to ${selected.size}`}
            </button>
            <button onClick={() => setSelected(new Set())} className="text-xs hover:underline ml-auto" style={{ color: 'var(--muted)' }}>
              Clear selection
            </button>
          </div>
          {bulkMessageOpen && (
            <div className="mt-3">
              <textarea value={bulkMessage} onChange={e => setBulkMessage(e.target.value)}
                rows={4} className="form-input text-sm" maxLength={2000}
                placeholder={'Details included in every candidate\'s email, e.g.:\nInterview date: Tuesday 23 June, 10:00 AM WAT\nVenue: GLL Office, 12 Adeola Odeku St, VI, Lagos (or Zoom link)\nPlease bring a valid ID and copies of your credentials.'} />
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                This text is added to the notification email sent to each selected candidate. {bulkMessage.length}/2000
              </p>
            </div>
          )}
        </div>
      )}

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--bg)' }}>
              <tr>
                <th className="px-3 py-3 w-8">
                  <input type="checkbox" checked={allOnPageSelected} onChange={toggleSelectAll}
                    className="rounded cursor-pointer" title="Select all on page" />
                </th>
                {['', 'Applicant', 'Email', 'Job', 'Company', 'Applied', 'Status', 'Actions'].map(h => (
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
              ) : applications.map(app => (
                <Fragment key={app.id}>
                  <tr style={{ borderTop: '1px solid var(--border)', background: selected.has(app.id) ? '#f0f6ff' : undefined }}
                    className="hover:bg-gray-50">
                    <td className="px-3 py-3">
                      <input type="checkbox" checked={selected.has(app.id)} onChange={() => toggleSelect(app.id)}
                        className="rounded cursor-pointer" />
                    </td>
                    <td className="px-2 py-3">
                      <button onClick={() => setExpanded(expanded === app.id ? null : app.id)}
                        className="p-1 rounded hover:bg-gray-200 transition-colors">
                        {expanded === app.id
                          ? <ChevronUp size={14} style={{ color: 'var(--muted)' }} />
                          : <ChevronDown size={14} style={{ color: 'var(--muted)' }} />}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-medium whitespace-nowrap">{app.applicant?.name ?? '—'}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>{app.applicant?.email}</td>
                    <td className="px-4 py-3 max-w-40">
                      {app.job?.slug ? (
                        <a href={`/jobs/${app.job.slug}`} target="_blank" rel="noopener noreferrer"
                          className="truncate font-medium text-xs flex items-center gap-1 hover:underline" style={{ color: 'var(--navy)' }}>
                          {app.job?.title} <ExternalLink size={10} />
                        </a>
                      ) : (
                        <div className="truncate font-medium text-xs">{app.job?.title}</div>
                      )}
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
                  {expanded === app.id && (
                    <tr style={{ background: '#f9fafb' }}>
                      <td colSpan={9} className="px-6 py-5">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>Cover Letter</p>
                            {app.coverLetter ? (
                              <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{app.coverLetter}</p>
                            ) : (
                              <p className="text-sm italic" style={{ color: 'var(--muted)' }}>No cover letter provided.</p>
                            )}
                          </div>
                          <div className="space-y-4">
                            {app.cvUrl && (
                              <div>
                                <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>CV / Resume</p>
                                <a href={app.cvUrl} target="_blank" rel="noopener noreferrer"
                                  className="btn-outline text-xs px-3 py-1.5 flex items-center gap-1 w-fit">
                                  <ExternalLink size={12} /> View CV
                                </a>
                              </div>
                            )}
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>Admin Notes</p>
                              <textarea value={notes[app.id] ?? (app.notes ?? '')}
                                onChange={e => setNotes(n => ({ ...n, [app.id]: e.target.value }))}
                                rows={3} className="form-input text-sm"
                                placeholder="Add internal notes about this application..." />
                              <div className="flex items-center gap-2 mt-2">
                                <button onClick={() => updateStatus(app.id, app.status)}
                                  disabled={updating === app.id}
                                  className="btn-navy text-xs px-3 py-1.5 disabled:opacity-60">
                                  Save Notes
                                </button>
                                <button onClick={() => deleteApplication(app.id)}
                                  disabled={updating === app.id}
                                  className="text-xs px-3 py-1.5 rounded-lg flex items-center gap-1 disabled:opacity-60 hover:bg-red-50"
                                  style={{ color: '#dc2626', border: '1.5px solid #fecaca' }}>
                                  <Trash2 size={12} /> Delete
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && !error && applications.length === 0 && (
          <div className="text-center py-12 text-sm" style={{ color: 'var(--muted)' }}>No applications found.</div>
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

export default function AdminApplicationsPage() {
  return (
    <Suspense>
      <AdminApplicationsContent />
    </Suspense>
  )
}
