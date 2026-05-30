import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const { slug } = await params

  const course = await prisma.course.findUnique({ where: { slug, status: 'PUBLISHED' } })
  if (!course) return NextResponse.json({ error: 'Course not found' }, { status: 404 })

  const existing = await prisma.enrollment.findUnique({
    where: { courseId_userId: { courseId: course.id, userId } },
  })
  if (existing) return NextResponse.json({ error: 'Already enrolled' }, { status: 409 })

  if (!course.isFree && course.price > 0) {
    const body = await req.json().catch(() => ({}))
    const { paymentRef } = body
    if (!paymentRef) return NextResponse.json({ error: 'Payment required', requiresPayment: true, price: course.price, currency: course.currency }, { status: 402 })

    // TODO: verify Paystack payment reference here
    // const verified = await verifyPaystackPayment(paymentRef, course.price)
    // if (!verified) return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 })

    const enrollment = await prisma.enrollment.create({
      data: { courseId: course.id, userId, paidAmount: course.price, paymentRef },
    })
    await prisma.course.update({ where: { id: course.id }, data: { enrollmentCount: { increment: 1 } } })
    return NextResponse.json(enrollment, { status: 201 })
  }

  const enrollment = await prisma.enrollment.create({
    data: { courseId: course.id, userId },
  })
  await prisma.course.update({ where: { id: course.id }, data: { enrollmentCount: { increment: 1 } } })
  return NextResponse.json(enrollment, { status: 201 })
}
