import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id

  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    orderBy: { enrolledAt: 'desc' },
    include: {
      course: {
        include: {
          instructor: { select: { name: true } },
          modules: { include: { lessons: { select: { id: true } } } },
          certificates: { where: { userId }, select: { id: true, certificateNo: true } },
        },
      },
      progress: { select: { lessonId: true } },
    },
  })

  const result = enrollments.map(e => {
    const totalLessons = e.course.modules.reduce((s, m) => s + m.lessons.length, 0)
    const completedCount = e.progress.length
    const progressPct = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
    return { ...e, totalLessons, completedCount, progressPct }
  })

  return NextResponse.json(result)
}
