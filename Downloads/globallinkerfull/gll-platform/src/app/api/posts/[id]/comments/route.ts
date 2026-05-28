import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id: postId } = await params
  const comments = await prisma.postComment.findMany({
    where: { postId, parentId: null },
    include: {
      author: { select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true } } } },
      replies: {
        include: {
          author: { select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true } } } },
        },
        orderBy: { createdAt: 'asc' },
      },
    },
    orderBy: { createdAt: 'asc' },
  })
  return NextResponse.json({ comments })
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id: postId } = await params
  const { content, parentId } = await req.json()
  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })
  const [comment] = await prisma.$transaction([
    prisma.postComment.create({
      data: { postId, authorId: session.user.id, content, parentId: parentId ?? null },
      include: {
        author: { select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true } } } },
        replies: { include: { author: { select: { id: true, name: true, profile: { select: { headline: true } } } } } },
      },
    }),
    prisma.post.update({ where: { id: postId }, data: { commentsCount: { increment: 1 } } }),
  ])
  return NextResponse.json({ comment }, { status: 201 })
}
