import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string; commentId: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id: postId, commentId } = await params
  const comment = await prisma.postComment.findUnique({ where: { id: commentId }, select: { authorId: true } })
  if (!comment) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (comment.authorId !== session.user.id && (session.user as any).role !== 'ADMIN')
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.$transaction([
    prisma.postComment.delete({ where: { id: commentId } }),
    prisma.post.update({ where: { id: postId }, data: { commentsCount: { decrement: 1 } } }),
  ])
  return NextResponse.json({ success: true })
}
