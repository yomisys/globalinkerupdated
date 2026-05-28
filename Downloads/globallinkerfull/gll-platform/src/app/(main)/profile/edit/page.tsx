'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import { X, ChevronLeft } from 'lucide-react'
import { INDUSTRIES, JOB_FUNCTIONS } from '@/lib/utils'
import Link from 'next/link'

export default function EditProfilePage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)
  const [skillInput, setSkillInput] = useState('')
  const [form, setForm] = useState({
    headline: '', bio: '', location: '', website: '', linkedinUrl: '',
    currentTitle: '', currentCompany: '', industry: '', yearsOfExperience: '',
    phone: '', skills: [] as string[], isOpenToWork: false,
  })

  useEffect(() => {
    fetch('/api/profile').then(r => r.json()).then(d => {
      if (d.profile) {
        const p = d.profile
        setForm({
          headline: p.headline ?? '',
          bio: p.bio ?? '',
          location: p.location ?? '',
          website: p.website ?? '',
          linkedinUrl: p.linkedinUrl ?? '',
          currentTitle: p.currentTitle ?? '',
          currentCompany: p.currentCompany ?? '',
          industry: p.industry ?? '',
          yearsOfExperience: p.yearsOfExperience?.toString() ?? '',
          phone: p.phone ?? '',
          skills: p.skills ?? [],
          isOpenToWork: p.isOpenToWork ?? false,
        })
      }
    })
  }, [])

  const set = (k: string, v: any) => setForm(f => ({ ...f, [k]: v }))

  function addSkill() {
    const s = skillInput.trim()
    if (s && !form.skills.includes(s)) set('skills', [...form.skills, s])
    setSkillInput('')
  }

  async function save() {
    setSaving(true)
    await fetch('/api/profile', {
      method: 'PATCH', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setSaving(false)
    setSaved(true)
    setTimeout(() => { setSaved(false); router.push(`/profile/${session?.user?.id}`) }, 1200)
  }

  return (
    <div className="min-h-screen py-10 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-2xl mx-auto">
        <Link href={`/profile/${session?.user?.id}`}
          className="flex items-center gap-1 text-sm mb-6 hover:underline" style={{ color: 'var(--muted)' }}>
          <ChevronLeft size={14} /> Back to profile
        </Link>
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)' }} className="mb-8">
          Edit Profile
        </h1>

        <div className="space-y-6">
          {/* Identity */}
          <div className="card p-6">
            <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Professional Identity</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Professional Headline</label>
                <input value={form.headline} onChange={e => set('headline', e.target.value)}
                  className="form-input" placeholder="e.g. Senior HR Manager at First Bank Nigeria" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Current Job Title</label>
                  <input value={form.currentTitle} onChange={e => set('currentTitle', e.target.value)}
                    className="form-input" placeholder="e.g. HR Manager" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Current Company</label>
                  <input value={form.currentCompany} onChange={e => set('currentCompany', e.target.value)}
                    className="form-input" placeholder="e.g. First Bank" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Industry</label>
                  <select value={form.industry} onChange={e => set('industry', e.target.value)} className="form-input">
                    <option value="">Select industry</option>
                    {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Years of Experience</label>
                  <input type="number" value={form.yearsOfExperience} onChange={e => set('yearsOfExperience', e.target.value)}
                    className="form-input" placeholder="e.g. 8" min="0" max="60" />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Location</label>
                <input value={form.location} onChange={e => set('location', e.target.value)}
                  className="form-input" placeholder="e.g. Lagos, Nigeria" />
              </div>
            </div>
          </div>

          {/* About */}
          <div className="card p-6">
            <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>About</h2>
            <textarea value={form.bio} onChange={e => set('bio', e.target.value)}
              rows={5} className="form-input"
              placeholder="Share your professional background, expertise, and what you're passionate aboutâ€¦" />
          </div>

          {/* Skills */}
          <div className="card p-6">
            <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Skills</h2>
            <div className="flex gap-2 mb-3">
              <input value={skillInput} onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
                className="form-input flex-1" placeholder="Type a skill and press Enterâ€¦" />
              <button type="button" onClick={addSkill} className="btn-navy px-4 text-sm">Add</button>
            </div>
            {form.skills.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.skills.map(s => (
                  <span key={s} className="badge badge-gold flex items-center gap-1">
                    {s}
                    <button onClick={() => set('skills', form.skills.filter(x => x !== s))}>
                      <X size={10} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Links */}
          <div className="card p-6">
            <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Links & Contact</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Phone</label>
                <input type="tel" value={form.phone} onChange={e => set('phone', e.target.value)}
                  className="form-input" placeholder="+234 801 234 5678" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>Website</label>
                <input type="url" value={form.website} onChange={e => set('website', e.target.value)}
                  className="form-input" placeholder="https://yoursite.com" />
              </div>
              <div>
                <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text)' }}>LinkedIn URL</label>
                <input type="url" value={form.linkedinUrl} onChange={e => set('linkedinUrl', e.target.value)}
                  className="form-input" placeholder="https://linkedin.com/in/yourname" />
              </div>
            </div>
          </div>

          {/* Open to work */}
          <div className="card p-6">
            <label className="flex items-center gap-3 cursor-pointer">
              <input type="checkbox" checked={form.isOpenToWork} onChange={e => set('isOpenToWork', e.target.checked)}
                className="w-4 h-4" />
              <div>
                <p className="font-medium text-sm" style={{ color: 'var(--text)' }}>Open to Work</p>
                <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                  Show recruiters and employers that you are open to new opportunities
                </p>
              </div>
            </label>
          </div>

          <div className="flex gap-3 justify-end">
            <Link href={`/profile/${session?.user?.id}`} className="btn-outline px-6 py-2.5">Cancel</Link>
            <button onClick={save} disabled={saving || saved}
              className="btn-gold px-8 py-2.5 disabled:opacity-60">
              {saved ? 'âœ“ Saved!' : saving ? 'Savingâ€¦' : 'Save Profile'}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

