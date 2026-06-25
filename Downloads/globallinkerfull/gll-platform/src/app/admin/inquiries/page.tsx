'use client'

import { useState, useEffect } from 'react'
import { Search, AlertCircle } from 'lucide-react'
import { timeAgo } from '@/lib/utils'

const STATUSES = ['NEW', 'CONTACTED', 'PROPOSAL_SENT', 'NEGOTIATING', 'CONVERTED', 'LOST'] as const
type InquiryStatus = typeof STATUSES[number]

const STATUS_COLORS: Record<string, string> = {
  NEW: 'badge-blue', CONTACTED: 'badge-amber', PROPOSAL_SENT: 'badge-purple',
  NEGOTIATING: 'badge-gold', CONVERTED: 'badge-green', LOST: 'badge-red',
}

const NEXT_STATUS: Partial<Record<InquiryStatus, InquiryStatus>> = {
  NEW: 'CONTACTED', CONTACTED: 'PROPOSAL_SENT',
  PROPOSAL_SENT: 'NEGOTIATING', NEGOTIATING: 'CONVERTED',
}

interface Inquiry {
  id: string
  companyName: string
  contactName: string
  email: string
  phone: string | null
  companySize: string | null
  industry: string | null
  budgetRange: string | null
  timeline: string | null
  servicesWanted: string[]
  message: string | null
  status: InquiryStatus
  createdAt: string
}

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<Inquiry[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [moving, setMoving] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const [search, setSearch] = useState('')

  async function fetchInquiries(searchQ = search) {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams()
      if (searchQ) params.set('q', searchQ)
      const res = await fetch(`/api/admin/inquiries?${params}`)
      if (!res.ok) throw new Error('Failed to load inquiries')
      const data = await res.json()
      setInquiries(data.inquiries ?? [])
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }

  useEffect(() => { fetchInquiries('') }, [])

  async function moveStatus(id: string, status: InquiryStatus) {
    setMoving(id)
    try {
      await fetch(`/api/admin/inquiries/${id}`, {
        method: 'PATCH', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      })
      fetchInquiries()
    } catch {
      // optimistic update failed; refetch
      fetchInquiries()
    }
    setMoving(null)
  }

  async function deleteInquiry(id: string) {
    if (!confirm('Delete this inquiry?')) return
    try {
      await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
      fetchInquiries()
    } catch {
      fetchInquiries()
    }
  }

  function handleSearch() {
    setSearch(q)
    fetchInquiries(q)
  }

  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = inquiries.filter(i => i.status === s)
    return acc
  }, {} as Record<string, Inquiry[]>)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          B2B Inquiries <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({inquiries.length})</span>
        </h1>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
            <input value={q} onChange={e => setQ(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSearch()}
              placeholder="Search company, contact…" className="form-input pl-8 text-sm w-56" />
          </div>
          <button onClick={handleSearch} className="btn-navy text-sm px-4">Search</button>
        </div>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-6 text-sm" style={{ background: '#fef2f2', color: '#dc2626' }}>
          <AlertCircle size={16} /> {error}
          <button onClick={() => fetchInquiries()} className="ml-auto underline">Retry</button>
        </div>
      )}

      {loading ? (
        <div className="p-8 text-sm" style={{ color: 'var(--muted)' }}>Loading…</div>
      ) : (
        <div className="flex gap-4 overflow-x-auto pb-6" style={{ scrollbarWidth: 'thin' }}>
          {STATUSES.map(status => (
            <div key={status} className="min-w-56 flex-shrink-0">
              <div className="flex items-center gap-2 mb-3">
                <span className={`badge ${STATUS_COLORS[status]}`} style={{ fontSize: '0.65rem' }}>
                  {status.replace('_', ' ')}
                </span>
                <span className="text-xs font-semibold" style={{ color: 'var(--muted)' }}>{grouped[status].length}</span>
              </div>
              <div className="space-y-3">
                {grouped[status].map(inq => (
                  <div key={inq.id} className="card p-4">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <p className="font-semibold text-sm leading-tight" style={{ color: 'var(--navy)' }}>{inq.companyName}</p>
                      <button onClick={() => setExpanded(expanded === inq.id ? null : inq.id)}
                        className="text-xs shrink-0" style={{ color: 'var(--gold)' }}>
                        {expanded === inq.id ? 'Less' : 'More'}
                      </button>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{inq.contactName}</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>{inq.email}</p>
                    {inq.phone && <p className="text-xs" style={{ color: 'var(--muted)' }}>{inq.phone}</p>}

                    {expanded === inq.id && (
                      <div className="mt-3 pt-3 border-t space-y-2" style={{ borderColor: 'var(--border)' }}>
                        {inq.companySize && <p className="text-xs"><span style={{ color: 'var(--muted)' }}>Size:</span> {inq.companySize}</p>}
                        {inq.industry && <p className="text-xs"><span style={{ color: 'var(--muted)' }}>Industry:</span> {inq.industry}</p>}
                        {inq.budgetRange && <p className="text-xs"><span style={{ color: 'var(--muted)' }}>Budget:</span> {inq.budgetRange}</p>}
                        {inq.timeline && <p className="text-xs"><span style={{ color: 'var(--muted)' }}>Timeline:</span> {inq.timeline}</p>}
                        {inq.servicesWanted.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {inq.servicesWanted.map((s: string) => (
                              <span key={s} className="badge badge-gold" style={{ fontSize: '0.55rem' }}>{s}</span>
                            ))}
                          </div>
                        )}
                        {inq.message && (
                          <p className="text-xs italic" style={{ color: 'var(--muted)' }}>
                            "{inq.message.slice(0, 120)}{inq.message.length > 120 ? '…' : ''}"
                          </p>
                        )}
                      </div>
                    )}

                    <p className="text-xs mt-2" style={{ color: 'var(--muted)' }}>{timeAgo(inq.createdAt)}</p>

                    <div className="flex gap-1 mt-3 flex-wrap">
                      {NEXT_STATUS[status as InquiryStatus] && (
                        <button onClick={() => moveStatus(inq.id, NEXT_STATUS[status as InquiryStatus]!)}
                          disabled={moving === inq.id}
                          className="text-xs px-2 py-1 rounded-lg disabled:opacity-50"
                          style={{ background: 'var(--navy)', color: 'white' }}>
                          → {NEXT_STATUS[status as InquiryStatus]?.replace('_', ' ')}
                        </button>
                      )}
                      {status !== 'LOST' && status !== 'CONVERTED' && (
                        <button onClick={() => moveStatus(inq.id, 'LOST')}
                          disabled={moving === inq.id}
                          className="text-xs px-2 py-1 rounded-lg disabled:opacity-50"
                          style={{ background: '#fef2f2', color: '#ef4444' }}>
                          Lost
                        </button>
                      )}
                      <button onClick={() => deleteInquiry(inq.id)}
                        className="text-xs px-2 py-1 rounded-lg"
                        style={{ background: '#f3f4f6', color: 'var(--muted)' }}>
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
                {grouped[status].length === 0 && (
                  <div className="rounded-xl border-2 border-dashed p-4 text-center" style={{ borderColor: 'var(--border)' }}>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>No inquiries</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <style>{`
        .form-input { width:100%; padding:0.5rem 0.75rem; border:1.5px solid var(--border); border-radius:0.625rem; font-size:0.875rem; color:var(--text); background:white; outline:none; }
        .form-input:focus { border-color:var(--navy); }
      `}</style>
    </div>
  )
}
