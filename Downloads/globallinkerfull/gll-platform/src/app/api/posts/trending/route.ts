import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

// Top tags from posts in the last 30 days
export async function GET() {
  const since = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)
  const posts = await prisma.post.findMany({
    where: { isPublished: true, createdAt: { gte: since }, tags: { isEmpty: false } },
    select: { tags: true },
    take: 1000,
    orderBy: { createdAt: 'desc' },
  })

  const counts = new Map<string, number>()
  for (const p of posts) {
    for (const t of p.tags) counts.set(t, (counts.get(t) ?? 0) + 1)
  }

  const tags = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8)
    .map(([tag, count]) => ({ tag, count }))

  return NextResponse.json({ tags })
}
