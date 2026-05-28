import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({ email: z.string().email(), name: z.string().optional() })

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid email' }, { status: 400 })
  const existing = await prisma.newsletterSubscriber.findUnique({ where: { email: parsed.data.email } })
  if (existing) return NextResponse.json({ success: true })
  await prisma.newsletterSubscriber.create({ data: parsed.data })
  return NextResponse.json({ success: true }, { status: 201 })
}
