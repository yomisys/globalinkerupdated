'use client'

import { useState, useEffect, useCallback } from 'react'
import Link from 'next/link'
import { Search, Star, Users, Clock, BookOpen, Play } from 'lucide-react'

const CATEGORIES = ['HR Management', 'Leadership', 'Communication', 'Data Analytics', 'Project Management', 'Finance', 'Marketing', 'Technology', 'Personal Development']
const LEVELS = [['BEGINNER', 'Beginner'], ['INTERMEDIATE', 'Intermediate'], ['ADVANCED', 'Advanced']]

function StarRating({ rating }: { rating: number }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map(i => (
        <Star key={i} size={12} fill={i <= Math.round(rating) ? 'var(--gold)' : 'none'} stroke={i <= Math.round(rating) ? 'var(--gold)' : 'var(--muted)'} />
      ))}
    </div>
  )
}

export default function LearningPage() {
  const [courses, setCourses] = useState<any[]>([])
  const [total, setTotal] = useState(0)
  const [pages, setPages] = useState(1)
  const [loading, setLoading] = useState(true)
  const [q, setQ] = useState('')
  const [category, setCategory] = useState('')
  const [level, setLevel] = useState('')
  const [page, setPage] = useState(1)

  const fetchCourses = useCallback(async () => {
    setLoading(true)
    const params = new URLSearchParams({ page: String(page) })
    if (q) params.set('q', q)
    if (category) params.set('category', category)
    if (level) params.set('level', level)
    const res = await fetch(`/api/courses?${params}`)
    const data = await res.json()
    setCourses(data.courses ?? [])
    setTotal(data.total ?? 0)
    setPages(data.pages ?? 1)
    setLoading(false)
  }, [q, category, level, page])

  useEffect(() => { fetchCourses() }, [fetchCourses])

  return (
    <div style={{ background: 'var(--bg)' }}>
      {/* Hero */}
      <section style={{ background: 'var(--navy)' }} className="py-14 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-4 text-xs font-semibold"
            style={{ background: 'rgba(242,183,5,0.15)', color: 'var(--gold)' }}>
            <BookOpen size={12} /> GLL Learning Centre
          </div>
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2.5rem', color: 'white', fontWeight: 800 }} className="mb-3">
            Grow Your Career with Expert Courses
          </h1>
          <p className="text-white/70 mb-8 text-base max-w-xl mx-auto">
            Learn from industry leaders. Earn certificates. Advance your career.
          </p>
          <div className="flex gap-3 max-w-lg mx-auto">
            <div className="relative flex-1">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-white/50" />
              <input value={q} onChange={e => setQ(e.target.value)} onKeyDown={e => e.key === 'Enter' && fetchCourses()}
                placeholder="Search courses..." className="w-full pl-9 pr-4 py-3 rounded-xl text-sm bg-white/10 text-white placeholder-white/50 border border-white/20 focus:outline-none focus:border-white/50" />
            </div>
            <button onClick={fetchCourses} className="btn-gold px-6 py-3">Search</button>
          </div>
        </div>
      </section>

      <main className="flex-1 max-w-7xl mx-auto px-4 py-10 w-full">
        <div className="flex gap-8">
          {/* Sidebar filters */}
          <aside className="hidden md:block w-56 flex-shrink-0">
            <div className="card p-5 sticky top-20 space-y-6">
              <div>
                <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--navy)' }}>Category</h3>
                <div className="space-y-1">
                  <button onClick={() => setCategory('')} className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${!category ? 'font-semibold' : ''}`}
                    style={!category ? { background: 'var(--navy)', color: 'white' } : { color: 'var(--muted)' }}>
                    All Categories
                  </button>
                  {CATEGORIES.map(c => (
                    <button key={c} onClick={() => setCategory(c)}
                      className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${category === c ? 'font-semibold' : ''}`}
                      style={category === c ? { background: 'var(--navy)', color: 'white' } : { color: 'var(--muted)' }}>
                      {c}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <h3 className="font-semibold text-sm mb-3" style={{ color: 'var(--navy)' }}>Level</h3>
                <div className="space-y-1">
                  <button onClick={() => setLevel('')} className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${!level ? 'font-semibold' : ''}`}
                    style={!level ? { background: 'var(--navy)', color: 'white' } : { color: 'var(--muted)' }}>
                    All Levels
                  </button>
                  {LEVELS.map(([v, l]) => (
                    <button key={v} onClick={() => setLevel(v)}
                      className={`w-full text-left text-xs px-2 py-1.5 rounded-lg transition-colors ${level === v ? 'font-semibold' : ''}`}
                      style={level === v ? { background: 'var(--navy)', color: 'white' } : { color: 'var(--muted)' }}>
                      {l}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </aside>

          {/* Course grid */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-5">
              <p className="text-sm" style={{ color: 'var(--muted)' }}>
                <span className="font-semibold" style={{ color: 'var(--text)' }}>{total}</span> courses found
              </p>
              <Link href="/learning/my-courses" className="text-sm font-medium" style={{ color: 'var(--navy)' }}>
                My Courses →
              </Link>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {Array(6).fill(0).map((_, i) => (
                  <div key={i} className="card p-4 animate-pulse h-64">
                    <div className="h-32 bg-gray-100 rounded-lg mb-3" />
                    <div className="h-4 bg-gray-100 rounded w-3/4 mb-2" />
                    <div className="h-3 bg-gray-100 rounded w-1/2" />
                  </div>
                ))}
              </div>
            ) : courses.length > 0 ? (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {courses.map(course => (
                    <Link key={course.id} href={`/learning/${course.slug}`}
                      className="card card-lift overflow-hidden flex flex-col">
                      <div className="h-40 bg-gradient-to-br from-navy to-navy-light relative overflow-hidden"
                        style={{ background: 'linear-gradient(135deg, var(--navy) 0%, var(--navy-light) 100%)' }}>
                        {course.thumbnailUrl ? (
                          <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                        ) : (
                          <div className="flex items-center justify-center h-full">
                            <BookOpen size={40} className="text-white/30" />
                          </div>
                        )}
                        {course.previewVideoUrl && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <div className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center">
                              <Play size={16} className="text-white ml-0.5" />
                            </div>
                          </div>
                        )}
                        <div className="absolute top-2 right-2">
                          <span className="px-2 py-0.5 rounded-full text-xs font-bold"
                            style={course.isFree ? { background: '#d1fae5', color: '#065f46' } : { background: 'var(--gold)', color: 'var(--navy)' }}>
                            {course.isFree ? 'FREE' : `₦${course.price.toLocaleString()}`}
                          </span>
                        </div>
                        <div className="absolute bottom-2 left-2">
                          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-white/20 text-white backdrop-blur-sm">
                            {course.level}
                          </span>
                        </div>
                      </div>
                      <div className="p-4 flex-1 flex flex-col">
                        <h3 className="font-semibold text-sm mb-1 line-clamp-2" style={{ color: 'var(--navy)' }}>{course.title}</h3>
                        <p className="text-xs mb-3 line-clamp-2 flex-1" style={{ color: 'var(--muted)' }}>{course.shortDescription || course.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs" style={{ color: 'var(--muted)' }}>
                            by {course.instructor?.name}
                          </span>
                          <div className="flex items-center gap-1">
                            {course.avgRating && <StarRating rating={course.avgRating} />}
                            <span className="text-xs" style={{ color: 'var(--muted)' }}>
                              <Users size={10} className="inline mr-0.5" />{course._count?.enrollments ?? 0}
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
                {pages > 1 && (
                  <div className="flex justify-center gap-2 mt-10">
                    <button disabled={page <= 1} onClick={() => setPage(p => p - 1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">← Prev</button>
                    {Array.from({ length: Math.min(pages, 5) }, (_, i) => i + 1).map(p => (
                      <button key={p} onClick={() => setPage(p)}
                        className={`px-4 py-2 rounded-lg text-sm font-medium ${p === page ? 'text-white' : 'btn-outline'}`}
                        style={p === page ? { background: 'var(--navy)', color: 'white' } : {}}>
                        {p}
                      </button>
                    ))}
                    <button disabled={page >= pages} onClick={() => setPage(p => p + 1)} className="btn-outline px-4 py-2 text-sm disabled:opacity-50">Next →</button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-20" style={{ color: 'var(--muted)' }}>
                <BookOpen size={48} className="mx-auto mb-4 opacity-30" />
                <p className="font-medium">No courses found</p>
                <p className="text-sm mt-1">Try different filters or check back later</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
