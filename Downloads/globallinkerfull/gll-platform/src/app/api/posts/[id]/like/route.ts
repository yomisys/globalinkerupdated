import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { notify } from '@/lib/notify'

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id: postId } = await params
  const userId = session.user.id
  const existing = await prisma.postLike.findUnique({ where: { postId_userId: { postId, userId } } })
  if (existing) {
    await prisma.$transaction([
      prisma.postLike.delete({ where: { postId_userId: { postId, userId } } }),
      prisma.post.update({ where: { id: postId }, data: { likesCount: { decrement: 1 } } }),
    ])
    return NextResponse.json({ liked: false })
  }
  const [, post] = await prisma.$transaction([
    prisma.postLike.create({ data: { postId, userId } }),
    prisma.post.update({ where: { id: postId }, data: { likesCount: { increment: 1 } } }),
  ])
  notify({ userId: post.authorId, actorId: userId, type: 'LIKE', postId })
  return NextResponse.json({ liked: true })
}
