'use client'

import { useState, useEffect } from 'react'
import { ThumbsUp, MessageCircle, Send, Trash2, MoreHorizontal, Repeat2, Link2, Check, X } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import Link from 'next/link'
import Avatar from './Avatar'

export const POST_TYPE_ICONS: Record<string, string> = {
  THOUGHT: '💭', ARTICLE: '📝', ACHIEVEMENT: '🏆', QUESTION: '❓', JOB_SHARE: '💼',
}

// ─── Comment ───────────────────────────────────────────────────────────────────
function CommentItem({ comment, postId, session, onDelete }: any) {
  const [replying, setReplying] = useState(false)
  const [replyText, setReplyText] = useState('')
  const [replies, setReplies] = useState(comment.replies ?? [])

  async function submitReply() {
    if (!replyText.trim()) return
    const res = await fetch(`/api/posts/${postId}/comments`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: replyText, parentId: comment.id }),
    })
    if (res.ok) {
      const d = await res.json()
      setReplies((prev: any[]) => [...prev, d.comment])
      setReplyText('')
      setReplying(false)
    }
  }

  return (
    <div className="flex gap-2">
      <Avatar name={comment.author?.name} url={comment.author?.profile?.avatarUrl} size={32} />
      <div className="flex-1">
        <div className="rounded-2xl px-3 py-2" style={{ background: 'var(--bg)' }}>
          <Link href={`/profile/${comment.author?.id}`} className="font-semibold text-xs hover:underline" style={{ color: 'var(--navy)' }}>
            {comment.author?.name}
          </Link>
          {comment.author?.profile?.headline && (
            <p className="text-xs" style={{ color: 'var(--muted)' }}>{comment.author.profile.headline}</p>
          )}
          <p className="text-sm mt-0.5" style={{ color: 'var(--text)' }}>{comment.content}</p>
        </div>
        <div className="flex items-center gap-4 mt-1 ml-1">
          <span className="text-xs" style={{ color: 'var(--muted)' }}>{timeAgo(comment.createdAt)}</span>
          {session?.user && (
            <button onClick={() => setReplying(!replying)} className="text-xs font-medium hover:underline" style={{ color: 'var(--muted)' }}>
              Reply
            </button>
          )}
          {session?.user?.id === comment.author?.id && (
            <button onClick={() => onDelete(comment.id)} className="text-xs hover:underline" style={{ color: '#ef4444' }}>
              Delete
            </button>
          )}
        </div>

        {replies.length > 0 && (
          <div className="mt-2 space-y-2 ml-2 border-l-2 pl-3" style={{ borderColor: 'var(--border)' }}>
            {replies.map((r: any) => (
              <div key={r.id} className="flex gap-2">
                <Avatar name={r.author?.name} url={r.author?.profile?.avatarUrl} size={26} />
                <div className="flex-1">
                  <div className="rounded-2xl px-3 py-1.5" style={{ background: 'var(--bg)' }}>
                    <Link href={`/profile/${r.author?.id}`} className="font-semibold text-xs hover:underline" style={{ color: 'var(--navy)' }}>{r.author?.name}</Link>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text)' }}>{r.content}</p>
                  </div>
                  <span className="text-xs ml-1" style={{ color: 'var(--muted)' }}>{timeAgo(r.createdAt)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        {replying && (
          <div className="flex gap-2 mt-2">
            <Avatar name={session?.user?.name} size={28} />
            <div className="flex-1 flex gap-2">
              <input value={replyText} onChange={e => setReplyText(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && submitReply()}
                className="form-input flex-1 text-sm py-1.5" placeholder="Write a reply…" autoFocus />
              <button onClick={submitReply} className="btn-navy px-3 py-1.5 text-xs">Reply</button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// ─── Embedded original post (shown inside a repost) ────────────────────────────
function EmbeddedPost({ post }: { post: any }) {
  const content = post.content.replace(/<[^>]*>/g, ' ')
  return (
    <Link href={`/network/post/${post.id}`}
      className="block rounded-xl p-4 mb-3 hover:bg-gray-50 transition-colors"
      style={{ border: '1px solid var(--border)' }}>
      <div className="flex items-center gap-2 mb-2">
        <Avatar name={post.author?.name} url={post.author?.profile?.avatarUrl} size={32} />
        <div className="min-w-0">
          <p className="font-semibold text-xs truncate" style={{ color: 'var(--navy)' }}>{post.author?.name}</p>
          <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>
            {post.author?.profile?.headline ?? ''} · {timeAgo(post.createdAt)}
          </p>
        </div>
      </div>
      <p className="text-sm leading-relaxed line-clamp-4" style={{ color: 'var(--text)' }}>{content}</p>
      {post.mediaUrls?.length > 0 && (
        <img src={post.mediaUrls[0]} alt="" className="w-full object-cover rounded-lg mt-2" style={{ maxHeight: 240 }} />
      )}
    </Link>
  )
}

// ─── Post card ─────────────────────────────────────────────────────────────────
export default function PostCard({ post, session, onDelete, onRepost, defaultShowComments = false }: {
  post: any
  session: any
  onDelete: (id: string) => void
  onRepost?: (post: any) => void
  defaultShowComments?: boolean
}) {
  const [liked, setLiked] = useState(post.isLiked ?? false)
  const [likeCount, setLikeCount] = useState(post.likesCount ?? 0)
  const [showComments, setShowComments] = useState(defaultShowComments)
  const [comments, setComments] = useState<any[]>([])
  const [commentsLoaded, setCommentsLoaded] = useState(false)
  const [commentCount, setCommentCount] = useState(post.commentsCount ?? 0)
  const [commentText, setCommentText] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [loadingComments, setLoadingComments] = useState(false)
  const [showMenu, setShowMenu] = useState(false)
  const [copied, setCopied] = useState(false)
  const [repostOpen, setRepostOpen] = useState(false)
  const [repostText, setRepostText] = useState('')
  const [reposting, setReposting] = useState(false)
  const [reposted, setReposted] = useState(false)

  const content = post.content.replace(/<[^>]*>/g, ' ')
  const LIMIT = 300
  const isRepost = !!post.repostOf

  async function toggleLike() {
    if (!session) return
    const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
    if (res.ok) {
      const { liked: newLiked } = await res.json()
      setLiked(newLiked)
      setLikeCount((c: number) => c + (newLiked ? 1 : -1))
    }
  }

  async function fetchComments() {
    setLoadingComments(true)
    const res = await fetch(`/api/posts/${post.id}/comments`)
    const d = await res.json()
    setComments(d.comments ?? [])
    setCommentsLoaded(true)
    setLoadingComments(false)
    setShowComments(true)
  }

  useEffect(() => {
    if (defaultShowComments) fetchComments()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  async function loadComments() {
    if (commentsLoaded) { setShowComments(!showComments); return }
    await fetchComments()
  }

  async function postComment() {
    if (!commentText.trim() || !session) return
    const res = await fetch(`/api/posts/${post.id}/comments`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: commentText }),
    })
    if (res.ok) {
      const d = await res.json()
      setComments(prev => [...prev, d.comment])
      setCommentCount((c: number) => c + 1)
      setCommentText('')
    }
  }

  async function deleteComment(commentId: string) {
    const res = await fetch(`/api/posts/${post.id}/comments/${commentId}`, { method: 'DELETE' })
    if (res.ok) {
      setComments(prev => prev.filter(c => c.id !== commentId))
      setCommentCount((c: number) => c - 1)
    }
  }

  function copyLink() {
    navigator.clipboard?.writeText(`${window.location.origin}/network/post/${post.id}`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  async function submitRepost() {
    if (!session || reposting) return
    setReposting(true)
    // Reposting a repost shares the original post instead.
    const targetId = post.repostOf?.id ?? post.id
    const res = await fetch('/api/posts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: repostText, postType: 'THOUGHT', repostOfId: targetId }),
    })
    if (res.ok) {
      const d = await res.json()
      setReposted(true)
      setRepostOpen(false)
      setRepostText('')
      onRepost?.(d.post)
    }
    setReposting(false)
  }

  return (
    <div className="card p-5 mb-4">
      {/* Author row */}
      <div className="flex items-start gap-3 mb-3">
        <Link href={`/profile/${post.author?.id}`}>
          <Avatar name={post.author?.name} url={post.author?.profile?.avatarUrl} />
        </Link>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between">
            <div>
              <Link href={`/profile/${post.author?.id}`}
                className="font-semibold text-sm hover:underline" style={{ color: 'var(--navy)' }}>
                {post.author?.name}
              </Link>
              {post.author?.profile?.isVerified && <span className="ml-1 text-xs text-blue-500">✓</span>}
              {isRepost && (
                <span className="ml-1.5 text-xs inline-flex items-center gap-1" style={{ color: 'var(--muted)' }}>
                  <Repeat2 size={12} /> reposted
                </span>
              )}
              <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>
                {post.author?.profile?.headline ?? post.author?.profile?.currentTitle}
              </p>
              <p className="text-xs" style={{ color: 'var(--muted)' }}>{timeAgo(post.createdAt)}</p>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-lg">{POST_TYPE_ICONS[post.postType]}</span>
              {session?.user?.id === post.author?.id && (
                <div className="relative">
                  <button onClick={() => setShowMenu(!showMenu)} className="p-1 rounded-lg hover:bg-gray-100">
                    <MoreHorizontal size={16} style={{ color: 'var(--muted)' }} />
                  </button>
                  {showMenu && (
                    <div className="absolute right-0 top-7 w-36 rounded-xl shadow-lg py-1 z-10 bg-white" style={{ border: '1px solid var(--border)' }}>
                      <button onClick={() => { onDelete(post.id); setShowMenu(false) }}
                        className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center gap-2" style={{ color: '#ef4444' }}>
                        <Trash2 size={13} /> Delete post
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      {content.trim() && (
        <div className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text)' }}>
          {content.length > LIMIT && !expanded
            ? <>{content.slice(0, LIMIT)}… <button onClick={() => setExpanded(true)} className="font-medium hover:underline" style={{ color: 'var(--navy)' }}>see more</button></>
            : <>{content}{content.length > LIMIT && <button onClick={() => setExpanded(false)} className="font-medium hover:underline ml-1" style={{ color: 'var(--navy)' }}>see less</button>}</>
          }
        </div>
      )}

      {/* Embedded original (repost) */}
      {isRepost && <EmbeddedPost post={post.repostOf} />}

      {/* Media */}
      {post.mediaUrls?.length > 0 && (
        <div className={`mb-3 grid gap-1 rounded-xl overflow-hidden ${post.mediaUrls.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
          {post.mediaUrls.slice(0, 4).map((url: string, i: number) => (
            <img key={i} src={url} alt="" className="w-full object-cover" style={{ maxHeight: 360 }} />
          ))}
        </div>
      )}

      {/* Tags */}
      {post.tags?.length > 0 && (
        <div className="flex gap-2 flex-wrap mb-3">
          {post.tags.map((t: string) => (
            <span key={t} className="text-xs font-medium cursor-pointer hover:underline" style={{ color: 'var(--gold)' }}>#{t}</span>
          ))}
        </div>
      )}

      {/* Counts row */}
      {(likeCount > 0 || commentCount > 0) && (
        <div className="flex items-center justify-between text-xs pb-2 mb-2 border-b" style={{ borderColor: 'var(--border)', color: 'var(--muted)' }}>
          {likeCount > 0 && <span>👍 {likeCount} {likeCount === 1 ? 'like' : 'likes'}</span>}
          {commentCount > 0 && (
            <button onClick={loadComments} className="hover:underline">
              {commentCount} {commentCount === 1 ? 'comment' : 'comments'}
            </button>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-1">
        <button onClick={toggleLike}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm flex-1 justify-center transition-all hover:bg-gray-50"
          style={{ color: liked ? 'var(--navy)' : 'var(--muted)', fontWeight: liked ? 600 : 400 }}>
          <ThumbsUp size={16} fill={liked ? 'currentColor' : 'none'} /> Like
        </button>
        <button onClick={loadComments}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm flex-1 justify-center transition-all hover:bg-gray-50"
          style={{ color: 'var(--muted)' }}>
          <MessageCircle size={16} /> Comment
        </button>
        {session?.user && session.user.id !== post.author?.id && (
          <button onClick={() => setRepostOpen(true)} disabled={reposted}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm flex-1 justify-center transition-all hover:bg-gray-50 disabled:opacity-50"
            style={{ color: reposted ? 'var(--navy)' : 'var(--muted)', fontWeight: reposted ? 600 : 400 }}>
            <Repeat2 size={16} /> {reposted ? 'Reposted' : 'Repost'}
          </button>
        )}
        <button onClick={copyLink}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm flex-1 justify-center transition-all hover:bg-gray-50"
          style={{ color: copied ? '#15803d' : 'var(--muted)' }}>
          {copied ? <><Check size={16} /> Copied</> : <><Link2 size={16} /> Share</>}
        </button>
      </div>

      {/* Repost dialog */}
      {repostOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={() => setRepostOpen(false)}>
          <div className="absolute inset-0 bg-black/50" />
          <div className="relative bg-white rounded-2xl p-5 w-full max-w-lg shadow-xl" onClick={e => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>Repost to your network</h3>
              <button onClick={() => setRepostOpen(false)} style={{ color: 'var(--muted)' }}><X size={18} /></button>
            </div>
            <textarea value={repostText} onChange={e => setRepostText(e.target.value)}
              rows={3} className="form-input resize-none mb-3" autoFocus
              placeholder="Add your thoughts (optional)…" />
            <EmbeddedPost post={post.repostOf ?? post} />
            <div className="flex justify-end gap-2">
              <button onClick={() => setRepostOpen(false)} className="btn-outline px-4 py-2 text-sm">Cancel</button>
              <button onClick={submitRepost} disabled={reposting}
                className="btn-navy flex items-center gap-2 px-5 py-2 text-sm disabled:opacity-50">
                <Repeat2 size={14} /> {reposting ? 'Reposting…' : 'Repost'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comments section */}
      {(showComments || loadingComments) && (
        <div className="mt-4 space-y-3 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
          {loadingComments && <div className="text-xs text-center" style={{ color: 'var(--muted)' }}>Loading comments…</div>}
          {comments.map(c => (
            <CommentItem key={c.id} comment={c} postId={post.id} session={session} onDelete={deleteComment} />
          ))}
          {comments.length === 0 && !loadingComments && (
            <p className="text-xs text-center" style={{ color: 'var(--muted)' }}>No comments yet. Be the first!</p>
          )}
          {session?.user && (
            <div className="flex gap-2 mt-3">
              <Avatar name={session.user.name} size={32} />
              <div className="flex-1 flex gap-2">
                <input value={commentText} onChange={e => setCommentText(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && !e.shiftKey && postComment()}
                  className="form-input flex-1 text-sm py-2" placeholder="Write a comment…" />
                <button onClick={postComment} disabled={!commentText.trim()}
                  className="btn-navy px-3 py-2 text-xs disabled:opacity-50">
                  <Send size={13} />
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
