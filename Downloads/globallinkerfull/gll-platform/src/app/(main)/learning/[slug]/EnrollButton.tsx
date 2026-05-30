'use client'

import { useState } from 'react'
import { useSession } from 'next-auth/react'
import { useRouter } from 'next/navigation'

export default function EnrollButton({ courseSlug, isFree, price, currency }: {
  courseSlug: string; isFree: boolean; price: number; currency: string
}) {
  const { data: session } = useSession()
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function enroll() {
    if (!session) { router.push(`/login?next=/learning/${courseSlug}`); return }
    setLoading(true); setError('')
    const res = await fetch(`/api/courses/${courseSlug}/enroll`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) })
    if (res.status === 409) { router.push(`/learning/${courseSlug}/learn`); return }
    if (res.status === 402) {
      const data = await res.json()
      // TODO: integrate Paystack popup here
      setError(`This course costs ${data.currency} ${data.price.toLocaleString()}. Payment integration coming soon.`)
      setLoading(false); return
    }
    if (!res.ok) { const d = await res.json(); setError(d.error ?? 'Enrolment failed'); setLoading(false); return }
    router.push(`/learning/${courseSlug}/learn`)
  }

  return (
    <div>
      <button onClick={enroll} disabled={loading} className="btn-gold w-full justify-center text-center py-3 font-bold disabled:opacity-70">
        {loading ? 'Enrolling...' : isFree ? 'Enrol for Free' : `Enrol — ₦${price.toLocaleString()}`}
      </button>
      {error && <p className="text-xs text-red-500 mt-2 text-center">{error}</p>}
    </div>
  )
}
