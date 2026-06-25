import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'

const VALID_ROLES = ['JOB_SEEKER', 'PROFESSIONAL', 'EMPLOYER', 'INSTRUCTOR', 'ADMIN']

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const adminSession = await requireAdmin()
  if (!adminSession) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { id } = await params
    const { role } = await req.json()

    if (!VALID_ROLES.includes(role)) return NextResponse.json({ error: 'Invalid role' }, { status: 400 })

    if (id === (adminSession.user as any).id && role !== 'ADMIN')
      return NextResponse.json({ error: 'Cannot change your own role' }, { status: 400 })

    const user = await prisma.user.update({ where: { id }, data: { role } })
    return NextResponse.json({ id: user.id, role: user.role })
  } catch (error: any) {
    if (error?.code === 'P2025') return NextResponse.json({ error: 'User not found' }, { status: 404 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
