'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import Image from 'next/image'
import { Eye, EyeOff, Loader2, CheckCircle } from 'lucide-react'

export default function RegisterPage() {
  const router = useRouter()
  const [form, setForm] = useState({ name: '', email: '', password: '' })
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [done, setDone] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    })
    setLoading(false)
    if (res.ok) {
      setDone(true)
      setTimeout(() => router.push('/login'), 1800)
    } else {
      const d = await res.json()
      setError(d.error ?? 'Registration failed')
    }
  }

  if (done) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background:'var(--bg)' }}>
      <div className="text-center">
        <CheckCircle size={56} className="mx-auto mb-4" style={{ color:'var(--gold)' }} />
        <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.5rem', color:'var(--navy)' }}>Account Created!</h2>
        <p className="text-sm mt-2" style={{ color:'var(--muted)' }}>Redirecting to sign inâ€¦</p>
      </div>
    </div>
  )

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12" style={{ background:'var(--bg)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <Image src="/gll-logo-on-light.png" alt="Global Linkers Ltd — Recruitment and HR Services" width={233} height={56} className="object-contain mx-auto" style={{ height: '56px', width: 'auto' }} />
          </Link>
          <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.75rem', color:'var(--text)' }}>Create your account</h1>
          <p className="text-sm mt-1" style={{ color:'var(--muted)' }}>Join the GLL network today</p>
        </div>
        <div className="card p-8">
          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100">{error}</div>
          )}
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="form-label">Full Name</label>
              <input type="text" required minLength={2} value={form.name} onChange={e => setForm({...form, name: e.target.value})}
                className="form-input" placeholder="Adaeze Okafor" />
            </div>
            <div>
              <label className="form-label">Email address</label>
              <input type="email" required value={form.email} onChange={e => setForm({...form, email: e.target.value})}
                className="form-input" placeholder="you@example.com" />
            </div>
            <div>
              <label className="form-label">Password</label>
              <div className="relative">
                <input type={show?'text':'password'} required minLength={8} value={form.password} onChange={e => setForm({...form, password: e.target.value})}
                  className="form-input pr-10" placeholder="Min. 8 characters" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color:'var(--muted)' }}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-navy w-full justify-center py-3">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Creating accountâ€¦</> : 'Create Account'}
            </button>
          </form>
          <p className="text-center text-sm mt-6" style={{ color:'var(--muted)' }}>
            Already have an account?{' '}
            <Link href="/login" className="font-semibold hover:underline" style={{ color:'var(--navy)' }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}

