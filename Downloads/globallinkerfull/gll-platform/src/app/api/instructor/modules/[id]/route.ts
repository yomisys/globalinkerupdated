import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function checkAccess(moduleId: string, userId: string, role: string) {
  const mod = await prisma.courseModule.findUnique({ where: { id: moduleId }, include: { course: true } })
  if (!mod) return null
  if (mod.course.instructorId !== userId && role !== 'ADMIN') return null
  return mod
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params

  const mod = await checkAccess(id, (session!.user as any).id, role)
  if (!mod) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  const { title, description, order } = await req.json()
  const updated = await prisma.courseModule.update({
    where: { id },
    data: { title: title ?? mod.title, description: description !== undefined ? description : mod.description, order: order ?? mod.order },
  })
  return NextResponse.json(updated)
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params

  const mod = await checkAccess(id, (session!.user as any).id, role)
  if (!mod) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  await prisma.courseModule.delete({ where: { id } })
  return NextResponse.json({ ok: true })
}
