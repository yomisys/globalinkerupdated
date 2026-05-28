import JobForm from '../JobForm'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default function NewJobPage() {
  return (
    <div className="p-8 max-w-4xl">
      <Link href="/admin/jobs" className="flex items-center gap-1 text-sm mb-6 hover:underline" style={{ color: 'var(--muted)' }}>
        <ChevronLeft size={14} /> Back to Jobs
      </Link>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--navy)' }} className="mb-8">
        Add New Job
      </h1>
      <JobForm />
    </div>
  )
}
