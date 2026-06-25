'use client'

import { useState, useRef } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { X, CheckCircle, Loader2, Paperclip, FileText } from 'lucide-react'

export default function ApplyDialog({ jobId, jobTitle, alreadyApplied = false }: {
  jobId: string
  jobTitle: string
  alreadyApplied?: boolean
}) {
  const { data: session } = useSession()
  const [open, setOpen] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [cvFile, setCvFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  async function apply() {
    setLoading(true)
    setError('')
    try {
      let cvUrl: string | undefined
      if (cvFile) {
        const form = new FormData()
        form.append('file', cvFile)
        const up = await fetch('/api/applications/upload', { method: 'POST', body: form })
        if (!up.ok) {
          const d = await up.json()
          throw new Error(d.error ?? 'CV upload failed')
        }
        cvUrl = (await up.json()).url
      }
      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ jobId, coverLetter, cvUrl }),
      })
      if (res.ok) setDone(true)
      else {
        const d = await res.json()
        throw new Error(d.error ?? 'Application failed')
      }
    } catch (e: any) {
      setError(e.message)
    }
    setLoading(false)
  }

  if (!session) return (
    <Link href="/login" className="btn-gold w-full justify-center py-3 text-sm">
      Sign In to Apply
    </Link>
  )

  if (alreadyApplied && !open) return (
    <Link href="/dashboard/applications" className="btn-outline w-full justify-center py-3 text-sm flex items-center gap-2">
      <CheckCircle size={15} /> Applied — Track Status
    </Link>
  )

  return (
    <>
      <button onClick={() => setOpen(true)} className="btn-gold w-full justify-center py-3 text-sm">
        Apply Now
      </button>

      {open && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white rounded-2xl p-6 w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-start mb-5">
              <div>
                <h2 className="font-semibold" style={{ color: 'var(--navy)' }}>Apply for Position</h2>
                <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>{jobTitle}</p>
              </div>
              <button onClick={() => setOpen(false)} style={{ color: 'var(--muted)' }}><X size={20} /></button>
            </div>

            {done ? (
              <div className="text-center py-8">
                <CheckCircle size={48} className="mx-auto mb-3" style={{ color: 'var(--gold)' }} />
                <h3 className="font-semibold text-lg" style={{ color: 'var(--navy)' }}>Application Submitted!</h3>
                <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>Check your email for confirmation.</p>
                <Link href="/dashboard/applications" className="btn-navy mt-4 text-sm px-6 inline-block">Track Application</Link>
              </div>
            ) : (
              <div className="space-y-4">
                {error && <div className="p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100">{error}</div>}
                <div>
                  <label className="form-label">CV / Resume (Optional)</label>
                  <input ref={fileInput} type="file" className="hidden"
                    accept=".pdf,.doc,.docx,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                    onChange={e => {
                      const f = e.target.files?.[0] ?? null
                      if (f && f.size > 5 * 1024 * 1024) { setError('CV must be 5MB or smaller'); return }
                      setError('')
                      setCvFile(f)
                    }} />
                  {cvFile ? (
                    <div className="flex items-center gap-2 p-3 rounded-xl border text-sm" style={{ borderColor: 'var(--border)' }}>
                      <FileText size={16} style={{ color: 'var(--navy)' }} />
                      <span className="flex-1 truncate">{cvFile.name}</span>
                      <button onClick={() => { setCvFile(null); if (fileInput.current) fileInput.current.value = '' }}
                        style={{ color: 'var(--muted)' }}><X size={15} /></button>
                    </div>
                  ) : (
                    <button onClick={() => fileInput.current?.click()}
                      className="w-full flex items-center justify-center gap-2 p-3 rounded-xl border-2 border-dashed text-sm transition-colors hover:border-gray-400"
                      style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
                      <Paperclip size={15} /> Attach PDF or Word document (max 5MB)
                    </button>
                  )}
                </div>
                <div>
                  <label className="form-label">Cover Letter (Optional)</label>
                  <textarea value={coverLetter} onChange={e => setCoverLetter(e.target.value)}
                    rows={5} className="form-input resize-none"
                    placeholder="Tell the employer why you're a great fit for this role…" />
                </div>
                <div className="flex gap-3">
                  <button onClick={() => setOpen(false)} className="btn-outline flex-1 justify-center text-sm py-2.5">Cancel</button>
                  <button onClick={apply} disabled={loading} className="btn-gold flex-1 justify-center text-sm py-2.5">
                    {loading ? <><Loader2 size={14} className="animate-spin" /> Applying…</> : 'Submit Application'}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  )
}
