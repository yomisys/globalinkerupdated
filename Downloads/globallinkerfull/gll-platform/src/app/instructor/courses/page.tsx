import { auth } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, PlusCircle } from 'lucide-react'

const STATUS_BADGE: Record<string, string> = {
  DRAFT: 'badge-amber', PENDING_REVIEW: 'badge-blue', PUBLISHED: 'badge-green', ARCHIVED: 'badge-red',
}

export default async function InstructorCoursesPage() {
  const session = await auth()
  const userId = (session!.user as any).id

  const courses = await prisma.course.findMany({
    where: { instructorId: userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { enrollments: true } },
      modules: { include: { _count: { select: { lessons: true } } } },
    },
  })

  const lessonCount = (c: any) => c.modules.reduce((s: number, m: any) => s + m._count.lessons, 0)

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-8">
        <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)' }}>My Courses</h1>
        <Link href="/instructor/courses/new" className="btn-navy flex items-center gap-2">
          <PlusCircle size={16} /> New Course
        </Link>
      </div>

      {courses.length === 0 ? (
        <div className="card p-12 text-center">
          <BookOpen size={40} className="mx-auto mb-4 opacity-30" style={{ color: 'var(--navy)' }} />
          <h2 className="font-semibold mb-2" style={{ color: 'var(--navy)' }}>No courses yet</h2>
          <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>Start building your first course.</p>
          <Link href="/instructor/courses/new" className="btn-navy px-6">Create Course</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {courses.map(course => (
            <Link key={course.id} href={`/instructor/courses/${course.id}`} className="card card-lift p-5 flex flex-col">
              <div className="flex items-start justify-between mb-3">
                <span className={`badge ${STATUS_BADGE[course.status]}`} style={{ fontSize: '0.65rem' }}>{course.status}</span>
                {course.isFree ? (
                  <span className="text-xs font-bold text-green-600">FREE</span>
                ) : (
                  <span className="text-xs font-bold" style={{ color: 'var(--navy)' }}>₦{course.price.toLocaleString()}</span>
                )}
              </div>
              <h3 className="font-semibold text-sm mb-1 line-clamp-2" style={{ color: 'var(--navy)' }}>{course.title}</h3>
              <p className="text-xs mb-4 flex-1" style={{ color: 'var(--muted)' }}>{course.category} · {course.level}</p>
              <div className="flex items-center justify-between text-xs" style={{ color: 'var(--muted)' }}>
                <span>{course.modules.length} modules · {lessonCount(course)} lessons</span>
                <span>{course._count.enrollments} enrolled</span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  )
}
