import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

async function requireAdmin() {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN') return null
  return session
}

export async function GET(req: NextRequest) {
  if (!await requireAdmin()) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const q = p.get('q') ?? ''
  const where: any = {}
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { companyName: { contains: q, mode: 'insensitive' } },
  ]
  if (p.get('status') === 'active') where.isActive = true
  if (p.get('status') === 'inactive') where.isActive = false
  const [jobs, total] = await Promise.all([
    prisma.jobListing.findMany({
      where, orderBy: { createdAt: 'desc' },
      skip: (page - 1) * 20, take: 20,
      include: { _count: { select: { applications: true } } },
    }),
    prisma.jobListing.count({ where }),
  ])
  return NextResponse.json({ jobs, total, pages: Math.ceil(total / 20) })
}

export async function POST(req: NextRequest) {
  const session = await requireAdmin()
  if (!session) return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const body = await req.json()
  const { title, companyName, location, jobType, experienceLevel, industry,
    description, requirements, responsibilities, salaryMin, salaryMax,
    salaryCurrency = 'NGN', salaryVisible = true, skillsRequired = [],
    deadline, isFeatured = false, isGllManaged = false, isActive = true } = body

  if (!title || !companyName || !location || !jobType || !experienceLevel || !industry || !description)
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })

  const base = slugify(`${title}-${companyName}`)
  let slug = base
  let n = 1
  while (await prisma.jobListing.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`
  }

  const job = await prisma.jobListing.create({
    data: {
      title, companyName, location, jobType, experienceLevel, industry,
      description, requirements: requirements || null, responsibilities: responsibilities || null,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      salaryCurrency, salaryVisible, skillsRequired,
      deadline: deadline ? new Date(deadline) : null,
      isFeatured, isGllManaged, isActive, slug,
      postedById: (session.user as any).id ?? null,
    },
  })
  return NextResponse.json(job, { status: 201 })
}
