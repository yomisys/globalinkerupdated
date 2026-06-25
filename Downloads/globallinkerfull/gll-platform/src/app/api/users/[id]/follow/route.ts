import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { notify } from '@/lib/notify'

export async function POST(_: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { id: followingId } = await params
  const followerId = session.user.id
  if (followerId === followingId) return NextResponse.json({ error: 'Cannot follow yourself' }, { status: 400 })

  const existing = await prisma.follow.findUnique({
    where: { followerId_followingId: { followerId, followingId } },
  })

  if (existing) {
    await prisma.$transaction([
      prisma.follow.delete({ where: { followerId_followingId: { followerId, followingId } } }),
      prisma.profile.updateMany({ where: { userId: followerId }, data: { followingCount: { decrement: 1 } } }),
      prisma.profile.updateMany({ where: { userId: followingId }, data: { followersCount: { decrement: 1 } } }),
    ])
    return NextResponse.json({ following: false })
  }

  await prisma.$transaction([
    prisma.follow.create({ data: { followerId, followingId } }),
    prisma.profile.updateMany({ where: { userId: followerId }, data: { followingCount: { increment: 1 } } }),
    prisma.profile.updateMany({ where: { userId: followingId }, data: { followersCount: { increment: 1 } } }),
  ])
  notify({ userId: followingId, actorId: followerId, type: 'FOLLOW' })
  return NextResponse.json({ following: true })
}
