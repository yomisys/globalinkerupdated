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
  const page = parseInt(p.get('page') ?? '1')
  const jobId = p.get('jobId')
  const status = p.get('status')
  const where: any = {}
  if (jobId) where.jobId = jobId
  if (status) where.status = status
  const [applications, total] = await Promise.all([
    prisma.application.findMany({
      where, orderBy: { appliedAt: 'desc' },
      skip: (page - 1) * 20, take: 20,
      include: {
        job: { select: { id: true, title: true, companyName: true } },
        applicant: { select: { id: true, name: true, email: true } },
      },
    }),
    prisma.application.count({ where }),
  ])
  return NextResponse.json({ applications, total, pages: Math.ceil(total / 20) })
}
