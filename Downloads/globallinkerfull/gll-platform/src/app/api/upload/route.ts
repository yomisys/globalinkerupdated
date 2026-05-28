import { NextRequest, NextResponse } from 'next/server'
import { minioClient, BUCKETS } from '@/lib/minio'
import { auth } from '@/lib/auth'
import { randomUUID } from 'crypto'

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'application/pdf']

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const form = await req.formData()
  const file = form.get('file') as File
  const type = (form.get('type') as string) ?? 'avatar'

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  if (!ALLOWED_TYPES.includes(file.type))
    return NextResponse.json({ error: 'File type not allowed' }, { status: 415 })

  const maxMB = type === 'cv' ? 5 : 2
  if (file.size > maxMB * 1024 * 1024)
    return NextResponse.json({ error: `Max ${maxMB}MB` }, { status: 413 })

  const buf = Buffer.from(await file.arrayBuffer())
  const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ?? 'bin'
  const name = `${randomUUID()}.${ext}`
  const bucket = type === 'cv' ? BUCKETS.CVS : type === 'logo' ? BUCKETS.LOGOS : BUCKETS.AVATARS

  await minioClient.putObject(bucket, name, buf, buf.length, { 'Content-Type': file.type })

  // Use public URL env var if set (production), otherwise fall back to endpoint:port
  const base = process.env.MINIO_PUBLIC_URL
    ?? `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`
  const url = `${base}/${bucket}/${name}`

  return NextResponse.json({ url })
}
