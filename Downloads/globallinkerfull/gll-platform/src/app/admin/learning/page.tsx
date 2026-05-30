import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, Users, TrendingUp, Clock } from 'lucide-react'

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge-amber', PENDING_REVIEW: 'badge-blue', PUBLISHED: 'badge-green', ARCHIVED: 'badge-red',
}

export default async function AdminLearningPage() {
  const [totalCourses, published, pending, totalEnrollments] = await Promise.all([
    prisma.course.count(),
    prisma.course.count({ where: { status: 'PUBLISHED' } }),
    prisma.course.count({ where: { status: 'PENDING_REVIEW' } }),
    prisma.enrollment.count(),
  ])

  const courses = await prisma.course.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: {
      instructor: { select: { name: true, email: true } },
      _count: { select: { enrollments: true } },
    },
  })

  const stats = [
    { label: 'Total Courses', value: totalCourses, icon: BookOpen, color: '#1C3A6E' },
    { label: 'Published', value: published, icon: TrendingUp, color: '#22c55e' },
    { label: 'Pending Review', value: pending, icon: Clock, color: '#F5A623' },
    { label: 'Total Enrollments', value: totalEnrollments, icon: Users, color: '#8b5cf6' },
  ]

  return (
    <div className="p-8">
      <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }} className="mb-8">LMS Management</h1>

      <div className="grid grid-cols-4 gap-4 mb-10">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'var(--navy)' }}>{value}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      {pending > 0 && (
        <div className="card p-4 mb-6 flex items-center gap-3" style={{ background: '#fef3c7', border: '1px solid #fcd34d' }}>
          <Clock size={16} style={{ color: '#92400e' }} />
          <p className="text-sm font-medium" style={{ color: '#92400e' }}>
            {pending} course{pending > 1 ? 's' : ''} waiting for approval
          </p>
        </div>
      )}

      <div className="card p-6">
        <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>All Courses</h2>
        <table className="w-full text-sm">
          <thead>
            <tr style={{ borderBottom: '2px solid var(--border)' }}>
              {['Title', 'Instructor', 'Category', 'Status', 'Enrollments', 'Price', 'Actions'].map(h => (
                <th key={h} className="text-left pb-3 pr-3 font-semibold text-xs" style={{ color: 'var(--muted)' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {courses.map(course => (
              <tr key={course.id} style={{ borderBottom: '1px solid var(--border)' }}>
                <td className="py-3 pr-3 font-medium" style={{ color: 'var(--navy)', maxWidth: '200px' }}>
                  <span className="line-clamp-1">{course.title}</span>
                </td>
                <td className="py-3 pr-3 text-xs" style={{ color: 'var(--muted)' }}>{course.instructor.name}</td>
                <td className="py-3 pr-3 text-xs" style={{ color: 'var(--muted)' }}>{course.category}</td>
                <td className="py-3 pr-3">
                  <span className={`badge ${STATUS_BADGE[course.status]}`} style={{ fontSize: '0.6rem' }}>{course.status}</span>
                </td>
                <td className="py-3 pr-3 text-xs" style={{ color: 'var(--muted)' }}>{course._count.enrollments}</td>
                <td className="py-3 pr-3 text-xs" style={{ color: 'var(--muted)' }}>
                  {course.isFree ? <span className="text-green-600 font-semibold">Free</span> : `₦${course.price.toLocaleString()}`}
                </td>
                <td className="py-3">
                  <Link href={`/admin/learning/${course.id}`} className="text-xs font-semibold" style={{ color: 'var(--navy)' }}>Review →</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {courses.length === 0 && (
          <p className="text-center py-8 text-sm" style={{ color: 'var(--muted)' }}>No courses yet.</p>
        )}
      </div>
    </div>
  )
}
