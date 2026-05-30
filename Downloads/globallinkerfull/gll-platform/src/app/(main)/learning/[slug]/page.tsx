import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { BookOpen, Clock, Users, Star, Award, CheckCircle, Play, FileText, ChevronDown, Lock } from 'lucide-react'
import EnrollButton from './EnrollButton'

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const course = await prisma.course.findUnique({ where: { slug } })
  return { title: course ? `${course.title} — GLL Learning` : 'Course Not Found' }
}

const LEVEL_COLORS: Record<string, string> = {
  BEGINNER: 'badge-green', INTERMEDIATE: 'badge-amber', ADVANCED: 'badge-red',
}
const LESSON_ICONS: Record<string, any> = {
  VIDEO: Play, TEXT: FileText, QUIZ: CheckCircle, DOCUMENT: FileText,
}

export default async function CourseDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await auth()
  const userId = (session?.user as any)?.id

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      instructor: { select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true, bio: true } } } },
      modules: {
        orderBy: { order: 'asc' },
        include: { lessons: { orderBy: { order: 'asc' } } },
      },
      reviews: {
        orderBy: { createdAt: 'desc' }, take: 6,
        include: { user: { select: { name: true, profile: { select: { avatarUrl: true } } } } },
      },
      _count: { select: { enrollments: true, reviews: true } },
    },
  })

  if (!course || course.status !== 'PUBLISHED') notFound()

  let enrollment = null
  if (userId) {
    enrollment = await prisma.enrollment.findUnique({
      where: { courseId_userId: { courseId: course.id, userId } },
    })
  }

  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0)
  const totalDuration = course.modules.reduce((s, m) => s + m.lessons.reduce((ls, l) => ls + (l.durationMin ?? 0), 0), 0)
  const firstLesson = course.modules[0]?.lessons[0]

  return (
    <div style={{ background: 'var(--bg)' }}>

      {/* Hero */}
      <div style={{ background: 'var(--navy)' }} className="py-12 px-4">
        <div className="max-w-6xl mx-auto flex flex-col lg:flex-row gap-10">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-3">
              <span className={`badge ${LEVEL_COLORS[course.level]}`}>{course.level}</span>
              <span className="text-white/50 text-xs">{course.category}</span>
            </div>
            <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'white', fontWeight: 800 }} className="mb-3">
              {course.title}
            </h1>
            <p className="text-white/70 mb-5 text-sm leading-relaxed max-w-2xl">
              {course.shortDescription || course.description.slice(0, 200) + '...'}
            </p>
            <div className="flex flex-wrap items-center gap-4 text-sm text-white/70 mb-6">
              <span className="flex items-center gap-1.5"><Users size={14} /> {course._count.enrollments.toLocaleString()} enrolled</span>
              <span className="flex items-center gap-1.5"><BookOpen size={14} /> {totalLessons} lessons</span>
              {totalDuration > 0 && <span className="flex items-center gap-1.5"><Clock size={14} /> {Math.round(totalDuration / 60)}h {totalDuration % 60}m</span>}
              {course.avgRating && (
                <span className="flex items-center gap-1">
                  <Star size={14} fill="var(--gold)" stroke="var(--gold)" className="text-gold" />
                  <span style={{ color: 'var(--gold)' }}>{course.avgRating.toFixed(1)}</span>
                  <span className="text-white/50">({course._count.reviews})</span>
                </span>
              )}
            </div>
            <p className="text-xs text-white/50">
              Instructor: <span className="text-white font-medium">{course.instructor.name}</span>
              {course.instructor.profile?.headline && ` — ${course.instructor.profile.headline}`}
            </p>
          </div>

          {/* CTA card */}
          <div className="lg:w-80 flex-shrink-0">
            <div className="card p-6">
              {course.thumbnailUrl && (
                <div className="h-44 rounded-xl overflow-hidden mb-4 -mt-2">
                  <img src={course.thumbnailUrl} alt="" className="w-full h-full object-cover" />
                </div>
              )}
              <div className="text-center mb-4">
                {course.isFree ? (
                  <span className="text-2xl font-black" style={{ color: '#065f46' }}>FREE</span>
                ) : (
                  <span className="text-2xl font-black" style={{ color: 'var(--navy)' }}>₦{course.price.toLocaleString()}</span>
                )}
              </div>
              {enrollment ? (
                <Link href={`/learning/${slug}/learn`} className="btn-navy w-full justify-center mb-3 text-center block">
                  Continue Learning →
                </Link>
              ) : (
                <EnrollButton courseSlug={slug} isFree={course.isFree} price={course.price} currency={course.currency} />
              )}
              {course.certificateEnabled && (
                <p className="text-xs text-center mt-3 flex items-center justify-center gap-1" style={{ color: 'var(--muted)' }}>
                  <Award size={12} /> Certificate of completion included
                </p>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="flex-1 max-w-6xl mx-auto px-4 py-10 w-full">
        <div className="flex flex-col lg:flex-row gap-10">
          <div className="flex-1 min-w-0">
            {/* What you'll learn */}
            {course.tags.length > 0 && (
              <div className="card p-6 mb-6">
                <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>What You&apos;ll Learn</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  {course.tags.map((tag: string) => (
                    <div key={tag} className="flex items-start gap-2 text-sm">
                      <CheckCircle size={14} className="mt-0.5 flex-shrink-0" style={{ color: '#22c55e' }} />
                      <span>{tag}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Curriculum */}
            <div className="card p-6 mb-6">
              <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>
                Course Curriculum — {totalLessons} lessons
              </h2>
              <div className="space-y-3">
                {course.modules.map((mod: any, mi: number) => (
                  <details key={mod.id} className="group" open={mi === 0}>
                    <summary className="flex items-center justify-between cursor-pointer px-4 py-3 rounded-xl list-none"
                      style={{ background: 'var(--bg)' }}>
                      <span className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>{mod.title}</span>
                      <div className="flex items-center gap-3">
                        <span className="text-xs" style={{ color: 'var(--muted)' }}>{mod.lessons.length} lessons</span>
                        <ChevronDown size={16} className="group-open:rotate-180 transition-transform" style={{ color: 'var(--muted)' }} />
                      </div>
                    </summary>
                    <div className="mt-2 space-y-1 pl-4">
                      {mod.lessons.map((lesson: any) => {
                        const Icon = LESSON_ICONS[lesson.type] ?? FileText
                        const canPreview = lesson.isFree || !!enrollment
                        return (
                          <div key={lesson.id} className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm"
                            style={{ color: 'var(--muted)' }}>
                            <Icon size={14} style={{ color: 'var(--navy)', flexShrink: 0 }} />
                            <span className="flex-1">{lesson.title}</span>
                            {lesson.durationMin && <span className="text-xs">{lesson.durationMin}m</span>}
                            {!canPreview && <Lock size={12} style={{ color: 'var(--muted)' }} />}
                          </div>
                        )
                      })}
                    </div>
                  </details>
                ))}
              </div>
            </div>

            {/* Description */}
            <div className="card p-6 mb-6">
              <h2 className="font-bold text-lg mb-3" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>About this Course</h2>
              <p className="text-sm leading-relaxed whitespace-pre-line" style={{ color: 'var(--muted)' }}>{course.description}</p>
            </div>

            {/* Instructor */}
            <div className="card p-6 mb-6">
              <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>Instructor</h2>
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full flex items-center justify-center text-lg font-bold text-white flex-shrink-0"
                  style={{ background: 'var(--navy)' }}>
                  {course.instructor.profile?.avatarUrl
                    ? <img src={course.instructor.profile.avatarUrl} alt="" className="w-14 h-14 rounded-full object-cover" />
                    : course.instructor.name?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <p className="font-semibold" style={{ color: 'var(--navy)' }}>{course.instructor.name}</p>
                  {course.instructor.profile?.headline && <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{course.instructor.profile.headline}</p>}
                  {course.instructor.profile?.bio && <p className="text-sm mt-2 line-clamp-3" style={{ color: 'var(--muted)' }}>{course.instructor.profile.bio}</p>}
                </div>
              </div>
            </div>

            {/* Reviews */}
            {course.reviews.length > 0 && (
              <div className="card p-6">
                <h2 className="font-bold text-lg mb-4" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>
                  Student Reviews
                </h2>
                <div className="space-y-4">
                  {course.reviews.map((review: any) => (
                    <div key={review.id} className="pb-4 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                      <div className="flex items-center gap-3 mb-2">
                        <div className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white flex-shrink-0"
                          style={{ background: 'var(--navy)' }}>
                          {review.user.name?.slice(0, 2).toUpperCase()}
                        </div>
                        <div>
                          <p className="text-sm font-medium">{review.user.name}</p>
                          <div className="flex items-center gap-1">
                            {[1,2,3,4,5].map(i => (
                              <Star key={i} size={10} fill={i <= review.rating ? 'var(--gold)' : 'none'} stroke={i <= review.rating ? 'var(--gold)' : 'var(--muted)'} />
                            ))}
                          </div>
                        </div>
                      </div>
                      {review.comment && <p className="text-sm pl-11" style={{ color: 'var(--muted)' }}>{review.comment}</p>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
