import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { auth } from '@/lib/auth'

export async function GET(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const p = new URL(req.url).searchParams
  const page = parseInt(p.get('page') ?? '1')

  const [notifications, unreadCount] = await Promise.all([
    prisma.notification.findMany({
      where: { userId: session.user.id },
      include: {
        actor: {
          select: {
            id: true, name: true,
            profile: { select: { avatarUrl: true, headline: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * 15, take: 15,
    }),
    prisma.notification.count({ where: { userId: session.user.id, read: false } }),
  ])

  return NextResponse.json({ notifications, unreadCount })
}

// Mark notifications read — body: { ids?: string[] } (omit to mark all)
export async function POST(req: NextRequest) {
  const session = await auth()
  if (!session?.user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  const { ids } = await req.json().catch(() => ({ ids: undefined }))

  await prisma.notification.updateMany({
    where: {
      userId: session.user.id,
      read: false,
      ...(Array.isArray(ids) && ids.length ? { id: { in: ids } } : {}),
    },
    data: { read: true },
  })
  return NextResponse.json({ success: true })
}
