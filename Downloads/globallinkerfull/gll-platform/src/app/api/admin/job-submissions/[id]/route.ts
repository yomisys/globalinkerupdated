import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

async function requireAdmin() {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN') return null
  return session
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const { id } = await params
  const { action, adminNotes, isFeatured, isGllManaged } = await req.json()

  let data: any = {}

  if (action === 'approve') {
    data = {
      submissionStatus: 'APPROVED',
      isActive: true,
      ...(adminNotes !== undefined && { adminNotes }),
      ...(isFeatured !== undefined && { isFeatured }),
      ...(isGllManaged !== undefined && { isGllManaged }),
    }
  } else if (action === 'reject') {
    data = {
      submissionStatus: 'REJECTED',
      isActive: false,
      ...(adminNotes !== undefined && { adminNotes }),
    }
  } else if (action === 'request_changes') {
    data = {
      submissionStatus: 'CHANGES_REQUESTED',
      isActive: false,
      ...(adminNotes !== undefined && { adminNotes }),
    }
  } else if (action === 'notes') {
    data = { adminNotes }
  } else {
    return NextResponse.json({ error: 'Invalid action' }, { status: 400 })
  }

  const job = await prisma.jobListing.update({ where: { id }, data })
  return NextResponse.json(job)
}
