import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const { id } = await params
  const post = await prisma.post.findUnique({
    where: { id },
    include: {
      author: { select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true, isVerified: true, currentTitle: true, currentCompany: true } } } },
      repostOf: { include: { author: { select: { id: true, name: true, profile: { select: { headline: true, avatarUrl: true, isVerified: true, currentTitle: true, currentCompany: true } } } } } },
      _count: { select: { likes: true, comments: true } },
    },
  })
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let isLiked = false
  if (session?.user) {
    const like = await prisma.postLike.findUnique({
      where: { postId_userId: { postId: id, userId: session.user.id } },
    })
    isLiked = !!like
  }

  return NextResponse.json({
    post: { ...post, likesCount: post._count.likes, commentsCount: post._count.comments, isLiked },
  })
}

export async function DELETE(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id } = await params
  const post = await prisma.post.findUnique({ where: { id }, select: { authorId: true } })
  if (!post) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  const isAdmin = (session.user as any).role === 'ADMIN'
  if (post.authorId !== session.user.id && !isAdmin)
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
  await prisma.post.delete({ where: { id } })
  return NextResponse.json({ success: true })
}
