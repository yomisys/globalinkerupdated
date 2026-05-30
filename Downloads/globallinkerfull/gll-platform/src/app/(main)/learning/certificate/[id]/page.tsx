import { prisma } from '@/lib/prisma'
import { notFound } from 'next/navigation'
import { Award, CheckCircle } from 'lucide-react'
import PrintButton from './PrintButton'

export default async function CertificatePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params

  const certificate = await prisma.certificate.findUnique({
    where: { id },
    include: {
      course: { include: { instructor: { select: { name: true } } } },
      user: { select: { name: true } },
    },
  })

  if (!certificate) notFound()

  const issuedDate = new Date(certificate.issuedAt).toLocaleDateString('en-NG', {
    day: 'numeric', month: 'long', year: 'numeric',
  })

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8" style={{ background: 'var(--bg)' }}>
      <div className="no-print mb-6 flex gap-3">
        <a href="/learning/my-courses" className="btn-outline text-sm px-4 py-2">← My Courses</a>
        <PrintButton />
      </div>

      {/* Certificate card */}
      <div className="bg-white rounded-2xl shadow-2xl overflow-hidden max-w-3xl w-full print-cert"
        style={{ border: '8px solid var(--navy)' }}>
        {/* Gold top bar */}
        <div className="h-3" style={{ background: 'var(--gold)' }} />

        <div className="p-12 text-center">
          {/* Logo + title */}
          <div className="flex items-center justify-center gap-3 mb-8">
            <div className="w-16 h-16 rounded-full flex items-center justify-center" style={{ background: 'var(--navy)' }}>
              <Award size={32} className="text-white" />
            </div>
          </div>

          <p className="text-xs font-semibold tracking-widest uppercase mb-2" style={{ color: 'var(--gold)' }}>
            Global Linkers Ltd — Learning Centre
          </p>
          <h1 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2.5rem', color: 'var(--navy)', fontWeight: 900 }} className="mb-2">
            Certificate of Completion
          </h1>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>This is to certify that</p>

          <div className="py-3 mb-6 border-y-2" style={{ borderColor: 'var(--border)' }}>
            <p style={{ fontFamily: 'Nunito, sans-serif', fontSize: '2rem', color: 'var(--navy)', fontWeight: 800 }}>
              {certificate.user.name}
            </p>
          </div>

          <p className="text-sm mb-2" style={{ color: 'var(--muted)' }}>has successfully completed</p>
          <h2 style={{ fontFamily: 'Nunito, sans-serif', fontSize: '1.5rem', color: 'var(--navy)', fontWeight: 700 }} className="mb-2">
            {certificate.course.title}
          </h2>
          <p className="text-sm mb-8" style={{ color: 'var(--muted)' }}>
            Instructed by <strong>{certificate.course.instructor.name}</strong>
          </p>

          <div className="flex items-center justify-center gap-2 mb-8">
            <CheckCircle size={16} style={{ color: '#22c55e' }} />
            <span className="text-sm font-semibold text-green-700">All course requirements fulfilled</span>
          </div>

          <div className="flex items-center justify-between pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
            <div className="text-left">
              <p className="text-xs" style={{ color: 'var(--muted)' }}>Issue Date</p>
              <p className="font-semibold text-sm" style={{ color: 'var(--navy)' }}>{issuedDate}</p>
            </div>
            <div className="text-center">
              <p className="text-xs" style={{ color: 'var(--muted)' }}>Certificate No.</p>
              <p className="font-mono text-xs font-semibold" style={{ color: 'var(--navy)' }}>{certificate.certificateNo.slice(0, 16).toUpperCase()}</p>
            </div>
            <div className="text-right">
              <div className="w-20 h-8 flex items-center justify-end">
                <div className="w-16 h-8 rounded" style={{ background: 'var(--navy)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ color: 'var(--gold)', fontFamily: 'Nunito', fontWeight: 700, fontSize: '0.55rem', letterSpacing: '0.05em' }}>GLOBAL LINKERS</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Gold bottom bar */}
        <div className="h-3" style={{ background: 'var(--gold)' }} />
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          nav, footer { display: none !important; }
          body { background: white !important; }
          .print-cert { box-shadow: none !important; max-width: 100% !important; }
        }
      `}</style>
    </div>
  )
}
