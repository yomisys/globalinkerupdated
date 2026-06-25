import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const p = new URL(req.url).searchParams
    const page = parseInt(p.get('page') ?? '1')
    const q = p.get('q') ?? ''
    const role = p.get('role') ?? ''

    const where: any = {}
    if (q) where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { email: { contains: q, mode: 'insensitive' } },
    ]
    if (role) where.role = role

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * 20,
        take: 20,
        select: {
          id: true, name: true, email: true, role: true, createdAt: true,
          profile: { select: { headline: true, avatarUrl: true } },
          _count: { select: { applications: true, enrollments: true } },
        },
      }),
      prisma.user.count({ where }),
    ])
    return NextResponse.json({ users, total, pages: Math.ceil(total / 20) })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
