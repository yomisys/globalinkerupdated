import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const role = (req.auth?.user as any)?.role

  if (nextUrl.pathname.startsWith('/dashboard') && !isLoggedIn)
    return NextResponse.redirect(new URL(`/login?next=${nextUrl.pathname}`, req.url))

  if (nextUrl.pathname.startsWith('/admin') && role !== 'ADMIN')
    return NextResponse.redirect(new URL('/', req.url))

  return NextResponse.next()
})

export const config = { matcher: ['/dashboard/:path*', '/admin/:path*'] }
