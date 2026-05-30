import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function requireAdmin() {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN') return null
  return session
}

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const p = new URL(req.url).searchParams
  const status = p.get('status') ?? ''
  const q = p.get('q') ?? ''
  const page = parseInt(p.get('page') ?? '1')

  const where: any = {}
  if (status) where.status = status
  if (q) where.OR = [{ title: { contains: q, mode: 'insensitive' } }]

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * 20,
      take: 20,
      include: {
        instructor: { select: { name: true, email: true } },
        _count: { select: { enrollments: true, modules: true } },
      },
    }),
    prisma.course.count({ where }),
  ])
  return NextResponse.json({ courses, total, pages: Math.ceil(total / 20) })
}
