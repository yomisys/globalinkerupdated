'use client'

import { useEffect } from 'react'
import Link from 'next/link'

export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => { console.error(error) }, [error])

  return (
    <html>
      <body style={{ fontFamily: 'DM Sans, sans-serif', background: '#F7F8FC', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '1rem' }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <p style={{ fontFamily: 'Georgia, serif', fontSize: '4rem', fontWeight: 800, color: '#1C3A6E', lineHeight: 1 }}>500</p>
          <h1 style={{ fontFamily: 'Georgia, serif', fontSize: '1.5rem', color: '#1C3A6E', marginTop: '1rem', marginBottom: '0.5rem' }}>
            Something went wrong
          </h1>
          <p style={{ color: '#64748B', fontSize: '0.875rem', marginBottom: '2rem' }}>
            An unexpected error occurred. Our team has been notified.
            {error.digest && <span style={{ display: 'block', marginTop: 4, fontSize: '0.75rem' }}>Reference: {error.digest}</span>}
          </p>
          <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
            <button onClick={reset}
              style={{ background: '#1C3A6E', color: 'white', border: 'none', borderRadius: '0.75rem', padding: '0.625rem 1.5rem', fontWeight: 600, fontSize: '0.875rem', cursor: 'pointer' }}>
              Try again
            </button>
            <a href="/"
              style={{ background: 'transparent', color: '#1C3A6E', border: '2px solid #1C3A6E', borderRadius: '0.75rem', padding: '0.625rem 1.5rem', fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none' }}>
              Go Home
            </a>
          </div>
        </div>
      </body>
    </html>
  )
}
