'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

const CATEGORIES = ['HR Management', 'Leadership', 'Communication', 'Data Analytics', 'Project Management', 'Finance', 'Marketing', 'Technology', 'Personal Development']
const LEVELS = [['BEGINNER', 'Beginner'], ['INTERMEDIATE', 'Intermediate'], ['ADVANCED', 'Advanced']]

export default function NewCoursePage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [form, setForm] = useState({
    title: '', description: '', shortDescription: '', category: CATEGORIES[0], level: 'BEGINNER',
    isFree: true, price: '', tags: '', thumbnailUrl: '', previewVideoUrl: '', durationHours: '',
  })

  function update(k: string, v: any) { setForm(p => ({ ...p, [k]: v })) }

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setError(''); setLoading(true)
    const res = await fetch('/api/instructor/courses', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...form, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), price: parseFloat(form.price) || 0 }),
    })
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Failed'); setLoading(false); return }
    const course = await res.json()
    router.push(`/instructor/courses/${course.id}`)
  }

  return (
    <div className="p-8 max-w-3xl">
      <div className="flex items-center gap-3 mb-8">
        <Link href="/instructor/courses" className="p-2 rounded-lg hover:bg-gray-100">
          <ArrowLeft size={18} style={{ color: 'var(--navy)' }} />
        </Link>
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)' }}>Create New Course</h1>
      </div>

      <form onSubmit={submit} className="space-y-6">
        <div className="card p-6 space-y-4">
          <h2 className="font-semibold" style={{ color: 'var(--navy)' }}>Basic Information</h2>
          <div>
            <label className="form-label">Course Title *</label>
            <input value={form.title} onChange={e => update('title', e.target.value)} required className="form-input" placeholder="e.g. HR Management Fundamentals" />
          </div>
          <div>
            <label className="form-label">Short Description</label>
            <input value={form.shortDescription} onChange={e => update('shortDescription', e.target.value)} className="form-input" placeholder="One-line summary shown in course cards" maxLength={160} />
          </div>
          <div>
            <label className="form-label">Full Description *</label>
            <textarea value={form.description} onChange={e => update('description', e.target.value)} required className="form-input" rows={5} placeholder="What will students learn? Who is this for?" />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">Category *</label>
              <select value={form.category} onChange={e => update('category', e.target.value)} className="form-input">
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="form-label">Level *</label>
              <select value={form.level} onChange={e => update('level', e.target.value)} className="form-input">
                {LEVELS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="form-label">Learning Outcomes (comma-separated tags)</label>
            <input value={form.tags} onChange={e => update('tags', e.target.value)} className="form-input" placeholder="e.g. HR Strategy, Recruitment, Performance Management" />
            <p className="text-xs mt-1" style={{ color: 'var(--muted)' }}>Shown in the &quot;What you&apos;ll learn&quot; section</p>
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold" style={{ color: 'var(--navy)' }}>Media &amp; Duration</h2>
          <div>
            <label className="form-label">Thumbnail Image URL</label>
            <input value={form.thumbnailUrl} onChange={e => update('thumbnailUrl', e.target.value)} className="form-input" placeholder="https://..." />
          </div>
          <div>
            <label className="form-label">Preview Video URL (YouTube or direct)</label>
            <input value={form.previewVideoUrl} onChange={e => update('previewVideoUrl', e.target.value)} className="form-input" placeholder="https://youtube.com/watch?v=..." />
          </div>
          <div>
            <label className="form-label">Estimated Duration (hours)</label>
            <input value={form.durationHours} onChange={e => update('durationHours', e.target.value)} type="number" step="0.5" min="0" className="form-input w-32" placeholder="e.g. 4.5" />
          </div>
        </div>

        <div className="card p-6 space-y-4">
          <h2 className="font-semibold" style={{ color: 'var(--navy)' }}>Pricing</h2>
          <div className="flex items-center gap-4">
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={form.isFree} onChange={() => update('isFree', true)} />
              <span className="text-sm font-medium">Free</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input type="radio" checked={!form.isFree} onChange={() => update('isFree', false)} />
              <span className="text-sm font-medium">Paid</span>
            </label>
          </div>
          {!form.isFree && (
            <div>
              <label className="form-label">Price (₦ NGN) *</label>
              <input value={form.price} onChange={e => update('price', e.target.value)} required type="number" min="0" className="form-input w-48" placeholder="e.g. 15000" />
            </div>
          )}
        </div>

        {error && <p className="text-sm text-red-500">{error}</p>}

        <div className="flex gap-3">
          <button type="submit" disabled={loading} className="btn-navy disabled:opacity-70">
            {loading ? 'Creating...' : 'Create Course & Add Content'}
          </button>
          <Link href="/instructor" className="btn-outline">Cancel</Link>
        </div>
      </form>

      <style jsx global>{`
        .form-label { display:block; font-size:0.8rem; font-weight:600; color:var(--muted); margin-bottom:0.375rem; text-transform:uppercase; letter-spacing:0.05em; }
        .form-input { width:100%; padding:0.625rem 0.875rem; border:1.5px solid var(--border); border-radius:0.625rem; font-size:0.875rem; color:var(--text); background:white; transition:border-color 0.2s; outline:none; }
        .form-input:focus { border-color:var(--navy); }
      `}</style>
    </div>
  )
}
