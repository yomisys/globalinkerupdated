import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function getCourse(id: string, userId: string, role: string) {
  const course = await prisma.course.findUnique({ where: { id } })
  if (!course) return null
  if (course.instructorId !== userId && role !== 'ADMIN') return null
  return course
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session!.user as any).id
  const { id } = await params

  const course = await prisma.course.findUnique({
    where: { id },
    include: {
      modules: {
        orderBy: { order: 'asc' },
        include: {
          lessons: {
            orderBy: { order: 'asc' },
            include: { quiz: { include: { questions: { include: { options: true } } } } },
          },
        },
      },
    },
  })
  if (!course || (course.instructorId !== userId && role !== 'ADMIN'))
    return NextResponse.json({ error: 'Not found' }, { status: 404 })

  return NextResponse.json(course)
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session!.user as any).id
  const { id } = await params

  const course = await getCourse(id, userId, role)
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const body = await req.json()
  const { title, description, shortDescription, category, level, price, isFree, tags, thumbnailUrl, previewVideoUrl, durationHours, certificateEnabled } = body

  const updated = await prisma.course.update({
    where: { id },
    data: {
      title: title ?? course.title,
      description: description ?? course.description,
      shortDescription: shortDescription !== undefined ? shortDescription : course.shortDescription,
      category: category ?? course.category,
      level: level ?? course.level,
      price: isFree ? 0 : (price ?? course.price),
      isFree: isFree ?? course.isFree,
      tags: tags ?? course.tags,
      thumbnailUrl: thumbnailUrl !== undefined ? thumbnailUrl : course.thumbnailUrl,
      previewVideoUrl: previewVideoUrl !== undefined ? previewVideoUrl : course.previewVideoUrl,
      durationHours: durationHours !== undefined ? parseFloat(durationHours) : course.durationHours,
      certificateEnabled: certificateEnabled ?? course.certificateEnabled,
    },
  })
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session!.user as any).id
  const { id } = await params

  const course = await getCourse(id, userId, role)
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (course.status === 'PUBLISHED' && role !== 'ADMIN')
    return NextResponse.json({ error: 'Cannot delete published course' }, { status: 400 })

  await prisma.course.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
