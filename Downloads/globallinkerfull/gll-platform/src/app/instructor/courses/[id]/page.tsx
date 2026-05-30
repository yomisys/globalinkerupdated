'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft, Plus, Trash2, ChevronDown, ChevronUp, Save, Send, Edit2, Check, X } from 'lucide-react'

const LESSON_TYPES = [['TEXT', 'Text'], ['VIDEO', 'Video'], ['QUIZ', 'Quiz'], ['DOCUMENT', 'Document']]
const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge-amber', PENDING_REVIEW: 'badge-blue', PUBLISHED: 'badge-green', ARCHIVED: 'badge-red',
}

function InlineEdit({ value, onSave, className = '' }: { value: string; onSave: (v: string) => void; className?: string }) {
  const [editing, setEditing] = useState(false)
  const [val, setVal] = useState(value)
  if (editing) return (
    <span className="inline-flex items-center gap-1">
      <input value={val} onChange={e => setVal(e.target.value)} className="border rounded px-1 py-0.5 text-sm" autoFocus onKeyDown={e => { if (e.key === 'Enter') { onSave(val); setEditing(false) } if (e.key === 'Escape') setEditing(false) }} />
      <button onClick={() => { onSave(val); setEditing(false) }}><Check size={12} className="text-green-600" /></button>
      <button onClick={() => setEditing(false)}><X size={12} className="text-red-500" /></button>
    </span>
  )
  return <span className={`cursor-pointer hover:underline ${className}`} onClick={() => setEditing(true)}>{value} <Edit2 size={10} className="inline opacity-50" /></span>
}

export default function CourseEditorPage() {
  const { id } = useParams()
  const router = useRouter()
  const [course, setCourse] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set())
  const [newModuleTitle, setNewModuleTitle] = useState('')
  const [addingModule, setAddingModule] = useState(false)
  const [addingLesson, setAddingLesson] = useState<string | null>(null) // moduleId
  const [newLesson, setNewLesson] = useState({ title: '', type: 'TEXT', content: '', videoUrl: '', isFree: false, durationMin: '' })
  const [editingLesson, setEditingLesson] = useState<any>(null)
  const [publishMsg, setPublishMsg] = useState('')

  async function load() {
    const res = await fetch(`/api/instructor/courses/${id}`)
    if (!res.ok) { router.push('/instructor'); return }
    const data = await res.json()
    setCourse(data)
    setExpandedModules(new Set(data.modules?.map((m: any) => m.id) ?? []))
    setLoading(false)
  }

  useEffect(() => { load() }, [id])

  async function addModule() {
    if (!newModuleTitle.trim()) return
    setSaving(true)
    await fetch(`/api/instructor/courses/${id}/modules`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title: newModuleTitle }) })
    setNewModuleTitle(''); setAddingModule(false)
    await load(); setSaving(false)
  }

  async function deleteModule(moduleId: string) {
    if (!confirm('Delete this module and all its lessons?')) return
    await fetch(`/api/instructor/modules/${moduleId}`, { method: 'DELETE' })
    await load()
  }

  async function addLesson(moduleId: string) {
    if (!newLesson.title.trim()) return
    setSaving(true)
    await fetch(`/api/instructor/modules/${moduleId}/lessons`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newLesson, durationMin: newLesson.durationMin ? parseInt(newLesson.durationMin) : null }),
    })
    setAddingLesson(null); setNewLesson({ title: '', type: 'TEXT', content: '', videoUrl: '', isFree: false, durationMin: '' })
    await load(); setSaving(false)
  }

  async function saveLesson() {
    if (!editingLesson) return; setSaving(true)
    await fetch(`/api/instructor/lessons/${editingLesson.id}`, {
      method: 'PUT', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...editingLesson, durationMin: editingLesson.durationMin ? parseInt(editingLesson.durationMin) : null }),
    })
    setEditingLesson(null); await load(); setSaving(false)
  }

  async function deleteLesson(lessonId: string) {
    if (!confirm('Delete this lesson?')) return
    await fetch(`/api/instructor/lessons/${lessonId}`, { method: 'DELETE' })
    await load()
  }

  async function renameModule(moduleId: string, title: string) {
    await fetch(`/api/instructor/modules/${moduleId}`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ title }) })
    await load()
  }

  async function publishCourse() {
    setSaving(true)
    const res = await fetch(`/api/instructor/courses/${id}/publish`, { method: 'POST' })
    if (res.ok) { const d = await res.json(); setPublishMsg(d.status === 'PUBLISHED' ? 'Course published!' : 'Submitted for review. Admin will approve shortly.') }
    await load(); setSaving(false)
  }

  if (loading) return <div className="p-8 text-center" style={{ color: 'var(--muted)' }}>Loading...</div>
  if (!course) return null

  return (
    <div className="p-8 max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div className="flex items-center gap-3">
          <Link href="/instructor" className="p-2 rounded-lg hover:bg-gray-100"><ArrowLeft size={18} style={{ color: 'var(--navy)' }} /></Link>
          <div>
            <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.5rem', color: 'var(--navy)' }} className="font-bold">{course.title}</h1>
            <span className={`badge ${STATUS_BADGE[course.status]}`} style={{ fontSize: '0.65rem' }}>{course.status}</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {course.status === 'PUBLISHED' && (
            <Link href={`/learning/${course.slug}`} className="btn-outline text-xs px-3 py-1.5">View Live →</Link>
          )}
          {(course.status === 'DRAFT' || course.status === 'PENDING_REVIEW') && (
            <button onClick={publishCourse} disabled={saving} className="btn-navy flex items-center gap-2 text-sm disabled:opacity-70">
              <Send size={14} /> {course.status === 'DRAFT' ? 'Submit for Review' : 'Resubmit'}
            </button>
          )}
        </div>
      </div>

      {publishMsg && (
        <div className="mb-4 px-4 py-3 rounded-xl text-sm font-medium flex items-center gap-2" style={{ background: '#d1fae5', color: '#065f46' }}>
          <Check size={16} /> {publishMsg}
        </div>
      )}

      {/* Curriculum builder */}
      <div className="card p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>Course Curriculum</h2>
          <button onClick={() => setAddingModule(true)} className="btn-outline flex items-center gap-2 text-xs px-3 py-1.5">
            <Plus size={13} /> Add Module
          </button>
        </div>

        {course.modules?.length === 0 && !addingModule && (
          <div className="text-center py-8" style={{ color: 'var(--muted)' }}>
            <p className="text-sm mb-3">No modules yet. Add your first module to get started.</p>
          </div>
        )}

        {/* Module list */}
        <div className="space-y-3">
          {course.modules?.map((mod: any, mi: number) => (
            <div key={mod.id} className="border rounded-xl overflow-hidden" style={{ borderColor: 'var(--border)' }}>
              <div className="flex items-center justify-between px-4 py-3 cursor-pointer" style={{ background: 'var(--bg)' }}
                onClick={() => setExpandedModules(p => { const s = new Set(p); s.has(mod.id) ? s.delete(mod.id) : s.add(mod.id); return s })}>
                <div className="flex items-center gap-3">
                  {expandedModules.has(mod.id) ? <ChevronDown size={14} style={{ color: 'var(--muted)' }} /> : <ChevronUp size={14} style={{ color: 'var(--muted)' }} />}
                  <span className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>
                    <InlineEdit value={mod.title} onSave={v => renameModule(mod.id, v)} />
                  </span>
                  <span className="text-xs" style={{ color: 'var(--muted)' }}>{mod.lessons.length} lessons</span>
                </div>
                <button onClick={e => { e.stopPropagation(); deleteModule(mod.id) }} className="p-1 rounded hover:bg-red-50 text-red-400 hover:text-red-600">
                  <Trash2 size={13} />
                </button>
              </div>

              {expandedModules.has(mod.id) && (
                <div className="px-4 pb-4">
                  {mod.lessons.map((lesson: any) => (
                    <div key={lesson.id}>
                      {editingLesson?.id === lesson.id ? (
                        <div className="border rounded-xl p-4 my-2 space-y-3" style={{ borderColor: 'var(--border)' }}>
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Title</label>
                              <input value={editingLesson.title} onChange={e => setEditingLesson((p: any) => ({ ...p, title: e.target.value }))} className="form-input text-sm" />
                            </div>
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Type</label>
                              <select value={editingLesson.type} onChange={e => setEditingLesson((p: any) => ({ ...p, type: e.target.value }))} className="form-input text-sm">
                                {LESSON_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                              </select>
                            </div>
                          </div>
                          {editingLesson.type === 'VIDEO' && (
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Video URL</label>
                              <input value={editingLesson.videoUrl || ''} onChange={e => setEditingLesson((p: any) => ({ ...p, videoUrl: e.target.value }))} className="form-input text-sm" placeholder="YouTube or direct video URL" />
                            </div>
                          )}
                          {(editingLesson.type === 'TEXT' || editingLesson.type === 'DOCUMENT') && (
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Content (HTML)</label>
                              <textarea value={editingLesson.content || ''} onChange={e => setEditingLesson((p: any) => ({ ...p, content: e.target.value }))} className="form-input text-sm" rows={6} placeholder="Lesson content..." />
                            </div>
                          )}
                          <div className="grid grid-cols-2 gap-3">
                            <div>
                              <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Duration (minutes)</label>
                              <input value={editingLesson.durationMin || ''} onChange={e => setEditingLesson((p: any) => ({ ...p, durationMin: e.target.value }))} type="number" min="1" className="form-input text-sm" />
                            </div>
                            <div className="flex items-end pb-1">
                              <label className="flex items-center gap-2 text-sm cursor-pointer">
                                <input type="checkbox" checked={editingLesson.isFree} onChange={e => setEditingLesson((p: any) => ({ ...p, isFree: e.target.checked }))} />
                                Free preview
                              </label>
                            </div>
                          </div>
                          <div className="flex gap-2">
                            <button onClick={saveLesson} disabled={saving} className="btn-navy text-xs px-3 py-1.5 flex items-center gap-1">
                              <Save size={12} /> Save
                            </button>
                            <button onClick={() => setEditingLesson(null)} className="btn-outline text-xs px-3 py-1.5">Cancel</button>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-3 py-2.5 border-b last:border-0 group" style={{ borderColor: 'var(--border)' }}>
                          <span className="text-xs px-1.5 py-0.5 rounded" style={{ background: 'var(--bg)', color: 'var(--muted)' }}>{lesson.type}</span>
                          <span className="text-sm flex-1" style={{ color: 'var(--text)' }}>{lesson.title}</span>
                          {lesson.durationMin && <span className="text-xs" style={{ color: 'var(--muted)' }}>{lesson.durationMin}m</span>}
                          {lesson.isFree && <span className="badge badge-green text-xs">Free</span>}
                          <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button onClick={() => setEditingLesson(lesson)} className="p-1 rounded hover:bg-blue-50 text-blue-500"><Edit2 size={12} /></button>
                            <button onClick={() => deleteLesson(lesson.id)} className="p-1 rounded hover:bg-red-50 text-red-400"><Trash2 size={12} /></button>
                          </div>
                        </div>
                      )}
                    </div>
                  ))}

                  {/* Add lesson form */}
                  {addingLesson === mod.id ? (
                    <div className="mt-3 border rounded-xl p-4 space-y-3" style={{ borderColor: 'var(--border)' }}>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Lesson Title *</label>
                          <input value={newLesson.title} onChange={e => setNewLesson(p => ({ ...p, title: e.target.value }))} className="form-input text-sm" placeholder="Lesson title" autoFocus />
                        </div>
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Type *</label>
                          <select value={newLesson.type} onChange={e => setNewLesson(p => ({ ...p, type: e.target.value }))} className="form-input text-sm">
                            {LESSON_TYPES.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                          </select>
                        </div>
                      </div>
                      {newLesson.type === 'VIDEO' && (
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Video URL</label>
                          <input value={newLesson.videoUrl} onChange={e => setNewLesson(p => ({ ...p, videoUrl: e.target.value }))} className="form-input text-sm" placeholder="YouTube or direct video URL" />
                        </div>
                      )}
                      {(newLesson.type === 'TEXT' || newLesson.type === 'DOCUMENT') && (
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Content (HTML allowed)</label>
                          <textarea value={newLesson.content} onChange={e => setNewLesson(p => ({ ...p, content: e.target.value }))} className="form-input text-sm" rows={4} placeholder="Lesson content..." />
                        </div>
                      )}
                      <div className="flex items-center gap-4">
                        <div>
                          <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Duration (min)</label>
                          <input value={newLesson.durationMin} onChange={e => setNewLesson(p => ({ ...p, durationMin: e.target.value }))} type="number" min="1" className="form-input text-sm w-24" />
                        </div>
                        <div className="flex items-end pb-1">
                          <label className="flex items-center gap-2 text-sm cursor-pointer">
                            <input type="checkbox" checked={newLesson.isFree} onChange={e => setNewLesson(p => ({ ...p, isFree: e.target.checked }))} />
                            Free preview
                          </label>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => addLesson(mod.id)} disabled={saving || !newLesson.title} className="btn-navy text-xs px-3 py-1.5 flex items-center gap-1 disabled:opacity-70">
                          <Plus size={12} /> Add Lesson
                        </button>
                        <button onClick={() => setAddingLesson(null)} className="btn-outline text-xs px-3 py-1.5">Cancel</button>
                      </div>
                    </div>
                  ) : (
                    <button onClick={() => setAddingLesson(mod.id)} className="mt-3 flex items-center gap-2 text-xs px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors" style={{ color: 'var(--muted)' }}>
                      <Plus size={12} /> Add Lesson
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}

          {/* Add module form */}
          {addingModule ? (
            <div className="border rounded-xl p-4 space-y-3" style={{ borderColor: 'var(--border)' }}>
              <label className="text-xs font-semibold text-gray-500 uppercase block mb-1">Module Title *</label>
              <input value={newModuleTitle} onChange={e => setNewModuleTitle(e.target.value)} className="form-input text-sm" placeholder="e.g. Introduction, Module 1: Basics..." autoFocus onKeyDown={e => e.key === 'Enter' && addModule()} />
              <div className="flex gap-2">
                <button onClick={addModule} disabled={saving || !newModuleTitle} className="btn-navy text-xs px-3 py-1.5 disabled:opacity-70">Add Module</button>
                <button onClick={() => setAddingModule(false)} className="btn-outline text-xs px-3 py-1.5">Cancel</button>
              </div>
            </div>
          ) : null}
        </div>
      </div>

      <style jsx global>{`
        .form-input { width:100%; padding:0.5rem 0.75rem; border:1.5px solid var(--border); border-radius:0.5rem; font-size:0.875rem; color:var(--text); background:white; outline:none; }
        .form-input:focus { border-color:var(--navy); }
      `}</style>
    </div>
  )
}
