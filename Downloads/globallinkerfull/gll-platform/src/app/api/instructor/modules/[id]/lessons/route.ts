import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session!.user as any).id
  const { id: moduleId } = await params

  const mod = await prisma.courseModule.findUnique({ where: { id: moduleId }, include: { course: true } })
  if (!mod || (mod.course.instructorId !== userId && role !== 'ADMIN'))
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { title, description, type, content, videoUrl, documentUrl, durationMin, isFree } = await req.json()
  if (!title || !type) return NextResponse.json({ error: 'Title and type required' }, { status: 400 })

  const maxOrder = await prisma.lesson.aggregate({ where: { moduleId }, _max: { order: true } })
  const order = (maxOrder._max.order ?? -1) + 1

  const lesson = await prisma.lesson.create({
    data: {
      moduleId, title, description: description || null, type, order,
      content: content || null, videoUrl: videoUrl || null, documentUrl: documentUrl || null,
      durationMin: durationMin ? parseInt(durationMin) : null, isFree: isFree ?? false,
    },
  })
  return NextResponse.json(lesson, { status: 201 })
}
