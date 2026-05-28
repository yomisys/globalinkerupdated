import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const limit = parseInt(p.get('limit') ?? '12')
  const where: any = { isActive: true }
  const q = p.get('q')
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { companyName: { contains: q, mode: 'insensitive' } },
  ]
  if (p.get('industry')) where.industry = p.get('industry')
  if (p.get('jobType')) where.jobType = p.get('jobType')
  if (p.get('experienceLevel')) where.experienceLevel = p.get('experienceLevel')
  if (p.get('featured') === 'true') where.isFeatured = true
  if (p.get('gllManaged') === 'true') where.isGllManaged = true
  const [jobs, total] = await Promise.all([
    prisma.jobListing.findMany({ where, orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      skip: (page-1)*limit, take: limit }),
    prisma.jobListing.count({ where }),
  ])
  return NextResponse.json({ jobs, total, pages: Math.ceil(total/limit) })
}
