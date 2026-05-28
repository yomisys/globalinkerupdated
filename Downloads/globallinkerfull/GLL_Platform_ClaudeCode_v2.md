# GLL Platform — Claude Code Build Script v2
### Global Linkers Ltd | Connecting Talent to Opportunity
### Stack: Next.js 14 · PostgreSQL · Prisma · Auth.js · MinIO · Docker Compose

---

## WHAT THIS BUILDS

A world-class, production-grade HR and recruitment platform for **Global Linkers Ltd (GLL)** with:
- Public job board with full apply flow
- Professional networking feed (thoughts, articles, achievements)
- Talent Pool registration (job seekers profile themselves into GLL's database)
- B2B services showcase with inquiry form
- Authenticated user dashboard
- Admin dashboard (talent pool search/export, jobs, applications, B2B leads)

**Local dev = Docker Compose. VPS deployment = same Docker Compose + Nginx.**
Zero cloud vendor lock-in. You own the database, files, and server.

---

## BRAND

- **Colors**: Navy `#1C3A6E` · Gold `#F5A623` · Dark `#1A1A2E` · Background `#F7F8FC`
- **Fonts**: `Playfair Display` (headings) + `DM Sans` (body) — Google Fonts
- **Logo**: `/public/gll-logo.jpg` — copy the GLL logo file here after scaffolding
- **Tone**: Premium Nigerian HR firm. Professional, warm, confident. Not generic.

---

## STEP 0 — PREREQUISITES

```bash
node --version       # Need 18+
docker --version     # Need Docker Desktop running
git --version
npm install -g pnpm
```

---

## STEP 1 — SCAFFOLD THE PROJECT

```bash
pnpm create next-app@latest gll-platform \
  --typescript --tailwind --eslint --app --src-dir \
  --import-alias "@/*" --no-turbopack

cd gll-platform
```

---

## STEP 2 — INSTALL ALL DEPENDENCIES

```bash
pnpm add prisma @prisma/client
pnpm add next-auth@beta @auth/prisma-adapter
pnpm add bcryptjs
pnpm add -D @types/bcryptjs

pnpm add react-hook-form @hookform/resolvers zod
pnpm add @tiptap/react @tiptap/pm @tiptap/starter-kit \
  @tiptap/extension-placeholder @tiptap/extension-link

pnpm add minio
pnpm add nodemailer
pnpm add -D @types/nodemailer

pnpm add lucide-react clsx tailwind-merge class-variance-authority date-fns slugify
pnpm add @radix-ui/react-dialog @radix-ui/react-dropdown-menu \
  @radix-ui/react-tabs @radix-ui/react-select @radix-ui/react-separator \
  @radix-ui/react-toast @radix-ui/react-avatar @radix-ui/react-progress \
  @radix-ui/react-checkbox @radix-ui/react-label @radix-ui/react-switch

pnpx prisma init
```

---

## STEP 3 — DOCKER COMPOSE

Create `docker-compose.yml` in the project root:

```yaml
version: '3.9'

services:
  postgres:
    image: postgres:16-alpine
    container_name: gll_postgres
    restart: unless-stopped
    environment:
      POSTGRES_USER: gll_user
      POSTGRES_PASSWORD: gll_secret_2025
      POSTGRES_DB: gll_platform
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U gll_user -d gll_platform"]
      interval: 10s
      timeout: 5s
      retries: 5

  minio:
    image: minio/minio:latest
    container_name: gll_minio
    restart: unless-stopped
    command: server /data --console-address ":9001"
    environment:
      MINIO_ROOT_USER: gll_minio_admin
      MINIO_ROOT_PASSWORD: gll_minio_secret_2025
    volumes:
      - minio_data:/data
    ports:
      - "9000:9000"
      - "9001:9001"

  # Uncomment for VPS production deployment:
  # app:
  #   build: .
  #   container_name: gll_app
  #   restart: unless-stopped
  #   ports:
  #     - "3000:3000"
  #   env_file: .env
  #   depends_on:
  #     - postgres
  #     - minio

volumes:
  postgres_data:
  minio_data:
```

Create `Dockerfile` (used when deploying to VPS):

```dockerfile
FROM node:20-alpine AS base
RUN npm install -g pnpm

FROM base AS deps
WORKDIR /app
COPY package.json pnpm-lock.yaml ./
RUN pnpm install --frozen-lockfile

FROM base AS builder
WORKDIR /app
COPY --from=deps /app/node_modules ./node_modules
COPY . .
RUN pnpx prisma generate
RUN pnpm build

FROM base AS runner
WORKDIR /app
ENV NODE_ENV=production
COPY --from=builder /app/.next/standalone ./
COPY --from=builder /app/.next/static ./.next/static
COPY --from=builder /app/public ./public
COPY --from=builder /app/prisma ./prisma
EXPOSE 3000
CMD ["node", "server.js"]
```

Add to `next.config.ts`:

```typescript
const nextConfig = {
  output: 'standalone',
  images: { domains: ['localhost'] },
}
export default nextConfig
```

---

## STEP 4 — ENVIRONMENT VARIABLES

Create `.env`:

```env
# Database
DATABASE_URL="postgresql://gll_user:gll_secret_2025@localhost:5432/gll_platform"

# Auth.js — generate secret: openssl rand -base64 32
AUTH_SECRET="REPLACE_WITH_GENERATED_SECRET"
AUTH_URL="http://localhost:3000"

# MinIO
MINIO_ENDPOINT="localhost"
MINIO_PORT="9000"
MINIO_ACCESS_KEY="gll_minio_admin"
MINIO_SECRET_KEY="gll_minio_secret_2025"
MINIO_BUCKET_AVATARS="gll-avatars"
MINIO_BUCKET_CVS="gll-cvs"
MINIO_BUCKET_LOGOS="gll-logos"
MINIO_USE_SSL="false"

# Email — use Mailtrap.io free plan for local testing
SMTP_HOST="smtp.mailtrap.io"
SMTP_PORT="2525"
SMTP_USER="your_mailtrap_user"
SMTP_PASS="your_mailtrap_pass"
SMTP_FROM="GLL Platform <hello@globallinkers.com>"
ADMIN_EMAIL="admin@globallinkers.com"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NEXT_PUBLIC_APP_NAME="Global Linkers Ltd"
```

---

## STEP 5 — PRISMA SCHEMA

Replace `prisma/schema.prisma` entirely:

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "postgresql"
  url      = env("DATABASE_URL")
}

model User {
  id            String    @id @default(cuid())
  name          String?
  email         String    @unique
  emailVerified DateTime?
  image         String?
  password      String?
  role          UserRole  @default(JOB_SEEKER)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt

  accounts     Account[]
  sessions     Session[]
  profile      Profile?
  posts        Post[]
  applications Application[]
  savedJobs    SavedJob[]
  likes        PostLike[]
  comments     PostComment[]
  following    Follow[]     @relation("Follower")
  followers    Follow[]     @relation("Following")
  jobListings  JobListing[]
}

enum UserRole { JOB_SEEKER PROFESSIONAL EMPLOYER ADMIN }

model Account {
  id                String  @id @default(cuid())
  userId            String
  type              String
  provider          String
  providerAccountId String
  refresh_token     String? @db.Text
  access_token      String? @db.Text
  expires_at        Int?
  token_type        String?
  scope             String?
  id_token          String? @db.Text
  session_state     String?
  user              User    @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@unique([provider, providerAccountId])
}

model Session {
  id           String   @id @default(cuid())
  sessionToken String   @unique
  userId       String
  expires      DateTime
  user         User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model VerificationToken {
  identifier String
  token      String   @unique
  expires    DateTime
  @@unique([identifier, token])
}

model Profile {
  id                String   @id @default(cuid())
  userId            String   @unique
  phone             String?
  headline          String?
  bio               String?  @db.Text
  location          String?
  website           String?
  linkedinUrl       String?
  avatarUrl         String?
  cvUrl             String?
  isOpenToWork      Boolean  @default(false)
  isVerified        Boolean  @default(false)
  skills            String[]
  yearsOfExperience Int?
  currentCompany    String?
  currentTitle      String?
  industry          String?
  followersCount    Int      @default(0)
  followingCount    Int      @default(0)
  createdAt         DateTime @default(now())
  updatedAt         DateTime @updatedAt
  user              User     @relation(fields: [userId], references: [id], onDelete: Cascade)
}

model TalentPool {
  id                   String       @id @default(cuid())
  fullName             String
  email                String
  phone                String?
  location             String?
  yearsOfExperience    Int?
  highestQualification String?
  fieldOfStudy         String?
  industry             String
  jobFunction          String
  currentRole          String?
  desiredRole          String?
  skills               String[]
  salaryMin            Int?
  salaryMax            Int?
  employmentTypes      String[]
  cvUrl                String?
  linkedinUrl          String?
  availableFrom        DateTime?
  notes                String?      @db.Text
  source               String       @default("website")
  status               TalentStatus @default(ACTIVE)
  createdAt            DateTime     @default(now())
  updatedAt            DateTime     @updatedAt
}

enum TalentStatus { ACTIVE CONTACTED PLACED INACTIVE }

model JobListing {
  id               String          @id @default(cuid())
  title            String
  slug             String          @unique
  companyName      String
  companyLogoUrl   String?
  location         String
  jobType          JobType
  experienceLevel  ExperienceLevel
  industry         String
  description      String          @db.Text
  requirements     String?         @db.Text
  responsibilities String?         @db.Text
  salaryMin        Int?
  salaryMax        Int?
  salaryCurrency   String          @default("NGN")
  salaryVisible    Boolean         @default(true)
  skillsRequired   String[]
  deadline         DateTime?
  isFeatured       Boolean         @default(false)
  isActive         Boolean         @default(true)
  isGllManaged     Boolean         @default(false)
  isSponsored      Boolean         @default(false)
  viewsCount       Int             @default(0)
  postedById       String?
  createdAt        DateTime        @default(now())
  updatedAt        DateTime        @updatedAt

  postedBy     User?         @relation(fields: [postedById], references: [id])
  applications Application[]
  savedBy      SavedJob[]

  @@index([isActive, isFeatured])
  @@index([industry])
}

enum JobType { FULL_TIME PART_TIME CONTRACT REMOTE HYBRID INTERNSHIP }
enum ExperienceLevel { ENTRY MID SENIOR LEAD EXECUTIVE }

model Application {
  id          String            @id @default(cuid())
  jobId       String
  applicantId String
  coverLetter String?           @db.Text
  cvUrl       String?
  status      ApplicationStatus @default(SUBMITTED)
  notes       String?           @db.Text
  appliedAt   DateTime          @default(now())
  updatedAt   DateTime          @updatedAt
  job         JobListing        @relation(fields: [jobId], references: [id], onDelete: Cascade)
  applicant   User              @relation(fields: [applicantId], references: [id], onDelete: Cascade)
  @@unique([jobId, applicantId])
}

enum ApplicationStatus { SUBMITTED REVIEWING SHORTLISTED INTERVIEW OFFERED HIRED REJECTED }

model SavedJob {
  userId  String
  jobId   String
  savedAt DateTime   @default(now())
  user    User       @relation(fields: [userId], references: [id], onDelete: Cascade)
  job     JobListing @relation(fields: [jobId], references: [id], onDelete: Cascade)
  @@id([userId, jobId])
}

model Post {
  id            String    @id @default(cuid())
  authorId      String
  content       String    @db.Text
  postType      PostType  @default(THOUGHT)
  mediaUrls     String[]
  tags          String[]
  likesCount    Int       @default(0)
  commentsCount Int       @default(0)
  isPublished   Boolean   @default(true)
  isPinned      Boolean   @default(false)
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
  author        User      @relation(fields: [authorId], references: [id], onDelete: Cascade)
  likes         PostLike[]
  comments      PostComment[]
}

enum PostType { THOUGHT ARTICLE ACHIEVEMENT QUESTION JOB_SHARE }

model PostLike {
  postId    String
  userId    String
  createdAt DateTime @default(now())
  post      Post     @relation(fields: [postId], references: [id], onDelete: Cascade)
  user      User     @relation(fields: [userId], references: [id], onDelete: Cascade)
  @@id([postId, userId])
}

model PostComment {
  id        String        @id @default(cuid())
  postId    String
  authorId  String
  content   String        @db.Text
  parentId  String?
  createdAt DateTime      @default(now())
  post      Post          @relation(fields: [postId], references: [id], onDelete: Cascade)
  author    User          @relation(fields: [authorId], references: [id], onDelete: Cascade)
  parent    PostComment?  @relation("Replies", fields: [parentId], references: [id])
  replies   PostComment[] @relation("Replies")
}

model Follow {
  followerId  String
  followingId String
  createdAt   DateTime @default(now())
  follower    User     @relation("Follower", fields: [followerId], references: [id], onDelete: Cascade)
  following   User     @relation("Following", fields: [followingId], references: [id], onDelete: Cascade)
  @@id([followerId, followingId])
}

model B2BInquiry {
  id             String        @id @default(cuid())
  companyName    String
  contactName    String
  email          String
  phone          String?
  companySize    String?
  industry       String?
  servicesWanted String[]
  message        String        @db.Text
  budgetRange    String?
  timeline       String?
  status         InquiryStatus @default(NEW)
  createdAt      DateTime      @default(now())
  updatedAt      DateTime      @updatedAt
}

enum InquiryStatus { NEW CONTACTED PROPOSAL_SENT NEGOTIATING CONVERTED LOST }

model NewsletterSubscriber {
  id        String   @id @default(cuid())
  email     String   @unique
  name      String?
  isActive  Boolean  @default(true)
  createdAt DateTime @default(now())
}
```

---

## STEP 6 — MIGRATE & SEED

```bash
# Start containers
docker compose up -d
sleep 10

# Create tables
pnpx prisma migrate dev --name init

# Browse data
pnpx prisma studio
```

Create `prisma/seed.ts`:

```typescript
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
                isActive: true, isFeatured: j.isFeatured ?? false,
                isGllManaged: j.isGllManaged ?? false,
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
```

Add to `package.json`:
```json
"prisma": { "seed": "ts-node --skip-project prisma/seed.ts" }
```

```bash
pnpx prisma db seed
```

---

## STEP 7 — CORE LIB FILES

### `src/lib/prisma.ts`
```typescript
import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined }

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['error', 'warn'] : ['error'],
})

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma
```

### `src/lib/auth.ts`
```typescript
import NextAuth from 'next-auth'
import { PrismaAdapter } from '@auth/prisma-adapter'
import Credentials from 'next-auth/providers/credentials'
import bcrypt from 'bcryptjs'
import { prisma } from './prisma'
import { z } from 'zod'

const schema = z.object({ email: z.string().email(), password: z.string().min(6) })

export const { handlers, auth, signIn, signOut } = NextAuth({
  adapter: PrismaAdapter(prisma),
  session: { strategy: 'jwt' },
  pages: { signIn: '/login' },
  providers: [
    Credentials({
      async authorize(credentials) {
        const parsed = schema.safeParse(credentials)
        if (!parsed.success) return null
        const user = await prisma.user.findUnique({
          where: { email: parsed.data.email },
          include: { profile: true },
        })
        if (!user?.password) return null
        const valid = await bcrypt.compare(parsed.data.password, user.password)
        if (!valid) return null
        return { id: user.id, email: user.email, name: user.name,
                 role: user.role, image: user.profile?.avatarUrl ?? null }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) { token.id = user.id; token.role = (user as any).role }
      return token
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string
        ;(session.user as any).role = token.role
      }
      return session
    },
  },
})
```

### `src/lib/minio.ts`
```typescript
import * as Minio from 'minio'

export const minioClient = new Minio.Client({
  endPoint: process.env.MINIO_ENDPOINT!,
  port: parseInt(process.env.MINIO_PORT!),
  useSSL: process.env.MINIO_USE_SSL === 'true',
  accessKey: process.env.MINIO_ACCESS_KEY!,
  secretKey: process.env.MINIO_SECRET_KEY!,
})

export const BUCKETS = {
  AVATARS: process.env.MINIO_BUCKET_AVATARS!,
  CVS: process.env.MINIO_BUCKET_CVS!,
  LOGOS: process.env.MINIO_BUCKET_LOGOS!,
}

export async function uploadFile(bucket: string, objectName: string, buffer: Buffer, contentType: string) {
  await minioClient.putObject(bucket, objectName, buffer, buffer.length, { 'Content-Type': contentType })
  return `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${bucket}/${objectName}`
}
```

Create `scripts/setup-minio.ts` and run it once:

```typescript
import * as Minio from 'minio'

const client = new Minio.Client({
  endPoint: 'localhost', port: 9000, useSSL: false,
  accessKey: 'gll_minio_admin', secretKey: 'gll_minio_secret_2025',
})

async function setup() {
  for (const bucket of ['gll-avatars', 'gll-cvs', 'gll-logos']) {
    if (!(await client.bucketExists(bucket))) await client.makeBucket(bucket)
    if (bucket !== 'gll-cvs') {
      await client.setBucketPolicy(bucket, JSON.stringify({
        Version: '2012-10-17',
        Statement: [{ Effect: 'Allow', Principal: { AWS: ['*'] },
          Action: ['s3:GetObject'], Resource: [`arn:aws:s3:::${bucket}/*`] }],
      }))
    }
    console.log('Ready:', bucket)
  }
}
setup().catch(console.error)
```

```bash
npx ts-node --skip-project scripts/setup-minio.ts
```

### `src/lib/email.ts`
```typescript
import nodemailer from 'nodemailer'

const transport = nodemailer.createTransport({
  host: process.env.SMTP_HOST, port: parseInt(process.env.SMTP_PORT ?? '587'),
  auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
})

const wrap = (body: string) => `
<div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto">
  <div style="background:#1C3A6E;padding:28px;text-align:center">
    <h2 style="color:#F5A623;font-family:Georgia,serif;margin:0">Global Linkers Ltd</h2>
    <p style="color:rgba(255,255,255,0.7);margin:6px 0 0;font-size:13px">Connecting Talent to Opportunity</p>
  </div>
  <div style="padding:28px;color:#1A1A2E;line-height:1.6">${body}</div>
  <div style="background:#F7F8FC;padding:16px;text-align:center;color:#64748B;font-size:12px;border-top:1px solid #E2E8F0">
    © ${new Date().getFullYear()} Global Linkers Ltd. Lagos, Nigeria.
  </div>
</div>`

export async function sendTalentPoolConfirmation(name: string, email: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: email,
    subject: "You're in the GLL Talent Pool!",
    html: wrap(`<p>Hi <strong>${name}</strong>,</p>
      <p>Your profile has been added to the <strong>GLL Talent Pool</strong>.</p>
      <p>We'll reach out when a matching opportunity arises. In the meantime, browse open roles at
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/jobs">our jobs board</a>.</p>
      <p style="color:#64748B">— The GLL Team</p>`),
  })
}

export async function notifyAdminNewTalent(name: string, industry: string, fn: string, email: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: process.env.ADMIN_EMAIL,
    subject: `New Talent Pool: ${name}`,
    html: wrap(`<p>New talent pool entry.</p>
      <table style="width:100%;border-collapse:collapse">
        <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0;color:#64748B">Name</td><td style="padding:8px;border-bottom:1px solid #E2E8F0"><strong>${name}</strong></td></tr>
        <tr><td style="padding:8px;border-bottom:1px solid #E2E8F0;color:#64748B">Industry</td><td style="padding:8px;border-bottom:1px solid #E2E8F0">${industry}</td></tr>
        <tr><td style="padding:8px;color:#64748B">Function</td><td style="padding:8px">${fn} — ${email}</td></tr>
      </table>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/talent-pool"
         style="display:inline-block;margin-top:16px;background:#F5A623;color:#1C3A6E;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        View in Admin
      </a>`),
  })
}

export async function notifyAdminB2B(company: string, contact: string, email: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: process.env.ADMIN_EMAIL,
    subject: `New B2B Inquiry: ${company}`,
    html: wrap(`<p>New B2B inquiry from <strong>${company}</strong> (${contact} — ${email}).</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/admin/inquiries"
         style="display:inline-block;margin-top:16px;background:#F5A623;color:#1C3A6E;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        View Inquiry
      </a>`),
  })
}

export async function sendApplicationConfirmation(name: string, email: string, jobTitle: string, company: string) {
  await transport.sendMail({
    from: process.env.SMTP_FROM, to: email,
    subject: `Application Received: ${jobTitle} at ${company}`,
    html: wrap(`<p>Hi <strong>${name}</strong>,</p>
      <p>Your application for <strong>${jobTitle}</strong> at <strong>${company}</strong> has been received.</p>
      <a href="${process.env.NEXT_PUBLIC_APP_URL}/dashboard/applications"
         style="display:inline-block;margin-top:16px;background:#1C3A6E;color:white;padding:10px 24px;border-radius:8px;font-weight:700;text-decoration:none">
        Track Application
      </a>`),
  })
}
```

### `src/lib/utils.ts`
```typescript
import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs))

export function formatSalary(min?: number | null, max?: number | null, currency = 'NGN') {
  if (!min && !max) return 'Salary not disclosed'
  const f = (n: number) => new Intl.NumberFormat('en-NG', { style: 'currency', currency, maximumFractionDigits: 0 }).format(n)
  if (min && max) return `${f(min)} – ${f(max)}/mo`
  if (min) return `From ${f(min)}/mo`
  return `Up to ${f(max!)}/mo`
}

export function timeAgo(date: Date | string) {
  const s = Math.floor((Date.now() - new Date(date).getTime()) / 1000)
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s/60)}m ago`
  if (s < 86400) return `${Math.floor(s/3600)}h ago`
  if (s < 604800) return `${Math.floor(s/86400)}d ago`
  return new Date(date).toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' })
}

export const INDUSTRIES = [
  'Banking & Finance','Oil & Gas','Technology','Telecommunications','Healthcare',
  'Manufacturing','FMCG','Consulting','Real Estate','Education','Logistics',
  'Agriculture','Media & Entertainment','Government','NGO/Non-profit','Legal',
  'Insurance','Retail','Other'
]

export const JOB_FUNCTIONS = [
  'Accounting & Finance','Administration','Business Development','Customer Service',
  'Engineering','Human Resources','Information Technology','Legal',
  'Marketing & Communications','Operations','Procurement & Supply Chain',
  'Project Management','Research & Analytics','Sales','Strategy','Other'
]

export const GLL_SERVICES = [
  { id: 'recruitment', label: 'Recruitment & Talent Acquisition', icon: '👥',
    desc: 'Full-cycle recruitment, executive search, onboarding design, and panel participation.' },
  { id: 'hr-admin', label: 'HR Administration & Compliance', icon: '📋',
    desc: 'HR audits, contracts, statutory compliance, and policy handbook development.' },
  { id: 'outsourced-hr', label: 'Outsourced HR Services', icon: '🏢',
    desc: 'Fully outsourced HR department, monthly advisory, and payroll management.' },
  { id: 'performance', label: 'Performance Management', icon: '📈',
    desc: 'KPI/OKR frameworks, competency models, PIPs, and review system design.' },
  { id: 'hr-strategy', label: 'HR Strategy & Org Development', icon: '🎯',
    desc: 'Workforce planning, org structure, succession planning, culture change.' },
  { id: 'employee-relations', label: 'Employee Relations', icon: '🤝',
    desc: 'Conflict resolution, engagement strategies, grievance handling, mediation.' },
]
```

---

## STEP 8 — MIDDLEWARE

### `src/middleware.ts`
```typescript
import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const role = (req.auth?.user as any)?.role

  if (nextUrl.pathname.startsWith('/dashboard') && !isLoggedIn)
    return NextResponse.redirect(new URL(`/login?next=${nextUrl.pathname}`, req.url))

  if (nextUrl.pathname.startsWith('/admin') && role !== 'ADMIN')
    return NextResponse.redirect(new URL('/', req.url))

  return NextResponse.next()
})

export const config = { matcher: ['/dashboard/:path*', '/admin/:path*'] }
```

---

## STEP 9 — API ROUTES

### `src/app/api/auth/[...nextauth]/route.ts`
```typescript
import { handlers } from '@/lib/auth'
export const { GET, POST } = handlers
```

### `src/app/api/auth/register/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import bcrypt from 'bcryptjs'
import { prisma } from '@/lib/prisma'
import { z } from 'zod'

const schema = z.object({
  name: z.string().min(2), email: z.string().email(), password: z.string().min(8),
})

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const { name, email, password } = parsed.data
  if (await prisma.user.findUnique({ where: { email } }))
    return NextResponse.json({ error: 'Email already registered' }, { status: 409 })
  const user = await prisma.user.create({
    data: { name, email, password: await bcrypt.hash(password, 12),
            profile: { create: {} } },
  })
  return NextResponse.json({ success: true, id: user.id }, { status: 201 })
}
```

### `src/app/api/upload/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { minioClient, BUCKETS } from '@/lib/minio'
import { randomUUID } from 'crypto'

export async function POST(req: NextRequest) {
  const form = await req.formData()
  const file = form.get('file') as File
  const type = (form.get('type') as string) ?? 'avatar'
  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  const maxMB = type === 'cv' ? 5 : 2
  if (file.size > maxMB * 1024 * 1024)
    return NextResponse.json({ error: `Max ${maxMB}MB` }, { status: 413 })
  const buf = Buffer.from(await file.arrayBuffer())
  const ext = file.name.split('.').pop()
  const name = `${randomUUID()}.${ext}`
  const bucket = type === 'cv' ? BUCKETS.CVS : type === 'logo' ? BUCKETS.LOGOS : BUCKETS.AVATARS
  await minioClient.putObject(bucket, name, buf, buf.length, { 'Content-Type': file.type })
  const url = `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}/${bucket}/${name}`
  return NextResponse.json({ url })
}
```

### `src/app/api/talent-pool/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { sendTalentPoolConfirmation, notifyAdminNewTalent } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({
  fullName: z.string().min(2), email: z.string().email(), phone: z.string().optional(),
  location: z.string().optional(), yearsOfExperience: z.number().int().min(0).optional(),
  highestQualification: z.string().optional(), fieldOfStudy: z.string().optional(),
  industry: z.string().min(1), jobFunction: z.string().min(1),
  currentRole: z.string().optional(), desiredRole: z.string().optional(),
  skills: z.array(z.string()).optional(), salaryMin: z.number().optional(),
  salaryMax: z.number().optional(), employmentTypes: z.array(z.string()).optional(),
  cvUrl: z.string().optional(), linkedinUrl: z.string().optional(),
  availableFrom: z.string().optional(), notes: z.string().optional(),
  source: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
  const d = parsed.data
  const exists = await prisma.talentPool.findFirst({ where: { email: d.email } })
  if (exists) return NextResponse.json({ error: 'Email already in talent pool' }, { status: 409 })
  const entry = await prisma.talentPool.create({
    data: { ...d, skills: d.skills ?? [], employmentTypes: d.employmentTypes ?? [],
            availableFrom: d.availableFrom ? new Date(d.availableFrom) : undefined },
  })
  Promise.all([
    sendTalentPoolConfirmation(d.fullName, d.email),
    notifyAdminNewTalent(d.fullName, d.industry, d.jobFunction, d.email),
  ]).catch(console.error)
  return NextResponse.json({ success: true, id: entry.id }, { status: 201 })
}
```

### `src/app/api/b2b/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { notifyAdminB2B } from '@/lib/email'
import { z } from 'zod'

const schema = z.object({
  companyName: z.string().min(2), contactName: z.string().min(2),
  email: z.string().email(), phone: z.string().optional(),
  companySize: z.string().optional(), industry: z.string().optional(),
  servicesWanted: z.array(z.string()).min(1), message: z.string().min(20),
  budgetRange: z.string().optional(), timeline: z.string().optional(),
})

export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json())
  if (!parsed.success) return NextResponse.json({ error: 'Validation failed' }, { status: 400 })
  const inquiry = await prisma.b2BInquiry.create({ data: parsed.data })
  notifyAdminB2B(parsed.data.companyName, parsed.data.contactName, parsed.data.email).catch(console.error)
  return NextResponse.json({ success: true, id: inquiry.id }, { status: 201 })
}
```

### `src/app/api/jobs/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function GET(req: NextRequest) {
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const limit = parseInt(p.get('limit') ?? '12')
  const where: any = { isActive: true }
  const q = p.get('q')
  if (q) where.OR = [
    { title: { contains: q, mode: 'insensitive' } },
    { companyName: { contains: q, mode: 'insensitive' } },
  ]
  if (p.get('industry')) where.industry = p.get('industry')
  if (p.get('jobType')) where.jobType = p.get('jobType')
  if (p.get('experienceLevel')) where.experienceLevel = p.get('experienceLevel')
  if (p.get('featured') === 'true') where.isFeatured = true
  if (p.get('gllManaged') === 'true') where.isGllManaged = true
  const [jobs, total] = await Promise.all([
    prisma.jobListing.findMany({ where, orderBy: [{ isFeatured: 'desc' }, { createdAt: 'desc' }],
      skip: (page-1)*limit, take: limit }),
    prisma.jobListing.count({ where }),
  ])
  return NextResponse.json({ jobs, total, pages: Math.ceil(total/limit) })
}
```

### `src/app/api/posts/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const page = parseInt(new URL(req.url).searchParams.get('page') ?? '1')
  const posts = await prisma.post.findMany({
    where: { isPublished: true },
    include: {
      author: { select: { id:true, name:true,
        profile: { select: { headline:true, avatarUrl:true, isVerified:true } } } },
      _count: { select: { likes:true, comments:true } },
    },
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    skip: (page-1)*10, take: 10,
  })
  return NextResponse.json({ posts })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { content, postType, tags } = await req.json()
  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })
  const post = await prisma.post.create({
    data: { content, postType: postType ?? 'THOUGHT', tags: tags ?? [],
            authorId: session.user.id },
    include: { author: { select: { id:true, name:true,
      profile: { select: { headline:true, avatarUrl:true, isVerified:true } } } } }
  })
  return NextResponse.json({ post }, { status: 201 })
}
```

### `src/app/api/posts/[id]/like/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(_: NextRequest, { params }: { params: { id: string } }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id: postId } = params
  const userId = session.user.id
  const existing = await prisma.postLike.findUnique({ where: { postId_userId: { postId, userId } } })
  if (existing) {
    await prisma.$transaction([
      prisma.postLike.delete({ where: { postId_userId: { postId, userId } } }),
      prisma.post.update({ where: { id: postId }, data: { likesCount: { decrement: 1 } } }),
    ])
    return NextResponse.json({ liked: false })
  }
  await prisma.$transaction([
    prisma.postLike.create({ data: { postId, userId } }),
    prisma.post.update({ where: { id: postId }, data: { likesCount: { increment: 1 } } }),
  ])
  return NextResponse.json({ liked: true })
}
```

### `src/app/api/admin/talent-pool/route.ts`
```typescript
import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await auth()
  if ((session?.user as any)?.role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const q = p.get('q') ?? ''
  const where: any = {}
  if (q) where.OR = [
    { fullName: { contains: q, mode: 'insensitive' } },
    { email: { contains: q, mode: 'insensitive' } },
    { currentRole: { contains: q, mode: 'insensitive' } },
    { desiredRole: { contains: q, mode: 'insensitive' } },
    { skills: { has: q } },
  ]
  if (p.get('industry')) where.industry = p.get('industry')
  if (p.get('status')) where.status = p.get('status')
  const [entries, total] = await Promise.all([
    prisma.talentPool.findMany({ where, orderBy: { createdAt: 'desc' }, skip: (page-1)*20, take: 20 }),
    prisma.talentPool.count({ where }),
  ])
  return NextResponse.json({ entries, total, pages: Math.ceil(total/20) })
}
```

### `src/app/api/admin/export/talent-pool/route.ts`
```typescript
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
```

---

## STEP 10 — GLOBAL STYLES

Replace `src/app/globals.css`:

```css
@import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,800;1,400&family=DM+Sans:wght@300;400;500;600;700&display=swap');
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --navy: #1C3A6E;
  --navy-dark: #0F2347;
  --navy-light: #2D5293;
  --gold: #F5A623;
  --gold-dark: #D4891C;
  --gold-pale: #FEF3C7;
  --text: #1A1A2E;
  --muted: #64748B;
  --bg: #F7F8FC;
  --border: #E2E8F0;
  --white: #FFFFFF;
  --shadow-sm: 0 1px 3px rgba(28,58,110,0.08);
  --shadow-md: 0 4px 16px rgba(28,58,110,0.12);
  --shadow-lg: 0 8px 32px rgba(28,58,110,0.16);
  --shadow-gold: 0 4px 20px rgba(245,166,35,0.35);
}

* { box-sizing: border-box; }
body { font-family: 'DM Sans', sans-serif; color: var(--text); background: var(--bg); -webkit-font-smoothing: antialiased; }
h1,h2,h3,h4 { font-family: 'Playfair Display', serif; }

.btn-gold { @apply inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer; background:var(--gold); color:var(--navy); }
.btn-gold:hover { background:var(--gold-dark); box-shadow:var(--shadow-gold); transform:translateY(-1px); }
.btn-navy { @apply inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer; background:var(--navy); color:white; }
.btn-navy:hover { background:var(--navy-dark); transform:translateY(-1px); }
.btn-outline { @apply inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer; border:2px solid var(--navy); color:var(--navy); background:transparent; }
.btn-outline:hover { background:var(--navy); color:white; }
.btn-outline-white { @apply inline-flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm transition-all duration-200 cursor-pointer; border:2px solid rgba(255,255,255,0.5); color:white; background:transparent; }
.btn-outline-white:hover { background:rgba(255,255,255,0.1); border-color:white; }

.card { @apply bg-white rounded-2xl border transition-all duration-200; border-color:var(--border); box-shadow:var(--shadow-sm); }
.card:hover { box-shadow:var(--shadow-md); }
.card-lift:hover { transform:translateY(-3px); box-shadow:var(--shadow-lg); }

.badge { @apply inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold; }
.badge-navy { background:var(--navy); color:white; }
.badge-gold { background:var(--gold-pale); color:var(--navy); }
.badge-green { @apply bg-emerald-100 text-emerald-700; }
.badge-amber { @apply bg-amber-100 text-amber-700; }
.badge-blue { @apply bg-blue-100 text-blue-700; }
.badge-red { @apply bg-red-100 text-red-700; }
.badge-purple { @apply bg-purple-100 text-purple-700; }

.form-input { @apply w-full px-4 py-3 rounded-xl border text-sm font-medium transition-all outline-none bg-white; border-color:var(--border); color:var(--text); }
.form-input:focus { border-color:var(--navy); box-shadow:0 0 0 3px rgba(28,58,110,0.1); }
.form-label { @apply block text-sm font-semibold mb-1.5; color:var(--text); }
.form-error { @apply text-xs text-red-500 mt-1; }

.hero-bg { background:linear-gradient(135deg,#0F2347 0%,#1C3A6E 45%,#2D5293 100%); }
.gold-mesh::before { content:''; position:absolute; inset:0; background:radial-gradient(ellipse 60% 50% at 80% 20%,rgba(245,166,35,0.18) 0%,transparent 60%),radial-gradient(ellipse 40% 40% at 15% 80%,rgba(245,166,35,0.08) 0%,transparent 60%); pointer-events:none; }

.section-navy { background:var(--navy); color:white; }
.section-gold-gradient { background:linear-gradient(135deg,var(--gold) 0%,var(--gold-dark) 100%); color:var(--navy); }

::-webkit-scrollbar { width:6px; }
::-webkit-scrollbar-track { background:var(--bg); }
::-webkit-scrollbar-thumb { background:var(--border); border-radius:3px; }
::-webkit-scrollbar-thumb:hover { background:var(--muted); }

.ProseMirror { @apply min-h-28 p-4 outline-none; }
.ProseMirror p.is-editor-empty:first-child::before { content:attr(data-placeholder); float:left; color:var(--muted); pointer-events:none; height:0; }
```

---

## STEP 11 — PAGE IMPLEMENTATIONS

### HOME PAGE `src/app/(main)/page.tsx`

Build a server component that fetches featured jobs and renders 10 sections:

**Section 1 — HERO** (full viewport, `hero-bg gold-mesh relative overflow-hidden`)
- Animated floating shapes (CSS keyframes: float up, fade, rotate)
- H1: `"Connecting Talent"` line 1, `"to Opportunity."` line 2 in gold
- Subline: "Nigeria's premier HR platform — find jobs, grow your network, launch your career."
- Buttons: `btn-gold "Browse Jobs"` + `btn-outline-white "Join Talent Pool"`
- Stats strip below hero: gradient card — "500+ Jobs · 2,000+ Professionals · 150+ Companies"

**Section 2 — SEARCH BAR** (floating white card with shadow, negative margin to overlap hero)
- Three inputs: keyword, location, industry select
- Gold "Search" button
- Trending: `#HR Manager` `#Software Engineer` `#Finance Analyst` as clickable tags

**Section 3 — FEATURED JOBS**
- Fetch from `/api/jobs?featured=true&limit=6`
- Section title: "Featured Opportunities"
- 3-col responsive grid → `JobCard` components
- "View all jobs →" gold link

**Section 4 — GLL SERVICES** (`section-navy`)
- Title: "HR Solutions Built for Growing Businesses" (white Playfair)
- 6 cards from `GLL_SERVICES` — icon, title, one-line desc
- CTA: `btn-gold "Request a Free Consultation"`

**Section 5 — NETWORK PREVIEW** (light bg)
- Title: "Join the Conversation"
- 3 placeholder post cards showing the network feed concept
- CTA: "Explore the Network →"

**Section 6 — TALENT POOL CTA** (`section-gold-gradient`)
- Title: "Not seeing your role?"
- "Register in our Talent Pool — opportunities come to you."
- 3-step how-it-works icons
- `btn-navy "Join the Talent Pool"`

**Section 7 — ABOUT GLL** (white bg)
- Brief company intro from the GLL profile document
- 5 core values as icon cards

**Section 8 — TESTIMONIALS** (light bg)
- 3 hardcoded testimonials: avatar initials, name, title, quote (placeholder)

**Section 9 — NEWSLETTER** (`section-navy`)
- Email input + `btn-gold "Subscribe"`
- POST to `/api/newsletter`

**Section 10 — FOOTER**
- GLL logo + tagline
- 4-column links: Company | Services | Platform | Connect
- Copyright line

---

### JOBS PAGE `src/app/(main)/jobs/page.tsx`

Client component with URL search params driving filters:
```
Left sidebar (desktop, 260px wide, sticky):
  - "Filters" heading + "Clear All" link
  - Keyword input (controlled, debounced 300ms)
  - Job Type: Full-time, Part-time, Contract, Remote, Hybrid, Internship (checkboxes)
  - Experience: Entry, Mid, Senior, Lead, Executive (checkboxes)
  - Industry (select dropdown from INDUSTRIES)
  - GLL Managed Only (toggle switch)

Right: job grid
  - "X jobs found" count + Sort dropdown
  - 3-col grid of JobCard
  - Loading skeleton (gray pulsing cards)
  - Pagination: prev/next + page numbers

Mobile: "Filters" button opens radix Dialog with same filters
```

### JOB DETAIL `src/app/(main)/jobs/[slug]/page.tsx`

Server component — fetch by slug, increment viewsCount:
```
Header: company logo (or initials avatar) + name + job title + badges
Two-column layout:
  Left (65%): tabs — Overview | Requirements | Responsibilities
    Rich text rendered as HTML (dangerouslySetInnerHTML with sanitization)
  Right (35%): sticky card
    - Salary | Type | Level | Deadline | Applications count
    - "Apply Now" btn-gold → opens radix Dialog
    - "Save Job" heart button (auth required, calls /api/saved-jobs)
    - Share: copy link button

Apply Dialog:
  - Cover letter textarea (optional)
  - CV: radio "Use my profile CV" OR "Upload CV" (file input)
  - Submit → POST /api/applications → toast success + close dialog

Related jobs: 3 cards same industry
```

### TALENT POOL `src/app/(main)/talent-pool/page.tsx`

4-step wizard, fully client-side with React state:
```
Progress bar: 4 steps in gold/navy

Step 1 — Personal
  fullName*, email*, phone*, location (Nigerian states dropdown)

Step 2 — Background
  industry*, jobFunction*, currentRole, desiredRole,
  yearsOfExperience (select), highestQualification (select), fieldOfStudy

Step 3 — Skills & Preferences
  skills: tag input (type + Enter adds chip, X removes)
  employmentTypes: multi-checkbox
  salaryMin + salaryMax: number inputs (NGN formatted)
  availableFrom: date input
  linkedinUrl: text input
  CV upload: drag-and-drop zone
    - dragover state: dashed gold border
    - on drop/select: POST to /api/upload?type=cv → store URL in state
    - show filename + size after upload

Step 4 — Almost Done
  notes: textarea
  source: "How did you hear about us?" select
  consent: checkbox (required)
  Submit → POST /api/talent-pool

Success screen:
  Gold checkmark animation
  "Thank you, [Name]!"
  "You're in the GLL Talent Pool."
  Prompt to explore jobs and network
```

### NETWORK `src/app/(main)/network/page.tsx`

Client component, real-time feel with optimistic updates:
```
3-col layout (sidebar 260px | feed flex-1 | right panel 300px)

Left sidebar:
  If logged in: mini profile card (avatar, name, headline, followers count)
  "Share Something" shortcut
  Popular hashtags

Main feed:
  PostComposer (logged in only):
    Type selector: 💭 Thought | 📝 Article | 🏆 Achievement | ❓ Question
    TipTap editor (minimal toolbar: bold, italic, link, bullet list)
    Hashtags input (type # to add)
    Submit button

  Feed (SWR or useEffect polling):
    GET /api/posts?page=1
    Each PostCard:
      Row: avatar + name + headline + verified ✓ + timestamp + "Follow" button
      Post type badge
      Content (clamped 3 lines, "Read more" toggle)
      Hashtags (gold text)
      Engagement bar: 👍 [count] 💬 [count] ↗ Share
      Optimistic like: click → immediate count +1 → API call → revert if error
      Comments: first 2 shown inline, "View all X comments" expands rest

  Infinite scroll: IntersectionObserver on last card → fetch next page

Right panel:
  "People to Follow" — GET /api/users?limit=5&role=PROFESSIONAL
  "Latest Jobs" — 3 quick job links
  GLL B2B ad (hardcoded navy card)
```

### SERVICES `src/app/(main)/services/page.tsx`

```
Hero: "Outsource Your HR Headaches to the Experts" on navy bg
6 service sections (accordion, open one at a time):
  Each: icon + title + description + sub-services list
"How We Work" — 4-step numbered timeline
Pricing: 3 tiers (Starter | Growth | Enterprise), checklist per tier, "Contact for Pricing" CTA
FAQ accordion (5 questions using Radix Collapsible)
CTA banner: btn-gold → /contact
```

### CONTACT `src/app/(main)/contact/page.tsx`

```
Two-column:
  Left: contact card — address, phone, email, office hours, social icons
  Right: B2B inquiry form
    Company Name*, Contact Person*, Email*, Phone*,
    Company Size (select), Industry (select),
    Services Interested (GLL_SERVICES multi-checkbox),
    Budget Range (select), Timeline (select), Message* (textarea),
    Submit → POST /api/b2b → success message
```

### ADMIN `src/app/admin/`

```
layout.tsx: sidebar nav + main content area
  Sidebar links: Overview | Talent Pool | Jobs | B2B Inquiries | Applications | Users

page.tsx (Overview):
  6 stat cards with counts from Prisma
  Recent activity list

admin/talent-pool/page.tsx:
  Search input (searches name, email, skills by calling /api/admin/talent-pool?q=)
  Filter: industry select, status select
  Table: Name | Email | Industry | Function | Exp | Top Skills | Status | Date | Actions
  Status dropdown per row (updates via PATCH /api/admin/talent-pool/[id])
  "Export CSV" button → GET /api/admin/export/talent-pool → file download
  Pagination

admin/inquiries/page.tsx:
  Kanban board: NEW | CONTACTED | PROPOSAL SENT | NEGOTIATING | CONVERTED
  Each card: company name, contact, date, services wanted
  Click card → detail modal
  Drag or status dropdown to move cards

admin/jobs/page.tsx:
  Table of all jobs
  Toggle isFeatured, isActive per row
  "Add Job" button → form dialog
```

---

## STEP 12 — PACKAGE.JSON SCRIPTS

```json
"scripts": {
  "dev": "next dev",
  "build": "next build",
  "start": "next start",
  "db:up": "docker compose up -d",
  "db:down": "docker compose down",
  "db:reset": "docker compose down -v && docker compose up -d",
  "db:migrate": "pnpx prisma migrate dev",
  "db:seed": "pnpx prisma db seed",
  "db:studio": "pnpx prisma studio",
  "minio:setup": "npx ts-node --skip-project scripts/setup-minio.ts",
  "setup": "pnpm db:up && sleep 10 && pnpm db:migrate && pnpm db:seed && pnpm minio:setup"
},
"prisma": { "seed": "ts-node --skip-project prisma/seed.ts" }
```

### DAILY LOCAL DEV

```bash
# Terminal 1: start infrastructure
pnpm db:up

# Terminal 2: run app
pnpm dev

# Optional: browse database
pnpm db:studio
```

---

## STEP 13 — VPS DEPLOYMENT

When ready to go live (Ubuntu 22.04 VPS):

```bash
# 1. Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER && newgrp docker

# 2. Clone repo
git clone https://github.com/YOUR/gll-platform.git && cd gll-platform

# 3. Set production .env (update these values):
#   DATABASE_URL: change localhost → postgres (Docker service name)
#   AUTH_URL: https://www.globallinkers.com
#   NEXT_PUBLIC_APP_URL: https://www.globallinkers.com
#   MINIO_ENDPOINT: minio (Docker service name)
#   SMTP_*: real SMTP (Zoho Mail, Google Workspace, etc.)
#   MINIO_USE_SSL: false (nginx handles SSL)

# 4. Uncomment the `app:` service in docker-compose.yml

# 5. Build and launch
docker compose up -d --build
docker compose exec app pnpx prisma migrate deploy
docker compose exec app pnpm minio:setup

# 6. Install Nginx + SSL
sudo apt install nginx certbot python3-certbot-nginx -y
sudo certbot --nginx -d globallinkers.com -d www.globallinkers.com
```

Create `/etc/nginx/sites-available/gll`:

```nginx
server {
    listen 80;
    server_name globallinkers.com www.globallinkers.com;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl;
    server_name globallinkers.com www.globallinkers.com;
    ssl_certificate /etc/letsencrypt/live/globallinkers.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/globallinkers.com/privkey.pem;
    client_max_body_size 10M;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_cache_bypass $http_upgrade;
    }

    # MinIO public files (avatars, logos)
    location /storage/ {
        proxy_pass http://localhost:9000/;
        proxy_set_header Host $http_host;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/gll /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

---

## QUICK REFERENCE

| URL | Purpose |
|-----|---------|
| `http://localhost:3000` | The platform |
| `http://localhost:3000/admin` | Admin dashboard |
| `http://localhost:5555` | Prisma Studio (browse DB) |
| `http://localhost:9001` | MinIO console (browse files) |

| Credential | Value |
|-----------|-------|
| Admin email | `admin@globallinkers.com` |
| Admin password | `admin123456` |
| DB user/pass | `gll_user` / `gll_secret_2025` |
| MinIO user/pass | `gll_minio_admin` / `gll_minio_secret_2025` |

---

## FINAL CHECKLIST

- [ ] `pnpm setup` runs without errors
- [ ] Home page renders with GLL logo, navy/gold brand, Playfair headings
- [ ] Job listings load from DB (seeded data)
- [ ] Job detail page shows content, apply dialog works
- [ ] Talent pool form completes all 4 steps, submits to DB, emails show in Mailtrap
- [ ] Register → login → dashboard accessible
- [ ] Post created on network, like toggles correctly
- [ ] Admin login → talent pool data visible, search works, CSV exports
- [ ] B2B inquiry submits, admin email fires
- [ ] Mobile layout at 375px — no horizontal scroll, all buttons accessible
- [ ] Prisma Studio shows real data in all tables

---

*Global Linkers Ltd — Connecting Talent to Opportunity*
