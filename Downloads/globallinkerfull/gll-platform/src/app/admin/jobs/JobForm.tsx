'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { INDUSTRIES } from '@/lib/utils'
import { X } from 'lucide-react'

const JOB_TYPES = ['FULL_TIME', 'PART_TIME', 'CONTRACT', 'REMOTE', 'HYBRID', 'INTERNSHIP']
const EXP_LEVELS = ['ENTRY', 'MID', 'SENIOR', 'LEAD', 'EXECUTIVE']

interface JobFormProps {
  initial?: any
  jobId?: string
}

export default function JobForm({ initial, jobId }: JobFormProps) {
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [skillInput, setSkillInput] = useState('')

  const [form, setForm] = useState({
    title: initial?.title ?? '',
    companyName: initial?.companyName ?? '',
    location: initial?.location ?? '',
    jobType: initial?.jobType ?? 'FULL_TIME',
    experienceLevel: initial?.experienceLevel ?? 'MID',
    industry: initial?.industry ?? '',
    description: initial?.description ?? '',
    requirements: initial?.requirements ?? '',
    responsibilities: initial?.responsibilities ?? '',
    salaryMin: initial?.salaryMin ?? '',
    salaryMax: initial?.salaryMax ?? '',
    salaryCurrency: initial?.salaryCurrency ?? 'NGN',
    salaryVisible: initial?.salaryVisible ?? true,
    skillsRequired: (initial?.skillsRequired ?? []) as string[],
    deadline: initial?.deadline ? new Date(initial.deadline).toISOString().split('T')[0] : '',
    isFeatured: initial?.isFeatured ?? false,
    isGllManaged: initial?.isGllManaged ?? false,
    isActive: initial?.isActive ?? true,
  })

  function set(field: string, value: any) {
    setForm(f => ({ ...f, [field]: value }))
  }

  function addSkill() {
    const s = skillInput.trim()
    if (s && !form.skillsRequired.includes(s)) {
      set('skillsRequired', [...form.skillsRequired, s])
    }
    setSkillInput('')
  }

  function removeSkill(s: string) {
    set('skillsRequired', form.skillsRequired.filter(x => x !== s))
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setSaving(true)
    const url = jobId ? `/api/admin/jobs/${jobId}` : '/api/admin/jobs'
    const method = jobId ? 'PATCH' : 'POST'
    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
      }),
    })
    setSaving(false)
    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Something went wrong')
      return
    }
    router.push('/admin/jobs')
    router.refresh()
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="rounded-xl p-4 text-sm" style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5' }}>
          {error}
        </div>
      )}

      {/* Basic info */}
      <div className="card p-6">
        <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Basic Information</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Job Title *</label>
            <input required value={form.title} onChange={e => set('title', e.target.value)}
              className="form-input" placeholder="e.g. Senior HR Manager" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Company Name *</label>
            <input required value={form.companyName} onChange={e => set('companyName', e.target.value)}
              className="form-input" placeholder="e.g. First Bank Nigeria" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Location *</label>
            <input required value={form.location} onChange={e => set('location', e.target.value)}
              className="form-input" placeholder="e.g. Lagos Island, Lagos" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Industry *</label>
            <select required value={form.industry} onChange={e => set('industry', e.target.value)} className="form-input">
              <option value="">Select industry</option>
              {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Job Type *</label>
            <select required value={form.jobType} onChange={e => set('jobType', e.target.value)} className="form-input">
              {JOB_TYPES.map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Experience Level *</label>
            <select required value={form.experienceLevel} onChange={e => set('experienceLevel', e.target.value)} className="form-input">
              {EXP_LEVELS.map(l => <option key={l}>{l}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Application Deadline</label>
            <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} className="form-input" />
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="card p-6">
        <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Job Content</h2>
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Job Description *</label>
            <textarea required value={form.description} onChange={e => set('description', e.target.value)}
              rows={6} className="form-input" placeholder="Describe the role and what the candidate will do…" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Requirements</label>
            <textarea value={form.requirements} onChange={e => set('requirements', e.target.value)}
              rows={4} className="form-input" placeholder="Qualifications and experience required…" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Responsibilities</label>
            <textarea value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)}
              rows={4} className="form-input" placeholder="Key duties and responsibilities…" />
          </div>
        </div>
      </div>

      {/* Skills */}
      <div className="card p-6">
        <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Required Skills</h2>
        <div className="flex gap-2 mb-3">
          <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
            className="form-input flex-1" placeholder="Type a skill and press Enter…" />
          <button type="button" onClick={addSkill} className="btn-navy px-4">Add</button>
        </div>
        {form.skillsRequired.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {form.skillsRequired.map(s => (
              <span key={s} className="badge badge-gold flex items-center gap-1">
                {s}
                <button type="button" onClick={() => removeSkill(s)} className="ml-1 hover:opacity-70">
                  <X size={10} />
                </button>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Salary */}
      <div className="card p-6">
        <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Compensation</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Min Salary (monthly)</label>
            <input type="number" value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)}
              className="form-input" placeholder="e.g. 500000" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Max Salary (monthly)</label>
            <input type="number" value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)}
              className="form-input" placeholder="e.g. 800000" />
          </div>
          <div>
            <label className="block text-sm font-medium mb-1" style={{ color: 'var(--text)' }}>Currency</label>
            <select value={form.salaryCurrency} onChange={e => set('salaryCurrency', e.target.value)} className="form-input">
              <option>NGN</option>
              <option>USD</option>
              <option>GBP</option>
            </select>
          </div>
        </div>
        <label className="flex items-center gap-2 mt-4 cursor-pointer">
          <input type="checkbox" checked={form.salaryVisible} onChange={e => set('salaryVisible', e.target.checked)} />
          <span className="text-sm" style={{ color: 'var(--text)' }}>Show salary publicly</span>
        </label>
      </div>

      {/* Flags */}
      <div className="card p-6">
        <h2 className="font-semibold mb-4" style={{ color: 'var(--navy)' }}>Settings</h2>
        <div className="space-y-3">
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isActive} onChange={e => set('isActive', e.target.checked)} />
            <span className="text-sm" style={{ color: 'var(--text)' }}>Active (visible to job seekers)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isFeatured} onChange={e => set('isFeatured', e.target.checked)} />
            <span className="text-sm" style={{ color: 'var(--text)' }}>Featured (shown on homepage)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer">
            <input type="checkbox" checked={form.isGllManaged} onChange={e => set('isGllManaged', e.target.checked)} />
            <span className="text-sm" style={{ color: 'var(--text)' }}>GLL Managed (recruitment handled by GLL)</span>
          </label>
        </div>
      </div>

      <div className="flex gap-3 justify-end">
        <button type="button" onClick={() => router.back()} className="btn-outline px-6 py-2.5">Cancel</button>
        <button type="submit" disabled={saving} className="btn-gold px-8 py-2.5 disabled:opacity-60">
          {saving ? 'Saving…' : jobId ? 'Save Changes' : 'Create Job'}
        </button>
      </div>
    </form>
  )
}
