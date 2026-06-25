import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const p = new URL(req.url).searchParams
  const where: any = {}
  if (p.get('status')) where.status = p.get('status')
  if (p.get('jobId')) where.jobId = p.get('jobId')

  const applications = await prisma.application.findMany({
    where,
    orderBy: { appliedAt: 'desc' },
    include: {
      applicant: { select: { name: true, email: true } },
      job: { select: { title: true, companyName: true } },
    },
  })

  const headers = ['ID', 'Applicant', 'Email', 'Job Title', 'Company', 'Status', 'CV URL', 'Cover Letter', 'Notes', 'Applied']
  const rows = applications.map(a => [
    a.id, a.applicant?.name ?? '', a.applicant?.email ?? '',
    a.job?.title ?? '', a.job?.companyName ?? '', a.status,
    a.cvUrl ?? '', a.coverLetter ?? '', a.notes ?? '',
    new Date(a.appliedAt).toLocaleDateString('en-NG'),
  ])
  const csv = [headers, ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n')
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="gll-applications-${Date.now()}.csv"`,
    },
  })
}
