import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  try {
    const session = await auth()
    const p = new URL(req.url).searchParams
    const q = p.get('q') ?? ''
    const page = parseInt(p.get('page') ?? '1')
    const suggest = p.get('suggest') === 'true'

    const where: any = { NOT: { id: session?.user?.id ?? 'none' } }
    if (q) where.OR = [
      { name: { contains: q, mode: 'insensitive' } },
      { profile: { headline: { contains: q, mode: 'insensitive' } } },
    ]

    const [users, total] = await Promise.all([
      prisma.user.findMany({
        where,
        select: {
          id: true, name: true,
          profile: { select: { headline: true, avatarUrl: true, isVerified: true, followersCount: true, currentTitle: true, currentCompany: true, industry: true, location: true } },
          _count: { select: { followers: true } },
        },
        orderBy: suggest ? { profile: { followersCount: 'desc' } } : { name: 'asc' },
        skip: (page - 1) * 12, take: 12,
      }),
      prisma.user.count({ where }),
    ])

    // attach isFollowing flag if logged in
    let followingSet = new Set<string>()
    if (session?.user) {
      const follows = await prisma.follow.findMany({
        where: { followerId: session.user.id, followingId: { in: users.map(u => u.id) } },
        select: { followingId: true },
      })
      followingSet = new Set(follows.map(f => f.followingId))
    }

    return NextResponse.json({
      users: users.map(u => ({ ...u, isFollowing: followingSet.has(u.id) })),
      total,
      pages: Math.ceil(total / 12),
    })
  } catch (e) {
    console.error('[GET /api/users]', e)
    return NextResponse.json({ error: 'Internal server error', users: [], total: 0, pages: 0 }, { status: 500 })
  }
}
