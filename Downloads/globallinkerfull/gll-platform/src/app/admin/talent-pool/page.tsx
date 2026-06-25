'use client'

import { useState, useEffect, useCallback } from 'react'
import React from 'react'
import {
  Search, Download, ChevronDown, ChevronUp, Trash2, Mail,
  Phone, MapPin, ExternalLink, AlertCircle, FileText, Edit3, Check, X,
} from 'lucide-react'
import { INDUSTRIES, JOB_FUNCTIONS } from '@/lib/utils'

const TALENT_STATUSES = ['ACTIVE', 'CONTACTED', 'PLACED', 'INACTIVE']
const STATUS_COLORS: Record<string, string> = {
  ACTIVE: 'badge-green',
  CONTACTED: 'badge-amber',
  PLACED: 'badge-blue',
  INACTIVE: 'badge-red',
}

interface TalentEntry {
  id: string
  fullName: string
  email: string
  phone: string | null
  industry: string
  jobFunction: string
  yearsOfExperience: number | null
  skills: string[]
  status: string
  createdAt: string
  location: string | null
  currentRole: string | null
  desiredRole: string | null
  highestQualification: string | null
  fieldOfStudy: string | null
  salaryMin: number | null
  salaryMax: number | null
  employmentTypes: string[]
  availableFrom: string | null
  linkedinUrl: string | null
  cvUrl: string | null
  notes: string | null
}

export default function AdminTalentPoolPage() {
  const [entries, setEntries] = useState<TalentEntry[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [page, setPage] = useState(1)
  const [q, setQ] = useState('')
  const [industry, setIndustry] = useState('')
  const [jobFunction, setJobFunction] = useState('')
  const [status, setStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [expanded, setExpanded] = useState<string | null>(null)
  const [updating, setUpdating] = useState<string | null>(null)
  const [editingNotes, setEditingNotes] = useState<string | null>(null)
  const [notesValue, setNotesValue] = useState('')

  const fetchEntries = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const params = new URLSearchParams({ page: String(page) })
      if (q) params.set('q', q)
      if (industry) params.set('industry', industry)
      if (jobFunction) params.set('jobFunction', jobFunction)
      if (status) params.set('status', status)
      const res = await fetch(`/api/admin/talent-pool?${params}`)
      if (!res.ok) throw new Error('Failed to load talent pool')
      const data = await res.json()
      setEntries(data.entries ?? [])
      setTotal(data.total ?? 0)
      setPages(data.pages ?? 1)
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : 'Unknown error')
    }
    setLoading(false)
  }, [q, industry, jobFunction, status, page])

  useEffect(() => { fetchEntries() }, [fetchEntries])

  function exportCSV() { window.open('/api/admin/export/talent-pool', '_blank') }

  async function updateStatus(id: string, newStatus: string) {
    setUpdating(id)
    await fetch(`/api/admin/talent-pool/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status: newStatus }),
    })
    setUpdating(null)
    fetchEntries()
  }

  async function saveNotes(id: string) {
    setUpdating(id)
    await fetch(`/api/admin/talent-pool/${id}`, {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ notes: notesValue }),
    })
    setUpdating(null)
    setEditingNotes(null)
    fetchEntries()
  }

  async function deleteEntry(id: string, name: string) {
    if (!confirm(`Remove ${name} from the talent pool? This cannot be undone.`)) return
    setUpdating(id)
    await fetch(`/api/admin/talent-pool/${id}`, { method: 'DELETE' })
    setUpdating(null)
    fetchEntries()
  }

  function startEditNotes(entry: TalentEntry) {
    setEditingNotes(entry.id)
    setNotesValue(entry.notes ?? '')
  }

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          Talent Pool{' '}
          <span className="text-xl font-normal" style={{ color: 'var(--muted)' }}>({total})</span>
        </h1>
        <button onClick={exportCSV} className="btn-gold flex items-center gap-2">
          <Download size={16} /> Export CSV
        </button>
      </div>

      {error && (
        <div className="flex items-center gap-3 p-4 rounded-xl mb-6 text-sm bg-red-50 text-red-600 border border-red-100">
          <AlertCircle size={16} /> {error}
          <button onClick={fetchEntries} className="ml-auto underline font-semibold">Retry</button>
        </div>
      )}

      {/* Filters */}
      <div className="card p-4 mb-6 flex flex-wrap gap-3 items-center">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input
            value={q}
            onChange={e => setQ(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && fetchEntries()}
            placeholder="Search name, email, skills..."
            className="form-input pl-8 text-sm"
          />
        </div>
        <select value={industry} onChange={e => { setIndustry(e.target.value); setPage(1) }}
          className="form-input text-sm w-44">
          <option value="">All Industries</option>
          {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
        </select>
        <select value={jobFunction} onChange={e => { setJobFunction(e.target.value); setPage(1) }}
          className="form-input text-sm w-44">
          <option value="">All Functions</option>
          {JOB_FUNCTIONS.map(f => <option key={f}>{f}</option>)}
        </select>
        <select value={status} onChange={e => { setStatus(e.target.value); setPage(1) }}
          className="form-input text-sm w-36">
          <option value="">All Status</option>
          {TALENT_STATUSES.map(s => <option key={s}>{s}</option>)}
        </select>
        <button onClick={() => { setPage(1); fetchEntries() }} className="btn-navy text-sm px-4">Search</button>
      </div>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead style={{ background: 'var(--bg)' }}>
              <tr>
                {['', 'Name', 'Email', 'Industry', 'Function', 'Exp', 'Skills', 'Status', 'Date', 'Actions'].map(h => (
                  <th key={h} className="text-left px-4 py-3 font-semibold text-xs whitespace-nowrap"
                    style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array(5).fill(0).map((_, i) => (
                  <tr key={i}>
                    {Array(10).fill(0).map((_, j) => (
                      <td key={j} className="px-4 py-3">
                        <div className="h-3 bg-gray-200 rounded animate-pulse w-full" />
                      </td>
                    ))}
                  </tr>
                ))
              ) : entries.map(e => (
                <React.Fragment key={e.id}>
                  <tr style={{ borderTop: '1px solid var(--border)' }}
                    className="hover:bg-gray-50 transition-colors">
                    <td className="px-2 py-3">
                      <button
                        onClick={() => setExpanded(expanded === e.id ? null : e.id)}
                        className="p-1 rounded hover:bg-gray-200 transition-colors">
                        {expanded === e.id
                          ? <ChevronUp size={14} style={{ color: 'var(--muted)' }} />
                          : <ChevronDown size={14} style={{ color: 'var(--muted)' }} />}
                      </button>
                    </td>
                    <td className="px-4 py-3 font-semibold whitespace-nowrap">{e.fullName}</td>
                    <td className="px-4 py-3 text-xs" style={{ color: 'var(--muted)' }}>{e.email}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-xs">{e.industry}</td>
                    <td className="px-4 py-3 text-xs">{e.jobFunction}</td>
                    <td className="px-4 py-3 text-center text-xs">{e.yearsOfExperience ?? '—'}</td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap max-w-32">
                        {e.skills.slice(0, 3).map((s: string) => (
                          <span key={s} className="badge badge-gold" style={{ fontSize: '0.6rem' }}>{s}</span>
                        ))}
                        {e.skills.length > 3 && (
                          <span className="text-xs" style={{ color: 'var(--muted)' }}>+{e.skills.length - 3}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <select
                        value={e.status}
                        disabled={updating === e.id}
                        onChange={ev => updateStatus(e.id, ev.target.value)}
                        className="form-input text-xs py-1 px-2 w-28 disabled:opacity-50">
                        {TALENT_STATUSES.map(s => <option key={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="px-4 py-3 text-xs whitespace-nowrap" style={{ color: 'var(--muted)' }}>
                      {new Date(e.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: '2-digit' })}
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1">
                        <a
                          href={`mailto:${e.email}`}
                          className="p-1.5 rounded hover:bg-blue-50 transition-colors"
                          title={`Email ${e.fullName}`}>
                          <Mail size={13} style={{ color: 'var(--navy)' }} />
                        </a>
                        <button
                          onClick={() => deleteEntry(e.id, e.fullName)}
                          disabled={updating === e.id}
                          className="p-1.5 rounded hover:bg-red-50 disabled:opacity-50 transition-colors"
                          title="Remove from talent pool">
                          <Trash2 size={13} style={{ color: '#ef4444' }} />
                        </button>
                      </div>
                    </td>
                  </tr>

                  {expanded === e.id && (
                    <tr style={{ background: '#f9fafb' }}>
                      <td colSpan={10} className="px-6 py-5">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>Contact</p>
                            {e.phone && (
                              <p className="text-sm flex items-center gap-1 mb-1">
                                <Phone size={11} style={{ color: 'var(--muted)' }} />{e.phone}
                              </p>
                            )}
                            <p className="text-sm flex items-center gap-1 mb-1">
                              <Mail size={11} style={{ color: 'var(--muted)' }} />
                              <a href={`mailto:${e.email}`} className="underline hover:text-[--navy]">{e.email}</a>
                            </p>
                            {e.location && (
                              <p className="text-sm flex items-center gap-1">
                                <MapPin size={11} style={{ color: 'var(--muted)' }} />{e.location}
                              </p>
                            )}
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>Background</p>
                            {e.currentRole && <p className="text-xs mb-1"><span style={{ color: 'var(--muted)' }}>Current:</span> {e.currentRole}</p>}
                            {e.desiredRole && <p className="text-xs mb-1"><span style={{ color: 'var(--muted)' }}>Desired:</span> {e.desiredRole}</p>}
                            {e.highestQualification && <p className="text-xs mb-1"><span style={{ color: 'var(--muted)' }}>Edu:</span> {e.highestQualification}</p>}
                            {e.fieldOfStudy && <p className="text-xs"><span style={{ color: 'var(--muted)' }}>Field:</span> {e.fieldOfStudy}</p>}
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>Expectations</p>
                            {(e.salaryMin || e.salaryMax) && (
                              <p className="text-xs mb-1">
                                <span style={{ color: 'var(--muted)' }}>Salary:</span>{' '}
                                &#8358;{e.salaryMin?.toLocaleString() ?? '?'}&ndash;&#8358;{e.salaryMax?.toLocaleString() ?? '?'}/mo
                              </p>
                            )}
                            {e.employmentTypes?.length > 0 && (
                              <p className="text-xs mb-1"><span style={{ color: 'var(--muted)' }}>Employment:</span> {e.employmentTypes.join(', ')}</p>
                            )}
                            {e.availableFrom && (
                              <p className="text-xs">
                                <span style={{ color: 'var(--muted)' }}>Available:</span>{' '}
                                {new Date(e.availableFrom).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })}
                              </p>
                            )}
                          </div>

                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: 'var(--muted)' }}>Links &amp; CV</p>
                            {e.linkedinUrl && (
                              <a href={e.linkedinUrl} target="_blank" rel="noopener noreferrer"
                                className="text-xs flex items-center gap-1 mb-2 underline" style={{ color: 'var(--navy)' }}>
                                <ExternalLink size={10} /> LinkedIn Profile
                              </a>
                            )}
                            {e.cvUrl ? (
                              <a href={e.cvUrl} target="_blank" rel="noopener noreferrer"
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold mb-2"
                                style={{ background: 'var(--navy)', color: 'white' }}>
                                <FileText size={11} /> Download CV
                              </a>
                            ) : (
                              <p className="text-xs mb-2" style={{ color: 'var(--muted)' }}>No CV uploaded</p>
                            )}
                            <div className="flex flex-wrap gap-1 mt-1">
                              {e.skills.map((s: string) => (
                                <span key={s} className="badge badge-gold" style={{ fontSize: '0.6rem' }}>{s}</span>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Notes */}
                        <div className="mt-4 pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: 'var(--muted)' }}>
                              Internal Notes
                            </p>
                            {editingNotes !== e.id ? (
                              <button
                                onClick={() => startEditNotes(e)}
                                className="flex items-center gap-1 text-xs underline"
                                style={{ color: 'var(--navy)' }}>
                                <Edit3 size={11} /> Edit
                              </button>
                            ) : (
                              <div className="flex gap-2">
                                <button
                                  onClick={() => saveNotes(e.id)}
                                  disabled={updating === e.id}
                                  className="flex items-center gap-1 text-xs font-semibold px-2 py-0.5 rounded"
                                  style={{ background: 'var(--navy)', color: 'white' }}>
                                  <Check size={10} /> Save
                                </button>
                                <button
                                  onClick={() => setEditingNotes(null)}
                                  className="flex items-center gap-1 text-xs"
                                  style={{ color: 'var(--muted)' }}>
                                  <X size={10} /> Cancel
                                </button>
                              </div>
                            )}
                          </div>
                          {editingNotes === e.id ? (
                            <textarea
                              value={notesValue}
                              onChange={ev => setNotesValue(ev.target.value)}
                              rows={3}
                              className="form-input resize-none text-sm w-full"
                              placeholder="Add internal notes about this candidate..."
                              autoFocus
                            />
                          ) : (
                            <p className="text-sm" style={{ color: e.notes ? 'var(--text)' : 'var(--muted)' }}>
                              {e.notes ?? 'No notes yet. Click Edit to add.'}
                            </p>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>

        {!loading && !error && entries.length === 0 && (
          <div className="text-center py-12" style={{ color: 'var(--muted)' }}>
            No entries found matching your filters.
          </div>
        )}
      </div>

      {pages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6">
          <button disabled={page <= 1} onClick={() => setPage(p => p - 1)}
            className="btn-outline px-4 py-2 text-sm disabled:opacity-50">
            &larr; Prev
          </button>
          <span className="px-4 py-2 text-sm font-medium" style={{ color: 'var(--muted)' }}>
            Page {page} of {pages}
          </span>
          <button disabled={page >= pages} onClick={() => setPage(p => p + 1)}
            className="btn-outline px-4 py-2 text-sm disabled:opacity-50">
            Next &rarr;
          </button>
        </div>
      )}

      <style>{`
        .form-input { width:100%; padding:0.5rem 0.75rem; border:1.5px solid var(--border); border-radius:0.625rem; font-size:0.875rem; color:var(--text); background:white; outline:none; }
        .form-input:focus { border-color:var(--navy); }
      `}</style>
    </div>
  )
}
