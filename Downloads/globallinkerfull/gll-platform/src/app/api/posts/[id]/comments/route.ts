import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { notify } from '@/lib/notify'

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

  // Notify the post author of a comment, or the parent comment's author of a reply
  if (parentId) {
    const parent = await prisma.postComment.findUnique({ where: { id: parentId }, select: { authorId: true } })
    if (parent) notify({ userId: parent.authorId, actorId: session.user.id, type: 'REPLY', postId, commentId: comment.id })
  } else {
    const post = await prisma.post.findUnique({ where: { id: postId }, select: { authorId: true } })
    if (post) notify({ userId: post.authorId, actorId: session.user.id, type: 'COMMENT', postId, commentId: comment.id })
  }

  return NextResponse.json({ comment }, { status: 201 })
}
