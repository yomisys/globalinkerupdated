import { prisma } from '@/lib/prisma'
import { Users, Briefcase, MessageSquare, UserCheck, TrendingUp, Clock, BookOpen, GraduationCap } from 'lucide-react'
import Link from 'next/link'

export default async function AdminOverviewPage() {
  const [totalTalent, totalJobs, totalInquiries, totalUsers, totalApps, totalCourses, pendingCourses, totalEnrollments] = await Promise.all([
    prisma.talentPool.count(),
    prisma.jobListing.count({ where: { isActive: true } }),
    prisma.b2BInquiry.count(),
    prisma.user.count(),
    prisma.application.count(),
    prisma.course.count({ where: { status: 'PUBLISHED' } }),
    prisma.course.count({ where: { status: 'PENDING_REVIEW' } }),
    prisma.enrollment.count(),
  ])

  const recentTalent = await prisma.talentPool.findMany({
    orderBy: { createdAt: 'desc' }, take: 5,
    select: { fullName: true, industry: true, jobFunction: true, createdAt: true, status: true },
  })

  const stats = [
    { label: 'Talent Pool', value: totalTalent, icon: Users, color: '#1C3A6E', href: '/admin/talent-pool' },
    { label: 'Active Jobs', value: totalJobs, icon: Briefcase, color: '#F5A623', href: '/admin/jobs' },
    { label: 'B2B Inquiries', value: totalInquiries, icon: MessageSquare, color: '#10b981', href: '/admin/inquiries' },
    { label: 'Registered Users', value: totalUsers, icon: UserCheck, color: '#8b5cf6', href: '/admin/users' },
    { label: 'Applications', value: totalApps, icon: TrendingUp, color: '#ef4444', href: '/admin/applications' },
    { label: 'Published Courses', value: totalCourses, icon: BookOpen, color: '#0891b2', href: '/admin/learning' },
    { label: 'Enrollments', value: totalEnrollments, icon: GraduationCap, color: '#059669', href: '/admin/learning' },
  ]

  return (
    <div className="p-8">
      <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }} className="mb-8">Dashboard Overview</h1>

      {pendingCourses > 0 && (
        <Link href="/admin/learning?status=PENDING_REVIEW"
          className="flex items-center gap-3 px-4 py-3 rounded-xl mb-6 text-sm font-medium"
          style={{ background: '#fef3c7', color: '#92400e', border: '1px solid #fcd34d' }}>
          <Clock size={16} />
          {pendingCourses} course{pendingCourses > 1 ? 's' : ''} pending review — click to approve
        </Link>
      )}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, color, href }) => (
          <Link key={label} href={href} className="card card-lift p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'var(--navy)' }}>{value}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{label}</div>
          </Link>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-5 flex items-center gap-2" style={{ color: 'var(--navy)' }}>
          <Clock size={16} /> Recent Talent Pool Entries
        </h2>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)' }}>
              {['Name', 'Industry', 'Function', 'Status', 'Joined'].map(h => (
                <th key={h} className="text-left pb-3 pr-4 font-semibold" style={{ color: 'var(--muted)', fontSize: '0.75rem' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {recentTalent.map((e, i) => (
              <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                <td className="py-3 pr-4 font-medium">{e.fullName}</td>
                <td className="py-3 pr-4" style={{ color: 'var(--muted)' }}>{e.industry}</td>
                <td className="py-3 pr-4" style={{ color: 'var(--muted)' }}>{e.jobFunction}</td>
                <td className="py-3 pr-4">
                  <span className={`badge ${e.status === 'ACTIVE' ? 'badge-green' : e.status === 'CONTACTED' ? 'badge-amber' : 'badge-blue'}`} style={{ fontSize: '0.65rem' }}>
                    {e.status}
                  </span>
                </td>
                <td className="py-3" style={{ color: 'var(--muted)' }}>
                  {new Date(e.createdAt).toLocaleDateString('en-NG', { day: 'numeric', month: 'short' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {recentTalent.length === 0 && (
          <p className="text-center py-8 text-sm" style={{ color: 'var(--muted)' }}>No talent pool entries yet.</p>
        )}
      </div>
    </div>
  )
}
