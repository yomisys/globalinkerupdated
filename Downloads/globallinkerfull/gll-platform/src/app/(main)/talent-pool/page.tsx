'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import { CheckCircle, Upload, X, ArrowRight, ArrowLeft } from 'lucide-react'
import { INDUSTRIES, JOB_FUNCTIONS, NIGERIAN_STATES } from '@/lib/utils'

const schema = z.object({
  fullName: z.string().min(2,'Full name required'),
  email: z.string().email('Valid email required'),
  phone: z.string().optional(),
  location: z.string().optional(),
  industry: z.string().min(1,'Industry required'),
  jobFunction: z.string().min(1,'Job function required'),
  yearsOfExperience: z.string().optional(),
  highestQualification: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  currentRole: z.string().optional(),
  desiredRole: z.string().optional(),
  salaryMin: z.string().optional(),
  salaryMax: z.string().optional(),
  linkedinUrl: z.string().optional(),
  notes: z.string().optional(),
  source: z.string().optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'Please agree to proceed' }) }),
})
type FormData = z.infer<typeof schema>

const STEPS = ['Personal','Background','Skills & Preferences','Submit']

export default function TalentPoolPage() {
  const [step, setStep] = useState(0)
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [employmentTypes, setEmploymentTypes] = useState<string[]>([])
  const [cvUrl, setCvUrl] = useState('')
  const [cvName, setCvName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors }, getValues } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  function addSkill() {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) setSkills([...skills, s])
    setSkillInput('')
  }

  async function uploadCV(file: File) {
    setUploading(true)
    const fd = new FormData()
    fd.append('file', file)
    fd.append('type', 'cv')
    const res = await fetch('/api/upload', { method: 'POST', body: fd })
    if (res.ok) {
      const d = await res.json()
      setCvUrl(d.url)
      setCvName(file.name)
    }
    setUploading(false)
  }

  async function onSubmit(data: FormData) {
    setSubmitting(true)
    setError('')
    const payload: any = {
      ...data,
      skills,
      employmentTypes,
      cvUrl: cvUrl || undefined,
      yearsOfExperience: data.yearsOfExperience ? parseInt(data.yearsOfExperience) : undefined,
      salaryMin: data.salaryMin ? parseInt(data.salaryMin) : undefined,
      salaryMax: data.salaryMax ? parseInt(data.salaryMax) : undefined,
    }
    delete payload.consent
    const res = await fetch('/api/talent-pool', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    })
    setSubmitting(false)
    if (res.ok) setDone(true)
    else {
      const d = await res.json()
      setError(d.error ?? 'Submission failed')
    }
  }

  if (done) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'var(--bg)' }}>
      <div className="text-center max-w-md px-4">
        <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6" style={{ background:'var(--gold-pale)' }}>
          <CheckCircle size={48} style={{ color:'var(--gold)' }} />
        </div>
        <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem', color:'var(--navy)' }}>
          You&apos;re in the Talent Pool!
        </h1>
        <p className="mt-3 leading-relaxed" style={{ color:'var(--muted)' }}>
          Thank you, <strong>{getValues('fullName')}</strong>! Your profile is now in our database.
          We&apos;ll reach out when a matching opportunity arises.
        </p>
        <div className="flex gap-3 mt-8 justify-center">
          <a href="/jobs" className="btn-navy">Browse Jobs</a>
          <a href="/network" className="btn-outline">Explore Network</a>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen py-12 px-4" style={{ background:'var(--bg)' }}>
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-10">
          <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem', color:'var(--navy)' }}>
            Join the GLL Talent Pool
          </h1>
          <p className="mt-2 text-sm" style={{ color:'var(--muted)' }}>
            Register once. Get matched to opportunities that fit you.
          </p>
        </div>

        {/* Progress */}
        <div className="flex items-center mb-10">
          {STEPS.map((s, i) => (
            <div key={s} className="flex-1 flex items-center">
              <div className="flex flex-col items-center">
                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${i<=step ? 'text-white' : 'text-gray-400 bg-gray-100'}`}
                  style={i<=step ? {background:'var(--navy)'} : {}}>
                  {i < step ? 'âœ“' : i+1}
                </div>
                <span className={`text-xs mt-1 hidden sm:block font-medium ${i===step ? 'text-[--navy]' : 'text-gray-400'}`}>{s}</span>
              </div>
              {i < STEPS.length-1 && (
                <div className="flex-1 h-0.5 mx-2" style={{ background: i<step ? 'var(--navy)' : 'var(--border)' }} />
              )}
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit(onSubmit)}>
          <div className="card p-8">
            {/* Step 1 */}
            {step === 0 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold mb-6" style={{ color:'var(--navy)' }}>Personal Details</h2>
                <div><label className="form-label">Full Name *</label>
                  <input {...register('fullName')} className="form-input" placeholder="Adaeze Okafor" />
                  {errors.fullName && <p className="form-error">{errors.fullName.message}</p>}
                </div>
                <div><label className="form-label">Email Address *</label>
                  <input type="email" {...register('email')} className="form-input" placeholder="you@example.com" />
                  {errors.email && <p className="form-error">{errors.email.message}</p>}
                </div>
                <div><label className="form-label">Phone Number</label>
                  <input {...register('phone')} className="form-input" placeholder="+234 801 234 5678" />
                </div>
                <div><label className="form-label">Location (State)</label>
                  <select {...register('location')} className="form-input">
                    <option value="">Select state</option>
                    {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>
              </div>
            )}

            {/* Step 2 */}
            {step === 1 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold mb-6" style={{ color:'var(--navy)' }}>Professional Background</h2>
                <div><label className="form-label">Industry *</label>
                  <select {...register('industry')} className="form-input">
                    <option value="">Select industry</option>
                    {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                  </select>
                  {errors.industry && <p className="form-error">{errors.industry.message}</p>}
                </div>
                <div><label className="form-label">Job Function *</label>
                  <select {...register('jobFunction')} className="form-input">
                    <option value="">Select function</option>
                    {JOB_FUNCTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                  </select>
                  {errors.jobFunction && <p className="form-error">{errors.jobFunction.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="form-label">Current Role</label>
                    <input {...register('currentRole')} className="form-input" placeholder="Senior HR Manager" />
                  </div>
                  <div><label className="form-label">Desired Role</label>
                    <input {...register('desiredRole')} className="form-input" placeholder="HR Director" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="form-label">Years of Experience</label>
                    <select {...register('yearsOfExperience')} className="form-input">
                      <option value="">Select</option>
                      {['0-1','1-3','3-5','5-8','8-12','12+'].map(y => <option key={y} value={y.split('-')[0]}>{y} years</option>)}
                    </select>
                  </div>
                  <div><label className="form-label">Highest Qualification</label>
                    <select {...register('highestQualification')} className="form-input">
                      <option value="">Select</option>
                      {['OND','HND','B.Sc/B.A','M.Sc/MBA','Ph.D','Professional Cert'].map(q => <option key={q}>{q}</option>)}
                    </select>
                  </div>
                </div>
                <div><label className="form-label">Field of Study</label>
                  <input {...register('fieldOfStudy')} className="form-input" placeholder="Human Resource Management" />
                </div>
              </div>
            )}

            {/* Step 3 */}
            {step === 2 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold mb-6" style={{ color:'var(--navy)' }}>Skills & Preferences</h2>
                <div>
                  <label className="form-label">Key Skills</label>
                  <div className="flex gap-2 mb-2">
                    <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                      onKeyDown={e => { if(e.key==='Enter'){e.preventDefault();addSkill()} }}
                      className="form-input flex-1" placeholder="Type a skill and press Enter" />
                    <button type="button" onClick={addSkill} className="btn-navy px-4">Add</button>
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {skills.map(s => (
                      <span key={s} className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium" style={{ background:'var(--navy)', color:'white' }}>
                        {s}<button type="button" onClick={() => setSkills(skills.filter(x=>x!==s))}><X size={12} /></button>
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="form-label">Employment Types</label>
                  <div className="flex flex-wrap gap-3">
                    {['Full-time','Part-time','Contract','Remote','Hybrid'].map(t => (
                      <label key={t} className="flex items-center gap-2 cursor-pointer">
                        <input type="checkbox" checked={employmentTypes.includes(t)}
                          onChange={e => setEmploymentTypes(prev => e.target.checked ? [...prev,t] : prev.filter(x=>x!==t))} />
                        <span className="text-sm">{t}</span>
                      </label>
                    ))}
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div><label className="form-label">Min Salary (NGN/mo)</label>
                    <input type="number" {...register('salaryMin')} className="form-input" placeholder="300000" />
                  </div>
                  <div><label className="form-label">Max Salary (NGN/mo)</label>
                    <input type="number" {...register('salaryMax')} className="form-input" placeholder="600000" />
                  </div>
                </div>
                <div><label className="form-label">LinkedIn URL</label>
                  <input type="url" {...register('linkedinUrl')} className="form-input" placeholder="https://linkedin.com/in/yourname" />
                </div>
                <div>
                  <label className="form-label">CV / Resume</label>
                  <label
                    className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors hover:border-[--navy]"
                    style={{ borderColor: cvName ? 'var(--navy)' : 'var(--border)' }}>
                    <input type="file" accept=".pdf,.doc,.docx" className="hidden"
                      onChange={e => { if(e.target.files?.[0]) uploadCV(e.target.files[0]) }} />
                    {uploading ? (
                      <p className="text-sm" style={{ color:'var(--muted)' }}>Uploadingâ€¦</p>
                    ) : cvName ? (
                      <p className="text-sm font-medium" style={{ color:'var(--navy)' }}>âœ“ {cvName}</p>
                    ) : (
                      <>
                        <Upload size={24} className="mb-2" style={{ color:'var(--muted)' }} />
                        <p className="text-sm font-medium" style={{ color:'var(--navy)' }}>Click to upload CV</p>
                        <p className="text-xs mt-1" style={{ color:'var(--muted)' }}>PDF, DOC or DOCX Â· Max 5MB</p>
                      </>
                    )}
                  </label>
                </div>
              </div>
            )}

            {/* Step 4 */}
            {step === 3 && (
              <div className="space-y-5">
                <h2 className="text-lg font-semibold mb-6" style={{ color:'var(--navy)' }}>Final Details</h2>
                <div><label className="form-label">Additional Notes</label>
                  <textarea {...register('notes')} rows={3} className="form-input resize-none"
                    placeholder="Anything else you'd like us to know?" />
                </div>
                <div><label className="form-label">How did you hear about us?</label>
                  <select {...register('source')} className="form-input">
                    <option value="website">Website</option>
                    <option value="referral">Referral</option>
                    <option value="linkedin">LinkedIn</option>
                    <option value="twitter">Twitter/X</option>
                    <option value="google">Google Search</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="flex items-start gap-3 cursor-pointer">
                    <input type="checkbox" {...register('consent')} className="mt-1" />
                    <span className="text-sm" style={{ color:'var(--muted)' }}>
                      I consent to GLL storing and using my information to match me with job opportunities.
                      I understand my data will not be shared with third parties without my permission.
                    </span>
                  </label>
                  {errors.consent && <p className="form-error">{(errors.consent as any).message}</p>}
                </div>
                {error && <div className="p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100">{error}</div>}
              </div>
            )}

            {/* Navigation */}
            <div className="flex justify-between mt-8 pt-6 border-t" style={{ borderColor:'var(--border)' }}>
              <button type="button" onClick={() => setStep(s=>s-1)} disabled={step===0}
                className="btn-outline flex items-center gap-2 disabled:opacity-40">
                <ArrowLeft size={16} /> Back
              </button>
              {step < 3 ? (
                <button type="button" onClick={() => setStep(s=>s+1)} className="btn-navy flex items-center gap-2">
                  Continue <ArrowRight size={16} />
                </button>
              ) : (
                <button type="submit" disabled={submitting} className="btn-gold flex items-center gap-2">
                  {submitting ? 'Submittingâ€¦' : 'Submit Profile'}
                  <ArrowRight size={16} />
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

