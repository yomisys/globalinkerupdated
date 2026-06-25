import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'
import { notify } from '@/lib/notify'

function pairOf(a: string, b: string) {
  return a < b ? { participantAId: a, participantBId: b } : { participantAId: b, participantBId: a }
}

// Thread with one user. Marks their messages as read.
export async function GET(_: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { userId: otherId } = await params
  const me = session.user.id

  const other = await prisma.user.findUnique({
    where: { id: otherId },
    select: { id: true, name: true, profile: { select: { avatarUrl: true, headline: true } } },
  })
  if (!other) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const pair = pairOf(me, otherId)
  const conversation = await prisma.conversation.findUnique({
    where: { participantAId_participantBId: pair },
    include: { messages: { orderBy: { createdAt: 'asc' }, take: 200 } },
  })

  if (conversation) {
    await prisma.message.updateMany({
      where: { conversationId: conversation.id, senderId: otherId, readAt: null },
      data: { readAt: new Date() },
    })
  }

  return NextResponse.json({ other, messages: conversation?.messages ?? [] })
}

// Send a message to a user (creates the conversation on first message)
export async function POST(req: NextRequest, { params }: { params: Promise<{ userId: string }> }) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { userId: otherId } = await params
  const me = session.user.id
  if (otherId === me) return NextResponse.json({ error: 'Cannot message yourself' }, { status: 400 })

  const { content } = await req.json()
  if (!content?.trim()) return NextResponse.json({ error: 'Message required' }, { status: 400 })
  if (content.length > 5000) return NextResponse.json({ error: 'Message too long' }, { status: 400 })

  const other = await prisma.user.findUnique({ where: { id: otherId }, select: { id: true } })
  if (!other) return NextResponse.json({ error: 'User not found' }, { status: 404 })

  const pair = pairOf(me, otherId)
  const existing = await prisma.conversation.findUnique({
    where: { participantAId_participantBId: pair }, select: { id: true },
  })
  const conversation = await prisma.conversation.upsert({
    where: { participantAId_participantBId: pair },
    create: pair,
    update: { lastMessageAt: new Date() },
  })

  const message = await prisma.message.create({
    data: { conversationId: conversation.id, senderId: me, content: content.trim() },
  })
  await prisma.conversation.update({ where: { id: conversation.id }, data: { lastMessageAt: message.createdAt } })

  // Bell notification only for the first message of a new conversation —
  // ongoing chatter is surfaced by the messages unread badge instead.
  if (!existing) {
    notify({ userId: otherId, actorId: me, type: 'MESSAGE' })
  }

  return NextResponse.json({ message }, { status: 201 })
}
