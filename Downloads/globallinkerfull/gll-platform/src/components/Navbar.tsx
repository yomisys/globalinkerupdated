'use client'

import Link from 'next/link'
import Image from 'next/image'
import { useState } from 'react'
import { Menu, X } from 'lucide-react'
import { useSession, signOut } from 'next-auth/react'
import NavActions from '@/components/network/NavActions'

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const { data: session } = useSession()

  const initials = session?.user?.name
    ? session.user.name.split(' ').slice(0, 2).map((w: string) => w[0]).join('').toUpperCase()
    : '?'

  return (
    <nav style={{ background: '#0A3D91' }} className="sticky top-0 z-50 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center">
            <Image src="/gll-logo-on-navy.png" alt="Global Linkers Ltd — Recruitment and HR Services" width={213} height={51} priority className="object-contain" style={{ height: '46px', width: 'auto' }} />
          </Link>
          <div className="hidden md:flex items-center gap-6">
            <Link href="/jobs" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Jobs</Link>
            <Link href="/network" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Network</Link>
            <Link href="/learning" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Learning</Link>
            <Link href="/services" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Services</Link>
            <Link href="/talent-pool" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Join Talent Pool</Link>
            <Link href="/post-a-job" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Post a Job</Link>
            <Link href="/contact" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Contact</Link>
          </div>
          <div className="hidden md:flex items-center gap-3">
            {session && <NavActions />}
            {session ? (
              <div className="relative">
                <button
                  onClick={() => setUserMenuOpen(!userMenuOpen)}
                  className="flex items-center gap-2 text-sm font-medium text-white/80 hover:text-white transition-colors"
                >
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold text-white"
                    style={{ background: 'var(--gold)' }}
                  >
                    {initials}
                  </div>
                  <span>{session.user?.name?.split(' ')[0]}</span>
                </button>
                {userMenuOpen && (
                  <div
                    className="absolute right-0 top-10 w-48 rounded-lg shadow-lg py-1 z-50"
                    style={{ background: 'white', border: '1px solid var(--border)' }}
                  >
                    <Link
                      href="/dashboard"
                      className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      style={{ color: 'var(--text)' }}
                      onClick={() => setUserMenuOpen(false)}
                    >
                      Dashboard
                    </Link>
                    <Link
                      href="/learning/my-courses"
                      className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      style={{ color: 'var(--text)' }}
                      onClick={() => setUserMenuOpen(false)}
                    >
                      My Courses
                    </Link>
                    {((session.user as any)?.role === 'INSTRUCTOR' || (session.user as any)?.role === 'ADMIN') && (
                      <Link
                        href="/instructor"
                        className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                        style={{ color: 'var(--text)' }}
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Instructor Portal
                      </Link>
                    )}
                    {(session.user as any)?.role === 'ADMIN' && (
                      <Link
                        href="/admin"
                        className="block px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                        style={{ color: 'var(--text)' }}
                        onClick={() => setUserMenuOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    )}
                    <hr style={{ borderColor: 'var(--border)' }} className="my-1" />
                    <button
                      onClick={() => { setUserMenuOpen(false); signOut({ callbackUrl: '/' }) }}
                      className="block w-full text-left px-4 py-2 text-sm hover:bg-gray-50 transition-colors"
                      style={{ color: 'var(--muted)' }}
                    >
                      Sign Out
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link href="/login" className="text-sm font-medium text-white/80 hover:text-white transition-colors">Sign In</Link>
                <Link href="/register" className="btn-gold text-sm py-2 px-4">Get Started</Link>
              </>
            )}
          </div>
          <button onClick={() => setOpen(!open)} className="md:hidden text-white p-2">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>
      {open && (
        <div style={{ background: '#062870' }} className="md:hidden border-t border-white/10 px-4 py-4 space-y-3">
          <Link href="/jobs" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Jobs</Link>
          <Link href="/network" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Network</Link>
          <Link href="/learning" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Learning</Link>
          <Link href="/services" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Services</Link>
          <Link href="/talent-pool" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Join Talent Pool</Link>
          <Link href="/contact" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Contact</Link>
          {session && (
            <>
              <Link href="/messages" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Messages</Link>
              <Link href="/notifications" className="block text-sm font-medium text-white/80 hover:text-white py-2" onClick={() => setOpen(false)}>Notifications</Link>
            </>
          )}
          <div className="flex gap-3 pt-2">
            {session ? (
              <>
                <Link href="/dashboard" className="btn-outline-white text-sm py-2 px-4" onClick={() => setOpen(false)}>Dashboard</Link>
                <button
                  className="btn-gold text-sm py-2 px-4"
                  onClick={() => { setOpen(false); signOut({ callbackUrl: '/' }) }}
                >
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <Link href="/login" className="btn-outline-white text-sm py-2 px-4" onClick={() => setOpen(false)}>Sign In</Link>
                <Link href="/register" className="btn-gold text-sm py-2 px-4" onClick={() => setOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
