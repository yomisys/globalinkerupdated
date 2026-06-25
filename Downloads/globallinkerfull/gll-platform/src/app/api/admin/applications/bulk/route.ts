import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'
import { sendApplicationStatusUpdate } from '@/lib/email'

const VALID_STATUSES = new Set(['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED'])

// Bulk status update — e.g. invite several candidates to interview at once.
// Body: { ids: string[], status: ApplicationStatus, message?: string }
// `message` (interview/test details) is included in each candidate's email.
export async function POST(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { ids, status, message } = await req.json()
    if (!Array.isArray(ids) || ids.length === 0)
      return NextResponse.json({ error: 'No applications selected' }, { status: 400 })
    if (ids.length > 200)
      return NextResponse.json({ error: 'Too many applications (max 200)' }, { status: 400 })
    if (!VALID_STATUSES.has(status))
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })

    const applications = await prisma.application.findMany({
      where: { id: { in: ids } },
      include: {
        applicant: { select: { name: true, email: true } },
        job: { select: { title: true, companyName: true } },
      },
    })
    if (applications.length === 0)
      return NextResponse.json({ error: 'Applications not found' }, { status: 404 })

    await prisma.application.updateMany({
      where: { id: { in: applications.map(a => a.id) } },
      data: { status },
    })

    let emailed = 0
    for (const app of applications) {
      // Email only candidates whose status actually changed, unless a message
      // is attached — re-sending an invite with new details is legitimate.
      if ((app.status !== status || message?.trim()) && app.applicant?.email) {
        emailed++
        sendApplicationStatusUpdate(
          app.applicant.name ?? 'Applicant',
          app.applicant.email,
          app.job.title,
          app.job.companyName,
          status,
          message,
        ).catch(console.error)
      }
    }

    return NextResponse.json({ updated: applications.length, emailed })
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
