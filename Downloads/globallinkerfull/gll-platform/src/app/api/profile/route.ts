import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET() {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const profile = await prisma.profile.findUnique({ where: { userId: session.user.id } })
  return NextResponse.json({ profile })
}

export async function PATCH(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const body = await req.json()
  const { headline, bio, location, website, linkedinUrl, skills, isOpenToWork,
    currentTitle, currentCompany, industry, yearsOfExperience, phone } = body

  const profile = await prisma.profile.upsert({
    where: { userId: session.user.id },
    update: {
      ...(headline !== undefined && { headline }),
      ...(bio !== undefined && { bio }),
      ...(location !== undefined && { location }),
      ...(website !== undefined && { website }),
      ...(linkedinUrl !== undefined && { linkedinUrl }),
      ...(skills !== undefined && { skills }),
      ...(isOpenToWork !== undefined && { isOpenToWork }),
      ...(currentTitle !== undefined && { currentTitle }),
      ...(currentCompany !== undefined && { currentCompany }),
      ...(industry !== undefined && { industry }),
      ...(yearsOfExperience !== undefined && { yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : null }),
      ...(phone !== undefined && { phone }),
    },
    create: {
      userId: session.user.id,
      headline: headline ?? '',
      bio, location, website, linkedinUrl,
      skills: skills ?? [],
      isOpenToWork: isOpenToWork ?? false,
      currentTitle, currentCompany, industry,
      yearsOfExperience: yearsOfExperience ? Number(yearsOfExperience) : null,
      phone,
    },
  })
  return NextResponse.json({ profile })
}
