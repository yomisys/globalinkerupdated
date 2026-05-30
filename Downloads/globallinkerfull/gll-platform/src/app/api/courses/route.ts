import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const q = p.get('q') ?? ''
  const category = p.get('category') ?? ''
  const level = p.get('level') ?? ''

  const where: any = { status: 'PUBLISHED' }
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { description: { contains: q, mode: 'insensitive' } },
  ]
  if (category) where.category = category
  if (level) where.level = level

  const [courses, total] = await Promise.all([
    prisma.course.findMany({
      where,
      orderBy: { enrollmentCount: 'desc' },
      skip: (page - 1) * 12,
      take: 12,
      include: {
        instructor: { select: { name: true, image: true, profile: { select: { headline: true, avatarUrl: true } } } },
        _count: { select: { enrollments: true, reviews: true } },
      },
    }),
    prisma.course.count({ where }),
  ])

  return NextResponse.json({ courses, total, pages: Math.ceil(total / 12) })
}
