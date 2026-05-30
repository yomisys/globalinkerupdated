import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const userId = (session.user as any).id
  const { id: lessonId } = await params
  const { answers } = await req.json() // { [questionId]: optionId }

  const quiz = await prisma.quiz.findUnique({
    where: { lessonId },
    include: {
      questions: {
        include: { options: { where: { isCorrect: true }, select: { id: true } } },
      },
    },
  })
  if (!quiz) return NextResponse.json({ error: 'Quiz not found' }, { status: 404 })

  let correct = 0
  const answerDetails: { questionId: string; optionId: string }[] = []

  for (const question of quiz.questions) {
    const selectedOptionId = answers[question.id]
    if (!selectedOptionId) continue
    answerDetails.push({ questionId: question.id, optionId: selectedOptionId })
    if (question.options.some(o => o.id === selectedOptionId)) correct++
  }

  const total = quiz.questions.length
  const score = total > 0 ? Math.round((correct / total) * 100) : 0
  const passed = score >= quiz.passMark

  const attempt = await prisma.quizAttempt.create({
    data: {
      quizId: quiz.id,
      userId,
      score,
      passed,
      answers: { create: answerDetails },
    },
  })

  // If passed, get correct answers + explanations for review
  const reviewed = await prisma.quizQuestion.findMany({
    where: { quizId: quiz.id },
    orderBy: { order: 'asc' },
    include: {
      options: { orderBy: { order: 'asc' } },
    },
  })

  return NextResponse.json({ score, passed, passMark: quiz.passMark, attemptId: attempt.id, questions: reviewed })
}
