import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { notify } from '@/lib/notify'

const AUTHOR_SELECT = {
  select: {
    id: true, name: true,
    profile: { select: { headline: true, avatarUrl: true, isVerified: true, currentTitle: true, currentCompany: true } },
  },
} as const

const REPOST_INCLUDE = {
  include: { author: AUTHOR_SELECT },
} as const

export async function GET(req: NextRequest) {
  try {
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
        author: AUTHOR_SELECT,
        repostOf: REPOST_INCLUDE,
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
  } catch (e) {
    console.error('[GET /api/posts]', e)
    return NextResponse.json({ error: 'Internal server error', posts: [] }, { status: 500 })
  }
}

export async function POST(req: NextRequest) {
  try {
    const session = await auth()
    if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    const { content, postType, tags, mediaUrls, repostOfId } = await req.json()
    if (!content?.trim() && !repostOfId)
      return NextResponse.json({ error: 'Content required' }, { status: 400 })

    let originalAuthorId: string | null = null
    if (repostOfId) {
      const original = await prisma.post.findUnique({ where: { id: repostOfId }, select: { authorId: true, repostOfId: true } })
      if (!original) return NextResponse.json({ error: 'Original post not found' }, { status: 404 })
      if (original.repostOfId) return NextResponse.json({ error: 'Cannot repost a repost' }, { status: 400 })
      originalAuthorId = original.authorId
    }

    const post = await prisma.post.create({
      data: {
        content: content ?? '', postType: postType ?? 'THOUGHT',
        tags: tags ?? [], mediaUrls: mediaUrls ?? [],
        authorId: session.user.id,
        repostOfId: repostOfId ?? null,
      },
      include: {
        author: AUTHOR_SELECT,
        repostOf: REPOST_INCLUDE,
        _count: { select: { likes: true, comments: true } },
      },
    })

    if (originalAuthorId) {
      notify({ userId: originalAuthorId, actorId: session.user.id, type: 'REPOST', postId: post.id })
    }

    return NextResponse.json({
      post: { ...post, likesCount: 0, commentsCount: 0, isLiked: false },
    }, { status: 201 })
  } catch (e) {
    console.error('[POST /api/posts]', e)
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 })
  }
}
