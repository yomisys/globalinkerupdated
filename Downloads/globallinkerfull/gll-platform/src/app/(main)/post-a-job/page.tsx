'use client'

import { useState, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { INDUSTRIES } from '@/lib/utils'
import { CheckCircle, X, Briefcase, Building2, Mail, Phone, User, Paperclip, Sparkles, Loader2, FileText } from 'lucide-react'

const JOB_TYPES = [
  { value: 'FULL_TIME', label: 'Full-time' },
  { value: 'PART_TIME', label: 'Part-time' },
  { value: 'CONTRACT', label: 'Contract' },
  { value: 'REMOTE', label: 'Remote' },
  { value: 'HYBRID', label: 'Hybrid' },
  { value: 'INTERNSHIP', label: 'Internship' },
]
const EXP_LEVELS = [
  { value: 'ENTRY', label: 'Entry Level' },
  { value: 'MID', label: 'Mid-Level' },
  { value: 'SENIOR', label: 'Senior' },
  { value: 'LEAD', label: 'Lead' },
  { value: 'EXECUTIVE', label: 'Executive' },
]

export default function PostAJobPage() {
  const router = useRouter()
  const [step, setStep] = useState(1)
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')
  const [skillInput, setSkillInput] = useState('')
  const [attachment, setAttachment] = useState<{ name: string; url: string } | null>(null)
  const [attachedFile, setAttachedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [aiBusy, setAiBusy] = useState<'' | 'generate' | 'extract'>('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const [form, setForm] = useState({
    // Contact
    submittedByName: '', submittedByEmail: '', submittedByPhone: '',
    // Job basics
    title: '', companyName: '', location: '', jobType: 'FULL_TIME',
    experienceLevel: 'MID', industry: '',
    // Content
    description: '', requirements: '', responsibilities: '',
    // Compensation
    salaryMin: '', salaryMax: '', salaryCurrency: 'NGN', salaryVisible: true,
    // Extra
    skillsRequired: [] as string[], deadline: '',
  })

  const set = (field: string, val: any) => setForm(f => ({ ...f, [field]: val }))

  function addSkill() {
    const s = skillInput.trim()
    if (s && !form.skillsRequired.includes(s)) set('skillsRequired', [...form.skillsRequired, s])
    setSkillInput('')
  }

  async function handleAttach(file: File) {
    setError('')
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    const res = await fetch('/api/jobs/submit/upload', { method: 'POST', body: fd })
    setUploading(false)
    if (!res.ok) {
      const d = await res.json().catch(() => ({}))
      setError(d.error ?? 'Upload failed. Please try again.')
      return
    }
    const { url } = await res.json()
    setAttachment({ name: file.name, url })
    setAttachedFile(file)
  }

  async function aiGenerate() {
    setError('')
    setAiBusy('generate')
    try {
      const res = await fetch('/api/ai/job-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: form.title, companyName: form.companyName, location: form.location,
          industry: form.industry, jobType: form.jobType,
          experienceLevel: form.experienceLevel, skills: form.skillsRequired,
        }),
      })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.error ?? 'AI generation failed. Please try again.')
        return
      }
      const d = await res.json()
      setForm(f => ({ ...f, description: d.description, requirements: d.requirements, responsibilities: d.responsibilities }))
    } finally {
      setAiBusy('')
    }
  }

  async function aiExtract() {
    if (!attachedFile) return
    setError('')
    setAiBusy('extract')
    try {
      const fd = new FormData()
      fd.append('file', attachedFile)
      const res = await fetch('/api/ai/job-description', { method: 'POST', body: fd })
      if (!res.ok) {
        const d = await res.json().catch(() => ({}))
        setError(d.error ?? 'AI extraction failed. Please try again.')
        return
      }
      const d = await res.json()
      setForm(f => ({ ...f, description: d.description, requirements: d.requirements, responsibilities: d.responsibilities }))
    } finally {
      setAiBusy('')
    }
  }

  async function handleSubmit() {
    setError('')
    setSubmitting(true)
    const res = await fetch('/api/jobs/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        salaryMin: form.salaryMin ? Number(form.salaryMin) : null,
        salaryMax: form.salaryMax ? Number(form.salaryMax) : null,
        attachmentUrl: attachment?.url ?? null,
      }),
    })
    setSubmitting(false)
    if (!res.ok) {
      const d = await res.json()
      setError(d.error ?? 'Submission failed. Please try again.')
      return
    }
    setSubmitted(true)
  }

  if (submitted) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg)' }}>
        <div className="card p-10 max-w-lg text-center">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background: '#dcfce7' }}>
            <CheckCircle size={32} style={{ color: '#16a34a' }} />
          </div>
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)' }} className="mb-3">
            Submission Received!
          </h1>
          <p className="mb-2" style={{ color: 'var(--muted)' }}>
            Thank you, <strong>{form.submittedByName}</strong>. Your job posting for{' '}
            <strong>{form.title}</strong> at <strong>{form.companyName}</strong> has been submitted for review.
          </p>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
            Our team will review and approve it within 1â€“2 business days. We'll notify you at{' '}
            <strong>{form.submittedByEmail}</strong> once it's live on the job board.
          </p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => router.push('/jobs')} className="btn-outline px-6 py-2.5 text-sm">Browse Jobs</button>
            <button onClick={() => { setSubmitted(false); setStep(1); setForm(f => ({ ...f, title: '', description: '' })) }}
              className="btn-gold px-6 py-2.5 text-sm">Post Another Job</button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen py-12 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium mb-4"
            style={{ background: '#fef3c7', color: '#b45309' }}>
            <Briefcase size={14} /> For Employers
          </div>
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2.5rem', color: 'var(--navy)' }} className="mb-3">
            Post a Job
          </h1>
          <p style={{ color: 'var(--muted)' }}>
            Reach Nigeria's top HR and business talent. Submissions are reviewed and published within 1â€“2 business days.
          </p>
        </div>

        {/* Step indicators */}
        <div className="flex items-center gap-0 mb-10 justify-center">
          {[
            { n: 1, label: 'Contact' },
            { n: 2, label: 'Job Details' },
            { n: 3, label: 'Content' },
            { n: 4, label: 'Review' },
          ].map(({ n, label }, i) => (
            <div key={n} className="flex items-center">
              <div className="flex flex-col items-center">
                <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                  style={{
                    background: step >= n ? 'var(--navy)' : 'var(--border)',
                    color: step >= n ? 'white' : 'var(--muted)',
                  }}>
                  {step > n ? 'âœ“' : n}
                </div>
                <span className="text-xs mt-1 hidden sm:block" style={{ color: step === n ? 'var(--navy)' : 'var(--muted)' }}>{label}</span>
              </div>
              {i < 3 && <div className="w-12 sm:w-20 h-0.5 mx-1" style={{ background: step > n ? 'var(--navy)' : 'var(--border)' }} />}
            </div>
          ))}
        </div>

        {error && (
          <div className="rounded-xl p-4 mb-6 text-sm" style={{ background: '#fef2f2', color: '#ef4444', border: '1px solid #fca5a5' }}>
            {error}
          </div>
        )}

        {/* Step 1: Contact */}
        {step === 1 && (
          <div className="card p-8">
            <h2 className="font-semibold text-lg mb-6 flex items-center gap-2" style={{ color: 'var(--navy)' }}>
              <User size={18} /> Your Contact Information
            </h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Full Name *</label>
                <input value={form.submittedByName} onChange={e => set('submittedByName', e.target.value)}
                  className="form-input" placeholder="e.g. Chukwuemeka Obi" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Work Email *</label>
                <input type="email" value={form.submittedByEmail} onChange={e => set('submittedByEmail', e.target.value)}
                  className="form-input" placeholder="you@company.com" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Phone Number</label>
                <input type="tel" value={form.submittedByPhone} onChange={e => set('submittedByPhone', e.target.value)}
                  className="form-input" placeholder="+234 801 234 5678" />
              </div>
            </div>
            <div className="flex justify-end mt-8">
              <button onClick={() => {
                if (!form.submittedByName || !form.submittedByEmail) { setError('Name and email are required.'); return }
                setError(''); setStep(2)
              }} className="btn-gold px-8 py-2.5">Next â†’</button>
            </div>
          </div>
        )}

        {/* Step 2: Job Details */}
        {step === 2 && (
          <div className="card p-8">
            <h2 className="font-semibold text-lg mb-6 flex items-center gap-2" style={{ color: 'var(--navy)' }}>
              <Building2 size={18} /> Job Details
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Job Title *</label>
                <input value={form.title} onChange={e => set('title', e.target.value)}
                  className="form-input" placeholder="e.g. Senior Accountant" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Company Name *</label>
                <input value={form.companyName} onChange={e => set('companyName', e.target.value)}
                  className="form-input" placeholder="Your company name" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Location *</label>
                <input value={form.location} onChange={e => set('location', e.target.value)}
                  className="form-input" placeholder="e.g. Victoria Island, Lagos" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Industry *</label>
                <select value={form.industry} onChange={e => set('industry', e.target.value)} className="form-input">
                  <option value="">Select industry</option>
                  {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Job Type *</label>
                <select value={form.jobType} onChange={e => set('jobType', e.target.value)} className="form-input">
                  {JOB_TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Experience Level *</label>
                <select value={form.experienceLevel} onChange={e => set('experienceLevel', e.target.value)} className="form-input">
                  {EXP_LEVELS.map(l => <option key={l.value} value={l.value}>{l.label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Application Deadline</label>
                <input type="date" value={form.deadline} onChange={e => set('deadline', e.target.value)} className="form-input" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Min Salary (â‚¦/month)</label>
                <input type="number" value={form.salaryMin} onChange={e => set('salaryMin', e.target.value)}
                  className="form-input" placeholder="e.g. 300000" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Max Salary (â‚¦/month)</label>
                <input type="number" value={form.salaryMax} onChange={e => set('salaryMax', e.target.value)}
                  className="form-input" placeholder="e.g. 600000" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text)' }}>Required Skills</label>
                <div className="flex gap-2 mb-2">
                  <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                    className="form-input flex-1" placeholder="Type skill + Enter" />
                  <button type="button" onClick={addSkill} className="btn-navy px-4 text-sm">Add</button>
                </div>
                {form.skillsRequired.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {form.skillsRequired.map(s => (
                      <span key={s} className="badge badge-gold flex items-center gap-1">
                        {s}
                        <button type="button" onClick={() => set('skillsRequired', form.skillsRequired.filter(x => x !== s))}>
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-between mt-8">
              <button onClick={() => setStep(1)} className="btn-outline px-6 py-2.5">â† Back</button>
              <button onClick={() => {
                if (!form.title || !form.companyName || !form.location || !form.industry)
                  { setError('Please fill in all required fields.'); return }
                setError(''); setStep(3)
              }} className="btn-gold px-8 py-2.5">Next â†’</button>
            </div>
          </div>
        )}

        {/* Step 3: Content */}
        {step === 3 && (
          <div className="card p-8">
            <h2 className="font-semibold text-lg mb-6" style={{ color: 'var(--navy)' }}>Job Description</h2>

            {/* Attach job description document */}
            <div className="rounded-xl p-4 mb-5" style={{ background: 'var(--bg)', border: '1px dashed var(--border)' }}>
              <input ref={fileInputRef} type="file" accept=".pdf,.doc,.docx" className="hidden"
                onChange={e => { const f = e.target.files?.[0]; if (f) handleAttach(f); e.target.value = '' }} />
              {attachment ? (
                <div className="flex items-center gap-3 flex-wrap">
                  <FileText size={18} style={{ color: 'var(--navy)' }} />
                  <span className="text-sm font-medium flex-1 min-w-0 truncate" style={{ color: 'var(--text)' }}>{attachment.name}</span>
                  {attachedFile?.type === 'application/pdf' && (
                    <button type="button" onClick={aiExtract} disabled={!!aiBusy}
                      className="btn-navy px-4 py-2 text-xs disabled:opacity-60">
                      {aiBusy === 'extract'
                        ? <><Loader2 size={13} className="animate-spin" /> Extracting…</>
                        : <><Sparkles size={13} /> Fill fields with AI</>}
                    </button>
                  )}
                  <button type="button" onClick={() => { setAttachment(null); setAttachedFile(null) }}
                    className="text-xs flex items-center gap-1" style={{ color: 'var(--muted)' }}>
                    <X size={13} /> Remove
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3 flex-wrap">
                  <Paperclip size={18} style={{ color: 'var(--muted)' }} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>Have a job description document?</p>
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>Attach a PDF or Word file (max 5MB) — it will be sent to our team with your submission.</p>
                  </div>
                  <button type="button" onClick={() => fileInputRef.current?.click()} disabled={uploading}
                    className="btn-outline px-4 py-2 text-xs disabled:opacity-60">
                    {uploading ? <><Loader2 size={13} className="animate-spin" /> Uploading…</> : 'Attach File'}
                  </button>
                </div>
              )}
            </div>

            {/* AI draft */}
            <div className="flex items-center justify-between gap-3 mb-4 flex-wrap rounded-xl p-4"
              style={{ background: 'linear-gradient(135deg, rgba(10,61,145,0.05), rgba(242,183,5,0.08))', border: '1px solid var(--border)' }}>
              <div className="flex items-center gap-2.5">
                <Sparkles size={18} style={{ color: 'var(--gold-dark)' }} />
                <div>
                  <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>Let AI write it for you</p>
                  <p className="text-xs" style={{ color: 'var(--muted)' }}>Drafts all three sections from the job details you entered — edit freely afterwards.</p>
                </div>
              </div>
              <button type="button" onClick={aiGenerate} disabled={!!aiBusy}
                className="btn-gold px-5 py-2 text-sm disabled:opacity-60">
                {aiBusy === 'generate'
                  ? <><Loader2 size={14} className="animate-spin" /> Writing…</>
                  : <><Sparkles size={14} /> Write with AI</>}
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  Job Description * <span className="font-normal" style={{ color: 'var(--muted)' }}>(what the role involves)</span>
                </label>
                <textarea value={form.description} onChange={e => set('description', e.target.value)}
                  rows={7} className="form-input" placeholder="Describe the role, team, and what the candidate will do day to dayâ€¦" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  Requirements <span className="font-normal" style={{ color: 'var(--muted)' }}>(qualifications & experience needed)</span>
                </label>
                <textarea value={form.requirements} onChange={e => set('requirements', e.target.value)}
                  rows={5} className="form-input" placeholder="Degrees, years of experience, certifications, etc." />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>
                  Responsibilities <span className="font-normal" style={{ color: 'var(--muted)' }}>(key duties)</span>
                </label>
                <textarea value={form.responsibilities} onChange={e => set('responsibilities', e.target.value)}
                  rows={5} className="form-input" placeholder="Bullet list of main responsibilitiesâ€¦" />
              </div>
            </div>
            <div className="flex justify-between mt-8">
              <button onClick={() => setStep(2)} className="btn-outline px-6 py-2.5">â† Back</button>
              <button onClick={() => {
                if (!form.description) { setError('Job description is required.'); return }
                setError(''); setStep(4)
              }} className="btn-gold px-8 py-2.5">Review â†’</button>
            </div>
          </div>
        )}

        {/* Step 4: Review & Submit */}
        {step === 4 && (
          <div className="space-y-4">
            <div className="card p-8">
              <h2 className="font-semibold text-lg mb-6" style={{ color: 'var(--navy)' }}>Review Your Submission</h2>

              <div className="grid grid-cols-2 gap-x-8 gap-y-3 text-sm mb-6">
                {[
                  ['Contact', form.submittedByName],
                  ['Email', form.submittedByEmail],
                  ['Phone', form.submittedByPhone || 'â€”'],
                  ['Job Title', form.title],
                  ['Company', form.companyName],
                  ['Location', form.location],
                  ['Industry', form.industry],
                  ['Job Type', form.jobType],
                  ['Level', form.experienceLevel],
                  ['Salary', form.salaryMin || form.salaryMax
                    ? `â‚¦${Number(form.salaryMin||0).toLocaleString()} â€“ â‚¦${Number(form.salaryMax||0).toLocaleString()}/mo`
                    : 'Not specified'],
                  ['Deadline', form.deadline || 'Not specified'],
                  ['Attachment', attachment?.name ?? 'None'],
                ].map(([k, v]) => (
                  <div key={k}>
                    <span className="font-medium" style={{ color: 'var(--muted)' }}>{k}: </span>
                    <span style={{ color: 'var(--text)' }}>{v}</span>
                  </div>
                ))}
              </div>

              {form.skillsRequired.length > 0 && (
                <div className="mb-4">
                  <p className="text-sm font-medium mb-2" style={{ color: 'var(--muted)' }}>Skills:</p>
                  <div className="flex flex-wrap gap-2">
                    {form.skillsRequired.map(s => <span key={s} className="badge badge-gold">{s}</span>)}
                  </div>
                </div>
              )}

              <div className="pt-4 border-t" style={{ borderColor: 'var(--border)' }}>
                <p className="text-sm font-medium mb-1" style={{ color: 'var(--muted)' }}>Description preview:</p>
                <p className="text-sm" style={{ color: 'var(--text)' }}>{form.description.slice(0, 200)}{form.description.length > 200 ? 'â€¦' : ''}</p>
              </div>
            </div>

            <div className="card p-6 text-sm" style={{ background: '#fffbeb', borderColor: '#fcd34d' }}>
              <p style={{ color: '#92400e' }}>
                <strong>What happens next:</strong> Our team will review your posting within 1â€“2 business days.
                You'll receive an email at <strong>{form.submittedByEmail}</strong> when it's approved and live,
                or if we need any changes.
              </p>
            </div>

            <div className="flex justify-between">
              <button onClick={() => setStep(3)} className="btn-outline px-6 py-2.5">â† Edit</button>
              <button onClick={handleSubmit} disabled={submitting}
                className="btn-gold px-10 py-2.5 disabled:opacity-60 text-base font-semibold">
                {submitting ? 'Submittingâ€¦' : 'Submit Job Posting'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

