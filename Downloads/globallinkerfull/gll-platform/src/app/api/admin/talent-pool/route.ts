import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const q = p.get('q') ?? ''
  const where: any = {}
  if (q) where.OR = [
    { fullName: { contains: q, mode: 'insensitive' } },
    { email: { contains: q, mode: 'insensitive' } },
    { currentRole: { contains: q, mode: 'insensitive' } },
    { desiredRole: { contains: q, mode: 'insensitive' } },
    { skills: { has: q } },
  ]
  if (p.get('industry')) where.industry = p.get('industry')
  if (p.get('status')) where.status = p.get('status')
  const [entries, total] = await Promise.all([
    prisma.talentPool.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page-1)*20, take: 20 }),
    prisma.talentPool.count({ where }),
  ])
  return NextResponse.json({ entries, total, pages: Math.ceil(total/20) })
}
