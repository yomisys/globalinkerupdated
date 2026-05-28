import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  const { id } = await params
  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true, name: true, email: true,
      profile: true,
      _count: { select: { followers: true, following: true, posts: true } },
    },
  })
  if (!user) return NextResponse.json({ error: 'Not found' }, { status: 404 })

  let isFollowing = false
  if (session?.user && session.user.id !== id) {
    const f = await prisma.follow.findUnique({
      where: { followerId_followingId: { followerId: session.user.id, followingId: id } },
    })
    isFollowing = !!f
  }

  const posts = await prisma.post.findMany({
    where: { authorId: id, isPublished: true },
    orderBy: { createdAt: 'desc' },
    take: 10,
    include: { _count: { select: { likes: true, comments: true } } },
  })

  return NextResponse.json({ user, isFollowing, posts })
}
