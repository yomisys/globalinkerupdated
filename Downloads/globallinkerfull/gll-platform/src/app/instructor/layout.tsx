import { auth } from '@/lib/auth'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { LayoutDashboard, BookOpen, PlusCircle, LogOut } from 'lucide-react'
import Image from 'next/image'

const NAV = [
  ['/instructor', LayoutDashboard, 'Dashboard'],
  ['/instructor/courses', BookOpen, 'My Courses'],
  ['/instructor/courses/new', PlusCircle, 'Create Course'],
]

export default async function InstructorLayout({ children }: { children: React.ReactNode }) {
  const session = await auth()
  const role = (session?.user as any)?.role
  if (role !== 'INSTRUCTOR' && role !== 'ADMIN') redirect('/')

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: 'var(--bg)' }}>
      <aside className="w-60 flex-shrink-0 flex flex-col" style={{ background: 'var(--navy)' }}>
        <div className="p-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <Link href="/" className="flex items-center gap-3">
            <Image src="/gll-icon-on-navy.png" alt="GLL" width={36} height={36} className="object-contain" style={{ width: '36px', height: '36px' }} />
            <span style={{ color: 'var(--gold)', fontFamily: 'Nunito, sans-serif', fontWeight: 700, fontSize: '0.9rem' }}>
              Instructor
            </span>
          </Link>
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {NAV.map(([href, Icon, label]: any) => (
            <Link key={href} href={href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all text-white/70 hover:text-white hover:bg-white/10">
              <Icon size={16} />
              <span>{label}</span>
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
          <div className="flex items-center gap-3 px-3 py-2 mb-2">
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold text-white">
              {session?.user?.name?.split(' ').map(w => w[0]).join('').slice(0, 2)}
            </div>
            <div>
              <p className="text-xs font-medium text-white">{session?.user?.name}</p>
              <p className="text-xs text-white/50">Instructor</p>
            </div>
          </div>
          <Link href="/api/auth/signout" className="flex items-center gap-2 px-3 py-2 text-sm text-white/60 hover:text-white transition-colors">
            <LogOut size={14} /> Sign out
          </Link>
        </div>
      </aside>
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  )
}
