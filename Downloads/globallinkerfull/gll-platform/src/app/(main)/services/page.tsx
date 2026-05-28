import Link from 'next/link'
import { ArrowRight, CheckCircle } from 'lucide-react'
import { GLL_SERVICES } from '@/lib/utils'

const FAQS = [
  ['What industries does GLL serve?', 'GLL works across all major sectors including banking & finance, oil & gas, technology, FMCG, healthcare, manufacturing, and professional services.'],
  ['How long does a recruitment assignment take?', 'Typically 2-6 weeks for mid-level roles and 4-10 weeks for senior/executive roles, depending on scope and candidate availability.'],
  ['Do you offer outsourced HR for startups?', 'Absolutely. Our Starter plan is designed for SMEs and startups that need professional HR without the cost of a full in-house team.'],
  ['What is your fee structure?', 'Recruitment is typically 15-25% of the candidate\'s annual salary. Outsourced HR is priced on a monthly retainer. Contact us for a detailed quote.'],
  ['Do you cover non-Lagos locations?', 'Yes. We serve clients nationwide â€” Lagos, Abuja, Port Harcourt, Kano, and beyond â€” with remote HR services available.'],
]

export default function ServicesPage() {
  return (
    <div>
      {/* Hero */}
      <section className="hero-bg py-20 text-center">
        <div className="max-w-4xl mx-auto px-4">
          <h1 style={{ fontFamily:'Nunito, sans-serif', fontSize:'clamp(2rem,5vw,3.5rem)', color:'white', fontWeight:800 }}>
            Outsource Your HR Headaches<br />
            <span style={{ color:'var(--gold)' }}>to the Experts</span>
          </h1>
          <p className="mt-4 text-white/70 max-w-2xl mx-auto">
            Comprehensive HR solutions tailored for Nigerian businesses â€” from recruitment to strategy, we handle it all.
          </p>
          <Link href="/contact" className="btn-gold mt-8 inline-flex text-base px-8 py-4">
            Get a Free Consultation <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      {/* Services detail */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="space-y-10">
          {GLL_SERVICES.map((svc, idx) => (
            <div key={svc.id} className="card p-8 flex gap-6 items-start">
              <div className="text-4xl flex-shrink-0 w-14 h-14 flex items-center justify-center rounded-2xl" style={{ background:'var(--gold-pale)' }}>
                {svc.icon}
              </div>
              <div className="flex-1">
                <h3 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.3rem', color:'var(--navy)' }}>{svc.label}</h3>
                <p className="mt-2 leading-relaxed" style={{ color:'var(--muted)' }}>{svc.desc}</p>
                <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {getSubServices(svc.id).map(s => (
                    <li key={s} className="flex items-center gap-2 text-sm" style={{ color:'var(--text)' }}>
                      <CheckCircle size={14} style={{ color:'var(--gold)', flexShrink:0 }} />{s}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* How We Work */}
      <section className="section-navy py-20">
        <div className="max-w-5xl mx-auto px-4">
          <h2 className="text-center text-white mb-12" style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem' }}>How We Work</h2>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[
              ['1','Discovery Call','We listen to your needs and design a tailored solution.'],
              ['2','Proposal & Sign-off','Transparent scope, timeline, and fees. No surprises.'],
              ['3','Delivery','We execute with speed, quality, and constant communication.'],
              ['4','Review & Grow','We measure outcomes and continuously improve.'],
            ].map(([n,t,d]) => (
              <div key={n} className="text-center">
                <div className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-bold" style={{ background:'var(--gold)', color:'var(--navy)' }}>{n}</div>
                <h3 className="font-semibold text-white mb-2">{t}</h3>
                <p className="text-sm text-white/60">{d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing tiers */}
      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-center mb-12" style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem', color:'var(--text)' }}>
          Flexible Pricing
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {name:'Starter',sub:'For SMEs & Startups',features:['HR Policy Review','Monthly Advisory (4hrs)','Payroll Processing','Leave Management'],cta:'Get Started'},
            {name:'Growth',sub:'For scaling teams',features:['Everything in Starter','Recruitment (up to 5/mo)','Performance Framework','Compliance Audit','Dedicated HR Advisor'],cta:'Most Popular',featured:true},
            {name:'Enterprise',sub:'Full HR outsourcing',features:['Unlimited Recruitment','Full HR Ops','Learning & Development','Board Advisory','Custom Integration'],cta:'Contact Us'},
          ].map(tier => (
            <div key={tier.name} className={`card p-7`} style={tier.featured ? {outline:'2px solid var(--gold)'} : {}}>
              {tier.featured && <span className="badge badge-gold mb-3">{tier.cta}</span>}
              <h3 style={{ fontFamily:'Nunito, sans-serif', fontSize:'1.5rem', color:'var(--navy)' }}>{tier.name}</h3>
              <p className="text-sm mt-1 mb-5" style={{ color:'var(--muted)' }}>{tier.sub}</p>
              <ul className="space-y-2.5 mb-8">
                {tier.features.map(f => (
                  <li key={f} className="flex items-center gap-2 text-sm">
                    <CheckCircle size={14} style={{ color:'var(--gold)', flexShrink:0 }} />{f}
                  </li>
                ))}
              </ul>
              <Link href="/contact" className={tier.featured ? 'btn-gold w-full justify-center' : 'btn-outline w-full justify-center'}>
                Contact for Pricing
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section style={{ background:'var(--bg)' }} className="py-16">
        <div className="max-w-3xl mx-auto px-4">
          <h2 className="text-center mb-10" style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem', color:'var(--text)' }}>
            Frequently Asked Questions
          </h2>
          <div className="space-y-4">
            {FAQS.map(([q,a]) => (
              <details key={q} className="card p-5 group">
                <summary className="font-semibold cursor-pointer flex justify-between items-center list-none" style={{ color:'var(--navy)' }}>
                  {q}
                  <span className="text-xl group-open:rotate-45 transition-transform inline-block ml-3">+</span>
                </summary>
                <p className="mt-3 text-sm leading-relaxed" style={{ color:'var(--muted)' }}>{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <section className="section-gold-gradient py-16 text-center">
        <h2 style={{ fontFamily:'Nunito, sans-serif', fontSize:'2rem', color:'var(--navy)' }}>
          Ready to Transform Your HR?
        </h2>
        <p className="mt-3 mb-8" style={{ color:'var(--navy)/70' }}>Schedule a free consultation call today.</p>
        <Link href="/contact" className="btn-navy text-base px-8 py-4">
          Book a Free Consultation <ArrowRight size={18} />
        </Link>
      </section>
    </div>
  )
}

function getSubServices(id: string): string[] {
  const map: Record<string, string[]> = {
    'recruitment': ['Job description design','Talent sourcing & headhunting','Interview coordination','Offer negotiation support'],
    'hr-admin': ['HR policy development','Employment contract drafting','Statutory compliance (ITF, NSITF, Pension)','Disciplinary procedures'],
    'outsourced-hr': ['Dedicated HR professional','Monthly HR reporting','Staff documentation','Employee helpdesk'],
    'performance': ['KPI framework design','360Â° appraisal system','PIP (Performance Improvement Plans)','Competency mapping'],
    'hr-strategy': ['Workforce planning','Org chart & restructuring','Succession planning','Culture change programs'],
    'employee-relations': ['Conflict mediation','Grievance procedures','Staff engagement surveys','Exit interview analysis'],
  }
  return map[id] ?? []
}

