import { NextRequest, NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { minioClient, BUCKETS } from '@/lib/minio'
import { randomUUID } from 'crypto'

const ALLOWED: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
  'image/gif': 'gif',
}

// Post images live in the avatars bucket under a `post-` prefix — both are
// public image buckets and this avoids a new bucket env var + setup step.
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const form = await req.formData()
  const file = form.get('file') as File | null

  if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
  if (!ALLOWED[file.type])
    return NextResponse.json({ error: 'Only JPEG, PNG, WebP and GIF images are allowed' }, { status: 415 })
  if (file.size > 5 * 1024 * 1024)
    return NextResponse.json({ error: 'Max 5MB' }, { status: 413 })

  const buf = Buffer.from(await file.arrayBuffer())
  const name = `post-${session.user.id}-${randomUUID()}.${ALLOWED[file.type]}`

  await minioClient.putObject(BUCKETS.AVATARS, name, buf, buf.length, { 'Content-Type': file.type })

  const base = process.env.MINIO_PUBLIC_URL
    ?? `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`
  return NextResponse.json({ url: `${base}/${BUCKETS.AVATARS}/${name}` })
}
