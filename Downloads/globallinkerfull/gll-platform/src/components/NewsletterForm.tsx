'use client'

import { useState } from 'react'

export default function NewsletterForm() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState<'idle'|'loading'|'ok'|'error'>('idle')

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setStatus('loading')
    try {
      const r = await fetch('/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      setStatus(r.ok ? 'ok' : 'error')
    } catch { setStatus('error') }
  }

  if (status === 'ok') return (
    <p className="mt-6 text-white font-semibold">Thanks for subscribing!</p>
  )
  return (
    <form onSubmit={submit} className="flex gap-3 mt-6 max-w-md mx-auto">
      <input
        type="email" required value={email} onChange={e => setEmail(e.target.value)}
        placeholder="your@email.com" className="form-input flex-1"
      />
      <button type="submit" className="btn-gold px-6" disabled={status==='loading'}>
        {status==='loading' ? '...' : 'Subscribe'}
      </button>
    </form>
  )
}
