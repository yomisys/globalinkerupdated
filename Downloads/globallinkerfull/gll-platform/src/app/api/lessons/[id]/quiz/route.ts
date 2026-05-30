import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id: lessonId } = await params

  const quiz = await prisma.quiz.findUnique({
    where: { lessonId },
    include: {
      questions: {
        orderBy: { order: 'asc' },
        include: {
          options: { orderBy: { order: 'asc' }, select: { id: true, text: true, order: true } },
        },
      },
    },
  })
  if (!quiz) return NextResponse.json({ error: 'No quiz for this lesson' }, { status: 404 })

  return NextResponse.json(quiz)
}
