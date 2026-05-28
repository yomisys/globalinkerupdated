import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const entries = await prisma.talentPool.findMany({ orderBy: { createdAt: 'desc' } })
  const headers = ['ID','Name','Email','Phone','Location','Industry','Function',
    'Current Role','Desired Role','Exp Years','Qualification','Skills',
    'Salary Min','Salary Max','Employment Types','LinkedIn','CV URL','Status','Registered']
  const rows = entries.map(e => [
    e.id, e.fullName, e.email, e.phone??'', e.location??'', e.industry, e.jobFunction,
    e.currentRole??'', e.desiredRole??'', e.yearsOfExperience??'', e.highestQualification??'',
    e.skills.join('; '), e.salaryMin??'', e.salaryMax??'', e.employmentTypes.join('; '),
    e.linkedinUrl??'', e.cvUrl??'', e.status,
    new Date(e.createdAt).toLocaleDateString('en-NG'),
  ])
  const csv = [headers,...rows].map(r => r.map(c => `"${String(c).replace(/"/g,'""')}"`).join(',')).join('\n')
  return new NextResponse(csv, {
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': `attachment; filename="gll-talent-pool-${Date.now()}.csv"`,
    },
  })
}
