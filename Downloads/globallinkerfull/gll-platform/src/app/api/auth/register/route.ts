import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2), email: z.string().email(), password: z.string().min(8),
})

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const { name, email, password } = parsed.data
  if (await prisma.user.findUnique({ where: { email } }))
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 12),
            profile: { create: {} } },
  })
  return NextResponse.json({ success: true, id: user.id }, { status: 201 })
}
