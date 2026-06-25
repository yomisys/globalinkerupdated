'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { MapPin, Globe, Linkedin, Edit, UserPlus, UserCheck, Briefcase, ThumbsUp, MessageCircle, ExternalLink, Award, MessageSquare } from 'lucide-react'
import { timeAgo, INDUSTRIES } from '@/lib/utils'

const POST_TYPE_ICONS: Record<string, string> = {
  THOUGHT: '💭', ARTICLE: '📝', ACHIEVEMENT: '🏆', QUESTION: '❓', JOB_SHARE: '💼',
}

function Avatar({ name, url, size = 80 }: { name?: string; url?: string | null; size?: number }) {
  const initials = name?.split(' ').slice(0, 2).map(w => w[0]).join('').toUpperCase() ?? '?'
  if (url) return <img src={url} alt={name} style={{ width: size, height: size }} className="rounded-full object-cover" />
  return (
    <div style={{ width: size, height: size, background: 'var(--navy)', fontSize: size * 0.35 }}
      className="rounded-full flex items-center justify-center font-bold text-white flex-shrink-0">
      {initials}
    </div>
  )
}

export default function ProfilePage() {
  const { id } = useParams<{ id: string }>()
  const { data: session } = useSession()
  const router = useRouter()
  const [data, setData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [following, setFollowing] = useState(false)
  const [toggling, setToggling] = useState(false)

  useEffect(() => {
    fetch(`/api/users/${id}`)
      .then(r => r.json())
      .then(d => { setData(d); setFollowing(d.isFollowing); setLoading(false) })
  }, [id])

  async function toggleFollow() {
    if (!session) { router.push('/login'); return }
    setToggling(true)
    const res = await fetch(`/api/users/${id}/follow`, { method: 'POST' })
    const d = await res.json()
    setFollowing(d.following)
    setData((prev: any) => ({
      ...prev,
      user: {
        ...prev.user,
        _count: {
          ...prev.user._count,
          followers: prev.user._count.followers + (d.following ? 1 : -1),
        },
      },
    }))
    setToggling(false)
  }

  if (loading) return (
    <div className="min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="max-w-3xl mx-auto px-4 py-8 space-y-4">
        {[1, 2, 3].map(i => <div key={i} className="card p-6 animate-pulse h-32 bg-gray-100" />)}
      </div>
    </div>
  )

  if (!data?.user) return (
    <div className="min-h-screen flex items-center justify-center" style={{ background: 'var(--bg)' }}>
      <p style={{ color: 'var(--muted)' }}>User not found.</p>
    </div>
  )

  const { user, posts } = data
  const profile = user.profile
  const isOwn = session?.user?.id === id

  return (
    <div className="min-h-screen py-8 px-4" style={{ background: 'var(--bg)' }}>
      <div className="max-w-3xl mx-auto space-y-4">

        {/* Profile card */}
        <div className="card overflow-hidden">
          {/* Cover */}
          <div className="h-32 w-full" style={{ background: 'linear-gradient(135deg, var(--navy) 0%, #2a5298 100%)' }} />

          <div className="px-6 pb-6">
            {/* Avatar row */}
            <div className="flex items-end justify-between -mt-10 mb-4">
              <div className="ring-4 ring-white rounded-full">
                <Avatar name={user.name} url={profile?.avatarUrl} size={80} />
              </div>
              <div className="flex gap-2 mt-10">
                {isOwn ? (
                  <Link href="/profile/edit" className="btn-outline flex items-center gap-2 px-4 py-2 text-sm">
                    <Edit size={14} /> Edit Profile
                  </Link>
                ) : (
                  <>
                    <Link href={session ? `/messages?to=${id}` : '/login'}
                      className="btn-outline flex items-center gap-2 px-4 py-2 text-sm">
                      <MessageSquare size={14} /> Message
                    </Link>
                    <button onClick={toggleFollow} disabled={toggling}
                      className="flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold transition-all disabled:opacity-60"
                      style={{
                        background: following ? 'var(--bg)' : 'var(--navy)',
                        color: following ? 'var(--navy)' : 'white',
                        border: following ? '1px solid var(--border)' : 'none',
                      }}>
                      {following ? <><UserCheck size={15} /> Following</> : <><UserPlus size={15} /> Follow</>}
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Name + headline */}
            <div className="mb-4">
              <div className="flex items-center gap-2 flex-wrap">
                <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.5rem', color: 'var(--navy)' }}>
                  {user.name}
                </h1>
                {profile?.isVerified && (
                  <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: '#dbeafe', color: '#1d4ed8' }}>
                    ✓ Verified
                  </span>
                )}
              </div>
              {profile?.headline && (
                <p className="mt-1 text-sm" style={{ color: 'var(--text)' }}>{profile.headline}</p>
              )}
              {(profile?.currentTitle || profile?.currentCompany) && (
                <p className="text-sm mt-0.5" style={{ color: 'var(--muted)' }}>
                  {[profile.currentTitle, profile.currentCompany].filter(Boolean).join(' at ')}
                </p>
              )}
              <div className="flex flex-wrap gap-4 mt-2 text-xs" style={{ color: 'var(--muted)' }}>
                {profile?.location && <span className="flex items-center gap-1"><MapPin size={12} />{profile.location}</span>}
                {profile?.industry && <span className="flex items-center gap-1"><Briefcase size={12} />{profile.industry}</span>}
              </div>
            </div>

            {/* Stats */}
            <div className="flex gap-6 text-sm mb-4">
              <div className="text-center">
                <p className="font-bold" style={{ color: 'var(--navy)' }}>{user._count.followers}</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Followers</p>
              </div>
              <div className="text-center">
                <p className="font-bold" style={{ color: 'var(--navy)' }}>{user._count.following}</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Following</p>
              </div>
              <div className="text-center">
                <p className="font-bold" style={{ color: 'var(--navy)' }}>{user._count.posts}</p>
                <p className="text-xs" style={{ color: 'var(--muted)' }}>Posts</p>
              </div>
            </div>

            {/* Open to work */}
            {profile?.isOpenToWork && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium mb-4"
                style={{ background: '#dcfce7', color: '#15803d' }}>
                <Award size={12} /> Open to Work
              </div>
            )}

            {/* Links */}
            <div className="flex gap-4 flex-wrap">
              {profile?.website && (
                <a href={profile.website} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs hover:underline" style={{ color: 'var(--gold)' }}>
                  <Globe size={13} /> Website <ExternalLink size={11} />
                </a>
              )}
              {profile?.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noopener noreferrer"
                  className="flex items-center gap-1 text-xs hover:underline" style={{ color: 'var(--gold)' }}>
                  <Linkedin size={13} /> LinkedIn <ExternalLink size={11} />
                </a>
              )}
            </div>
          </div>
        </div>

        {/* About */}
        {profile?.bio && (
          <div className="card p-6">
            <h2 className="font-semibold mb-3" style={{ color: 'var(--navy)' }}>About</h2>
            <p className="text-sm leading-relaxed whitespace-pre-wrap" style={{ color: 'var(--text)' }}>{profile.bio}</p>
          </div>
        )}

        {/* Skills */}
        {profile?.skills?.length > 0 && (
          <div className="card p-6">
            <h2 className="font-semibold mb-4" style={{ color: 'var(--navy)' }}>Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((s: string) => (
                <span key={s} className="badge badge-gold text-xs px-3 py-1">{s}</span>
              ))}
            </div>
          </div>
        )}

        {/* Recent activity */}
        {posts?.length > 0 && (
          <div className="card p-6">
            <h2 className="font-semibold mb-4" style={{ color: 'var(--navy)' }}>Activity</h2>
            <div className="space-y-4">
              {posts.map((post: any) => (
                <div key={post.id} className="pb-4 border-b last:border-0" style={{ borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-base">{POST_TYPE_ICONS[post.postType]}</span>
                    <span className="text-xs" style={{ color: 'var(--muted)' }}>{timeAgo(post.createdAt)}</span>
                  </div>
                  <p className="text-sm line-clamp-3" style={{ color: 'var(--text)' }}>
                    {post.content.replace(/<[^>]*>/g, ' ').slice(0, 200)}{post.content.length > 200 ? '…' : ''}
                  </p>
                  <div className="flex gap-4 mt-2 text-xs" style={{ color: 'var(--muted)' }}>
                    <span className="flex items-center gap-1"><ThumbsUp size={11} />{post._count.likes}</span>
                    <span className="flex items-center gap-1"><MessageCircle size={11} />{post._count.comments}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
