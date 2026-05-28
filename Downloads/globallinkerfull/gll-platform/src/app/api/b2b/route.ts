import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyAdminB2B } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({
  companyName: z.string().min(2), contactName: z.string().min(2),
  email: z.string().email(), phone: z.string().optional(),
  companySize: z.string().optional(), industry: z.string().optional(),
  servicesWanted: z.array(z.string()).min(1), message: z.string().min(20),
  budgetRange: z.string().optional(), timeline: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
  const inquiry = await prisma.b2BInquiry.create({ data: parsed.data })
  notifyAdminB2B(parsed.data.companyName, parsed.data.contactName, parsed.data.email).catch(console.error)
  return NextResponse.json({ success: true, id: inquiry.id }, { status: 201 })
}
