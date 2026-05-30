import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import { prisma } from '@/lib/prisma'
import Link from 'next/link'
import { BookOpen, Award, CheckCircle, Clock } from 'lucide-react'

export default async function MyCoursesPage() {
  const session = await auth()
  if (!session?.user) redirect('/login?next=/learning/my-courses')
  const userId = (session.user as any).id

  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    orderBy: { enrolledAt: 'desc' },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          modules: { include: { lessons: { select: { id: true } } } },
          certificates: { where: { userId }, select: { id: true } },
        },
      },
      progress: { select: { lessonId: true } },
    },
  })

  const enriched = enrollments.map(e => {
    const total = e.course.modules.reduce((s, m) => s + m.lessons.length, 0)
    const done = e.progress.length
    const pct = total > 0 ? Math.round((done / total) * 100) : 0
    return { ...e, totalLessons: total, completedCount: done, progressPct: pct }
  })

  return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <main className="max-w-5xl mx-auto px-4 py-10 w-full">
        <div className="flex items-center justify-between mb-8">
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)', fontWeight: 800 }}>My Courses</h1>
          <Link href="/learning" className="btn-outline text-sm px-4 py-2">Browse More Courses</Link>
        </div>

        {enriched.length === 0 ? (
          <div className="text-center py-20">
            <BookOpen size={48} className="mx-auto mb-4 opacity-30" style={{ color: 'var(--navy)' }} />
            <h2 className="font-semibold text-lg mb-2" style={{ color: 'var(--navy)' }}>You haven&apos;t enrolled in any courses yet</h2>
            <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>Browse our course catalogue to find something you&apos;d like to learn.</p>
            <Link href="/learning" className="btn-navy px-6">Browse Courses</Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {enriched.map(e => (
              <div key={e.id} className="card overflow-hidden flex flex-col">
                <div className="h-36 flex items-center justify-center" style={{ background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)' }}>
                  {e.course.thumbnailUrl
                    ? <img src={e.course.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                    : <BookOpen size={36} className="text-white/30" />}
                </div>
                <div className="p-4 flex-1 flex flex-col">
                  <h3 className="font-semibold text-sm mb-1 line-clamp-2" style={{ color: 'var(--navy)' }}>{e.course.title}</h3>
                  <p className="text-xs mb-3" style={{ color: 'var(--muted)' }}>by {e.course.instructor.name}</p>

                  {/* Progress */}
                  <div className="mb-3">
                    <div className="flex justify-between text-xs mb-1" style={{ color: 'var(--muted)' }}>
                      <span>{e.completedCount}/{e.totalLessons} lessons</span>
                      <span className="font-semibold" style={{ color: 'var(--navy)' }}>{e.progressPct}%</span>
                    </div>
                    <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
                      <div className="h-full rounded-full transition-all" style={{ width: `${e.progressPct}%`, background: e.progressPct === 100 ? '#22c55e' : 'var(--navy)' }} />
                    </div>
                  </div>

                  <div className="flex-1" />

                  {/* Status badges */}
                  <div className="flex flex-wrap gap-2 mb-3">
                    {e.status === 'COMPLETED' && (
                      <span className="badge badge-green text-xs flex items-center gap-1"><CheckCircle size={10} />Completed</span>
                    )}
                    {e.course.certificates.length > 0 && (
                      <Link href={`/learning/certificate/${e.course.certificates[0].id}`}
                        className="badge text-xs flex items-center gap-1" style={{ background: 'var(--gold-pale)', color: 'var(--navy)' }}>
                        <Award size={10} />Certificate
                      </Link>
                    )}
                  </div>

                  <Link href={`/learning/${e.course.slug}/learn`} className="btn-navy w-full justify-center text-center text-xs py-2">
                    {e.progressPct === 0 ? 'Start Course' : e.progressPct === 100 ? 'Review Course' : 'Continue Learning'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
