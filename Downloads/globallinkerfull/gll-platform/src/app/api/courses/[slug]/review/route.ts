import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const { slug } = await params

  const course = await prisma.course.findUnique({ where: { slug } })
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const enrollment = await prisma.enrollment.findUnique({
    where: { courseId_userId: { courseId: course.id, userId } },
  })
  if (!enrollment) return NextResponse.json({ error: 'Must be enrolled to review' }, { status: 403 })

  const { rating, comment } = await req.json()
  if (!rating || rating < 1 || rating > 5)
    return NextResponse.json({ error: 'Rating must be 1-5' }, { status: 400 })

  const review = await prisma.courseReview.upsert({
    where: { courseId_userId: { courseId: course.id, userId } },
    create: { courseId: course.id, userId, rating, comment: comment || null },
    update: { rating, comment: comment || null },
  })

  const agg = await prisma.courseReview.aggregate({ where: { courseId: course.id }, _avg: { rating: true }, _count: true })
  await prisma.course.update({
    where: { id: course.id },
    data: { avgRating: agg._avg.rating, reviewCount: agg._count },
  })

  return NextResponse.json(review)
}
