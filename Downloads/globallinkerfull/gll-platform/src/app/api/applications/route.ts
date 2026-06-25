import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { sendApplicationConfirmation } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({
  jobId: z.string().min(1),
  coverLetter: z.string().optional(),
  cvUrl: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const { jobId, coverLetter, cvUrl } = parsed.data
  const applicantId = session.user.id
  const existing = await prisma.application.findUnique({
    where: { jobId_applicantId: { jobId, applicantId } }
  })
  if (existing) return NextResponse.json({ error: 'Already applied' }, { status: 409 })
  const job = await prisma.jobListing.findUnique({ where: { id: jobId } })
  if (!job) return NextResponse.json({ error: 'Job not found' }, { status: 404 })
  const application = await prisma.application.create({
    data: { jobId, applicantId, coverLetter, cvUrl },
  })
  sendApplicationConfirmation(
    session.user.name ?? 'Applicant',
    session.user.email ?? '',
    job.title,
    job.companyName
  ).catch(console.error)
  return NextResponse.json({ success: true, id: application.id }, { status: 201 })
}

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  // `notes` is intentionally excluded — it's internal admin commentary.
  const applications = await prisma.application.findMany({
    where: { applicantId: session.user.id },
    select: {
      id: true, status: true, appliedAt: true, coverLetter: true, cvUrl: true,
      job: { select: { title:true, companyName:true, location:true, jobType:true } },
    },
    orderBy: { appliedAt: 'desc' },
  })
  return NextResponse.json({ applications })
}
