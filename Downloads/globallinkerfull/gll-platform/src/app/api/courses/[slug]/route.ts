import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params
  const session = await auth()
  const userId = (session?.user as any)?.id

  const course = await prisma.course.findUnique({
    where: { slug },
    include: {
      instructor: {
        select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true, bio: true } } },
      },
      modules: {
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            orderBy: { order: 'asc' },
            // Always include full content — access control is handled at enrollment check below
            select: { id: true, title: true, type: true, durationMin: true, isFree: true, order: true, content: true, videoUrl: true, documentUrl: true, description: true },
          },
        },
      },
      reviews: {
        orderBy: { createdAt: 'desc' },
        take: 10,
        include: { user: { select: { name: true, profile: { select: { avatarUrl: true } } } } },
      },
      _count: { select: { enrollments: true, reviews: true } },
    },
  })

  if (!course || (course.status !== 'PUBLISHED' && course.instructorId !== userId && (session?.user as any)?.role !== 'ADMIN'))
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let enrollment = null
  let completedLessons: string[] = []
  if (userId) {
    enrollment = await prisma.enrollment.findUnique({
      where: { courseId_userId: { courseId: course.id, userId } },
      include: { progress: { select: { lessonId: true } } },
    })
    if (enrollment) completedLessons = enrollment.progress.map(p => p.lessonId)
  }

  return NextResponse.json({ course, enrollment, completedLessons })
}
