import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { Briefcase, BookmarkCheck, User, ArrowRight } from 'lucide-react'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default async function DashboardPage() {
  const session = await auth()
  if (!session?.user) redirect('/login')

  const [applications, savedJobs] = await Promise.all([
    prisma.application.findMany({
      where: { applicantId: session.user.id },
      include: { job: { select: { title:true, companyName:true, location:true } } },
      orderBy: { appliedAt: 'desc' },
      take: 5,
    }),
    prisma.savedJob.findMany({
      where: { userId: session.user.id },
      include: { job: { select: { title:true, companyName:true, slug:true } } },
      orderBy: { savedAt: 'desc' },
      take: 5,
    }),
  ])

  const STATUS_COLORS: Record<string, string> = {
    SUBMITTED: 'badge-blue', REVIEWING: 'badge-amber', SHORTLISTED: 'badge-purple',
    INTERVIEW: 'badge-gold', OFFERED: 'badge-green', HIRED: 'badge-green', REJECTED: 'badge-red',
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1" style={{ background:'var(--bg)' }}>
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
          <div className="mb-8">
            <h1 style={{ fontFamily:'Playfair Display, serif', fontSize:'2rem', color:'var(--navy)' }}>
              Welcome, {session.user.name?.split(' ')[0]}
            </h1>
            <p className="text-sm mt-1" style={{ color:'var(--muted)' }}>Here&apos;s your activity dashboard</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
            {[
              [Briefcase, String(applications.length), 'Applications', '/dashboard/applications'],
              [BookmarkCheck, String(savedJobs.length), 'Saved Jobs', '/jobs'],
              [User, 'Complete', 'Your Profile', '/dashboard'],
            ].map(([Icon, val, label, href]: any) => (
              <Link key={label} href={href} className="card card-lift p-6 flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center" style={{ background:'var(--gold-pale)' }}>
                  <Icon size={22} style={{ color:'var(--navy)' }} />
                </div>
                <div>
                  <div style={{ fontFamily:'Playfair Display, serif', fontSize:'1.5rem', color:'var(--navy)', fontWeight:700 }}>{val}</div>
                  <div className="text-sm" style={{ color:'var(--muted)' }}>{label}</div>
                </div>
              </Link>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Applications */}
            <div className="card p-6">
              <div className="flex justify-between items-center mb-5">
                <h2 className="font-semibold" style={{ color:'var(--navy)' }}>Recent Applications</h2>
                <Link href="/jobs" className="text-xs flex items-center gap-1" style={{ color:'var(--gold)' }}>
                  Browse jobs <ArrowRight size={12} />
                </Link>
              </div>
              {applications.length === 0 ? (
                <div className="text-center py-8" style={{ color:'var(--muted)' }}>
                  <Briefcase size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No applications yet.</p>
                  <Link href="/jobs" className="btn-navy text-xs px-4 py-2 mt-3 inline-flex">Browse Jobs</Link>
                </div>
              ) : (
                <div className="space-y-3">
                  {applications.map(app => (
                    <div key={app.id} className="flex items-center justify-between py-2.5 border-b last:border-0" style={{ borderColor:'var(--border)' }}>
                      <div>
                        <p className="text-sm font-medium" style={{ color:'var(--text)' }}>{app.job.title}</p>
                        <p className="text-xs mt-0.5" style={{ color:'var(--muted)' }}>{app.job.companyName}</p>
                      </div>
                      <span className={`badge ${STATUS_COLORS[app.status] ?? 'badge-blue'}`} style={{ fontSize:'0.65rem' }}>
                        {app.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Saved Jobs */}
            <div className="card p-6">
              <h2 className="font-semibold mb-5" style={{ color:'var(--navy)' }}>Saved Jobs</h2>
              {savedJobs.length === 0 ? (
                <div className="text-center py-8" style={{ color:'var(--muted)' }}>
                  <BookmarkCheck size={32} className="mx-auto mb-3 opacity-30" />
                  <p className="text-sm">No saved jobs yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {savedJobs.map(sj => (
                    <Link key={sj.jobId} href={`/jobs/${sj.job.slug}`}
                      className="flex items-center justify-between py-2.5 border-b last:border-0 hover:opacity-80 transition-opacity" style={{ borderColor:'var(--border)' }}>
                      <div>
                        <p className="text-sm font-medium" style={{ color:'var(--text)' }}>{sj.job.title}</p>
                        <p className="text-xs mt-0.5" style={{ color:'var(--muted)' }}>{sj.job.companyName}</p>
                      </div>
                      <ArrowRight size={14} style={{ color:'var(--muted)' }} />
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
