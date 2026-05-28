'use client'

import { useState, useEffect, useCallback } from 'react'
import { Search, Download } from 'lucide-react'
import { INDUSTRIES } from '@/lib/utils'

export default function AdminTalentPoolPage() {
  const [entries, setEntries] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [industry, setIndustry] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (q) params.set('q', q)
    if (industry) params.set('industry', industry)
    if (status) params.set('status', status)
    const res = await fetch(`/api/admin/talent-pool?${params}`)
    const data = await res.json()
    setEntries(data.entries ?? [])
    setTotal(data.total ?? 0)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [q, industry, status, page])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  function exportCSV() {
    window.open('/api/admin/export/talent-pool', '_blank')
  }

  const STATUS_COLORS: Record<string, string> = {
    ACTIVE: 'badge-green', CONTACTED: 'badge-amber', PLACED: 'badge-blue', INACTIVE: 'badge-red',
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem', color:'var(--navy)' }}>
          Talent Pool <span className="text-xl font-normal" style={{ color:'var(--muted)' }}>({total})</span>
        </h1>
        <button onClick={exportCSV} className="btn-gold flex items-center gap-2">
          <Download size={16} /> Export CSV
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:'var(--muted)' }} />
          <input value={q} onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchEntries()}
            placeholder="Search name, email, skillsâ€¦" className="form-input pl-8 text-sm" />
        </div>
        <select value={industry} onChange={e => setIndustry(e.target.value)} className="form-input text-sm w-44">
          <option value="">All Industries</option>
          {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
        </select>
        <select value={status} onChange={e => setStatus(e.target.value)} className="form-input text-sm w-36">
          <option value="">All Status</option>
          {['ACTIVE','CONTACTED','PLACED','INACTIVE'].map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={fetchEntries} className="btn-navy text-sm px-4">Search</button>
      </div>

      {/* Table */}
      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background:'var(--bg)' }}>
              <tr>
                {['Name','Email','Industry','Function','Exp','Skills','Status','Date'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-xs whitespace-nowrap" style={{ color:'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_,i) => (
                  <tr key={i}>
                    {Array(8).fill(0).map((_,j) => (
                      <td key={j} className="px-4 py-3"><div className="h-3 bg-gray-200 rounded animate-pulse w-full" /></td>
                    ))}
                  </tr>
                ))
              ) : entries.map(e => (
                <tr key={e.id} style={{ borderTop:'1px solid var(--border)' }} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3 font-medium whitespace-nowrap">{e.fullName}</td>
                  <td className="px-4 py-3" style={{ color:'var(--muted)' }}>{e.email}</td>
                  <td className="px-4 py-3 whitespace-nowrap">{e.industry}</td>
                  <td className="px-4 py-3">{e.jobFunction}</td>
                  <td className="px-4 py-3 text-center">{e.yearsOfExperience ?? 'â€”'}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap max-w-32">
                      {e.skills.slice(0,3).map((s: string) => (
                        <span key={s} className="badge badge-gold" style={{ fontSize:'0.6rem' }}>{s}</span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`badge ${STATUS_COLORS[e.status] ?? 'badge-blue'}`} style={{ fontSize:'0.65rem' }}>{e.status}</span>
                  </td>
                  <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color:'var(--muted)' }}>
                    {new Date(e.createdAt).toLocaleDateString('en-NG',{day:'numeric',month:'short',year:'2-digit'})}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!loading && entries.length === 0 && (
          <div className="text-center py-12" style={{ color:'var(--muted)' }}>No entries found.</div>
        )}
      </div>

      {/* Pagination */}
      {pages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button disabled={page<=1} onClick={() => setPage(p=>p-1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">â† Prev</button>
          <span className="px-4 py-2 text-sm" style={{ color:'var(--muted)' }}>Page {page} of {pages}</span>
          <button disabled={page>=pages} onClick={() => setPage(p=>p+1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">Next â†’</button>
        </div>
      )}
    </div>
  )
}

