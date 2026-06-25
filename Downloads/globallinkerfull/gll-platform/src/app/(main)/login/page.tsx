'use client'

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { signIn } from 'next-auth/react'
import Image from 'next/image'
import { Eye, EyeOff, Loader2 } from 'lucide-react'

export default function LoginPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [show, setShow] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const res = await signIn('credentials', { email, password, redirect: false })
    setLoading(false)
    if (res?.error) {
      setError('Invalid email or password.')
    } else {
      router.push('/dashboard')
      router.refresh()
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center px-4" style={{ background:'var(--bg)' }}>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block mb-6">
            <Image src="/gll-logo-on-light.png" alt="Global Linkers Ltd — Recruitment and HR Services" width={233} height={56} className="object-contain mx-auto" style={{ height: '56px', width: 'auto' }} />
          </Link>
          <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.75rem', color:'var(--text)' }}>Welcome back</h1>
          <p className="text-sm mt-1" style={{ color:'var(--muted)' }}>Sign in to your GLL account</p>
        </div>
        <div className="card p-8">
          {error && (
            <div className="mb-4 p-3 rounded-xl text-sm bg-red-50 text-red-600 border border-red-100">{error}</div>
          )}
          <form onSubmit={submit} className="space-y-5">
            <div>
              <label className="form-label">Email address</label>
              <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
                className="form-input" placeholder="you@example.com" />
            </div>
            <div>
              <div className="flex justify-between items-center mb-1.5">
                <label className="form-label mb-0">Password</label>
                <Link href="#" className="text-xs" style={{ color:'var(--navy)' }}>Forgot password?</Link>
              </div>
              <div className="relative">
                <input type={show?'text':'password'} required value={password} onChange={e => setPassword(e.target.value)}
                  className="form-input pr-10" placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢" />
                <button type="button" onClick={() => setShow(!show)}
                  className="absolute right-3 top-1/2 -translate-y-1/2" style={{ color:'var(--muted)' }}>
                  {show ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-navy w-full justify-center py-3">
              {loading ? <><Loader2 size={16} className="animate-spin" /> Signing in...</> : 'Sign In'}
            </button>
          </form>
          <p className="text-center text-sm mt-6" style={{ color:'var(--muted)' }}>
            Don&apos;t have an account?{' '}
            <Link href="/register" className="font-semibold hover:underline" style={{ color:'var(--navy)' }}>Create one</Link>
          </p>
          <div className="mt-4 pt-4 border-t text-center" style={{ borderColor:'var(--border)' }}>
            <p className="text-xs" style={{ color:'var(--muted)' }}>
              Admin? Use <code className="bg-gray-100 px-1 rounded">admin@globallinkers.com</code>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

