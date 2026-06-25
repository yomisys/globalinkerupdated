'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Check, X, AlertCircle } from 'lucide-react'

interface CourseLesson {
  id: string
  title: string
  type: string
  durationMin: number | null
}

interface CourseModule {
  id: string
  title: string
  lessons: CourseLesson[]
}

interface CourseDetail {
  id: string
  title: string
  status: string
  description: string
  category: string
  level: string
  isFree: boolean
  price: number
  adminNotes: string | null
  instructor: { name: string; email: string } | null
  modules: CourseModule[]
}

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge-amber', PENDING_REVIEW: 'badge-blue', PUBLISHED: 'badge-green', ARCHIVED: 'badge-red',
}

export default function AdminCourseReviewPage() {
  const { id } = useParams()
  const router = useRouter()
  const [course, setCourse] = useState<CourseDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [adminNotes, setAdminNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [msg, setMsg] = useState('')

  useEffect(() => {
    fetch(`/api/admin/courses/${id}`)
      .then(r => {
        if (!r.ok) throw new Error(`Failed to load course (${r.status})`)
        return r.json()
      })
      .then(d => { setCourse(d); setAdminNotes(d.adminNotes ?? ''); setLoading(false) })
      .catch(e => { setError(e.message); setLoading(false) })
  }, [id])

  async function updateStatus(status: string) {
    setSaving(true)
    setMsg('')
    try {
      const res = await fetch(`/api/admin/courses/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, adminNotes }),
      })
      if (!res.ok) throw new Error('Failed to update course')
      const d = await res.json()
      setCourse(p => p ? { ...p, ...d } : p)
      setMsg(`Course ${status === 'PUBLISHED' ? 'approved and published' : status === 'ARCHIVED' ? 'archived' : 'updated'}.`)
    } catch (e: any) {
      setMsg(e.message)
    }
    setSaving(false)
  }

  if (loading) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>

  if (error) return (
    <div className="p-8 max-w-xl">
      <div className="flex items-center gap-3 p-4 rounded-xl mb-4" style={{ background: '#fef2f2', color: '#dc2626' }}>
        <AlertCircle size={16} /> {error}
      </div>
      <Link href="/admin/learning" className="btn-outline">← Back to List</Link>
    </div>
  )

  if (!course) return null

  const totalLessons = course.modules?.reduce((s, m) => s + m.lessons.length, 0) ?? 0

  return (
    <div className="p-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <Link href="/admin/learning" className="p-2 rounded-lg hover:bg-gray-100"><ArrowLeft size={18} style={{ color: 'var(--navy)' }} /></Link>
        <div>
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.5rem', color: 'var(--navy)' }}>{course.title}</h1>
          <span className={`badge ${STATUS_BADGE[course.status]}`} style={{ fontSize: '0.65rem' }}>{course.status}</span>
        </div>
      </div>

      {msg && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm flex items-center gap-2"
          style={{ background: msg.includes('Failed') ? '#fef2f2' : '#d1fae5', color: msg.includes('Failed') ? '#dc2626' : '#065f46' }}>
          <Check size={14} /> {msg}
        </div>
      )}

      <div className="grid grid-cols-3 gap-4 mb-6">
        {[
          ['Instructor', course.instructor?.name ?? '—'],
          ['Category', course.category],
          ['Level', course.level],
          ['Price', course.isFree ? 'Free' : `₦${course.price?.toLocaleString()}`],
          ['Modules', course.modules?.length ?? 0],
          ['Lessons', totalLessons],
        ].map(([k, v]) => (
          <div key={k} className="card p-4">
            <p className="text-xs font-semibold uppercase mb-1" style={{ color: 'var(--muted)' }}>{k}</p>
            <p className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>{v}</p>
          </div>
        ))}
      </div>

      <div className="card p-6 mb-6">
        <h2 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Description</h2>
        <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--muted)' }}>{course.description}</p>
      </div>

      {course.modules?.length > 0 && (
        <div className="card p-6 mb-6">
          <h2 className="font-semibold mb-4" style={{ color: 'var(--navy)' }}>Curriculum ({totalLessons} lessons)</h2>
          <div className="space-y-3">
            {course.modules.map(mod => (
              <div key={mod.id}>
                <p className="font-semibold text-sm mb-1.5" style={{ color: 'var(--navy)' }}>{mod.title}</p>
                <div className="space-y-1 pl-4">
                  {mod.lessons.map(l => (
                    <div key={l.id} className="flex items-center gap-2 text-xs" style={{ color: 'var(--muted)' }}>
                      <span className="w-12 text-center px-1 py-0.5 rounded text-xs" style={{ background: 'var(--bg)' }}>{l.type}</span>
                      <span>{l.title}</span>
                      {l.durationMin && <span>{l.durationMin}m</span>}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="card p-6 mb-6">
        <h2 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Admin Notes</h2>
        <textarea value={adminNotes} onChange={e => setAdminNotes(e.target.value)}
          className="w-full p-3 border rounded-xl text-sm" style={{ borderColor: 'var(--border)' }}
          rows={3} placeholder="Internal notes about this course..." />
      </div>

      <div className="flex gap-3">
        {course.status !== 'PUBLISHED' && (
          <button onClick={() => updateStatus('PUBLISHED')} disabled={saving}
            className="btn-navy flex items-center gap-2 disabled:opacity-70">
            <Check size={16} /> Approve &amp; Publish
          </button>
        )}
        {course.status === 'PUBLISHED' && (
          <button onClick={() => updateStatus('ARCHIVED')} disabled={saving}
            className="btn-outline flex items-center gap-2 disabled:opacity-70">
            Archive Course
          </button>
        )}
        {course.status !== 'PUBLISHED' && course.status !== 'ARCHIVED' && (
          <button onClick={() => updateStatus('ARCHIVED')} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium border-2 border-red-200 text-red-500 hover:bg-red-50 transition-colors disabled:opacity-70">
            <X size={14} /> Reject / Archive
          </button>
        )}
        <Link href="/admin/learning" className="btn-outline">Back to List</Link>
      </div>
    </div>
  )
}
