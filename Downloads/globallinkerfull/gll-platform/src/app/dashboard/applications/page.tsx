import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Briefcase, ArrowLeft, ExternalLink, Clock } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

const STATUS_COLORS: Record<string, string> = {
  SUBMITTED: 'badge-blue', REVIEWING: 'badge-amber', SHORTLISTED: 'badge-purple',
  INTERVIEW: 'badge-gold', OFFERED: 'badge-green', HIRED: 'badge-green', REJECTED: 'badge-red',
}

const STATUS_DESCRIPTIONS: Record<string, string> = {
  SUBMITTED: 'Your application has been received',
  REVIEWING: 'The recruiter is reviewing your application',
  SHORTLISTED: 'You have been shortlisted for this role',
  INTERVIEW: 'You have been invited for an interview',
  OFFERED: 'Congratulations! You have received an offer',
  HIRED: 'Congratulations! You have been hired',
  REJECTED: 'This application was not successful',
}

function timeAgo(date: Date) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (s < 3600) return `${Math.floor(s / 60)}m ago`
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`
  if (s < 604800) return `${Math.floor(s / 86400)}d ago`
  return new Date(date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

export default async function ApplicationsPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const applications = await prisma.application.findMany({
    where: { applicantId: session.user.id },
    include: {
      job: {
        select: {
          id: true, title: true, companyName: true, location: true,
          jobType: true, experienceLevel: true, slug: true,
          salaryMin: true, salaryMax: true, salaryCurrency: true, salaryVisible: true,
        },
      },
    },
    orderBy: { appliedAt: 'desc' },
  })

  const counts = applications.reduce((acc, app) => {
    acc[app.status] = (acc[app.status] ?? 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1" style={{ background: 'var(--bg)' }}>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <Link href="/dashboard" className="flex items-center gap-1 text-sm mb-6 hover:underline" style={{ color: 'var(--muted)' }}>
            <ArrowLeft size={14} /> Back to Dashboard
          </Link>

          <div className="flex items-center justify-between mb-8">
            <div>
              <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '2rem', color: 'var(--navy)' }}>
                My Applications
              </h1>
              <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                {applications.length} total application{applications.length !== 1 ? 's' : ''}
              </p>
            </div>
            <Link href="/jobs" className="btn-gold flex items-center gap-2 text-sm px-5 py-2.5">
              <Briefcase size={15} /> Browse Jobs
            </Link>
          </div>

          {/* Status summary */}
          {applications.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
              {[
                { label: 'Active', statuses: ['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW'], color: 'var(--navy)' },
                { label: 'Offers', statuses: ['OFFERED', 'HIRED'], color: '#10b981' },
                { label: 'Rejected', statuses: ['REJECTED'], color: '#ef4444' },
                { label: 'Interviews', statuses: ['INTERVIEW'], color: '#F5A623' },
              ].map(({ label, statuses, color }) => {
                const count = statuses.reduce((s, st) => s + (counts[st] ?? 0), 0)
                return (
                  <div key={label} className="card p-4 text-center">
                    <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.75rem', fontWeight: 700, color }}>{count}</p>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{label}</p>
                  </div>
                )
              })}
            </div>
          )}

          {/* Application list */}
          {applications.length === 0 ? (
            <div className="card p-16 text-center">
              <Briefcase size={48} className="mx-auto mb-4 opacity-20" />
              <p className="font-semibold mb-1" style={{ color: 'var(--navy)' }}>No applications yet</p>
              <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>Start applying to jobs to track your progress here</p>
              <Link href="/jobs" className="btn-navy px-6 py-2.5 text-sm">Browse Open Roles</Link>
            </div>
          ) : (
            <div className="space-y-4">
              {applications.map(app => (
                <div key={app.id} className="card p-5">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start gap-3">
                        <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 font-bold text-white text-sm"
                          style={{ background: 'var(--navy)' }}>
                          {app.job.companyName.split(' ').slice(0, 2).map(w => w[0]).join('')}
                        </div>
                        <div className="min-w-0">
                          <Link href={`/jobs/${app.job.slug}`}
                            className="font-semibold hover:underline flex items-center gap-1" style={{ color: 'var(--navy)' }}>
                            {app.job.title} <ExternalLink size={13} className="opacity-50" />
                          </Link>
                          <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
                            {app.job.companyName} · {app.job.location}
                          </p>
                          <div className="flex flex-wrap gap-3 mt-1 text-xs" style={{ color: 'var(--muted)' }}>
                            <span>{app.job.jobType?.replace('_', '-')}</span>
                            <span>{app.job.experienceLevel}</span>
                            {app.job.salaryVisible && app.job.salaryMin && (
                              <span>₦{app.job.salaryMin.toLocaleString()} – ₦{(app.job.salaryMax ?? 0).toLocaleString()}/mo</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-end gap-2 flex-shrink-0">
                      <span className={`badge ${STATUS_COLORS[app.status] ?? 'badge-blue'}`} style={{ fontSize: '0.7rem' }}>
                        {app.status}
                      </span>
                      <span className="flex items-center gap-1 text-xs" style={{ color: 'var(--muted)' }}>
                        <Clock size={11} /> {timeAgo(app.appliedAt)}
                      </span>
                    </div>
                  </div>

                  {/* Status description */}
                  <div className="mt-3 pt-3 border-t flex items-center gap-2" style={{ borderColor: 'var(--border)' }}>
                    <div className="w-2 h-2 rounded-full flex-shrink-0"
                      style={{ background: STATUS_COLORS[app.status]?.includes('green') ? '#10b981' : STATUS_COLORS[app.status]?.includes('red') ? '#ef4444' : STATUS_COLORS[app.status]?.includes('gold') ? '#F5A623' : 'var(--navy)' }} />
                    <p className="text-xs" style={{ color: 'var(--muted)' }}>
                      {STATUS_DESCRIPTIONS[app.status]}
                    </p>
                    {app.notes && (
                      <p className="text-xs ml-auto italic" style={{ color: 'var(--muted)' }}>
                        Note: {app.notes}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}
