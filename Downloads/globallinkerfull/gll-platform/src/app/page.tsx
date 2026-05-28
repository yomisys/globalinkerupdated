import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import JobCard from '@/components/JobCard'
import NewsletterForm from '@/components/NewsletterForm'
import { prisma } from '@/lib/prisma'
import { GLL_SERVICES } from '@/lib/utils'
import { ArrowRight, Users, Briefcase, Building, CheckCircle, Star } from 'lucide-react'

async function getFeaturedJobs() {
  try {
    return await prisma.jobListing.findMany({
      where: { isActive: true, isFeatured: true },
      orderBy: { createdAt: 'desc' },
      take: 6,
    })
  } catch { return [] }
}

export default async function HomePage() {
  const featuredJobs = await getFeaturedJobs()

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-1">

        {/* Hero */}
        <section className="hero-bg relative overflow-hidden" style={{ minHeight: '85vh' }}>
          <div className="gold-mesh absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 50% at 80% 20%,rgba(245,166,35,0.18) 0%,transparent 60%),radial-gradient(ellipse 40% 40% at 15% 80%,rgba(245,166,35,0.08) 0%,transparent 60%)' }} />
          {/* Floating shapes */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div style={{ position:'absolute', top:'10%', right:'8%', width:180, height:180, borderRadius:'40% 60% 60% 40% / 40% 40% 60% 60%', background:'rgba(245,166,35,0.08)', animation:'float 8s ease-in-out infinite' }} />
            <div style={{ position:'absolute', bottom:'20%', left:'5%', width:120, height:120, borderRadius:'50%', background:'rgba(245,166,35,0.06)', animation:'float 10s ease-in-out infinite reverse' }} />
            <div style={{ position:'absolute', top:'40%', right:'20%', width:60, height:60, borderRadius:'30%', background:'rgba(245,166,35,0.12)', animation:'float 6s ease-in-out infinite' }} />
          </div>
          <style>{`@keyframes float{0%,100%{transform:translateY(0) rotate(0deg)}50%{transform:translateY(-20px) rotate(5deg)}}`}</style>
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 md:py-32 flex flex-col items-center text-center">
            <span className="mb-6 text-xs px-5 py-1.5 rounded-full font-semibold tracking-wider uppercase" style={{ background:'var(--gold)', color:'var(--navy)' }}>Nigeria&apos;s Premier HR Platform</span>
            <h1 style={{ fontFamily:'Nunito, sans-serif', color:'white', fontSize:'clamp(2.6rem,6vw,4.8rem)', fontWeight:900, lineHeight:1.08, maxWidth:'800px', letterSpacing:'-0.01em' }}>
              Connecting Talent<br />
              <span style={{ color:'var(--gold)' }}>to Opportunity.</span>
            </h1>
            <p className="mt-6 text-lg text-white/70 max-w-xl leading-relaxed">
              Nigeria&apos;s premier HR platform — find jobs, grow your network, launch your career.
            </p>
            <div className="flex flex-wrap gap-4 mt-10 justify-center">
              <Link href="/jobs" className="btn-gold text-base px-8 py-4">
                Browse Jobs <ArrowRight size={18} />
              </Link>
              <Link href="/talent-pool" className="btn-outline-white text-base px-8 py-4">
                Join Talent Pool
              </Link>
            </div>
            {/* Stats strip */}
            <div className="mt-16 grid grid-cols-3 gap-6 max-w-2xl w-full">
              {[['500+','Active Jobs',Briefcase],['2,000+','Professionals',Users],['150+','Companies',Building]].map(([n,l,I]:any) => (
                <div key={l} className="rounded-2xl p-5" style={{ background:'rgba(255,255,255,0.06)', backdropFilter:'blur(8px)', border:'1px solid rgba(255,255,255,0.12)' }}>
                  <I size={20} style={{ color:'var(--gold)', marginBottom:'0.5rem' }} />
                  <div style={{ color:'var(--gold)', fontWeight:900, fontSize:'1.6rem', fontFamily:'Nunito, sans-serif', letterSpacing:'-0.01em' }}>{n}</div>
                  <div className="text-white/60 text-xs mt-1">{l}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Search Bar */}
        <section className="max-w-5xl mx-auto px-4 -mt-8 relative z-10">
          <div className="card p-5 shadow-xl">
            <form action="/jobs" className="flex flex-col md:flex-row gap-3">
              <input name="q" placeholder="Job title, company, or keyword..." className="form-input flex-1" />
              <input name="location" placeholder="Location (e.g. Lagos)" className="form-input md:w-44" />
              <select name="industry" className="form-input md:w-48">
                <option value="">All Industries</option>
                {['Banking & Finance','Technology','Oil & Gas','Healthcare','Manufacturing'].map(i => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
              <button type="submit" className="btn-gold px-8">Search</button>
            </form>
            <div className="flex items-center gap-2 mt-3 flex-wrap">
              <span className="text-xs" style={{ color:'var(--muted)' }}>Trending:</span>
              {['HR Manager','Software Engineer','Finance Analyst','Project Manager'].map(t => (
                <Link key={t} href={`/jobs?q=${encodeURIComponent(t)}`} className="text-xs px-3 py-1 rounded-full border transition-colors hover:text-[--navy]" style={{ borderColor:'var(--border)', color:'var(--muted)' }}>
                  #{t}
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Featured Jobs */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'var(--navy)' }}>Featured Opportunities</h2>
              <p className="text-sm mt-1" style={{ color:'var(--muted)' }}>Handpicked roles from top Nigerian companies</p>
            </div>
            <Link href="/jobs" className="text-sm font-semibold flex items-center gap-1" style={{ color:'var(--gold)' }}>
              View all jobs <ArrowRight size={14} />
            </Link>
          </div>
          {featuredJobs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {featuredJobs.map(job => <JobCard key={job.id} job={job as any} />)}
            </div>
          ) : (
            <div className="text-center py-16" style={{ color:'var(--muted)' }}>
              <Briefcase size={48} className="mx-auto mb-4 opacity-30" />
              <p>Jobs will appear here once the database is seeded.</p>
              <p className="text-sm mt-1">Run <code className="bg-gray-100 px-2 py-0.5 rounded text-xs">pnpm setup</code> to get started.</p>
            </div>
          )}
        </section>

        {/* GLL Services */}
        <section className="section-navy py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'white' }}>
                HR Solutions Built for Growing Businesses
              </h2>
              <p className="mt-3 text-white/60 max-w-xl mx-auto">Comprehensive HR services tailored to the Nigerian business environment</p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
              {GLL_SERVICES.map(svc => (
                <div key={svc.id} className="p-6 rounded-2xl transition-all duration-200 hover:bg-white/10" style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
                  <div className="text-3xl mb-3">{svc.icon}</div>
                  <h3 className="font-semibold text-white mb-2">{svc.label}</h3>
                  <p className="text-sm text-white/60 leading-relaxed">{svc.desc}</p>
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link href="/contact" className="btn-gold text-base px-8 py-4">
                Request a Free Consultation <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Talent Pool CTA */}
        <section className="section-gold-gradient py-20">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'var(--navy)' }}>
                Not Seeing Your Role?
              </h2>
              <p className="mt-3 text-[--navy]/70 max-w-xl mx-auto">
                Register in our Talent Pool — opportunities come to you.
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
              {[
                ['1', 'Create Your Profile', 'Fill in your skills, experience, and career preferences.'],
                ['2', 'We Match You', 'Our team actively matches your profile to client requirements.'],
                ['3', 'Get Opportunities', 'Receive relevant opportunities directly — no endless searching.'],
              ].map(([n, t, d]) => (
                <div key={n} className="text-center p-6 rounded-2xl" style={{ background:'rgba(255,255,255,0.4)' }}>
                  <div className="w-12 h-12 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold text-white" style={{ background:'var(--navy)' }}>{n}</div>
                  <h3 className="font-semibold mb-2" style={{ color:'var(--navy)' }}>{t}</h3>
                  <p className="text-sm" style={{ color:'var(--navy)/70' }}>{d}</p>
                </div>
              ))}
            </div>
            <div className="text-center">
              <Link href="/talent-pool" className="btn-navy text-base px-8 py-4">
                Join the Talent Pool <ArrowRight size={18} />
              </Link>
            </div>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20" style={{ background:'var(--bg)' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-center mb-12" style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'var(--navy)' }}>
              What People Say
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                ['Adaeze Okafor', 'HR Director, First Bank', 'GLL transformed our hiring process. We filled 12 senior roles in 3 months — quality candidates, faster than ever.'],
                ['Emeka Nwosu', 'Software Engineer, Interswitch', 'Found my dream role through GLL. The talent pool feature got me noticed without even applying!'],
                ['Ngozi Adeleke', 'CEO, Lagos Consulting Group', 'Their outsourced HR service saved us from building an expensive in-house team. Professional and thorough.'],
              ].map(([name, title, quote]) => (
                <div key={name} className="card p-6">
                  <div className="flex gap-0.5 mb-4">
                    {[1,2,3,4,5].map(i => <Star key={i} size={14} className="fill-[--gold] text-[--gold]" />)}
                  </div>
                  <p className="text-sm leading-relaxed mb-5" style={{ color:'var(--muted)' }}>&ldquo;{quote}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white" style={{ background:'var(--navy)' }}>
                      {name.split(' ').map((w:string) => w[0]).join('')}
                    </div>
                    <div>
                      <div className="text-sm font-semibold" style={{ color:'var(--text)' }}>{name}</div>
                      <div className="text-xs" style={{ color:'var(--muted)' }}>{title}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Newsletter */}
        <NewsletterSection />
      </main>
      <Footer />
    </div>
  )
}

function NewsletterSection() {
  return (
    <section className="section-navy py-16">
      <div className="max-w-2xl mx-auto px-4 text-center">
        <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.9rem', fontWeight:800, color:'white' }}>
          Stay Ahead of the Market
        </h2>
        <p className="mt-3 text-white/60">Get weekly job alerts, HR insights, and GLL updates — no spam.</p>
        <NewsletterForm />
      </div>
    </section>
  )
}

