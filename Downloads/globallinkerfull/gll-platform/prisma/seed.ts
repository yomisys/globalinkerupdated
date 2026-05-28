import { PrismaClient } from '@prisma/client'
import bcrypt from 'bcryptjs'

const prisma = new PrismaClient()

function makeSlug(title: string, company: string) {
  return (title + '-' + company).toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')
}

async function main() {
  const hash = await bcrypt.hash('admin123456', 12)
  const admin = await prisma.user.upsert({
    where: { email: 'admin@globallinkers.com' },
    update: {},
    create: {
      name: 'GLL Admin',
      email: 'admin@globallinkers.com',
      password: hash,
      role: 'ADMIN',
      profile: { create: { headline: 'Platform Administrator' } },
    },
  })

  const jobsData = [
    { title: 'Senior HR Manager', companyName: 'First Bank Nigeria',
      location: 'Lagos Island, Lagos', jobType: 'FULL_TIME' as const,
      experienceLevel: 'SENIOR' as const, industry: 'Banking & Finance',
      description: '<p>We seek a Senior HR Manager to lead our people operations and drive HR strategy across the bank.</p>',
      salaryMin: 800000, salaryMax: 1200000,
      skillsRequired: ['HR Management', 'Recruitment', 'Labour Law'],
      isFeatured: true, isGllManaged: true },
    { title: 'Software Engineer', companyName: 'Interswitch Group',
      location: 'Victoria Island, Lagos', jobType: 'FULL_TIME' as const,
      experienceLevel: 'MID' as const, industry: 'Technology',
      description: '<p>Join our engineering team building next-generation payment infrastructure for Africa.</p>',
      salaryMin: 600000, salaryMax: 900000,
      skillsRequired: ['React', 'Node.js', 'PostgreSQL'],
      isFeatured: true },
    { title: 'Finance Analyst', companyName: 'Dangote Industries',
      location: 'Ikoyi, Lagos', jobType: 'FULL_TIME' as const,
      experienceLevel: 'MID' as const, industry: 'Manufacturing',
      description: '<p>Support the CFO office with financial modeling, reporting, and variance analysis.</p>',
      salaryMin: 500000, salaryMax: 750000,
      skillsRequired: ['Financial Modeling', 'Excel', 'PowerBI'],
      isFeatured: true, isGllManaged: true },
    { title: 'Procurement Officer', companyName: 'Seplat Energy',
      location: 'Abuja, FCT', jobType: 'FULL_TIME' as const,
      experienceLevel: 'ENTRY' as const, industry: 'Oil & Gas',
      description: '<p>Manage procurement activities supporting upstream operations.</p>',
      salaryMin: 300000, salaryMax: 450000,
      skillsRequired: ['Procurement', 'Supply Chain', 'SAP'] },
    { title: 'Head of Marketing', companyName: 'Flutterwave',
      location: 'Remote (Nigeria)', jobType: 'REMOTE' as const,
      experienceLevel: 'LEAD' as const, industry: 'Technology',
      description: '<p>Lead our pan-African marketing strategy and brand growth initiatives.</p>',
      salaryMin: 1000000, salaryMax: 1500000,
      skillsRequired: ['Digital Marketing', 'Brand Strategy', 'Growth'],
      isFeatured: true },
    { title: 'Legal Counsel', companyName: 'Zenith Bank Plc',
      location: 'Lagos, Nigeria', jobType: 'FULL_TIME' as const,
      experienceLevel: 'SENIOR' as const, industry: 'Banking & Finance',
      description: '<p>Provide expert legal advisory services to the bank and its subsidiaries.</p>',
      salaryMin: 900000, salaryMax: 1300000,
      skillsRequired: ['Corporate Law', 'Banking Regulations', 'Contract Drafting'] },
  ]

  for (const j of jobsData) {
    const slug = makeSlug(j.title, j.companyName)
    await prisma.jobListing.upsert({
      where: { slug },
      update: {},
      create: { ...j, slug, salaryCurrency: 'NGN', salaryVisible: true,
                isActive: true, isFeatured: (j as any).isFeatured ?? false,
                isGllManaged: (j as any).isGllManaged ?? false,
                deadline: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
                postedById: admin.id },
    })
  }

  await prisma.talentPool.createMany({
    skipDuplicates: true,
    data: [
      { fullName: 'Amaka Okonkwo', email: 'amaka@example.com',
        industry: 'Banking & Finance', jobFunction: 'Human Resources',
        yearsOfExperience: 5, skills: ['Recruitment', 'HRIS', 'Training'],
        location: 'Lagos', status: 'ACTIVE' },
      { fullName: 'Emeka Eze', email: 'emeka@example.com',
        industry: 'Technology', jobFunction: 'Information Technology',
        yearsOfExperience: 3, skills: ['React', 'Node.js', 'MongoDB'],
        location: 'Abuja', status: 'ACTIVE' },
      { fullName: 'Ngozi Adeyemi', email: 'ngozi@example.com',
        industry: 'Healthcare', jobFunction: 'Administration',
        yearsOfExperience: 8, skills: ['Operations', 'Project Management'],
        location: 'Port Harcourt', status: 'CONTACTED' },
    ],
  })

  console.log('Seed complete. Admin: admin@globallinkers.com / admin123456')
}

main().catch(console.error).finally(() => prisma.$disconnect())
