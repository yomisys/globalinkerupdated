import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function requireInstructor() {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return null
  return session
}

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export async function GET() {
  const session = await requireInstructor()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session.user as any).id

  const courses = await prisma.course.findMany({
    where: { instructorId: userId },
    orderBy: { createdAt: 'desc' },
    include: {
      _count: { select: { enrollments: true, modules: true } },
      modules: { include: { _count: { select: { lessons: true } } } },
    },
  })
  return NextResponse.json(courses)
}

export async function POST(req: NextRequest) {
  const session = await requireInstructor()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const userId = (session.user as any).id

  const { title, description, shortDescription, category, level, price, isFree, tags, thumbnailUrl, previewVideoUrl, durationHours } = await req.json()
  if (!title || !description || !category || !level)
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })

  const base = slugify(title)
  let slug = base
  let n = 1
  while (await prisma.course.findUnique({ where: { slug } })) slug = `${base}-${n++}`

  const course = await prisma.course.create({
    data: {
      title, slug, description, shortDescription: shortDescription || null,
      category, level, price: isFree ? 0 : (price ?? 0), isFree: isFree ?? true,
      tags: tags ?? [], thumbnailUrl: thumbnailUrl || null, previewVideoUrl: previewVideoUrl || null,
      durationHours: durationHours ? parseFloat(durationHours) : null,
      instructorId: userId, status: 'DRAFT',
    },
  })
  return NextResponse.json(course, { status: 201 })
}
