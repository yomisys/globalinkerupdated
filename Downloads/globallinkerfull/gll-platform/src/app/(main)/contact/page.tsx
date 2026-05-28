'use client'

import { useState } from 'react'
import { MapPin, Phone, Mail, Clock, CheckCircle, Loader2 } from 'lucide-react'
import { GLL_SERVICES, INDUSTRIES } from '@/lib/utils'

export default function ContactPage() {
  const [form, setForm] = useState({
    companyName: '', contactName: '', email: '', phone: '',
    companySize: '', industry: '', servicesWanted: [] as string[],
    budgetRange: '', timeline: '', message: '',
  })
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  function toggleService(id: string) {
    setForm(f => ({
      ...f,
      servicesWanted: f.servicesWanted.includes(id) ? f.servicesWanted.filter(s=>s!==id) : [...f.servicesWanted, id],
    }))
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/b2b', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (res.ok) setDone(true)
    else {
      const d = await res.json()
      setError(d.error ?? 'Submission failed')
    }
  }

  return (
    <div>
      <section className="hero-bg py-16 text-center">
        <div className="max-w-2xl mx-auto px-4">
          <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.5rem', color:'white', fontWeight:800 }}>Get in Touch</h1>
          <p className="mt-3 text-white/70">Tell us about your HR needs â€” we&apos;ll respond within 24 hours.</p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Contact info */}
          <div>
            <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.5rem', color:'var(--navy)' }}>Contact Details</h2>
            <div className="mt-6 space-y-5">
              {[
                [MapPin, '12 Ozumba Mbadiwe Avenue, Victoria Island, Lagos 106104'],
                [Phone, '+234 (0) 801 234 5678'],
                [Mail, 'hello@globallinkers.com'],
                [Clock, 'Monâ€“Fri: 8am â€“ 5pm WAT'],
              ].map(([Icon, text]: any) => (
                <div key={text} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg flex items-center justify-center flex-shrink-0" style={{ background:'var(--gold-pale)' }}>
                    <Icon size={16} style={{ color:'var(--navy)' }} />
                  </div>
                  <p className="text-sm mt-2 leading-relaxed" style={{ color:'var(--muted)' }}>{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 p-6 rounded-2xl" style={{ background:'var(--navy)' }}>
              <h3 className="font-semibold text-white mb-2">Prefer a call?</h3>
              <p className="text-sm text-white/60 mb-4">Book a free 30-minute discovery call with our HR team.</p>
              <a href="tel:+2348012345678" className="btn-gold text-sm">Call Us Now</a>
            </div>
          </div>

          {/* B2B Form */}
          <div className="lg:col-span-2">
            {done ? (
              <div className="card p-10 text-center">
                <CheckCircle size={56} className="mx-auto mb-4" style={{ color:'var(--gold)' }} />
                <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.75rem', color:'var(--navy)' }}>Inquiry Received!</h2>
                <p className="mt-2 leading-relaxed" style={{ color:'var(--muted)' }}>
                  Thank you, <strong>{form.contactName}</strong>. We&apos;ll review your inquiry and reach out within 24 hours.
                </p>
              </div>
            ) : (
              <div className="card p-8">
                <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.5rem', color:'var(--navy)' }}>B2B Service Inquiry</h2>
                {error && <div className="mt-3 p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100">{error}</div>}
                <form onSubmit={submit} className="mt-6 space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">Company Name *</label>
                      <input required value={form.companyName} onChange={e=>setForm({...form,companyName:e.target.value})} className="form-input" />
                    </div>
                    <div><label className="form-label">Contact Person *</label>
                      <input required value={form.contactName} onChange={e=>setForm({...form,contactName:e.target.value})} className="form-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">Email *</label>
                      <input type="email" required value={form.email} onChange={e=>setForm({...form,email:e.target.value})} className="form-input" />
                    </div>
                    <div><label className="form-label">Phone</label>
                      <input value={form.phone} onChange={e=>setForm({...form,phone:e.target.value})} className="form-input" />
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">Company Size</label>
                      <select value={form.companySize} onChange={e=>setForm({...form,companySize:e.target.value})} className="form-input">
                        <option value="">Select size</option>
                        {['1-10','11-50','51-200','201-500','500+'].map(s=><option key={s}>{s} employees</option>)}
                      </select>
                    </div>
                    <div><label className="form-label">Industry</label>
                      <select value={form.industry} onChange={e=>setForm({...form,industry:e.target.value})} className="form-input">
                        <option value="">Select industry</option>
                        {INDUSTRIES.map(i=><option key={i}>{i}</option>)}
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="form-label">Services Interested In *</label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-2">
                      {GLL_SERVICES.map(svc => (
                        <label key={svc.id} className="flex items-center gap-2 cursor-pointer p-3 rounded-xl border transition-all hover:border-[--navy]"
                          style={{ borderColor: form.servicesWanted.includes(svc.id) ? 'var(--navy)' : 'var(--border)', background: form.servicesWanted.includes(svc.id) ? 'rgba(28,58,110,0.05)' : 'white' }}>
                          <input type="checkbox" checked={form.servicesWanted.includes(svc.id)} onChange={() => toggleService(svc.id)} />
                          <span className="text-sm font-medium">{svc.icon} {svc.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div><label className="form-label">Budget Range</label>
                      <select value={form.budgetRange} onChange={e=>setForm({...form,budgetRange:e.target.value})} className="form-input">
                        <option value="">Prefer not to say</option>
                        {['Under â‚¦500k/mo','â‚¦500kâ€“â‚¦1m/mo','â‚¦1mâ€“â‚¦3m/mo','â‚¦3m+/mo'].map(b=><option key={b}>{b}</option>)}
                      </select>
                    </div>
                    <div><label className="form-label">Timeline</label>
                      <select value={form.timeline} onChange={e=>setForm({...form,timeline:e.target.value})} className="form-input">
                        <option value="">Select timeline</option>
                        {['Immediately','Within 1 month','1-3 months','3-6 months'].map(t=><option key={t}>{t}</option>)}
                      </select>
                    </div>
                  </div>
                  <div><label className="form-label">Message *</label>
                    <textarea required minLength={20} rows={4} value={form.message}
                      onChange={e=>setForm({...form,message:e.target.value})}
                      className="form-input resize-none" placeholder="Describe your HR challenge or requirement..." />
                  </div>
                  <button type="submit" disabled={loading} className="btn-gold w-full justify-center py-3">
                    {loading ? <><Loader2 size={16} className="animate-spin" /> Sendingâ€¦</> : 'Send Inquiry'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}

