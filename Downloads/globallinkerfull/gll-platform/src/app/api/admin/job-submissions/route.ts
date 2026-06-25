import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const p = new URL(req.url).searchParams
    const status = p.get('status') ?? 'PENDING'
    const page = parseInt(p.get('page') ?? '1')

    const where: any = { submissionStatus: { not: null } }
    if (status !== 'ALL') where.submissionStatus = status

    const [jobs, total, pendingCount] = await Promise.all([
      prisma.jobListing.findMany({
        where, orderBy: { createdAt: 'desc' },
        skip: (page - 1) * 20, take: 20,
      }),
      prisma.jobListing.count({ where }),
      prisma.jobListing.count({ where: { submissionStatus: 'PENDING' } }),
    ])

    return NextResponse.json({ jobs, total, pages: Math.ceil(total / 20), pendingCount })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
