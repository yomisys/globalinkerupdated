import Link from 'next/link'
import Image from 'next/image'
import Navbar from '@/components/Navbar'
import Footer from '@/components/Footer'
import JobCard from '@/components/JobCard'
import NewsletterForm from '@/components/NewsletterForm'
import { prisma } from '@/lib/prisma'
import { GLL_SERVICES } from '@/lib/utils'
import { ArrowRight, Users, Briefcase, Building, CheckCircle, Star, ShieldCheck, Sparkles } from 'lucide-react'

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

        {/* Hero — split layout */}
        <section className="hero-bg relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none" style={{ background: 'radial-gradient(ellipse 60% 50% at 80% 20%,rgba(245,166,35,0.16) 0%,transparent 60%),radial-gradient(ellipse 40% 40% at 15% 80%,rgba(245,166,35,0.08) 0%,transparent 60%)' }} />
          {/* Subtle grid texture */}
          <div className="absolute inset-0 pointer-events-none opacity-[0.04]" style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '56px 56px' }} />
          <style>{`@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-12px)}}`}</style>

          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-28 md:pt-24 md:pb-32 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">

            {/* Left: copy */}
            <div className="text-center lg:text-left">
              <span className="inline-flex items-center gap-2 mb-6 text-xs px-4 py-1.5 rounded-full font-semibold tracking-wider uppercase" style={{ background:'rgba(242,183,5,0.15)', color:'var(--gold)', border:'1px solid rgba(242,183,5,0.35)' }}>
                <Sparkles size={13} /> Nigeria&apos;s Premier HR Platform
              </span>
              <h1 style={{ fontFamily:'Nunito, sans-serif', color:'white', fontSize:'clamp(2.5rem,5vw,4.2rem)', fontWeight:900, lineHeight:1.07, letterSpacing:'-0.015em' }}>
                Connecting Talent<br />
                <span style={{ color:'var(--gold)' }}>to Opportunity.</span>
              </h1>
              <p className="mt-6 text-lg text-white/70 max-w-lg leading-relaxed mx-auto lg:mx-0">
                Find jobs, grow your network, and launch your career — backed by Nigeria&apos;s most trusted HR team.
              </p>
              <div className="flex flex-wrap gap-4 mt-9 justify-center lg:justify-start">
                <Link href="/jobs" className="btn-gold text-base px-8 py-4">
                  Browse Jobs <ArrowRight size={18} />
                </Link>
                <Link href="/talent-pool" className="btn-outline-white text-base px-8 py-4">
                  Join Talent Pool
                </Link>
              </div>

              {/* Stats row */}
              <div className="mt-12 grid grid-cols-3 gap-4 max-w-md mx-auto lg:mx-0">
                {[['500+','Active Jobs',Briefcase],['2,000+','Professionals',Users],['150+','Companies',Building]].map(([n,l,I]:any) => (
                  <div key={l} className="text-center lg:text-left">
                    <div className="flex items-center justify-center lg:justify-start gap-2">
                      <I size={16} style={{ color:'var(--gold)' }} />
                      <span style={{ color:'white', fontWeight:900, fontSize:'1.5rem', fontFamily:'Nunito, sans-serif', letterSpacing:'-0.01em' }}>{n}</span>
                    </div>
                    <div className="text-white/55 text-xs mt-1">{l}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right: hero image with floating cards */}
            <div className="relative hidden lg:block">
              <div className="relative mx-auto" style={{ maxWidth: 440 }}>
                {/* Gold offset frame */}
                <div className="absolute -inset-3 rounded-[2rem]" style={{ background:'linear-gradient(135deg,rgba(242,183,5,0.5),transparent 50%)', transform:'rotate(2deg)' }} />
                <div className="relative rounded-[2rem] overflow-hidden" style={{ boxShadow:'0 24px 64px rgba(0,0,0,0.4)' }}>
                  <Image src="/images/hero.jpg" alt="Professional at work" width={880} height={1100} priority className="w-full h-auto object-cover" />
                  <div className="absolute inset-0" style={{ background:'linear-gradient(to top,rgba(6,40,112,0.45) 0%,transparent 40%)' }} />
                </div>

                {/* Floating card: hired */}
                <div className="absolute -left-12 top-12 rounded-2xl px-4 py-3 flex items-center gap-3" style={{ background:'rgba(255,255,255,0.95)', backdropFilter:'blur(8px)', boxShadow:'0 12px 32px rgba(0,0,0,0.25)', animation:'float 7s ease-in-out infinite' }}>
                  <div className="w-9 h-9 rounded-full flex items-center justify-center" style={{ background:'#d1fae5' }}>
                    <CheckCircle size={18} style={{ color:'#059669' }} />
                  </div>
                  <div>
                    <div className="text-sm font-bold" style={{ color:'var(--text)' }}>Offer Accepted!</div>
                    <div className="text-xs" style={{ color:'var(--muted)' }}>HR Manager · Lagos</div>
                  </div>
                </div>

                {/* Floating card: talent pool avatars */}
                <div className="absolute -right-10 bottom-14 rounded-2xl px-4 py-3" style={{ background:'rgba(255,255,255,0.95)', backdropFilter:'blur(8px)', boxShadow:'0 12px 32px rgba(0,0,0,0.25)', animation:'float 9s ease-in-out infinite reverse' }}>
                  <div className="flex items-center -space-x-2 mb-1.5">
                    {['avatar1','avatar2','avatar3'].map(a => (
                      <Image key={a} src={`/images/${a}.jpg`} alt="" width={28} height={28} className="rounded-full border-2 border-white object-cover" style={{ width:28, height:28 }} />
                    ))}
                    <div className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-[10px] font-bold text-white" style={{ background:'var(--navy)' }}>2k+</div>
                  </div>
                  <div className="text-xs font-semibold" style={{ color:'var(--text)' }}>Professionals in our Talent Pool</div>
                </div>

                {/* Floating card: verified */}
                <div className="absolute -left-6 bottom-4 rounded-2xl px-4 py-2.5 flex items-center gap-2.5" style={{ background:'var(--gold)', boxShadow:'0 12px 32px rgba(242,183,5,0.4)', animation:'float 8s ease-in-out infinite' }}>
                  <ShieldCheck size={18} style={{ color:'var(--navy)' }} />
                  <span className="text-sm font-bold" style={{ color:'var(--navy)' }}>Verified Employers</span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Search Bar */}
        <section className="max-w-5xl mx-auto px-4 -mt-10 relative z-10">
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

        {/* Why GLL — image + checklist */}
        <section className="py-20" style={{ background:'white' }}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="relative">
              <div className="absolute -inset-3 rounded-[2rem]" style={{ background:'linear-gradient(135deg,rgba(10,61,145,0.12),transparent 60%)', transform:'rotate(-1.5deg)' }} />
              <div className="relative rounded-[2rem] overflow-hidden shadow-xl">
                <Image src="/images/team.jpg" alt="Team collaborating in a Lagos tech office" width={1200} height={800} className="w-full h-auto object-cover" />
              </div>
              {/* Stat chip */}
              <div className="absolute -bottom-5 right-8 rounded-2xl px-5 py-3.5 flex items-center gap-3" style={{ background:'var(--navy)', boxShadow:'0 16px 40px rgba(10,61,145,0.35)' }}>
                <div style={{ color:'var(--gold)', fontWeight:900, fontSize:'1.6rem', fontFamily:'Nunito, sans-serif' }}>95%</div>
                <div className="text-white/80 text-xs leading-snug">placement<br />success rate</div>
              </div>
            </div>
            <div>
              <span className="text-xs font-bold tracking-widest uppercase" style={{ color:'var(--gold-dark)' }}>Why GlobalLinkers</span>
              <h2 className="mt-3" style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'var(--navy)', lineHeight:1.15 }}>
                More than a job board — a career partner
              </h2>
              <p className="mt-4 leading-relaxed" style={{ color:'var(--muted)' }}>
                We combine deep local market knowledge with a hands-on, human approach. Every candidate is screened, every employer verified, every match intentional.
              </p>
              <ul className="mt-8 space-y-4">
                {[
                  ['Verified employers only', 'Every company on the platform is vetted by our team before posting.'],
                  ['Active matching, not just listings', 'Our consultants match talent pool profiles to roles daily.'],
                  ['End-to-end HR services', 'Recruitment, outsourcing, training, and advisory under one roof.'],
                ].map(([t,d]) => (
                  <li key={t} className="flex gap-3.5">
                    <CheckCircle size={22} className="shrink-0 mt-0.5" style={{ color:'var(--gold-dark)' }} />
                    <div>
                      <div className="font-bold" style={{ color:'var(--text)' }}>{t}</div>
                      <div className="text-sm mt-0.5" style={{ color:'var(--muted)' }}>{d}</div>
                    </div>
                  </li>
                ))}
              </ul>
              <Link href="/services" className="btn-navy mt-9 px-7 py-3.5">
                Explore Our Services <ArrowRight size={16} />
              </Link>
            </div>
          </div>
        </section>

        {/* GLL Services */}
        <section className="section-navy py-20 relative overflow-hidden">
          <div className="absolute inset-0 pointer-events-none opacity-[0.05]" style={{ backgroundImage: 'linear-gradient(white 1px,transparent 1px),linear-gradient(90deg,white 1px,transparent 1px)', backgroundSize: '56px 56px' }} />
          <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center mb-14">
              <div>
                <span className="text-xs font-bold tracking-widest uppercase" style={{ color:'var(--gold)' }}>For Employers</span>
                <h2 className="mt-3" style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'white', lineHeight:1.15 }}>
                  HR Solutions Built for Growing Businesses
                </h2>
                <p className="mt-4 text-white/60 leading-relaxed max-w-lg">
                  Comprehensive HR services tailored to the Nigerian business environment — from a single hire to a fully outsourced HR department.
                </p>
              </div>
              <div className="relative rounded-[2rem] overflow-hidden hidden lg:block" style={{ boxShadow:'0 20px 50px rgba(0,0,0,0.35)' }}>
                <Image src="/images/talent.jpg" alt="Professionals in a boardroom meeting" width={1200} height={800} className="w-full h-auto object-cover" />
                <div className="absolute inset-0" style={{ background:'linear-gradient(to top,rgba(6,40,112,0.5) 0%,transparent 50%)' }} />
                <div className="absolute bottom-4 left-5 text-white text-sm font-semibold">Trusted by 150+ Nigerian companies</div>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 mb-12">
              {GLL_SERVICES.map(svc => (
                <div key={svc.id} className="p-6 rounded-2xl transition-all duration-200 hover:bg-white/10 hover:-translate-y-0.5" style={{ background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)' }}>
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
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-2 gap-14 items-center">
            <div className="relative order-2 lg:order-1">
              <div className="relative rounded-[2rem] overflow-hidden" style={{ boxShadow:'0 20px 50px rgba(10,61,145,0.25)' }}>
                <Image src="/images/consult.jpg" alt="Professional working on her laptop" width={1200} height={800} className="w-full h-auto object-cover" />
              </div>
              <div className="absolute -top-5 -right-3 rounded-2xl px-4 py-3 flex items-center gap-2.5" style={{ background:'var(--navy)', boxShadow:'0 12px 32px rgba(10,61,145,0.4)' }}>
                <Users size={18} style={{ color:'var(--gold)' }} />
                <span className="text-sm font-bold text-white">Opportunities find you</span>
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2.1rem', fontWeight:800, color:'var(--navy)', lineHeight:1.15 }}>
                Not Seeing Your Role?
              </h2>
              <p className="mt-3 text-[--navy]/70 max-w-lg">
                Register in our Talent Pool — our consultants actively match your profile to client requirements, so opportunities come to you.
              </p>
              <div className="mt-9 space-y-5">
                {[
                  ['1', 'Create Your Profile', 'Fill in your skills, experience, and career preferences.'],
                  ['2', 'We Match You', 'Our team actively matches your profile to client requirements.'],
                  ['3', 'Get Opportunities', 'Receive relevant opportunities directly — no endless searching.'],
                ].map(([n, t, d]) => (
                  <div key={n} className="flex gap-4 items-start p-4 rounded-2xl" style={{ background:'rgba(255,255,255,0.45)' }}>
                    <div className="w-10 h-10 shrink-0 rounded-full flex items-center justify-center text-lg font-bold text-white" style={{ background:'var(--navy)' }}>{n}</div>
                    <div>
                      <h3 className="font-bold" style={{ color:'var(--navy)' }}>{t}</h3>
                      <p className="text-sm mt-0.5" style={{ color:'rgba(10,61,145,0.75)' }}>{d}</p>
                    </div>
                  </div>
                ))}
              </div>
              <Link href="/talent-pool" className="btn-navy text-base px-8 py-4 mt-9">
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
                ['Adaeze Okafor', 'HR Director, First Bank', 'GLL transformed our hiring process. We filled 12 senior roles in 3 months — quality candidates, faster than ever.', '/images/avatar1.jpg'],
                ['Emeka Nwosu', 'Software Engineer, Interswitch', 'Found my dream role through GLL. The talent pool feature got me noticed without even applying!', '/images/avatar2.jpg'],
                ['Ngozi Adeleke', 'CEO, Lagos Consulting Group', 'Their outsourced HR service saved us from building an expensive in-house team. Professional and thorough.', '/images/avatar3.jpg'],
              ].map(([name, title, quote, img]) => (
                <div key={name} className="card card-lift p-6">
                  <div className="flex gap-0.5 mb-4">
                    {[1,2,3,4,5].map(i => <Star key={i} size={14} className="fill-[--gold] text-[--gold]" />)}
                  </div>
                  <p className="text-sm leading-relaxed mb-5" style={{ color:'var(--muted)' }}>&ldquo;{quote}&rdquo;</p>
                  <div className="flex items-center gap-3">
                    <Image src={img} alt={name} width={44} height={44} className="rounded-full object-cover" style={{ width:44, height:44 }} />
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
