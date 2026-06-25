import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

// List my conversations, most recent first, with the other participant and unread count
export async function GET(_: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const me = session.user.id

  const conversations = await prisma.conversation.findMany({
    where: { OR: [{ participantAId: me }, { participantBId: me }] },
    include: {
      participantA: { select: { id: true, name: true, profile: { select: { avatarUrl: true, headline: true } } } },
      participantB: { select: { id: true, name: true, profile: { select: { avatarUrl: true, headline: true } } } },
      messages: { orderBy: { createdAt: 'desc' }, take: 1 },
      _count: { select: { messages: { where: { readAt: null, senderId: { not: me } } } } },
    },
    orderBy: { lastMessageAt: 'desc' },
    take: 50,
  })

  const totalUnread = conversations.reduce((sum, c) => sum + c._count.messages, 0)

  return NextResponse.json({
    conversations: conversations.map(c => ({
      id: c.id,
      other: c.participantAId === me ? c.participantB : c.participantA,
      lastMessage: c.messages[0] ?? null,
      unreadCount: c._count.messages,
      lastMessageAt: c.lastMessageAt,
    })),
    totalUnread,
  })
}
