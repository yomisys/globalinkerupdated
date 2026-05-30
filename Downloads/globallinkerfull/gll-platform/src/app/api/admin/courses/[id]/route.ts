import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function requireAdmin() {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN') return null
  return session
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const { status, adminNotes } = await req.json()

  const course = await prisma.course.findUnique({ where: { id } })
  if (!course) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const updated = await prisma.course.update({
    where: { id },
    data: {
      status: status ?? course.status,
      adminNotes: adminNotes !== undefined ? adminNotes : course.adminNotes,
      publishedAt: status === 'PUBLISHED' && !course.publishedAt ? new Date() : course.publishedAt,
    },
  })
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  await prisma.course.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
