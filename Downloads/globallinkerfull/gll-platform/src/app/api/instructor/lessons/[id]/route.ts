import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function checkAccess(lessonId: string, userId: string, role: string) {
  const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, include: { module: { include: { course: true } } } })
  if (!lesson) return null
  if (lesson.module.course.instructorId !== userId && role !== 'ADMIN') return null
  return lesson
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params

  const lesson = await checkAccess(id, (session!.user as any).id, role)
  if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { title, description, type, content, videoUrl, documentUrl, durationMin, isFree, order } = await req.json()

  const updated = await prisma.lesson.update({
    where: { id },
    data: {
      title: title ?? lesson.title,
      description: description !== undefined ? description : lesson.description,
      type: type ?? lesson.type,
      content: content !== undefined ? content : lesson.content,
      videoUrl: videoUrl !== undefined ? videoUrl : lesson.videoUrl,
      documentUrl: documentUrl !== undefined ? documentUrl : lesson.documentUrl,
      durationMin: durationMin !== undefined ? parseInt(durationMin) : lesson.durationMin,
      isFree: isFree !== undefined ? isFree : lesson.isFree,
      order: order !== undefined ? order : lesson.order,
    },
  })
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params

  const lesson = await checkAccess(id, (session!.user as any).id, role)
  if (!lesson) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.lesson.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
