import { notFound } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { formatSalary, timeAgo } from '@/lib/utils'
import { MapPin, Clock, Briefcase, Users, Calendar, Eye, Star } from 'lucide-react'
import ApplyDialog from './ApplyDialog'
import CopyLinkButton from './CopyLinkButton'
import Link from 'next/link'
import JobCard from '@/components/JobCard'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const job = await prisma.jobListing.findUnique({ where: { slug } })
  if (!job) return {}
  return { title: `${job.title} at ${job.companyName} | GLL` }
}

const JOB_TYPE_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time', PART_TIME: 'Part-time', CONTRACT: 'Contract',
  REMOTE: 'Remote', HYBRID: 'Hybrid', INTERNSHIP: 'Internship',
}
const EXP_LABELS: Record<string, string> = {
  ENTRY: 'Entry Level', MID: 'Mid-Level', SENIOR: 'Senior', LEAD: 'Lead', EXECUTIVE: 'Executive',
}

export default async function JobDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const job = await prisma.jobListing.findUnique({
    where: { slug },
    include: { _count: { select: { applications: true } } },
  })
  if (!job) notFound()

  // Increment view count (fire and forget)
  prisma.jobListing.update({ where: { id: job.id }, data: { viewsCount: { increment: 1 } } }).catch(() => {})

  const session = await auth()
  let alreadyApplied = false
  if (session?.user) {
    const existing = await prisma.application.findUnique({
      where: { jobId_applicantId: { jobId: job.id, applicantId: session.user.id } },
      select: { id: true },
    })
    alreadyApplied = !!existing
  }

  const related = await prisma.jobListing.findMany({
    where: { industry: job.industry, isActive: true, id: { not: job.id } },
    take: 3,
  })

  const initials = job.companyName.split(' ').slice(0, 2).map(w => w[0]).join('')

  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen">
      {/* Header */}
      <div className="bg-white border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-start gap-5">
            {job.companyLogoUrl ? (
              <img src={job.companyLogoUrl} alt={job.companyName} className="w-16 h-16 rounded-xl object-cover flex-shrink-0" />
            ) : (
              <div className="w-16 h-16 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-white text-lg" style={{ background: 'var(--navy)' }}>
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.75rem', color: 'var(--navy)' }}>{job.title}</h1>
                  <p className="text-lg mt-1" style={{ color: 'var(--muted)' }}>{job.companyName}</p>
                </div>
                <div className="flex gap-2">
                  {job.isFeatured && <span className="badge badge-gold"><Star size={10} className="mr-1" />Featured</span>}
                  {job.isGllManaged && <span className="badge badge-navy">GLL Managed</span>}
                </div>
              </div>
              <div className="flex flex-wrap gap-4 mt-4 text-sm" style={{ color: 'var(--muted)' }}>
                <span className="flex items-center gap-1.5"><MapPin size={14} />{job.location}</span>
                <span className="flex items-center gap-1.5"><Briefcase size={14} />{JOB_TYPE_LABELS[job.jobType]}</span>
                <span className="flex items-center gap-1.5"><Users size={14} />{EXP_LABELS[job.experienceLevel]}</span>
                <span className="flex items-center gap-1.5"><Clock size={14} />Posted {timeAgo(job.createdAt)}</span>
                <span className="flex items-center gap-1.5"><Eye size={14} />{job.viewsCount} views</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Body */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-8 flex-col lg:flex-row">
          {/* Left: content */}
          <div className="flex-1 min-w-0">
            <div className="card p-8 mb-6">
              {/* Skills */}
              {job.skillsRequired.length > 0 && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Required Skills</h3>
                  <div className="flex flex-wrap gap-2">
                    {job.skillsRequired.map(s => <span key={s} className="badge badge-gold">{s}</span>)}
                  </div>
                </div>
              )}
              {/* Description */}
              <div className="mb-6">
                <h3 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Job Description</h3>
                <div className="prose prose-sm max-w-none" style={{ color: 'var(--text)' }}
                  dangerouslySetInnerHTML={{ __html: job.description }} />
              </div>
              {job.requirements && (
                <div className="mb-6">
                  <h3 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Requirements</h3>
                  <div className="prose prose-sm max-w-none" style={{ color: 'var(--text)' }}
                    dangerouslySetInnerHTML={{ __html: job.requirements }} />
                </div>
              )}
              {job.responsibilities && (
                <div>
                  <h3 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>Responsibilities</h3>
                  <div className="prose prose-sm max-w-none" style={{ color: 'var(--text)' }}
                    dangerouslySetInnerHTML={{ __html: job.responsibilities }} />
                </div>
              )}
            </div>
          </div>

          {/* Right: sticky card */}
          <aside className="w-full lg:w-80 flex-shrink-0">
            <div className="card p-6 sticky top-20">
              {job.salaryVisible && (
                <div className="mb-4 pb-4 border-b" style={{ borderColor: 'var(--border)' }}>
                  <p className="text-xs mb-1" style={{ color: 'var(--muted)' }}>Salary Range</p>
                  <p className="font-bold text-lg" style={{ color: 'var(--navy)' }}>
                    {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
                  </p>
                </div>
              )}
              <div className="space-y-3 mb-6">
                {[
                  ['Job Type', JOB_TYPE_LABELS[job.jobType]],
                  ['Level', EXP_LABELS[job.experienceLevel]],
                  ['Industry', job.industry],
                  ['Applications', String(job._count.applications)],
                  ...(job.deadline ? [['Deadline', new Date(job.deadline).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })]] : []),
                ].map(([k, v]) => (
                  <div key={k} className="flex justify-between text-sm">
                    <span style={{ color: 'var(--muted)' }}>{k}</span>
                    <span className="font-medium" style={{ color: 'var(--text)' }}>{v}</span>
                  </div>
                ))}
              </div>
              <ApplyDialog jobId={job.id} jobTitle={job.title} alreadyApplied={alreadyApplied} />
              <CopyLinkButton />
            </div>
          </aside>
        </div>

        {/* Related jobs */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.5rem', color: 'var(--navy)' }} className="mb-5">
              Similar Jobs in {job.industry}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {related.map(j => <JobCard key={j.id} job={j as any} />)}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
