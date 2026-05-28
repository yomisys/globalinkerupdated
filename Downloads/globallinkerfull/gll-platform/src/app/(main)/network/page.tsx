'use client'

import { useState, useEffect, useRef, useCallback } from 'react'
import { useSession } from 'next-auth/react'
import { ThumbsUp, MessageCircle, Share2, Send, Trash2, UserPlus, UserCheck, Search, X, Image as ImageIcon, ChevronDown, ChevronUp, MoreHorizontal } from 'lucide-react'
import { timeAgo } from '@/lib/utils'
import Link from 'next/link'

// ─── Types ────────────────────────────────────────────────────────────────────
const POST_TYPE_ICONS: Record<string, string> = {
  THOUGHT: '💭', ARTICLE: '📝', ACHIEVEMENT: '🏆', QUESTION: '❓', JOB_SHARE: '💼',
}
const POST_TYPE_LABELS: Record<string, string> = {
  THOUGHT: 'Thought', ARTICLE: 'Article', ACHIEVEMENT: 'Achievement', QUESTION: 'Question', JOB_SHARE: 'Job Share',
}

const TRENDING_TAGS = ['HRTech', 'Recruitment', 'CareerGrowth', 'Leadership', 'WorkplaceCulture', 'NigeriaJobs', 'PerformanceManagement', 'TalentAcquisition']

// ─── Avatar helper ─────────────────────────────────────────────────────────────
function Avatar({ name, url, size = 40, className = '' }: { name?: string | null; url?: string | null; size?: number; className?: string }) {
  const initials = (name ?? '?').split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase()
  if (url) return <img src={url} alt={name ?? ''} style={{ width: size, height: size }} className={`rounded-full object-cover flex-shrink-0 ${className}`} />
  return (
    <div style={{ width: size, height: size, background: 'var(--navy)', fontSize: size * 0.35 }}
      className={`rounded-full flex items-center justify-center font-bold text-white flex-shrink-0 ${className}`}>
      {initials}
    </div>
  )
}

// ─── Comment component ─────────────────────────────────────────────────────────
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

// ─── Post card ─────────────────────────────────────────────────────────────────
function PostCard({ post, session, onDelete }: { post: any; session: any; onDelete: (id: string) => void }) {
  const [liked, setLiked] = useState(post.isLiked ?? false)
  const [likeCount, setLikeCount] = useState(post.likesCount ?? 0)
  const [showComments, setShowComments] = useState(false)
  const [comments, setComments] = useState<any[]>([])
  const [commentCount, setCommentCount] = useState(post.commentsCount ?? 0)
  const [commentText, setCommentText] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [loadingComments, setLoadingComments] = useState(false)
  const [showMenu, setShowMenu] = useState(false)

  const content = post.content.replace(/<[^>]*>/g, ' ')
  const LIMIT = 300

  async function toggleLike() {
    if (!session) return
    const res = await fetch(`/api/posts/${post.id}/like`, { method: 'POST' })
    if (res.ok) {
      const { liked: newLiked } = await res.json()
      setLiked(newLiked)
      setLikeCount((c: number) => c + (newLiked ? 1 : -1))
    }
  }

  async function loadComments() {
    if (comments.length > 0) { setShowComments(!showComments); return }
    setLoadingComments(true)
    const res = await fetch(`/api/posts/${post.id}/comments`)
    const d = await res.json()
    setComments(d.comments ?? [])
    setLoadingComments(false)
    setShowComments(true)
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
    navigator.clipboard?.writeText(`${window.location.origin}/network`)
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
      <div className="text-sm leading-relaxed mb-3" style={{ color: 'var(--text)' }}>
        {content.length > LIMIT && !expanded
          ? <>{content.slice(0, LIMIT)}… <button onClick={() => setExpanded(true)} className="font-medium hover:underline" style={{ color: 'var(--navy)' }}>see more</button></>
          : <>{content}{content.length > LIMIT && <button onClick={() => setExpanded(false)} className="font-medium hover:underline ml-1" style={{ color: 'var(--navy)' }}>see less</button>}</>
        }
      </div>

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
        <button onClick={copyLink}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-sm flex-1 justify-center transition-all hover:bg-gray-50"
          style={{ color: 'var(--muted)' }}>
          <Share2 size={16} /> Share
        </button>
      </div>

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

// ─── People card ───────────────────────────────────────────────────────────────
function PeopleCard({ user, onFollow }: { user: any; onFollow: (id: string, following: boolean) => void }) {
  const [following, setFollowing] = useState(user.isFollowing)
  const [loading, setLoading] = useState(false)
  async function toggle() {
    setLoading(true)
    const res = await fetch(`/api/users/${user.id}/follow`, { method: 'POST' })
    const d = await res.json()
    setFollowing(d.following)
    onFollow(user.id, d.following)
    setLoading(false)
  }
  return (
    <div className="flex items-center gap-3 py-3 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
      <Link href={`/profile/${user.id}`}>
        <Avatar name={user.name} url={user.profile?.avatarUrl} size={40} />
      </Link>
      <div className="flex-1 min-w-0">
        <Link href={`/profile/${user.id}`} className="font-medium text-sm hover:underline truncate block" style={{ color: 'var(--navy)' }}>
          {user.name}
        </Link>
        {user.profile?.headline && (
          <p className="text-xs truncate" style={{ color: 'var(--muted)' }}>{user.profile.headline}</p>
        )}
      </div>
      <button onClick={toggle} disabled={loading}
        className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-xl font-medium transition-all disabled:opacity-50 flex-shrink-0"
        style={{
          background: following ? 'var(--bg)' : 'var(--navy)',
          color: following ? 'var(--navy)' : 'white',
          border: following ? '1px solid var(--border)' : 'none',
        }}>
        {following ? <><UserCheck size={12} /> Following</> : <><UserPlus size={12} /> Follow</>}
      </button>
    </div>
  )
}

// ─── Main page ─────────────────────────────────────────────────────────────────
export default function NetworkPage() {
  const { data: session } = useSession()
  const [posts, setPosts] = useState<any[]>([])
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState<'all' | 'following'>('all')
  const [activeTag, setActiveTag] = useState<string | null>(null)

  // Composer
  const [composerContent, setComposerContent] = useState('')
  const [composerType, setComposerType] = useState('THOUGHT')
  const [composerTags, setComposerTags] = useState('')
  const [posting, setPosting] = useState(false)
  const [composerOpen, setComposerOpen] = useState(false)

  // People
  const [people, setPeople] = useState<any[]>([])
  const [peopleSearch, setPeopleSearch] = useState('')
  const [searching, setSearching] = useState(false)

  // Profile stats
  const [myProfile, setMyProfile] = useState<any>(null)

  const loaderRef = useRef<HTMLDivElement>(null)

  const fetchPosts = useCallback(async (pageNum: number, reset = false) => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(pageNum) })
    if (filter === 'following') params.set('filter', 'following')
    if (activeTag) params.set('tag', activeTag)
    const res = await fetch(`/api/posts?${params}`)
    const data = await res.json()
    setPosts(prev => reset || pageNum === 1 ? data.posts : [...prev, ...data.posts])
    setHasMore((data.posts?.length ?? 0) === 10)
    setLoading(false)
  }, [filter, activeTag])

  useEffect(() => { setPage(1); fetchPosts(1, true) }, [filter, activeTag, fetchPosts])

  useEffect(() => {
    const obs = new IntersectionObserver(entries => {
      if (entries[0].isIntersecting && hasMore && !loading) {
        setPage(p => { fetchPosts(p + 1); return p + 1 })
      }
    }, { threshold: 0.5 })
    if (loaderRef.current) obs.observe(loaderRef.current)
    return () => obs.disconnect()
  }, [hasMore, loading, fetchPosts])

  // Load suggestions on mount
  useEffect(() => {
    fetch('/api/users?suggest=true').then(r => r.json()).then(d => setPeople(d.users?.slice(0, 5) ?? []))
    if (session?.user) {
      fetch('/api/profile').then(r => r.json()).then(d => setMyProfile(d.profile))
    }
  }, [session])

  async function searchPeople(q: string) {
    setPeopleSearch(q)
    if (!q.trim()) { fetch('/api/users?suggest=true').then(r => r.json()).then(d => setPeople(d.users?.slice(0, 5) ?? [])); return }
    setSearching(true)
    const res = await fetch(`/api/users?q=${encodeURIComponent(q)}`)
    const d = await res.json()
    setPeople(d.users ?? [])
    setSearching(false)
  }

  async function createPost() {
    if (!composerContent.trim()) return
    setPosting(true)
    const tags = composerTags.split(/[\s,]+/).map(t => t.replace(/^#/, '').trim()).filter(Boolean)
    const res = await fetch('/api/posts', {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: composerContent, postType: composerType, tags }),
    })
    if (res.ok) {
      const d = await res.json()
      setPosts(prev => [d.post, ...prev])
      setComposerContent('')
      setComposerTags('')
      setComposerOpen(false)
    }
    setPosting(false)
  }

  function deletePost(id: string) {
    fetch(`/api/posts/${id}`, { method: 'DELETE' })
    setPosts(prev => prev.filter(p => p.id !== id))
  }

  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex gap-6">

          {/* ─── Left sidebar ─────────────────────────────────── */}
          <aside className="hidden lg:block w-64 flex-shrink-0 space-y-4">
            {session?.user ? (
              <Link href={`/profile/${session.user.id}`} className="card p-5 block hover:shadow-md transition-shadow">
                <div className="flex flex-col items-center text-center">
                  <Avatar name={session.user.name} url={myProfile?.avatarUrl} size={64} className="mb-3" />
                  <p className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>{session.user.name}</p>
                  {myProfile?.headline && <p className="text-xs mt-0.5 line-clamp-2" style={{ color: 'var(--muted)' }}>{myProfile.headline}</p>}
                  {myProfile?.isOpenToWork && (
                    <span className="mt-2 text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dcfce7', color: '#15803d' }}>
                      Open to Work
                    </span>
                  )}
                  <div className="flex gap-4 mt-3 pt-3 border-t w-full justify-center" style={{ borderColor: 'var(--border)' }}>
                    <div className="text-center">
                      <p className="text-sm font-bold" style={{ color: 'var(--navy)' }}>{myProfile?.followersCount ?? 0}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>Followers</p>
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-bold" style={{ color: 'var(--navy)' }}>{myProfile?.followingCount ?? 0}</p>
                      <p className="text-xs" style={{ color: 'var(--muted)' }}>Following</p>
                    </div>
                  </div>
                </div>
              </Link>
            ) : (
              <div className="card p-5 text-center">
                <div className="w-16 h-16 rounded-full bg-gray-100 flex items-center justify-center mx-auto mb-3">
                  <span className="text-2xl">👤</span>
                </div>
                <p className="text-sm font-medium mb-3">Join the GLL Network</p>
                <Link href="/register" className="btn-navy text-xs px-4 py-2 w-full block text-center">Sign Up</Link>
                <Link href="/login" className="btn-outline text-xs px-4 py-2 w-full block text-center mt-2">Sign In</Link>
              </div>
            )}

            {/* Trending topics */}
            <div className="card p-5">
              <h4 className="font-semibold text-sm mb-3" style={{ color: 'var(--navy)' }}>Trending Topics</h4>
              <div className="space-y-1">
                {TRENDING_TAGS.map(t => (
                  <button key={t} onClick={() => setActiveTag(activeTag === t ? null : t)}
                    className="block w-full text-left py-1.5 px-2 rounded-lg text-sm transition-colors"
                    style={{
                      color: activeTag === t ? 'var(--navy)' : 'var(--gold)',
                      background: activeTag === t ? 'var(--gold-pale)' : 'transparent',
                      fontWeight: activeTag === t ? 600 : 500,
                    }}>
                    #{t}
                  </button>
                ))}
              </div>
              {activeTag && (
                <button onClick={() => setActiveTag(null)} className="mt-3 text-xs flex items-center gap-1 hover:underline" style={{ color: 'var(--muted)' }}>
                  <X size={11} /> Clear filter
                </button>
              )}
            </div>
          </aside>

          {/* ─── Feed ──────────────────────────────────────────── */}
          <div className="flex-1 min-w-0 max-w-2xl">

            {/* Feed filter */}
            <div className="flex gap-1 mb-4 p-1 rounded-xl" style={{ background: 'white', border: '1px solid var(--border)' }}>
              {(['all', 'following'] as const).map(f => (
                <button key={f} onClick={() => setFilter(f)}
                  className="flex-1 py-2 rounded-lg text-sm font-medium capitalize transition-all"
                  style={{
                    background: filter === f ? 'var(--navy)' : 'transparent',
                    color: filter === f ? 'white' : 'var(--muted)',
                  }}>
                  {f === 'all' ? 'All Posts' : 'Following'}
                </button>
              ))}
            </div>

            {/* Active tag banner */}
            {activeTag && (
              <div className="mb-4 px-4 py-2 rounded-xl flex items-center justify-between text-sm"
                style={{ background: 'var(--gold-pale)', border: '1px solid #fcd34d' }}>
                <span style={{ color: '#92400e' }}>Showing posts tagged <strong>#{activeTag}</strong></span>
                <button onClick={() => setActiveTag(null)} style={{ color: '#92400e' }}><X size={14} /></button>
              </div>
            )}

            {/* Composer */}
            {session?.user && (
              <div className="card p-4 mb-5">
                {!composerOpen ? (
                  <div className="flex gap-3 items-center">
                    <Avatar name={session.user.name} url={myProfile?.avatarUrl} size={40} />
                    <button onClick={() => setComposerOpen(true)}
                      className="flex-1 text-left px-4 py-2.5 rounded-full text-sm border hover:border-navy transition-colors"
                      style={{ border: '1px solid var(--border)', color: 'var(--muted)', background: 'var(--bg)' }}>
                      What's on your mind, {session.user.name?.split(' ')[0]}?
                    </button>
                  </div>
                ) : (
                  <div>
                    <div className="flex gap-3 mb-3">
                      <Avatar name={session.user.name} url={myProfile?.avatarUrl} size={40} />
                      <div className="flex-1">
                        <p className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>{session.user.name}</p>
                        <p className="text-xs" style={{ color: 'var(--muted)' }}>Post to network</p>
                      </div>
                      <button onClick={() => setComposerOpen(false)} style={{ color: 'var(--muted)' }}><X size={18} /></button>
                    </div>

                    {/* Type selector */}
                    <div className="flex gap-2 mb-3 flex-wrap">
                      {Object.entries(POST_TYPE_ICONS).map(([k, v]) => (
                        <button key={k} onClick={() => setComposerType(k)}
                          className={`flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-medium transition-all`}
                          style={{
                            background: composerType === k ? 'var(--navy)' : 'var(--bg)',
                            color: composerType === k ? 'white' : 'var(--muted)',
                            border: `1px solid ${composerType === k ? 'var(--navy)' : 'var(--border)'}`,
                          }}>
                          {v} {POST_TYPE_LABELS[k]}
                        </button>
                      ))}
                    </div>

                    <textarea value={composerContent} onChange={e => setComposerContent(e.target.value)}
                      placeholder={composerType === 'ACHIEVEMENT' ? 'Share your achievement with the network…' :
                        composerType === 'QUESTION' ? 'Ask the community a question…' :
                        composerType === 'JOB_SHARE' ? 'Share a job opportunity…' : 'Share a thought or insight…'}
                      rows={4} className="form-input resize-none mb-3" autoFocus />

                    <input value={composerTags} onChange={e => setComposerTags(e.target.value)}
                      className="form-input text-sm mb-3" placeholder="Add tags: HRTech, Recruitment, CareerGrowth (comma separated)" />

                    <div className="flex items-center justify-between">
                      <span className="text-xs" style={{ color: composerContent.length > 2000 ? '#ef4444' : 'var(--muted)' }}>
                        {composerContent.length}/2000
                      </span>
                      <div className="flex gap-2">
                        <button onClick={() => setComposerOpen(false)} className="btn-outline px-4 py-2 text-sm">Cancel</button>
                        <button onClick={createPost} disabled={!composerContent.trim() || posting || composerContent.length > 2000}
                          className="btn-navy flex items-center gap-2 px-5 py-2 text-sm disabled:opacity-50">
                          <Send size={14} /> {posting ? 'Posting…' : 'Post'}
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Posts */}
            {posts.map(post => (
              <PostCard key={post.id} post={post} session={session} onDelete={deletePost} />
            ))}

            {loading && (
              <div className="space-y-4">
                {[1, 2].map(i => (
                  <div key={i} className="card p-5 animate-pulse">
                    <div className="flex gap-3 mb-3">
                      <div className="w-10 h-10 rounded-full bg-gray-200" />
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/3" />
                        <div className="h-3 bg-gray-200 rounded w-1/4" />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <div className="h-3 bg-gray-200 rounded" />
                      <div className="h-3 bg-gray-200 rounded w-4/5" />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {!loading && posts.length === 0 && (
              <div className="text-center py-16 card">
                <p className="text-4xl mb-4">📭</p>
                <p className="font-medium" style={{ color: 'var(--navy)' }}>
                  {filter === 'following' ? 'No posts from people you follow yet.' : 'No posts yet.'}
                </p>
                <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>
                  {session ? 'Be the first to share something!' : 'Sign in to share and engage.'}
                </p>
                {filter === 'following' && (
                  <button onClick={() => setFilter('all')} className="btn-navy mt-4 px-6 py-2 text-sm">Explore all posts</button>
                )}
              </div>
            )}

            <div ref={loaderRef} className="h-10" />
          </div>

          {/* ─── Right panel ──────────────────────────────────── */}
          <aside className="hidden xl:block w-72 flex-shrink-0 space-y-4">
            {/* People you may know */}
            <div className="card p-5">
              <h4 className="font-semibold text-sm mb-3" style={{ color: 'var(--navy)' }}>
                {peopleSearch ? 'Search Results' : 'People You May Know'}
              </h4>
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
                <input value={peopleSearch} onChange={e => searchPeople(e.target.value)}
                  className="form-input pl-8 text-sm py-2 w-full" placeholder="Search people…" />
              </div>
              {searching ? (
                <p className="text-xs text-center py-4" style={{ color: 'var(--muted)' }}>Searching…</p>
              ) : people.length === 0 ? (
                <p className="text-xs text-center py-4" style={{ color: 'var(--muted)' }}>No people found.</p>
              ) : (
                people.map(u => (
                  <PeopleCard key={u.id} user={u}
                    onFollow={(id, following) => {
                      setPeople(prev => prev.map(p => p.id === id ? { ...p, isFollowing: following } : p))
                    }} />
                ))
              )}
              {!peopleSearch && (
                <Link href="/network/people" className="mt-3 text-xs font-semibold block text-center hover:underline" style={{ color: 'var(--gold)' }}>
                  Browse all members →
                </Link>
              )}
            </div>

            {/* Latest jobs (live from API) */}
            <LatestJobs />

            {/* HR Support CTA */}
            <div className="p-5 rounded-2xl" style={{ background: 'var(--navy)' }}>
              <h4 className="font-semibold text-white mb-2">Need HR support?</h4>
              <p className="text-sm text-white/60 mb-4">Full HR outsourcing for Nigerian businesses of all sizes.</p>
              <Link href="/contact" className="btn-gold text-xs px-4 py-2 inline-block">Get in Touch</Link>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}

function LatestJobs() {
  const [jobs, setJobs] = useState<any[]>([])
  useEffect(() => {
    fetch('/api/jobs?page=1&limit=4&featured=true')
      .then(r => r.json())
      .then(d => setJobs(d.jobs?.slice(0, 4) ?? []))
  }, [])
  return (
    <div className="card p-5">
      <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--navy)' }}>Latest Opportunities</h4>
      {jobs.map(j => (
        <Link key={j.id} href={`/jobs/${j.slug}`}
          className="block py-2.5 border-b last:border-0 hover:opacity-80 transition-opacity" style={{ borderColor: 'var(--border)' }}>
          <p className="text-sm font-medium" style={{ color: 'var(--text)' }}>{j.title}</p>
          <p className="text-xs mt-0.5" style={{ color: 'var(--muted)' }}>{j.companyName}</p>
        </Link>
      ))}
      <Link href="/jobs" className="text-xs font-semibold mt-3 inline-block hover:underline" style={{ color: 'var(--gold)' }}>View all jobs →</Link>
    </div>
  )
}
