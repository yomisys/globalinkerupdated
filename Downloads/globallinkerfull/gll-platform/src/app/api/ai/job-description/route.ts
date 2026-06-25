import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

export const maxDuration = 60

const OUTPUT_SCHEMA = {
  type: 'object',
  properties: {
    description: { type: 'string', description: 'Overview of the role, team, and day-to-day work. 2-3 short paragraphs of plain text.' },
    requirements: { type: 'string', description: 'Qualifications and experience needed, as plain-text bullet lines each starting with "• ".' },
    responsibilities: { type: 'string', description: 'Key duties, as plain-text bullet lines each starting with "• ".' },
  },
  required: ['description', 'requirements', 'responsibilities'],
  additionalProperties: false,
} as const

const SYSTEM = `You write job postings for the Nigerian job market on behalf of employers.
Write professional, specific, appealing content — never generic filler.
Plain text only: no markdown headers, no HTML, no bold. Bullet lines start with "• ".
Keep salary, benefits, and application instructions OUT of the text (the platform displays those separately).`

export async function POST(req: NextRequest) {
  if (!process.env.ANTHROPIC_API_KEY) {
    return NextResponse.json({ error: 'AI is not configured on this server' }, { status: 503 })
  }
  const client = new Anthropic()

  const contentType = req.headers.get('content-type') ?? ''
  let userContent: Anthropic.ContentBlockParam[]

  if (contentType.includes('multipart/form-data')) {
    // Extract mode — read the attached job-description PDF and fill the fields
    const form = await req.formData()
    const file = form.get('file') as File | null
    if (!file) return NextResponse.json({ error: 'No file' }, { status: 400 })
    if (file.type !== 'application/pdf')
      return NextResponse.json({ error: 'AI extraction works with PDF files only' }, { status: 415 })
    if (file.size > 5 * 1024 * 1024)
      return NextResponse.json({ error: 'Max 5MB' }, { status: 413 })

    const data = Buffer.from(await file.arrayBuffer()).toString('base64')
    userContent = [
      { type: 'document', source: { type: 'base64', media_type: 'application/pdf', data } },
      { type: 'text', text: 'Extract the job description, requirements, and responsibilities from this document. Rewrite them cleanly in the required plain-text format — do not invent content that is not in the document.' },
    ]
  } else {
    // Generate mode — draft from the structured job details
    const { title, companyName, location, industry, jobType, experienceLevel, skills } = await req.json()
    if (!title || !companyName)
      return NextResponse.json({ error: 'Job title and company name are required' }, { status: 400 })
    userContent = [{
      type: 'text',
      text: `Draft a job posting from these details:
Job title: ${title}
Company: ${companyName}
Location: ${location || 'Nigeria'}
Industry: ${industry || 'Not specified'}
Job type: ${jobType || 'Full-time'}
Experience level: ${experienceLevel || 'Mid-level'}
Required skills: ${Array.isArray(skills) && skills.length ? skills.join(', ') : 'Not specified'}`,
    }]
  }

  try {
    const response = await client.messages.create({
      model: 'claude-opus-4-8',
      max_tokens: 16000,
      system: SYSTEM,
      messages: [{ role: 'user', content: userContent }],
      output_config: { format: { type: 'json_schema', schema: OUTPUT_SCHEMA } },
    })
    const text = response.content.find(b => b.type === 'text')?.text ?? '{}'
    return NextResponse.json(JSON.parse(text))
  } catch (err) {
    if (err instanceof Anthropic.APIError) {
      console.error('AI job-description error:', err.status, err.message)
      return NextResponse.json({ error: 'AI generation failed. Please try again.' }, { status: 502 })
    }
    throw err
  }
}
