'use client'

import { Suspense, useState, useEffect, useCallback } from 'react'
import { useSearchParams, useRouter } from 'next/navigation'
import JobCard from '@/components/JobCard'
import { Search, SlidersHorizontal, X } from 'lucide-react'
import { INDUSTRIES } from '@/lib/utils'

const JOB_TYPES = [
  ['FULL_TIME','Full-time'],['PART_TIME','Part-time'],['CONTRACT','Contract'],
  ['REMOTE','Remote'],['HYBRID','Hybrid'],['INTERNSHIP','Internship'],
]
const EXP_LEVELS = [
  ['ENTRY','Entry Level'],['MID','Mid Level'],['SENIOR','Senior'],['LEAD','Lead'],['EXECUTIVE','Executive'],
]

function JobsPageContent() {
  const sp = useSearchParams()
  const router = useRouter()
  const [jobs, setJobs] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [filtersOpen, setFiltersOpen] = useState(false)
  const [q, setQ] = useState(sp.get('q') ?? '')
  const [jobTypes, setJobTypes] = useState<string[]>([])
  const [expLevels, setExpLevels] = useState<string[]>([])
  const [industry, setIndustry] = useState('')
  const [gllOnly, setGllOnly] = useState(false)
  const [page, setPage] = useState(1)

  const fetchJobs = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page), limit: '12' })
    if (q) params.set('q', q)
    if (industry) params.set('industry', industry)
    if (jobTypes.length === 1) params.set('jobType', jobTypes[0])
    if (expLevels.length === 1) params.set('experienceLevel', expLevels[0])
    if (gllOnly) params.set('gllManaged', 'true')
    const res = await fetch(`/api/jobs?${params}`)
    const data = await res.json()
    setJobs(data.jobs ?? [])
    setTotal(data.total ?? 0)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [q, industry, jobTypes, expLevels, gllOnly, page])

  useEffect(() => { fetchJobs() }, [fetchJobs])

  const Filters = () => (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-sm">Filters</h3>
          <button onClick={() => { setJobTypes([]); setExpLevels([]); setIndustry(''); setGllOnly(false) }}
            className="text-xs hover:underline" style={{ color:'var(--gold)' }}>Clear All</button>
        </div>
      </div>
      <div>
        <h4 className="form-label">Job Type</h4>
        {JOB_TYPES.map(([v,l]) => (
          <label key={v} className="flex items-center gap-2 py-1 cursor-pointer">
            <input type="checkbox" className="rounded" checked={jobTypes.includes(v)}
              onChange={e => setJobTypes(prev => e.target.checked ? [...prev,v] : prev.filter(x=>x!==v))} />
            <span className="text-sm">{l}</span>
          </label>
        ))}
      </div>
      <div>
        <h4 className="form-label">Experience Level</h4>
        {EXP_LEVELS.map(([v,l]) => (
          <label key={v} className="flex items-center gap-2 py-1 cursor-pointer">
            <input type="checkbox" className="rounded" checked={expLevels.includes(v)}
              onChange={e => setExpLevels(prev => e.target.checked ? [...prev,v] : prev.filter(x=>x!==v))} />
            <span className="text-sm">{l}</span>
          </label>
        ))}
      </div>
      <div>
        <h4 className="form-label">Industry</h4>
        <select value={industry} onChange={e => setIndustry(e.target.value)} className="form-input text-sm">
          <option value="">All Industries</option>
          {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
        </select>
      </div>
      <div>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={gllOnly} onChange={e => setGllOnly(e.target.checked)} />
          <span className="text-sm font-medium">GLL Managed Only</span>
        </label>
      </div>
    </div>
  )

  return (
    <div style={{ background:'var(--bg)' }} className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex items-center gap-3 mb-8">
          <div className="relative flex-1 max-w-xl">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color:'var(--muted)' }} />
            <input value={q} onChange={e => setQ(e.target.value)} placeholder="Search jobs, companies, keywords..."
              className="form-input pl-9" onKeyDown={e => e.key === 'Enter' && fetchJobs()} />
          </div>
          <button onClick={fetchJobs} className="btn-navy px-6">Search</button>
          <button onClick={() => setFiltersOpen(!filtersOpen)}
            className="md:hidden btn-outline flex items-center gap-2">
            <SlidersHorizontal size={16} /> Filters
          </button>
        </div>
        <div className="flex gap-8">
          {/* Desktop sidebar */}
          <aside className="hidden md:block w-64 flex-shrink-0">
            <div className="card p-5 sticky top-20"><Filters /></div>
          </aside>
          {/* Mobile filters */}
          {filtersOpen && (
            <div className="fixed inset-0 z-50 md:hidden" onClick={() => setFiltersOpen(false)}>
              <div className="absolute inset-0 bg-black/50" />
              <div className="absolute right-0 top-0 bottom-0 w-72 bg-white p-5 overflow-y-auto" onClick={e => e.stopPropagation()}>
                <div className="flex justify-between mb-5">
                  <h2 className="font-semibold">Filters</h2>
                  <button onClick={() => setFiltersOpen(false)}><X size={20} /></button>
                </div>
                <Filters />
              </div>
            </div>
          )}
          {/* Job grid */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm" style={{ color:'var(--muted)' }}>
                <span className="font-semibold text-[--text]">{total}</span> {total===1?'job':'jobs'} found
              </p>
            </div>
            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array(6).fill(0).map((_,i) => (
                  <div key={i} className="card p-5 animate-pulse h-48">
                    <div className="flex gap-3 mb-4">
                      <div className="w-11 h-11 rounded-lg bg-gray-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-3/4" />
                        <div className="h-3 bg-gray-200 rounded w-1/2" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded" />
                      <div className="h-3 bg-gray-200 rounded w-5/6" />
                    </div>
                  </div>
                ))}
              </div>
            ) : jobs.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {jobs.map(job => <JobCard key={job.id} job={job} />)}
                </div>
                {pages > 1 && (
                  <div className="flex justify-center gap-2 mt-10">
                    <button disabled={page<=1} onClick={() => setPage(p=>p-1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
                    {Array.from({length:Math.min(pages,5)},(_,i)=>i+1).map(p => (
                      <button key={p} onClick={() => setPage(p)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${p===page ? 'text-white' : 'btn-outline'}`}
                        style={p===page ? {background:'var(--navy)',color:'white'} : {}}>
                        {p}
                      </button>
                    ))}
                    <button disabled={page>=pages} onClick={() => setPage(p=>p+1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">Next →</button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20" style={{ color:'var(--muted)' }}>
                <Search size={48} className="mx-auto mb-4 opacity-30" />
                <p className="font-medium">No jobs found matching your criteria</p>
                <p className="text-sm mt-1">Try adjusting your filters or search terms</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function JobsPage() {
  return (
    <Suspense>
      <JobsPageContent />
    </Suspense>
  )
}
