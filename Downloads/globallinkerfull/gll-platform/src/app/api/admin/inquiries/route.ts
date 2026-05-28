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
  const status = p.get('status')
  const inquiries = await prisma.b2BInquiry.findMany({
    where: status ? { status: status as any } : {},
    orderBy: { createdAt: 'desc' },
  })
  return NextResponse.json({ inquiries, total: inquiries.length })
}
