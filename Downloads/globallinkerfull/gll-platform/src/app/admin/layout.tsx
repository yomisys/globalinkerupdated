import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, Users, Briefcase, MessageSquare, LogOut, ClipboardList, Inbox, BookOpen, UserCog } from 'lucide-react'
import Image from 'next/image'
import { prisma } from '@/lib/prisma'

const NAV_BASE = [
  ['/admin', LayoutDashboard, 'Overview'],
  ['/admin/talent-pool', Users, 'Talent Pool'],
  ['/admin/jobs', Briefcase, 'Jobs'],
  ['/admin/job-submissions', Inbox, 'Job Submissions'],
  ['/admin/applications', ClipboardList, 'Applications'],
  ['/admin/inquiries', MessageSquare, 'B2B Inquiries'],
  ['/admin/learning', BookOpen, 'LMS'],
  ['/admin/users', UserCog, 'Users'],
]

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN') redirect('/')

  const [pendingSubmissions, pendingCourses] = await Promise.all([
    prisma.jobListing.count({ where: { submissionStatus: 'PENDING' } }),
    prisma.course.count({ where: { status: 'PENDING_REVIEW' } }),
  ])

  return (
    <div className="flex h-screen overflow-hidden" style={{ background:'var(--bg)' }}>
      {/* Sidebar */}
      <aside className="w-60 flex-shrink-0 flex flex-col" style={{ background:'var(--navy)' }}>
        <div className="p-5 border-b" style={{ borderColor:'rgba(255,255,255,0.1)' }}>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/gll-icon-on-navy.png" alt="GLL" width={36} height={36} className="object-contain" style={{ width: '36px', height: '36px' }} />
            <span style={{ color:'var(--gold)', fontFamily:'Nunito, sans-serif', fontWeight:700, fontSize:'0.95rem' }}>GLL Admin</span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV_BASE.map(([href, Icon, label]: any) => (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-white/70 hover:text-white hover:bg-white/10">
              <Icon size={16} />
              <span className="flex-1">{label}</span>
              {href === '/admin/job-submissions' && pendingSubmissions > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-xs font-bold" style={{ background: '#F5A623', color: 'white' }}>
                  {pendingSubmissions}
                </span>
              )}
              {href === '/admin/learning' && pendingCourses > 0 && (
                <span className="px-1.5 py-0.5 rounded-full text-xs font-bold" style={{ background: '#F5A623', color: 'white' }}>
                  {pendingCourses}
                </span>
              )}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t" style={{ borderColor:'rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
              {session?.user?.name?.split(' ').map(w=>w[0]).join('').slice(0,2)}
            </div>
            <div>
              <p className="text-xs font-medium text-white">{session?.user?.name}</p>
              <p className="text-xs text-white/50">Administrator</p>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white transition-colors">
            <LogOut size={14} /> Sign out
          </Link>
        </div>
      </aside>
      {/* Main */}
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}

