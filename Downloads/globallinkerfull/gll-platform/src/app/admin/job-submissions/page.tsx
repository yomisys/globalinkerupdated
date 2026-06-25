'use client'

import { useState, useEffect, useCallback } from 'react'
import { CheckCircle, XCircle, AlertCircle, Mail, Phone, User, MapPin, Briefcase, Calendar, ExternalLink } from 'lucide-react'
import { formatSalary, timeAgo } from '@/lib/utils'

const STATUS_TABS = [
  { value: 'PENDING', label: 'Pending', color: '#F5A623' },
  { value: 'APPROVED', label: 'Approved', color: '#10b981' },
  { value: 'REJECTED', label: 'Rejected', color: '#ef4444' },
  { value: 'CHANGES_REQUESTED', label: 'Changes Requested', color: '#8b5cf6' },
  { value: 'ALL', label: 'All', color: 'var(--muted)' },
]

const STATUS_BADGE: Record<string, string> = {
  PENDING: 'badge-amber',
  APPROVED: 'badge-green',
  REJECTED: 'badge-red',
  CHANGES_REQUESTED: 'badge-purple',
}

type SubmissionAction = 'approve' | 'reject' | 'request_changes'

interface JobSubmission {
  id: string
  title: string
  companyName: string
  location: string
  jobType: string
  experienceLevel: string
  description: string
  requirements: string | null
  responsibilities: string | null
  skillsRequired: string[]
  salaryVisible: boolean
  salaryMin: number | null
  salaryMax: number | null
  salaryCurrency: string
  deadline: string | null
  submissionStatus: string
  adminNotes: string | null
  isFeatured: boolean
  isGllManaged: boolean
  submittedByName: string
  submittedByEmail: string
  submittedByPhone: string | null
  attachmentUrl: string | null
  createdAt: string
}

export default function AdminJobSubmissionsPage() {
  const [jobs, setJobs] = useState<JobSubmission[]>([])
  const [total, setTotal] = useState(0)
  const [pendingCount, setPendingCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [statusFilter, setStatusFilter] = useState('PENDING')
  const [expanded, setExpanded] = useState<string | null>(null)
  const [processing, setProcessing] = useState<string | null>(null)
  const [notes, setNotes] = useState<Record<string, string>>({})
  const [flags, setFlags] = useState<Record<string, { isFeatured: boolean; isGllManaged: boolean }>>({})

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await fetch(`/api/admin/job-submissions?status=${statusFilter}`)
      if (!res.ok) throw new Error('Failed to load submissions')
      const data = await res.json()
      setJobs(data.jobs ?? [])
      setTotal(data.total ?? 0)
      setPendingCount(data.pendingCount ?? 0)
      const initFlags: Record<string, { isFeatured: boolean; isGllManaged: boolean }> = {}
      ;(data.jobs ?? []).forEach((j: JobSubmission) => {
        initFlags[j.id] = { isFeatured: j.isFeatured, isGllManaged: j.isGllManaged }
      })
      setFlags(f => ({ ...initFlags, ...f }))
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }, [statusFilter])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  async function act(id: string, action: SubmissionAction) {
    setProcessing(id)
    try {
      const res = await fetch(`/api/admin/job-submissions/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          adminNotes: notes[id] ?? '',
          isFeatured: flags[id]?.isFeatured ?? false,
          isGllManaged: flags[id]?.isGllManaged ?? false,
        }),
      })
      if (!res.ok) throw new Error('Action failed')
      setExpanded(null)
      fetchJobs()
    } catch (e: any) {
      setError(e.message)
    }
    setProcessing(null)
  }

  function flagVal(id: string, field: 'isFeatured' | 'isGllManaged') {
    return flags[id]?.[field] ?? false
  }

  function setFlag(id: string, field: 'isFeatured' | 'isGllManaged', val: boolean) {
    setFlags(f => ({ ...f, [id]: { ...f[id], [field]: val } }))
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
            Job Submissions
          </h1>
          {pendingCount > 0 && (
            <p className="text-sm mt-1" style={{ color: '#b45309' }}>
              {pendingCount} submission{pendingCount > 1 ? 's' : ''} awaiting review
            </p>
          )}
        </div>
        <a href="/post-a-job" target="_blank"
          className="btn-outline flex items-center gap-2 text-sm px-4 py-2">
          <ExternalLink size={14} /> View Public Form
        </a>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-6 text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={16} /> {error}
          <button onClick={fetchJobs} className="ml-auto underline">Retry</button>
        </div>
      )}

      <div className="flex gap-2 mb-6 flex-wrap">
        {STATUS_TABS.map(tab => (
          <button key={tab.value}
            onClick={() => setStatusFilter(tab.value)}
            className="px-4 py-2 rounded-xl text-sm font-medium transition-all"
            style={{
              background: statusFilter === tab.value ? 'var(--navy)' : 'white',
              color: statusFilter === tab.value ? 'white' : 'var(--muted)',
              border: '1px solid var(--border)',
            }}>
            {tab.label}
            {tab.value === 'PENDING' && pendingCount > 0 && (
              <span className="ml-2 px-1.5 py-0.5 rounded-full text-xs font-bold"
                style={{ background: '#F5A623', color: 'white' }}>{pendingCount}</span>
            )}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-4">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="card p-6 animate-pulse">
              <div className="h-5 bg-gray-200 rounded w-48 mb-3" />
              <div className="h-3 bg-gray-100 rounded w-72" />
            </div>
          ))}
        </div>
      ) : jobs.length === 0 ? (
        <div className="card p-16 text-center" style={{ color: 'var(--muted)' }}>
          <Briefcase size={40} className="mx-auto mb-4 opacity-30" />
          <p>No submissions in this category.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job.id} className="card overflow-hidden">
              <div className="p-5 flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-white flex-shrink-0 text-lg"
                  style={{ background: 'var(--navy)' }}>
                  {job.companyName.split(' ').slice(0, 2).map((w: string) => w[0]).join('')}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4 flex-wrap">
                    <div>
                      <h3 className="font-semibold text-base" style={{ color: 'var(--navy)' }}>{job.title}</h3>
                      <p className="text-sm" style={{ color: 'var(--muted)' }}>{job.companyName}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`badge ${STATUS_BADGE[job.submissionStatus] ?? 'badge-blue'}`} style={{ fontSize: '0.7rem' }}>
                        {job.submissionStatus?.replace('_', ' ')}
                      </span>
                      <span className="text-xs" style={{ color: 'var(--muted)' }}>{timeAgo(job.createdAt)}</span>
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2 text-xs" style={{ color: 'var(--muted)' }}>
                    <span className="flex items-center gap-1"><MapPin size={11} />{job.location}</span>
                    <span className="flex items-center gap-1"><Briefcase size={11} />{job.jobType} · {job.experienceLevel}</span>
                    {job.deadline && <span className="flex items-center gap-1"><Calendar size={11} />Deadline: {new Date(job.deadline).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}</span>}
                    {job.salaryVisible && job.salaryMin && (
                      <span>{formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}</span>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-4 mt-2 text-xs" style={{ color: 'var(--muted)' }}>
                    <span className="flex items-center gap-1"><User size={11} />{job.submittedByName}</span>
                    <span className="flex items-center gap-1"><Mail size={11} />{job.submittedByEmail}</span>
                    {job.submittedByPhone && <span className="flex items-center gap-1"><Phone size={11} />{job.submittedByPhone}</span>}
                  </div>
                </div>
                <button onClick={() => setExpanded(expanded === job.id ? null : job.id)}
                  className="text-sm px-4 py-1.5 rounded-lg flex-shrink-0"
                  style={{ background: 'var(--bg)', color: 'var(--navy)', border: '1px solid var(--border)' }}>
                  {expanded === job.id ? 'Close' : 'Review'}
                </button>
              </div>

              {expanded === job.id && (
                <div className="border-t px-5 pb-6 pt-5 space-y-5" style={{ borderColor: 'var(--border)', background: '#fafafa' }}>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    <div>
                      <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Description</p>
                      <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{job.description}</p>
                    </div>
                    <div className="space-y-4">
                      {job.requirements && (
                        <div>
                          <p className="text-xs font-semibold mb-1 uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Requirements</p>
                          <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{job.requirements}</p>
                        </div>
                      )}
                      {job.responsibilities && (
                        <div>
                          <p className="text-xs font-semibold mb-1 uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Responsibilities</p>
                          <p className="text-sm whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{job.responsibilities}</p>
                        </div>
                      )}
                      {job.skillsRequired?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold mb-2 uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Skills Required</p>
                          <div className="flex flex-wrap gap-1">
                            {job.skillsRequired.map((s: string) => <span key={s} className="badge badge-gold" style={{ fontSize: '0.65rem' }}>{s}</span>)}
                          </div>
                        </div>
                      )}
                      {job.attachmentUrl && (
                        <div>
                          <p className="text-xs font-semibold mb-1 uppercase tracking-wide" style={{ color: 'var(--muted)' }}>Attached Document</p>
                          <a href={job.attachmentUrl} target="_blank" rel="noopener noreferrer"
                            className="text-sm font-medium underline" style={{ color: 'var(--navy)' }}>
                            View job description document
                          </a>
                        </div>
                      )}
                    </div>
                  </div>

                  {job.submissionStatus === 'PENDING' || job.submissionStatus === 'CHANGES_REQUESTED' ? (
                    <div className="rounded-xl p-5 space-y-4" style={{ background: 'white', border: '1px solid var(--border)' }}>
                      <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>Admin Decision</p>

                      <div className="flex gap-6">
                        <label className="flex items-center gap-2 cursor-pointer text-sm">
                          <input type="checkbox" checked={flagVal(job.id, 'isFeatured')}
                            onChange={e => setFlag(job.id, 'isFeatured', e.target.checked)} />
                          <span style={{ color: 'var(--text)' }}>Mark as Featured</span>
                        </label>
                        <label className="flex items-center gap-2 cursor-pointer text-sm">
                          <input type="checkbox" checked={flagVal(job.id, 'isGllManaged')}
                            onChange={e => setFlag(job.id, 'isGllManaged', e.target.checked)} />
                          <span style={{ color: 'var(--text)' }}>GLL Managed Recruitment</span>
                        </label>
                      </div>

                      <div>
                        <label className="block text-sm mb-1.5" style={{ color: 'var(--text)' }}>
                          Notes to client <span style={{ color: 'var(--muted)' }}>(optional — sent with approval or rejection)</span>
                        </label>
                        <textarea value={notes[job.id] ?? ''}
                          onChange={e => setNotes(n => ({ ...n, [job.id]: e.target.value }))}
                          rows={3} className="form-input text-sm"
                          placeholder="e.g. We've featured this listing. Please send your company logo to hr@globallinkers.com…" />
                      </div>

                      <div className="flex gap-3 flex-wrap">
                        <button onClick={() => act(job.id, 'approve')} disabled={processing === job.id}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
                          style={{ background: '#dcfce7', color: '#15803d' }}>
                          <CheckCircle size={15} /> Approve &amp; Publish
                        </button>
                        <button onClick={() => act(job.id, 'request_changes')} disabled={processing === job.id}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
                          style={{ background: '#ede9fe', color: '#7c3aed' }}>
                          <AlertCircle size={15} /> Request Changes
                        </button>
                        <button onClick={() => act(job.id, 'reject')} disabled={processing === job.id}
                          className="flex items-center gap-2 px-5 py-2.5 rounded-xl text-sm font-semibold disabled:opacity-60 transition-all"
                          style={{ background: '#fef2f2', color: '#dc2626' }}>
                          <XCircle size={15} /> Reject
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="rounded-xl p-4 text-sm" style={{ background: 'white', border: '1px solid var(--border)' }}>
                      <p className="font-medium mb-1" style={{ color: 'var(--navy)' }}>
                        Status: {job.submissionStatus}
                        {job.submissionStatus === 'APPROVED' && ' — Live on job board'}
                      </p>
                      {job.adminNotes && <p style={{ color: 'var(--muted)' }}>Notes: {job.adminNotes}</p>}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
