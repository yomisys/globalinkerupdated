import Link from 'next/link'
import { MapPin, Clock, Briefcase, Star } from 'lucide-react'
import { formatSalary, timeAgo } from '@/lib/utils'

interface Job {
  id: string
  slug: string
  title: string
  companyName: string
  companyLogoUrl?: string | null
  location: string
  jobType: string
  experienceLevel: string
  industry: string
  salaryMin?: number | null
  salaryMax?: number | null
  salaryCurrency: string
  salaryVisible: boolean
  isFeatured: boolean
  isGllManaged: boolean
  skillsRequired: string[]
  createdAt: string | Date
}

const JOB_TYPE_LABELS: Record<string, string> = {
  FULL_TIME: 'Full-time', PART_TIME: 'Part-time', CONTRACT: 'Contract',
  REMOTE: 'Remote', HYBRID: 'Hybrid', INTERNSHIP: 'Internship',
}
const EXP_LABELS: Record<string, string> = {
  ENTRY: 'Entry', MID: 'Mid-Level', SENIOR: 'Senior', LEAD: 'Lead', EXECUTIVE: 'Executive',
}

export default function JobCard({ job }: { job: Job }) {
  const initials = job.companyName.split(' ').slice(0,2).map(w => w[0]).join('')
  return (
    <Link href={`/jobs/${job.slug}`} className="card card-lift block p-5 group">
      <div className="flex items-start gap-3 mb-4">
        {job.companyLogoUrl ? (
          <img src={job.companyLogoUrl} alt={job.companyName} className="w-11 h-11 rounded-lg object-cover flex-shrink-0" />
        ) : (
          <div className="w-11 h-11 rounded-lg flex items-center justify-center flex-shrink-0 text-sm font-bold text-white" style={{ background: 'var(--navy)' }}>
            {initials}
          </div>
        )}
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-sm leading-tight group-hover:text-[--navy] transition-colors line-clamp-2">{job.title}</h3>
            {job.isFeatured && <Star size={14} className="flex-shrink-0 mt-0.5 fill-[--gold] text-[--gold]" />}
          </div>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{job.companyName}</p>
        </div>
      </div>
      <div className="space-y-1.5 mb-4">
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
          <MapPin size={12} /><span>{job.location}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
          <Briefcase size={12} /><span>{JOB_TYPE_LABELS[job.jobType]} · {EXP_LABELS[job.experienceLevel]}</span>
        </div>
        <div className="flex items-center gap-1.5 text-xs" style={{ color: 'var(--muted)' }}>
          <Clock size={12} /><span>{timeAgo(job.createdAt)}</span>
        </div>
      </div>
      <div className="flex items-center justify-between">
        <div className="flex gap-1.5 flex-wrap">
          <span className="badge badge-navy" style={{ fontSize: '0.65rem' }}>{JOB_TYPE_LABELS[job.jobType]}</span>
          {job.isGllManaged && <span className="badge badge-gold" style={{ fontSize: '0.65rem' }}>GLL Managed</span>}
        </div>
        {job.salaryVisible && (
          <span className="text-xs font-semibold" style={{ color: 'var(--navy)' }}>
            {formatSalary(job.salaryMin, job.salaryMax, job.salaryCurrency)}
          </span>
        )}
      </div>
    </Link>
  )
}
