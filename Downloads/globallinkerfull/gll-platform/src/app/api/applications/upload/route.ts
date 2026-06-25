import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { minioClient, BUCKETS } from '@/lib/minio'
import { randomUUID } from 'crypto'

const ALLOWED = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
])
const EXT_BY_TYPE: Record<string, string> = {
  'application/pdf': 'pdf',
  'application/msword': 'doc',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document': 'docx',
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const form = await req.formData()
  const file = form.get('file') as File | null

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  if (!ALLOWED.has(file.type))
    return NextResponse.json({ error: 'Only PDF and Word documents are allowed' }, { status: 415 })
  if (file.size > 5 * 1024 * 1024)
    return NextResponse.json({ error: 'Max 5MB' }, { status: 413 })

  const buf = Buffer.from(await file.arrayBuffer())
  const name = `cv-${session.user.id}-${randomUUID()}.${EXT_BY_TYPE[file.type]}`

  await minioClient.putObject(BUCKETS.CVS, name, buf, buf.length, { 'Content-Type': file.type })

  const base = process.env.MINIO_PUBLIC_URL
    ?? `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`
  return NextResponse.json({ url: `${base}/${BUCKETS.CVS}/${name}` })
}
