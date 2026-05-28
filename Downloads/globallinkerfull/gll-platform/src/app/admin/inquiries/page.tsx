'use client'

import { useState, useEffect } from 'react'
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

export default function AdminInquiriesPage() {
  const [inquiries, setInquiries] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [moving, setMoving] = useState<string | null>(null)

  async function fetchInquiries() {
    setLoading(true)
    const res = await fetch('/api/admin/inquiries')
    const data = await res.json()
    setInquiries(data.inquiries ?? [])
    setLoading(false)
  }

  useEffect(() => { fetchInquiries() }, [])

  async function moveStatus(id: string, status: InquiryStatus) {
    setMoving(id)
    await fetch(`/api/admin/inquiries/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    })
    setMoving(null)
    fetchInquiries()
  }

  async function deleteInquiry(id: string) {
    if (!confirm('Delete this inquiry?')) return
    await fetch(`/api/admin/inquiries/${id}`, { method: 'DELETE' })
    fetchInquiries()
  }

  const grouped = STATUSES.reduce((acc, s) => {
    acc[s] = inquiries.filter(i => i.status === s)
    return acc
  }, {} as Record<string, any[]>)

  if (loading) return <div className="p-8 text-sm" style={{ color: 'var(--muted)' }}>Loadingâ€¦</div>

  return (
    <div className="p-8">
      <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }} className="mb-6">
        B2B Inquiries <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({inquiries.length})</span>
      </h1>
      <div className="flex gap-4 overflow-x-auto pb-4">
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
                        <p className="text-xs italic" style={{ color: 'var(--muted)' }}>"{inq.message.slice(0, 120)}{inq.message.length > 120 ? 'â€¦' : ''}"</p>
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
                        â†’ {NEXT_STATUS[status as InquiryStatus]?.replace('_', ' ')}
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
    </div>
  )
}

