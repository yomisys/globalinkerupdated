import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendTalentPoolConfirmation, notifyAdminNewTalent } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({
  fullName: z.string().min(2), email: z.string().email(), phone: z.string().optional(),
  location: z.string().optional(), yearsOfExperience: z.number().int().min(0).optional(),
  highestQualification: z.string().optional(), fieldOfStudy: z.string().optional(),
  industry: z.string().min(1), jobFunction: z.string().min(1),
  currentRole: z.string().optional(), desiredRole: z.string().optional(),
  skills: z.array(z.string()).optional(), salaryMin: z.number().optional(),
  salaryMax: z.number().optional(), employmentTypes: z.array(z.string()).optional(),
  cvUrl: z.string().optional(), linkedinUrl: z.string().optional(),
  availableFrom: z.string().optional(), notes: z.string().optional(),
  source: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
  const d = parsed.data
  const exists = await prisma.talentPool.findFirst({ where: { email: d.email } })
  if (exists) return NextResponse.json({ error: 'Email already in talent pool' }, { status: 409 })
  const entry = await prisma.talentPool.create({
    data: { ...d, skills: d.skills ?? [], employmentTypes: d.employmentTypes ?? [],
            availableFrom: d.availableFrom ? new Date(d.availableFrom) : undefined },
  })
  Promise.all([
    sendTalentPoolConfirmation(d.fullName, d.email),
    notifyAdminNewTalent(d.fullName, d.industry, d.jobFunction, d.email),
  ]).catch(console.error)
  return NextResponse.json({ success: true, id: entry.id }, { status: 201 })
}
