import { NextRequest, NextResponse } from 'next/server'
import { minioClient, BUCKETS } from '@/lib/minio'
import { randomUUID } from 'crypto'

const CV_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]
const MAX_BYTES = 5 * 1024 * 1024

export async function POST(req: NextRequest) {
  try {
    const form = await req.formData()
    const file = form.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    if (!CV_TYPES.includes(file.type))
      return NextResponse.json({ error: 'Only PDF, DOC and DOCX files are allowed' }, { status: 415 })
    if (file.size > MAX_BYTES)
      return NextResponse.json({ error: 'File must be under 5 MB' }, { status: 413 })

    const buf = Buffer.from(await file.arrayBuffer())
    const ext = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') ?? 'pdf'
    const name = `cv_${randomUUID()}.${ext}`

    await minioClient.putObject(BUCKETS.CVS, name, buf, buf.length, { 'Content-Type': file.type })

    const base = process.env.MINIO_PUBLIC_URL
      ?? `http://${process.env.MINIO_ENDPOINT}:${process.env.MINIO_PORT}`
    return NextResponse.json({ url: `${base}/${BUCKETS.CVS}/${name}` })
  } catch {
    return NextResponse.json({ error: 'Upload failed. Please try again.' }, { status: 500 })
  }
}
