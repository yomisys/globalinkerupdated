import Link from 'next/link'
import Image from 'next/image'

export default function Footer() {
  return (
    <footer style={{ background: 'var(--navy-dark)' }} className="text-white pt-16 pb-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
          <div className="lg:col-span-2">
            <div className="flex items-center gap-3 mb-4">
              <Image src="/gll-logo.jpg" alt="GLL" width={88} height={40} className="rounded-lg object-contain bg-white" />
              <div>
                <div style={{ color: 'var(--gold)', fontFamily: 'Playfair Display, serif', fontWeight: 700 }}>Global Linkers Ltd</div>
                <div className="text-white/50 text-xs mt-0.5">Connecting Talent to Opportunity</div>
              </div>
            </div>
            <p className="text-white/60 text-sm leading-relaxed max-w-xs">
              Nigeria&apos;s premier HR and recruitment platform. Bridging the gap between talent and opportunity since inception.
            </p>
            <div className="flex gap-3 mt-5">
              {['LinkedIn','Twitter','Instagram'].map(s => (
                <div key={s} className="w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center text-white/60 hover:bg-white/20 hover:text-white transition-colors cursor-pointer text-xs">{s[0]}</div>
              ))}
            </div>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--gold)' }}>Company</h4>
            <ul className="space-y-2.5">
              {[['About Us','#'],['Our Team','#'],['Careers','#'],['Press','#'],['Blog','#']].map(([l,h]) => (
                <li key={l}><Link href={h} className="text-white/60 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--gold)' }}>Services</h4>
            <ul className="space-y-2.5">
              {[['Recruitment','/services'],['HR Administration','/services'],['Outsourced HR','/services'],['Performance Mgmt','/services'],['HR Strategy','/services']].map(([l,h]) => (
                <li key={l}><Link href={h} className="text-white/60 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
          <div>
            <h4 className="font-semibold text-sm mb-4" style={{ color: 'var(--gold)' }}>Platform</h4>
            <ul className="space-y-2.5">
              {[['Browse Jobs','/jobs'],['Network','/network'],['Talent Pool','/talent-pool'],['Contact','/contact'],['Admin Login','/login']].map(([l,h]) => (
                <li key={l}><Link href={h} className="text-white/60 hover:text-white text-sm transition-colors">{l}</Link></li>
              ))}
            </ul>
          </div>
        </div>
        <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="text-white/40 text-sm">© {new Date().getFullYear()} Global Linkers Ltd. All rights reserved. Lagos, Nigeria.</p>
          <div className="flex gap-5">
            {['Privacy Policy','Terms of Service','Cookie Policy'].map(l => (
              <Link key={l} href="#" className="text-white/40 hover:text-white/70 text-xs transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
