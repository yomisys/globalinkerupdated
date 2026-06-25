import { prisma } from '@/lib/prisma'
import type { NotificationType } from '@prisma/client'

// Fire-and-forget notification creation. Never notifies a user about their own action.
export function notify(opts: {
  userId: string
  actorId: string
  type: NotificationType
  postId?: string
  commentId?: string
}) {
  if (opts.userId === opts.actorId) return
  prisma.notification.create({
    data: {
      userId: opts.userId,
      actorId: opts.actorId,
      type: opts.type,
      postId: opts.postId ?? null,
      commentId: opts.commentId ?? null,
    },
  }).catch(err => console.error('notify failed:', err))
}
