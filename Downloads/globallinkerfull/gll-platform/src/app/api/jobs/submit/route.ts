import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

function slugify(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

export async function POST(req: NextRequest) {
  const body = await req.json()
  const {
    title, companyName, location, jobType, experienceLevel, industry,
    description, requirements, responsibilities,
    salaryMin, salaryMax, salaryCurrency = 'NGN', salaryVisible = true,
    skillsRequired = [], deadline,
    submittedByName, submittedByEmail, submittedByPhone,
    attachmentUrl,
  } = body

  if (!title || !companyName || !location || !jobType || !experienceLevel ||
      !industry || !description || !submittedByName || !submittedByEmail) {
    return NextResponse.json({ error: 'Missing required fields' }, { status: 400 })
  }

  const base = slugify(`${title}-${companyName}`)
  let slug = base
  let n = 1
  while (await prisma.jobListing.findUnique({ where: { slug } })) {
    slug = `${base}-${n++}`
  }

  const job = await prisma.jobListing.create({
    data: {
      title, companyName, location,
      jobType, experienceLevel, industry,
      description,
      requirements: requirements || null,
      responsibilities: responsibilities || null,
      salaryMin: salaryMin ? Number(salaryMin) : null,
      salaryMax: salaryMax ? Number(salaryMax) : null,
      salaryCurrency, salaryVisible,
      skillsRequired,
      deadline: deadline ? new Date(deadline) : null,
      slug,
      isActive: false,
      isFeatured: false,
      submissionStatus: 'PENDING',
      submittedByName,
      submittedByEmail,
      submittedByPhone: submittedByPhone || null,
      attachmentUrl: attachmentUrl || null,
    },
  })

  return NextResponse.json({ success: true, id: job.id }, { status: 201 })
}
