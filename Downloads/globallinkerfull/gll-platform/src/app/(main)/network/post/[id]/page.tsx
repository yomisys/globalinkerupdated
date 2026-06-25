'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import { ArrowLeft } from 'lucide-react'
import PostCard from '@/components/network/PostCard'

export default function PostPermalinkPage() {
  const { id } = useParams<{ id: string }>()
  const { data: session } = useSession()
  const router = useRouter()
  const [post, setPost] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)

  useEffect(() => {
    fetch(`/api/posts/${id}`)
      .then(r => {
        if (!r.ok) { setNotFound(true); setLoading(false); return null }
        return r.json()
      })
      .then(d => {
        if (d) { setPost(d.post); setLoading(false) }
      })
      .catch(() => { setNotFound(true); setLoading(false) })
  }, [id])

  function handleDelete(postId: string) {
    fetch(`/api/posts/${postId}`, { method: 'DELETE' })
    router.push('/network')
  }

  return (
    <div style={{ background: 'var(--bg)' }} className="min-h-screen">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
        <Link href="/network" className="flex items-center gap-1 text-sm mb-5 hover:underline" style={{ color: 'var(--muted)' }}>
          <ArrowLeft size={14} /> Back to Network
        </Link>

        {loading && (
          <div className="card p-5 animate-pulse">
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
        )}

        {notFound && (
          <div className="text-center py-16 card">
            <p className="text-4xl mb-4">🔍</p>
            <p className="font-medium" style={{ color: 'var(--navy)' }}>Post not found</p>
            <p className="text-sm mt-1" style={{ color: 'var(--muted)' }}>It may have been deleted by its author.</p>
            <Link href="/network" className="btn-navy mt-4 px-6 py-2 text-sm inline-block">Go to Network</Link>
          </div>
        )}

        {post && (
          <PostCard post={post} session={session} onDelete={handleDelete} defaultShowComments />
        )}
      </div>
    </div>
  )
}
