import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const { id: lessonId } = await params

  const lesson = await prisma.lesson.findUnique({
    where: { id: lessonId },
    include: { module: { include: { course: true } } },
  })
  if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const enrollment = await prisma.enrollment.findUnique({
    where: { courseId_userId: { courseId: lesson.module.courseId, userId } },
    include: { progress: { select: { lessonId: true } } },
  })
  if (!enrollment) return NextResponse.json({ error: 'Not enrolled' }, { status: 403 })

  await prisma.lessonProgress.upsert({
    where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
    create: { enrollmentId: enrollment.id, lessonId },
    update: {},
  })

  // Check if course is complete
  const allLessons = await prisma.lesson.count({ where: { module: { courseId: lesson.module.courseId } } })
  const completedCount = await prisma.lessonProgress.count({ where: { enrollmentId: enrollment.id } })

  let certificate = null
  if (completedCount >= allLessons && lesson.module.course.certificateEnabled) {
    const updatedEnrollment = await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: { status: 'COMPLETED', completedAt: new Date() },
    })

    certificate = await prisma.certificate.upsert({
      where: { courseId_userId: { courseId: lesson.module.courseId, userId } },
      create: { courseId: lesson.module.courseId, userId },
      update: {},
    })
  }

  const progressPct = Math.round((completedCount / allLessons) * 100)
  return NextResponse.json({ progressPct, completedLessons: completedCount, totalLessons: allLessons, certificate })
}
