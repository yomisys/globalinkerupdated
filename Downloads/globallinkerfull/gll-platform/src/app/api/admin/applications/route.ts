import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const p = new URL(req.url).searchParams
    const page = parseInt(p.get('page') ?? '1')
    const jobId = p.get('jobId')
    const status = p.get('status')
    const q = p.get('q') ?? ''
    const where: any = {}
    if (jobId) where.jobId = jobId
    if (status) where.status = status
    if (q) where.OR = [
      { applicant: { name: { contains: q, mode: 'insensitive' } } },
      { applicant: { email: { contains: q, mode: 'insensitive' } } },
      { job: { title: { contains: q, mode: 'insensitive' } } },
      { job: { companyName: { contains: q, mode: 'insensitive' } } },
    ]
    const [applications, total] = await Promise.all([
      prisma.application.findMany({
        where, orderBy: { appliedAt: 'desc' },
        skip: (page - 1) * 20, take: 20,
        include: {
          job: { select: { id: true, title: true, companyName: true, slug: true } },
          applicant: { select: { id: true, name: true, email: true } },
        },
      }),
      prisma.application.count({ where }),
    ])
    return NextResponse.json({ applications, total, pages: Math.ceil(total / 20) })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
