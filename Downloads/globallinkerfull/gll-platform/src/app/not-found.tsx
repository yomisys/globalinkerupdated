import Link from 'next/link'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'

export default function NotFound() {
  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1 flex items-center justify-center px-4" style={{ background: 'var(--bg)' }}>
        <div className="text-center max-w-md">
          <p style={{ fontFamily: 'Playfair Display, serif', fontSize: '6rem', fontWeight: 800, color: 'var(--navy)', lineHeight: 1 }}>
            404
          </p>
          <h1 style={{ fontFamily: 'Playfair Display, serif', fontSize: '1.5rem', color: 'var(--navy)' }} className="mt-4 mb-2">
            Page not found
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
            The page you are looking for doesn't exist or has been moved.
          </p>
          <div className="flex gap-3 justify-center">
            <Link href="/" className="btn-navy px-6 py-2.5 text-sm">Go Home</Link>
            <Link href="/jobs" className="btn-outline px-6 py-2.5 text-sm">Browse Jobs</Link>
          </div>
        </div>
      </main>
      <Footer />
    </div>
  )
}
