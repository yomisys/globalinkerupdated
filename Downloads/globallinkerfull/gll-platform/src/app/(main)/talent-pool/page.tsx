'use client'

import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { z } from 'zod'
import {
  CheckCircle, Upload, X, ArrowRight, ArrowLeft,
  Users, Building2, Award, Check, FileText, Briefcase, Star,
} from 'lucide-react'
import { INDUSTRIES, JOB_FUNCTIONS, NIGERIAN_STATES } from '@/lib/utils'

const schema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  email: z.string().email('Enter a valid email address'),
  phone: z.string().optional(),
  location: z.string().optional(),
  industry: z.string().min(1, 'Please select an industry'),
  jobFunction: z.string().min(1, 'Please select a job function'),
  yearsOfExperience: z.string().optional(),
  highestQualification: z.string().optional(),
  fieldOfStudy: z.string().optional(),
  currentRole: z.string().optional(),
  desiredRole: z.string().optional(),
  salaryMin: z.string().optional(),
  salaryMax: z.string().optional(),
  linkedinUrl: z.string().optional().refine(v => !v || v.startsWith('http'), {
    message: 'Must be a valid URL starting with http',
  }),
  availableFrom: z.string().optional(),
  notes: z.string().optional(),
  source: z.string().optional(),
  consent: z.literal(true, { errorMap: () => ({ message: 'You must agree to proceed' }) }),
})
type FormData = z.infer<typeof schema>

const STEPS = ['Personal', 'Background', 'Skills & CV', 'Submit']
const STEP_VALIDATE: Record<number, (keyof FormData)[]> = {
  0: ['fullName', 'email'],
  1: ['industry', 'jobFunction'],
}

export default function TalentPoolPage() {
  const [step, setStep] = useState(0)
  const [skills, setSkills] = useState<string[]>([])
  const [skillInput, setSkillInput] = useState('')
  const [employmentTypes, setEmploymentTypes] = useState<string[]>([])
  const [cvUrl, setCvUrl] = useState('')
  const [cvName, setCvName] = useState('')
  const [uploading, setUploading] = useState(false)
  const [uploadError, setUploadError] = useState('')
  const [done, setDone] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  const { register, handleSubmit, formState: { errors }, getValues, trigger } = useForm<FormData>({
    resolver: zodResolver(schema),
  })

  function addSkill() {
    const s = skillInput.trim()
    if (s && !skills.includes(s)) setSkills(prev => [...prev, s])
    setSkillInput('')
  }

  async function goNext() {
    const fields = STEP_VALIDATE[step]
    if (fields?.length) {
      const ok = await trigger(fields)
      if (!ok) return
    }
    setStep(s => s + 1)
  }

  async function uploadCV(file: File) {
    setUploading(true)
    setUploadError('')
    const fd = new FormData()
    fd.append('file', file)
    try {
      const res = await fetch('/api/talent-pool/upload-cv', { method: 'POST', body: fd })
      const d = await res.json()
      if (res.ok) {
        setCvUrl(d.url)
        setCvName(file.name)
      } else {
        setUploadError(d.error ?? 'Upload failed')
      }
    } catch {
      setUploadError('Upload failed — check your connection and try again')
    }
    setUploading(false)
  }

  async function onSubmit(data: FormData) {
    setSubmitting(true)
    setError('')
    const payload: Record<string, unknown> = {
      ...data,
      skills,
      employmentTypes,
      cvUrl: cvUrl || undefined,
      linkedinUrl: data.linkedinUrl || undefined,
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
      setError(d.error ?? 'Submission failed. Please try again.')
    }
  }

  /* ── Success screen ─────────────────────────────────────────────── */
  if (done) return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background: 'var(--bg)' }}>
      <div className="text-center max-w-md">
        <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6"
          style={{ background: 'linear-gradient(135deg, #d1fae5, #a7f3d0)' }}>
          <CheckCircle size={48} className="text-emerald-600" />
        </div>
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>
          You&apos;re in the Talent Pool!
        </h1>
        <p className="mt-3 leading-relaxed text-base" style={{ color: 'var(--muted)' }}>
          Thank you, <strong style={{ color: 'var(--navy)' }}>{getValues('fullName')}</strong>!
          Your profile is now live in our database. We&apos;ll reach out the moment a matching
          opportunity arises.
        </p>
        <div className="mt-6 p-4 rounded-xl text-sm" style={{ background: 'var(--gold-pale)', color: 'var(--navy)' }}>
          Keep an eye on <strong>{getValues('email')}</strong> for updates from our team.
        </div>
        <div className="flex gap-3 mt-8 justify-center flex-wrap">
          <a href="/jobs" className="btn-navy">Browse Open Jobs</a>
          <a href="/network" className="btn-outline">Explore Network</a>
        </div>
      </div>
    </div>
  )

  /* ── Main page ──────────────────────────────────────────────────── */
  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>

      {/* ── Hero ── */}
      <section className="relative overflow-hidden"
        style={{ background: 'linear-gradient(135deg, #062870 0%, #0A3D91 55%, #1A5BC4 100%)' }}>
        <div className="absolute inset-0 opacity-[0.06]"
          style={{ backgroundImage: 'radial-gradient(circle, white 1px, transparent 1px)', backgroundSize: '28px 28px' }} />

        <div className="relative max-w-6xl mx-auto px-6 py-20 grid lg:grid-cols-2 gap-12 items-center">
          <div className="text-white">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-semibold mb-5"
              style={{ background: 'rgba(242,183,5,0.18)', color: '#F2B705', border: '1px solid rgba(242,183,5,0.35)' }}>
              Nigeria&apos;s Premier HR Talent Platform
            </span>
            <h1 className="font-extrabold leading-tight mb-5"
              style={{ fontSize: 'clamp(2rem,5vw,3rem)', fontFamily: 'Nunito, sans-serif' }}>
              Join the GLL<br />
              <span style={{ color: '#F2B705' }}>Talent Pool</span>
            </h1>
            <p className="text-lg leading-relaxed mb-8" style={{ color: 'rgba(255,255,255,0.82)' }}>
              Register once. Get discovered by top Nigerian employers actively seeking talent like yours.
            </p>
            <ul className="space-y-3">
              {[
                'Free to join — no hidden fees ever',
                'Direct access to 180+ verified employers',
                'Matched to roles based on your exact skills',
              ].map(item => (
                <li key={item} className="flex items-center gap-3 text-sm" style={{ color: 'rgba(255,255,255,0.85)' }}>
                  <span className="w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0"
                    style={{ background: 'rgba(242,183,5,0.25)' }}>
                    <Check size={11} style={{ color: '#F2B705' }} />
                  </span>
                  {item}
                </li>
              ))}
            </ul>
          </div>

          <div className="hidden lg:block relative">
            <div className="absolute -inset-2 rounded-2xl opacity-30"
              style={{ background: 'var(--gold)', transform: 'rotate(2deg)' }} />
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="https://images.unsplash.com/photo-1521737604893-d14cc237f11d?auto=format&fit=crop&w=800&q=80"
              alt="Professionals collaborating in a modern office"
              className="relative rounded-2xl w-full object-cover"
              style={{ height: '380px', boxShadow: '0 24px 64px rgba(0,0,0,0.45)' }}
            />
            <div className="absolute -bottom-4 -left-4 card px-4 py-3 flex items-center gap-3 text-sm font-semibold"
              style={{ color: 'var(--navy)', boxShadow: '0 8px 24px rgba(10,61,145,0.2)' }}>
              <span className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0"
                style={{ background: 'var(--gold-pale)' }}>
                <Star size={16} style={{ color: 'var(--gold)' }} />
              </span>
              640+ successful placements
            </div>
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 leading-none">
          <svg viewBox="0 0 1440 40" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="none" className="w-full h-10">
            <path d="M0 40 L0 22 Q360 0 720 22 Q1080 44 1440 22 L1440 40 Z" fill="#F5F7FA" />
          </svg>
        </div>
      </section>

      {/* ── Stats ── */}
      <section className="py-10 px-6">
        <div className="max-w-3xl mx-auto grid grid-cols-3 gap-4">
          {([
            { Icon: Users,     value: '1,200+', label: 'Registered Candidates' },
            { Icon: Building2, value: '180+',   label: 'Employer Partners' },
            { Icon: Award,     value: '640+',   label: 'Successful Placements' },
          ] as const).map(({ Icon, value, label }) => (
            <div key={label} className="card p-5 text-center">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center mx-auto mb-3"
                style={{ background: 'var(--gold-pale)' }}>
                <Icon size={20} style={{ color: 'var(--navy)' }} />
              </div>
              <p className="text-2xl font-extrabold" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>{value}</p>
              <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── How it works ── */}
      <section className="py-10 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-xl font-bold text-center mb-10"
            style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>
            How It Works
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              { num: '01', Icon: FileText,  title: 'Complete Your Profile',  desc: 'Fill in your professional details, skills, and career preferences in 4 quick steps.' },
              { num: '02', Icon: Upload,    title: 'Upload Your CV',          desc: 'Attach your resume (PDF or Word) so employers can review your full experience.' },
              { num: '03', Icon: Briefcase, title: 'Get Matched to Roles',   desc: "We'll connect you with employers actively hiring for positions that match your profile." },
            ].map(({ num, Icon, title, desc }) => (
              <div key={num} className="text-center">
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-4"
                  style={{ background: 'var(--navy)' }}>
                  <Icon size={22} style={{ color: 'var(--gold)' }} />
                </div>
                <p className="text-xs font-bold tracking-widest mb-1" style={{ color: 'var(--gold)' }}>{num}</p>
                <h3 className="font-bold mb-2" style={{ color: 'var(--navy)' }}>{title}</h3>
                <p className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Form ── */}
      <section className="py-12 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-10">
            <h2 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)', fontWeight: 800 }}>
              Register Your Profile
            </h2>
            <p className="mt-2 text-sm" style={{ color: 'var(--muted)' }}>
              Takes less than 5 minutes &mdash; and it&apos;s completely free.
            </p>
          </div>

          {/* Step progress */}
          <div className="flex items-center mb-8">
            {STEPS.map((s, i) => (
              <div key={s} className="flex-1 flex items-center">
                <div className="flex flex-col items-center">
                  <div
                    className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all"
                    style={i <= step
                      ? { background: 'var(--navy)', color: 'white' }
                      : { background: '#E8EDF6', color: 'var(--muted)' }}>
                    {i < step ? <Check size={15} /> : i + 1}
                  </div>
                  <span className={`text-xs mt-1 hidden sm:block font-semibold ${i === step ? 'text-[--navy]' : 'text-gray-400'}`}>{s}</span>
                </div>
                {i < STEPS.length - 1 && (
                  <div className="flex-1 h-0.5 mx-2 transition-all"
                    style={{ background: i < step ? 'var(--navy)' : 'var(--border)' }} />
                )}
              </div>
            ))}
          </div>

          <form onSubmit={handleSubmit(onSubmit)}>
            <div className="card p-8">

              {/* Step 1 — Personal */}
              {step === 0 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--navy)' }}>Personal Details</h3>
                  <div>
                    <label className="form-label">Full Name *</label>
                    <input {...register('fullName')} className="form-input" placeholder="Adaeze Okafor" />
                    {errors.fullName && <p className="form-error">{errors.fullName.message}</p>}
                  </div>
                  <div>
                    <label className="form-label">Email Address *</label>
                    <input type="email" {...register('email')} className="form-input" placeholder="you@example.com" />
                    {errors.email && <p className="form-error">{errors.email.message}</p>}
                  </div>
                  <div>
                    <label className="form-label">Phone Number</label>
                    <input {...register('phone')} className="form-input" placeholder="+234 801 234 5678" />
                  </div>
                  <div>
                    <label className="form-label">State of Residence</label>
                    <select {...register('location')} className="form-input">
                      <option value="">Select state</option>
                      {NIGERIAN_STATES.map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* Step 2 — Background */}
              {step === 1 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--navy)' }}>Professional Background</h3>
                  <div>
                    <label className="form-label">Industry *</label>
                    <select {...register('industry')} className="form-input">
                      <option value="">Select industry</option>
                      {INDUSTRIES.map(i => <option key={i} value={i}>{i}</option>)}
                    </select>
                    {errors.industry && <p className="form-error">{errors.industry.message}</p>}
                  </div>
                  <div>
                    <label className="form-label">Job Function *</label>
                    <select {...register('jobFunction')} className="form-input">
                      <option value="">Select function</option>
                      {JOB_FUNCTIONS.map(f => <option key={f} value={f}>{f}</option>)}
                    </select>
                    {errors.jobFunction && <p className="form-error">{errors.jobFunction.message}</p>}
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Current Role</label>
                      <input {...register('currentRole')} className="form-input" placeholder="Senior HR Manager" />
                    </div>
                    <div>
                      <label className="form-label">Desired Role</label>
                      <input {...register('desiredRole')} className="form-input" placeholder="HR Director" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Years of Experience</label>
                      <select {...register('yearsOfExperience')} className="form-input">
                        <option value="">Select</option>
                        {['0-1', '1-3', '3-5', '5-8', '8-12', '12+'].map(y => (
                          <option key={y} value={y.split('-')[0]}>{y} years</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="form-label">Highest Qualification</label>
                      <select {...register('highestQualification')} className="form-input">
                        <option value="">Select</option>
                        {['OND', 'HND', 'B.Sc/B.A', 'M.Sc/MBA', 'Ph.D', 'Professional Cert'].map(q => (
                          <option key={q}>{q}</option>
                        ))}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Field of Study</label>
                    <input {...register('fieldOfStudy')} className="form-input" placeholder="Human Resource Management" />
                  </div>
                </div>
              )}

              {/* Step 3 — Skills & CV */}
              {step === 2 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--navy)' }}>Skills &amp; Preferences</h3>

                  <div>
                    <label className="form-label">Key Skills</label>
                    <div className="flex gap-2 mb-2">
                      <input
                        value={skillInput}
                        onChange={e => setSkillInput(e.target.value)}
                        onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                        className="form-input flex-1"
                        placeholder="Type a skill and press Enter"
                      />
                      <button type="button" onClick={addSkill} className="btn-navy px-4">Add</button>
                    </div>
                    {skills.length > 0 && (
                      <div className="flex flex-wrap gap-2 mt-2 p-3 rounded-xl" style={{ background: 'var(--bg)' }}>
                        {skills.map(s => (
                          <span key={s} className="flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium"
                            style={{ background: 'var(--navy)', color: 'white' }}>
                            {s}
                            <button type="button" onClick={() => setSkills(prev => prev.filter(x => x !== s))}
                              className="ml-0.5 hover:opacity-70">
                              <X size={12} />
                            </button>
                          </span>
                        ))}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="form-label">Employment Types</label>
                    <div className="flex flex-wrap gap-4">
                      {['Full-time', 'Part-time', 'Contract', 'Remote', 'Hybrid'].map(t => (
                        <label key={t} className="flex items-center gap-2 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={employmentTypes.includes(t)}
                            onChange={e => setEmploymentTypes(prev =>
                              e.target.checked ? [...prev, t] : prev.filter(x => x !== t)
                            )}
                          />
                          <span className="text-sm">{t}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="form-label">Min Salary (NGN/month)</label>
                      <input type="number" {...register('salaryMin')} className="form-input" placeholder="300,000" />
                    </div>
                    <div>
                      <label className="form-label">Max Salary (NGN/month)</label>
                      <input type="number" {...register('salaryMax')} className="form-input" placeholder="600,000" />
                    </div>
                  </div>

                  <div>
                    <label className="form-label">Available From</label>
                    <input type="date" {...register('availableFrom')} className="form-input" />
                    <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>
                      Leave blank if you&apos;re immediately available.
                    </p>
                  </div>

                  <div>
                    <label className="form-label">LinkedIn Profile URL</label>
                    <input type="url" {...register('linkedinUrl')} className="form-input"
                      placeholder="https://linkedin.com/in/yourname" />
                    {errors.linkedinUrl && <p className="form-error">{errors.linkedinUrl.message}</p>}
                  </div>

                  <div>
                    <label className="form-label">CV / Resume</label>
                    <label
                      className="flex flex-col items-center justify-center p-8 rounded-xl border-2 border-dashed cursor-pointer transition-colors hover:border-[--navy]"
                      style={{ borderColor: cvName ? 'var(--navy)' : 'var(--border)', background: cvName ? 'var(--gold-pale)' : 'white' }}>
                      <input
                        type="file"
                        accept=".pdf,.doc,.docx"
                        className="hidden"
                        onChange={e => { if (e.target.files?.[0]) uploadCV(e.target.files[0]) }}
                      />
                      {uploading ? (
                        <div className="flex flex-col items-center gap-2">
                          <div className="w-8 h-8 border-2 rounded-full animate-spin"
                            style={{ borderColor: 'var(--navy)', borderTopColor: 'transparent' }} />
                          <p className="text-sm" style={{ color: 'var(--muted)' }}>Uploading&hellip;</p>
                        </div>
                      ) : cvName ? (
                        <div className="flex flex-col items-center gap-2">
                          <CheckCircle size={28} className="text-emerald-500" />
                          <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>{cvName}</p>
                          <button
                            type="button"
                            onClick={e => { e.preventDefault(); setCvUrl(''); setCvName('') }}
                            className="text-xs underline"
                            style={{ color: 'var(--muted)' }}>
                            Remove &amp; replace
                          </button>
                        </div>
                      ) : (
                        <>
                          <Upload size={28} className="mb-3" style={{ color: 'var(--muted)' }} />
                          <p className="text-sm font-semibold" style={{ color: 'var(--navy)' }}>Click to upload your CV</p>
                          <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>PDF, DOC or DOCX &middot; Max 5 MB</p>
                        </>
                      )}
                    </label>
                    {uploadError && <p className="text-xs mt-2 text-red-500">{uploadError}</p>}
                  </div>
                </div>
              )}

              {/* Step 4 — Submit */}
              {step === 3 && (
                <div className="space-y-5">
                  <h3 className="text-lg font-bold mb-6" style={{ color: 'var(--navy)' }}>Final Details</h3>
                  <div>
                    <label className="form-label">Additional Notes</label>
                    <textarea
                      {...register('notes')}
                      rows={3}
                      className="form-input resize-none"
                      placeholder="Anything else you'd like us to know about your experience or availability?"
                    />
                  </div>
                  <div>
                    <label className="form-label">How did you hear about us?</label>
                    <select {...register('source')} className="form-input">
                      <option value="website">Website</option>
                      <option value="referral">Referral / Word of mouth</option>
                      <option value="linkedin">LinkedIn</option>
                      <option value="twitter">Twitter / X</option>
                      <option value="google">Google Search</option>
                      <option value="other">Other</option>
                    </select>
                  </div>
                  <div className="p-4 rounded-xl" style={{ background: 'var(--bg)', border: '1px solid var(--border)' }}>
                    <label className="flex items-start gap-3 cursor-pointer">
                      <input type="checkbox" {...register('consent')} className="mt-0.5 flex-shrink-0" />
                      <span className="text-sm leading-relaxed" style={{ color: 'var(--muted)' }}>
                        I consent to Global Linkers &amp; Leaders (GLL) storing and using my information
                        to match me with job opportunities. I understand my data will not be shared
                        with third parties without my explicit permission and can be deleted on request.
                      </span>
                    </label>
                    {errors.consent && (
                      <p className="form-error mt-2">{(errors.consent as { message?: string }).message}</p>
                    )}
                  </div>
                  {error && (
                    <div className="p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100">{error}</div>
                  )}
                </div>
              )}

              {/* Navigation */}
              <div className="flex justify-between mt-8 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
                <button
                  type="button"
                  onClick={() => setStep(s => s - 1)}
                  disabled={step === 0}
                  className="btn-outline flex items-center gap-2 disabled:opacity-40">
                  <ArrowLeft size={16} /> Back
                </button>
                {step < 3 ? (
                  <button type="button" onClick={goNext} className="btn-navy flex items-center gap-2">
                    Continue <ArrowRight size={16} />
                  </button>
                ) : (
                  <button type="submit" disabled={submitting} className="btn-gold flex items-center gap-2 disabled:opacity-60">
                    {submitting ? 'Submitting…' : 'Submit Profile'}
                    {!submitting && <ArrowRight size={16} />}
                  </button>
                )}
              </div>
            </div>
          </form>
        </div>
      </section>

      {/* ── Footer nudge ── */}
      <section className="py-10 px-6 text-center">
        <p className="text-sm" style={{ color: 'var(--muted)' }}>
          Already in the pool?{' '}
          <a href="/contact" className="font-semibold underline" style={{ color: 'var(--navy)' }}>
            Contact us
          </a>{' '}
          to update your profile or withdraw at any time.
        </p>
      </section>
    </div>
  )
}
