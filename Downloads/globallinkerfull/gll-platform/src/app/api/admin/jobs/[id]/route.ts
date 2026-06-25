import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { requireAdmin } from '@/lib/adminAuth'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { id } = await params
    const job = await prisma.jobListing.findUnique({ where: { id }, include: { _count: { select: { applications: true } } } })
    if (!job) return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json(job)
  } catch {
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { id } = await params
    const body = await req.json()
    const { title, companyName, location, jobType, experienceLevel, industry,
      description, requirements, responsibilities, salaryMin, salaryMax,
      salaryCurrency, salaryVisible, skillsRequired, deadline,
      isFeatured, isGllManaged, isActive } = body

    const job = await prisma.jobListing.update({
      where: { id },
      data: {
        ...(title !== undefined && { title }),
        ...(companyName !== undefined && { companyName }),
        ...(location !== undefined && { location }),
        ...(jobType !== undefined && { jobType }),
        ...(experienceLevel !== undefined && { experienceLevel }),
        ...(industry !== undefined && { industry }),
        ...(description !== undefined && { description }),
        ...(requirements !== undefined && { requirements }),
        ...(responsibilities !== undefined && { responsibilities }),
        ...(salaryMin !== undefined && { salaryMin: salaryMin ? Number(salaryMin) : null }),
        ...(salaryMax !== undefined && { salaryMax: salaryMax ? Number(salaryMax) : null }),
        ...(salaryCurrency !== undefined && { salaryCurrency }),
        ...(salaryVisible !== undefined && { salaryVisible }),
        ...(skillsRequired !== undefined && { skillsRequired }),
        ...(deadline !== undefined && { deadline: deadline ? new Date(deadline) : null }),
        ...(isFeatured !== undefined && { isFeatured }),
        ...(isGllManaged !== undefined && { isGllManaged }),
        ...(isActive !== undefined && { isActive }),
      },
    })
    return NextResponse.json(job)
  } catch (error: any) {
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  try {
    const { id } = await params
    await prisma.jobListing.delete({ where: { id } })
    return NextResponse.json({ success: true })
  } catch (error: any) {
    if (error?.code === 'P2025') return NextResponse.json({ error: 'Not found' }, { status: 404 })
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
