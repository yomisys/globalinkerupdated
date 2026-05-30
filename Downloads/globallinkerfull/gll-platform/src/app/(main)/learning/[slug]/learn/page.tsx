'use client'

import { useState, useEffect, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import {
  BookOpen, CheckCircle, ChevronLeft, ChevronRight, Play, FileText, Menu, X,
  Award, ChevronDown, Star, RotateCcw
} from 'lucide-react'

type Lesson = { id: string; title: string; type: string; content: string | null; videoUrl: string | null; documentUrl: string | null; isFree: boolean; durationMin: number | null }
type Module = { id: string; title: string; lessons: Lesson[] }
type Course = { id: string; title: string; slug: string; modules: Module[]; certificateEnabled: boolean }

const LESSON_ICONS: Record<string, any> = { VIDEO: Play, TEXT: FileText, QUIZ: CheckCircle, DOCUMENT: FileText }

export default function LearnPage() {
  const { slug } = useParams()
  const router = useRouter()
  const [course, setCourse] = useState<Course | null>(null)
  const [enrollment, setEnrollment] = useState<any>(null)
  const [completedLessons, setCompletedLessons] = useState<Set<string>>(new Set())
  const [currentLesson, setCurrentLesson] = useState<Lesson | null>(null)
  const [sidebarOpen, setSidebarOpen] = useState(true)
  const [loading, setLoading] = useState(true)
  const [progressPct, setProgressPct] = useState(0)
  const [certificate, setCertificate] = useState<any>(null)
  const [showCertBanner, setShowCertBanner] = useState(false)

  // Quiz state
  const [quiz, setQuiz] = useState<any>(null)
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string>>({})
  const [quizResult, setQuizResult] = useState<any>(null)
  const [quizLoading, setQuizLoading] = useState(false)

  useEffect(() => {
    async function load() {
      const res = await fetch(`/api/courses/${slug}`)
      if (!res.ok) { router.push(`/learning/${slug}`); return }
      const data = await res.json()
      setCourse(data.course)
      setEnrollment(data.enrollment)
      setCompletedLessons(new Set(data.completedLessons ?? []))
      if (!data.enrollment) { router.push(`/learning/${slug}`); return }

      // Set first incomplete lesson as current
      const allLessons = data.course.modules.flatMap((m: Module) => m.lessons)
      const completed = new Set(data.completedLessons ?? [])
      const first = allLessons.find((l: Lesson) => !completed.has(l.id)) ?? allLessons[0]
      if (first) setCurrentLesson(first)

      const total = allLessons.length
      setProgressPct(total > 0 ? Math.round((completed.size / total) * 100) : 0)
      setLoading(false)
    }
    load()
  }, [slug, router])

  useEffect(() => {
    if (currentLesson?.type === 'QUIZ') loadQuiz()
    else { setQuiz(null); setQuizResult(null); setQuizAnswers({}) }
  }, [currentLesson])

  async function loadQuiz() {
    setQuizLoading(true)
    const res = await fetch(`/api/lessons/${currentLesson!.id}/quiz`)
    if (res.ok) setQuiz(await res.json())
    setQuizLoading(false)
  }

  async function markComplete() {
    if (!currentLesson || completedLessons.has(currentLesson.id)) { goNext(); return }
    const res = await fetch(`/api/lessons/${currentLesson.id}/complete`, { method: 'POST' })
    if (!res.ok) return
    const data = await res.json()
    setCompletedLessons(prev => new Set([...prev, currentLesson.id]))
    setProgressPct(data.progressPct)
    if (data.certificate) {
      setCertificate(data.certificate)
      setShowCertBanner(true)
    }
    goNext()
  }

  async function submitQuiz() {
    setQuizLoading(true)
    const res = await fetch(`/api/lessons/${currentLesson!.id}/quiz/submit`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answers: quizAnswers }),
    })
    if (res.ok) {
      const result = await res.json()
      setQuizResult(result)
      if (result.passed) {
        const pRes = await fetch(`/api/lessons/${currentLesson!.id}/complete`, { method: 'POST' })
        if (pRes.ok) {
          const pData = await pRes.json()
          setCompletedLessons(prev => new Set([...prev, currentLesson!.id]))
          setProgressPct(pData.progressPct)
          if (pData.certificate) { setCertificate(pData.certificate); setShowCertBanner(true) }
        }
      }
    }
    setQuizLoading(false)
  }

  function goNext() {
    if (!course || !currentLesson) return
    const all = course.modules.flatMap(m => m.lessons)
    const idx = all.findIndex(l => l.id === currentLesson.id)
    if (idx < all.length - 1) setCurrentLesson(all[idx + 1])
  }

  function goPrev() {
    if (!course || !currentLesson) return
    const all = course.modules.flatMap(m => m.lessons)
    const idx = all.findIndex(l => l.id === currentLesson.id)
    if (idx > 0) setCurrentLesson(all[idx - 1])
  }

  if (loading) return (
    <div className="flex items-center justify-center min-h-screen" style={{ background: 'var(--bg)' }}>
      <div className="text-center">
        <BookOpen size={40} className="mx-auto mb-3 animate-pulse" style={{ color: 'var(--navy)' }} />
        <p style={{ color: 'var(--muted)' }}>Loading course...</p>
      </div>
    </div>
  )

  if (!course) return null

  const allLessons = course.modules.flatMap(m => m.lessons)
  const currentIdx = allLessons.findIndex(l => l.id === currentLesson?.id)

  return (
    <div className="flex overflow-hidden" style={{ position: 'fixed', inset: 0, zIndex: 50, background: 'var(--bg)' }}>
      {/* Sidebar */}
      <aside className={`${sidebarOpen ? 'w-72' : 'w-0'} flex-shrink-0 transition-all duration-300 overflow-hidden flex flex-col border-r`}
        style={{ borderColor: 'var(--border)', background: 'white' }}>
        <div className="p-4 border-b flex items-center justify-between" style={{ borderColor: 'var(--border)' }}>
          <Link href={`/learning/${slug}`} className="flex items-center gap-2 text-sm font-semibold" style={{ color: 'var(--navy)' }}>
            <ChevronLeft size={16} /> {course.title}
          </Link>
        </div>
        {/* Progress */}
        <div className="px-4 py-3 border-b" style={{ borderColor: 'var(--border)' }}>
          <div className="flex justify-between text-xs mb-1.5" style={{ color: 'var(--muted)' }}>
            <span>Progress</span><span className="font-semibold" style={{ color: 'var(--navy)' }}>{progressPct}%</span>
          </div>
          <div className="h-1.5 rounded-full overflow-hidden" style={{ background: 'var(--border)' }}>
            <div className="h-full rounded-full transition-all duration-500" style={{ width: `${progressPct}%`, background: 'var(--navy)' }} />
          </div>
        </div>
        <nav className="flex-1 overflow-y-auto p-2">
          {course.modules.map((mod, mi) => (
            <details key={mod.id} className="mb-1" open>
              <summary className="flex items-center justify-between px-2 py-2 rounded-lg cursor-pointer list-none font-semibold text-xs"
                style={{ color: 'var(--navy)' }}>
                <span>{mod.title}</span>
                <ChevronDown size={13} />
              </summary>
              <div className="ml-2 space-y-0.5">
                {mod.lessons.map(lesson => {
                  const done = completedLessons.has(lesson.id)
                  const active = currentLesson?.id === lesson.id
                  const Icon = LESSON_ICONS[lesson.type] ?? FileText
                  return (
                    <button key={lesson.id} onClick={() => { setCurrentLesson(lesson); setQuizResult(null); setQuizAnswers({}) }}
                      className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-left transition-colors ${active ? 'font-semibold' : ''}`}
                      style={active ? { background: 'var(--navy)', color: 'white' } : { color: 'var(--muted)' }}>
                      {done
                        ? <CheckCircle size={13} style={{ color: active ? 'white' : '#22c55e', flexShrink: 0 }} />
                        : <Icon size={13} style={{ flexShrink: 0 }} />}
                      <span className="line-clamp-2 flex-1">{lesson.title}</span>
                      {lesson.durationMin && <span className="flex-shrink-0 opacity-70">{lesson.durationMin}m</span>}
                    </button>
                  )
                })}
              </div>
            </details>
          ))}
        </nav>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top bar */}
        <div className="flex items-center justify-between px-4 py-3 border-b bg-white" style={{ borderColor: 'var(--border)' }}>
          <div className="flex items-center gap-3">
            <button onClick={() => setSidebarOpen(!sidebarOpen)} className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors">
              <Menu size={18} style={{ color: 'var(--navy)' }} />
            </button>
            {currentLesson && (
              <h2 className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>{currentLesson.title}</h2>
            )}
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs" style={{ color: 'var(--muted)' }}>{currentIdx + 1} / {allLessons.length}</span>
            <button onClick={goPrev} disabled={currentIdx <= 0} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors">
              <ChevronLeft size={16} style={{ color: 'var(--navy)' }} />
            </button>
            <button onClick={goNext} disabled={currentIdx >= allLessons.length - 1} className="p-1.5 rounded-lg hover:bg-gray-100 disabled:opacity-30 transition-colors">
              <ChevronRight size={16} style={{ color: 'var(--navy)' }} />
            </button>
          </div>
        </div>

        {/* Certificate banner */}
        {showCertBanner && certificate && (
          <div className="px-6 py-3 flex items-center justify-between" style={{ background: '#d1fae5' }}>
            <span className="flex items-center gap-2 text-sm font-semibold text-green-800">
              <Award size={16} /> You&apos;ve completed the course! Your certificate is ready.
            </span>
            <div className="flex items-center gap-3">
              <Link href={`/learning/certificate/${certificate.id}`} className="text-xs btn-navy px-3 py-1.5">View Certificate</Link>
              <button onClick={() => setShowCertBanner(false)}><X size={14} className="text-green-700" /></button>
            </div>
          </div>
        )}

        {/* Lesson content */}
        <div className="flex-1 overflow-y-auto">
          {currentLesson ? (
            <div className="max-w-4xl mx-auto px-6 py-8">
              {/* VIDEO */}
              {currentLesson.type === 'VIDEO' && currentLesson.videoUrl && (
                <div className="mb-6">
                  <div className="rounded-2xl overflow-hidden bg-black aspect-video mb-4">
                    {currentLesson.videoUrl.includes('youtube.com') || currentLesson.videoUrl.includes('youtu.be') ? (
                      <iframe
                        src={currentLesson.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                        className="w-full h-full" allowFullScreen allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" />
                    ) : (
                      <video src={currentLesson.videoUrl} controls className="w-full h-full" onEnded={markComplete} />
                    )}
                  </div>
                </div>
              )}

              {/* TEXT */}
              {(currentLesson.type === 'TEXT' || currentLesson.type === 'DOCUMENT') && (
                <div className="card p-8 mb-6 prose max-w-none text-sm leading-relaxed" style={{ color: 'var(--text)' }}>
                  {currentLesson.content
                    ? <div dangerouslySetInnerHTML={{ __html: currentLesson.content }} />
                    : <p style={{ color: 'var(--muted)' }}>No content available for this lesson.</p>}
                </div>
              )}

              {/* QUIZ */}
              {currentLesson.type === 'QUIZ' && (
                <div className="mb-6">
                  {quizLoading ? (
                    <div className="card p-8 text-center" style={{ color: 'var(--muted)' }}>Loading quiz...</div>
                  ) : !quiz ? (
                    <div className="card p-8 text-center" style={{ color: 'var(--muted)' }}>No quiz available.</div>
                  ) : quizResult ? (
                    <div className="card p-8 text-center">
                      <div className={`text-5xl font-black mb-2 ${quizResult.passed ? 'text-green-600' : 'text-red-500'}`}>{quizResult.score}%</div>
                      <p className="font-semibold mb-1">{quizResult.passed ? '🎉 You passed!' : 'Keep trying!'}</p>
                      <p className="text-sm mb-6" style={{ color: 'var(--muted)' }}>Pass mark: {quizResult.passMark}%</p>
                      {!quizResult.passed && (
                        <button onClick={() => { setQuizResult(null); setQuizAnswers({}) }} className="btn-outline flex items-center gap-2 mx-auto">
                          <RotateCcw size={14} /> Try Again
                        </button>
                      )}
                    </div>
                  ) : (
                    <div className="card p-6">
                      <h3 className="font-bold text-lg mb-6" style={{ color: 'var(--navy)', fontFamily: 'Nunito' }}>{quiz.title}</h3>
                      <div className="space-y-6">
                        {quiz.questions.map((q: any, qi: number) => (
                          <div key={q.id}>
                            <p className="font-semibold text-sm mb-3">{qi + 1}. {q.question}</p>
                            <div className="space-y-2">
                              {q.options.map((opt: any) => (
                                <label key={opt.id}
                                  className={`flex items-center gap-3 px-4 py-3 rounded-xl cursor-pointer border-2 transition-all ${quizAnswers[q.id] === opt.id ? 'border-navy' : 'border-transparent'}`}
                                  style={quizAnswers[q.id] === opt.id ? { borderColor: 'var(--navy)', background: 'rgba(10,61,145,0.05)' } : { background: 'var(--bg)' }}>
                                  <input type="radio" name={q.id} value={opt.id} className="sr-only"
                                    checked={quizAnswers[q.id] === opt.id}
                                    onChange={() => setQuizAnswers(prev => ({ ...prev, [q.id]: opt.id }))} />
                                  <div className={`w-4 h-4 rounded-full border-2 flex-shrink-0 ${quizAnswers[q.id] === opt.id ? 'border-navy bg-navy' : 'border-gray-300'}`}
                                    style={quizAnswers[q.id] === opt.id ? { borderColor: 'var(--navy)', background: 'var(--navy)' } : {}} />
                                  <span className="text-sm">{opt.text}</span>
                                </label>
                              ))}
                            </div>
                          </div>
                        ))}
                      </div>
                      <button onClick={submitQuiz} disabled={quizLoading || Object.keys(quizAnswers).length < quiz.questions.length}
                        className="btn-navy mt-6 disabled:opacity-50">
                        Submit Quiz
                      </button>
                    </div>
                  )}
                </div>
              )}

              {/* Mark complete button */}
              {currentLesson.type !== 'QUIZ' && (
                <div className="flex items-center justify-between">
                  <button onClick={goPrev} disabled={currentIdx <= 0}
                    className="btn-outline flex items-center gap-2 disabled:opacity-30">
                    <ChevronLeft size={16} /> Previous
                  </button>
                  <button onClick={markComplete} className={`flex items-center gap-2 ${completedLessons.has(currentLesson.id) ? 'btn-outline' : 'btn-navy'}`}>
                    {completedLessons.has(currentLesson.id) ? (
                      <><CheckCircle size={16} style={{ color: '#22c55e' }} /> Next Lesson</>
                    ) : (
                      <>Complete & Continue <ChevronRight size={16} /></>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="flex items-center justify-center h-full" style={{ color: 'var(--muted)' }}>
              Select a lesson from the sidebar
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
