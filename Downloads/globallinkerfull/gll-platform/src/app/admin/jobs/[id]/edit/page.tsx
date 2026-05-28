import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import JobForm from '../../JobForm'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'

export default async function EditJobPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const job = await prisma.jobListing.findUnique({ where: { id } })
  if (!job) notFound()

  return (
    <div className="p-8 max-w-4xl">
      <Link href="/admin/jobs" className="flex items-center gap-1 text-sm mb-6 hover:underline" style={{ color: 'var(--muted)' }}>
        <ChevronLeft size={14} /> Back to Jobs
      </Link>
      <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--navy)' }} className="mb-2">
        Edit Job
      </h1>
      <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>{job.title} · {job.companyName}</p>
      <JobForm initial={job} jobId={job.id} />
    </div>
  )
}
