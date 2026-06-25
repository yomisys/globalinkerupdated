import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'
import { sendApplicationStatusUpdate } from '@/lib/email'

const VALID_STATUSES = new Set(['SUBMITTED', 'REVIEWING', 'SHORTLISTED', 'INTERVIEW', 'OFFERED', 'HIRED', 'REJECTED'])

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { id } = await params
    const { status, notes, message } = await req.json()
    if (status !== undefined && !VALID_STATUSES.has(status))
      return NextResponse.json({ error: 'Invalid status' }, { status: 400 })

    const existing = await prisma.application.findUnique({ where: { id }, select: { status: true } })
    if (!existing) return NextResponse.json({ error: 'Not found' }, { status: 404 })

    const app = await prisma.application.update({
      where: { id },
      data: {
        ...(status !== undefined && { status }),
        ...(notes !== undefined && { notes }),
      },
      include: {
        applicant: { select: { name: true, email: true } },
        job: { select: { title: true, companyName: true } },
      },
    })

    if (status !== undefined && (status !== existing.status || message?.trim()) && app.applicant?.email) {
      sendApplicationStatusUpdate(
        app.applicant.name ?? 'Applicant',
        app.applicant.email,
        app.job.title,
        app.job.companyName,
        status,
        message,
      ).catch(console.error)
    }

    return NextResponse.json(app)
  } catch (error: any) {
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { id } = await params
    await prisma.application.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
