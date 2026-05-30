import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, Users, Star, PlusCircle, TrendingUp } from 'lucide-react'

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge-amber', PENDING_REVIEW: 'badge-blue', PUBLISHED: 'badge-green', ARCHIVED: 'badge-red',
}

export default async function InstructorDashboard() {
  const session = await auth()
  const userId = (session!.user as any).id

  const courses = await prisma.course.findMany({
    where: { instructorId: userId },
    orderBy: { createdAt: 'desc' },
    include: { _count: { select: { enrollments: true } } },
  })

  const totalEnrollments = courses.reduce((s, c) => s + c._count.enrollments, 0)
  const publishedCount = courses.filter(c => c.status === 'PUBLISHED').length

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>Instructor Dashboard</h1>
        <Link href="/instructor/courses/new" className="btn-navy flex items-center gap-2">
          <PlusCircle size={16} /> New Course
        </Link>
      </div>

      <div className="grid grid-cols-3 gap-4 mb-10">
        {[
          { label: 'Total Courses', value: courses.length, icon: BookOpen, color: '#1C3A6E' },
          { label: 'Published', value: publishedCount, icon: TrendingUp, color: '#22c55e' },
          { label: 'Total Enrollments', value: totalEnrollments, icon: Users, color: '#F5A623' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card p-5">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center mb-3" style={{ background: `${color}15` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', fontWeight: 800, color: 'var(--navy)' }}>{value}</div>
            <div className="text-xs mt-1" style={{ color: 'var(--muted)' }}>{label}</div>
          </div>
        ))}
      </div>

      <div className="card p-6">
        <h2 className="font-semibold mb-5" style={{ color: 'var(--navy)' }}>Your Courses</h2>
        {courses.length === 0 ? (
          <div className="text-center py-10" style={{ color: 'var(--muted)' }}>
            <BookOpen size={36} className="mx-auto mb-3 opacity-30" />
            <p className="text-sm mb-4">You haven&apos;t created any courses yet.</p>
            <Link href="/instructor/courses/new" className="btn-navy text-sm px-5">Create Your First Course</Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr style={{ borderBottom: '2px solid var(--border)' }}>
                {['Title', 'Category', 'Status', 'Enrollments', 'Rating', 'Actions'].map(h => (
                  <th key={h} className="text-left pb-3 pr-4 font-semibold text-xs" style={{ color: 'var(--muted)' }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {courses.map(course => (
                <tr key={course.id} style={{ borderBottom: '1px solid var(--border)' }}>
                  <td className="py-3 pr-4 font-medium" style={{ color: 'var(--navy)' }}>{course.title}</td>
                  <td className="py-3 pr-4 text-xs" style={{ color: 'var(--muted)' }}>{course.category}</td>
                  <td className="py-3 pr-4">
                    <span className={`badge ${STATUS_BADGE[course.status]}`} style={{ fontSize: '0.65rem' }}>{course.status}</span>
                  </td>
                  <td className="py-3 pr-4 text-xs" style={{ color: 'var(--muted)' }}>{course._count.enrollments}</td>
                  <td className="py-3 pr-4 text-xs" style={{ color: 'var(--muted)' }}>
                    {course.avgRating ? `${course.avgRating.toFixed(1)} ⭐` : '—'}
                  </td>
                  <td className="py-3">
                    <Link href={`/instructor/courses/${course.id}`} className="text-xs" style={{ color: 'var(--navy)' }}>
                      Edit →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
