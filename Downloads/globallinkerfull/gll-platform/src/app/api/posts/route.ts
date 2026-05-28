import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await auth()
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')
  const tag = p.get('tag')
  const filter = p.get('filter') // 'following'

  const where: any = { isPublished: true }
  if (tag) where.tags = { has: tag }

  if (filter === 'following' && session?.user) {
    const follows = await prisma.follow.findMany({
      where: { followerId: session.user.id },
      select: { followingId: true },
    })
    where.authorId = { in: follows.map(f => f.followingId) }
  }

  const posts = await prisma.post.findMany({
    where,
    include: {
      author: {
        select: {
          id: true, name: true,
          profile: { select: { headline: true, avatarUrl: true, isVerified: true, currentTitle: true, currentCompany: true } },
        },
      },
      _count: { select: { likes: true, comments: true } },
    },
    orderBy: [{ isPinned: 'desc' }, { createdAt: 'desc' }],
    skip: (page - 1) * 10, take: 10,
  })

  // attach liked status
  let likedSet = new Set<string>()
  if (session?.user) {
    const likes = await prisma.postLike.findMany({
      where: { userId: session.user.id, postId: { in: posts.map(p => p.id) } },
      select: { postId: true },
    })
    likedSet = new Set(likes.map(l => l.postId))
  }

  return NextResponse.json({
    posts: posts.map(post => ({
      ...post,
      likesCount: post._count.likes,
      commentsCount: post._count.comments,
      isLiked: likedSet.has(post.id),
    })),
  })
}

export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { content, postType, tags, mediaUrls } = await req.json()
  if (!content?.trim()) return NextResponse.json({ error: 'Content required' }, { status: 400 })
  const post = await prisma.post.create({
    data: {
      content, postType: postType ?? 'THOUGHT',
      tags: tags ?? [], mediaUrls: mediaUrls ?? [],
      authorId: session.user.id,
    },
    include: {
      author: {
        select: {
          id: true, name: true,
          profile: { select: { headline: true, avatarUrl: true, isVerified: true, currentTitle: true, currentCompany: true } },
        },
      },
      _count: { select: { likes: true, comments: true } },
    },
  })
  return NextResponse.json({
    post: { ...post, likesCount: 0, commentsCount: 0, isLiked: false },
  }, { status: 201 })
}
