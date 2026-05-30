import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session!.user as any).id
  const { id } = await params

  const course = await prisma.course.findUnique({ where: { id }, include: { modules: { include: { lessons: true } } } })
  if (!course || (course.instructorId !== userId && role !== 'ADMIN'))
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const totalLessons = course.modules.reduce((s, m) => s + m.lessons.length, 0)
  if (totalLessons === 0) return NextResponse.json({ error: 'Add at least one lesson before publishing' }, { status: 400 })

  const newStatus = role === 'ADMIN' ? 'PUBLISHED' : 'PENDING_REVIEW'
  const updated = await prisma.course.update({
    where: { id },
    data: { status: newStatus, publishedAt: newStatus === 'PUBLISHED' ? new Date() : course.publishedAt },
  })
  return NextResponse.json(updated)
}
