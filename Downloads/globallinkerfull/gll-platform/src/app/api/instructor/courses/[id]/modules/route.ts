import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session!.user as any).id
  const { id: courseId } = await params

  const course = await prisma.course.findUnique({ where: { id: courseId } })
  if (!course || (course.instructorId !== userId && role !== 'ADMIN'))
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { title, description } = await req.json()
  if (!title) return NextResponse.json({ error: 'Title required' }, { status: 400 })

  const maxOrder = await prisma.courseModule.aggregate({ where: { courseId }, _max: { order: true } })
  const order = (maxOrder._max.order ?? -1) + 1

  const mod = await prisma.courseModule.create({ data: { courseId, title, description: description || null, order } })
  return NextResponse.json(mod, { status: 201 })
}
