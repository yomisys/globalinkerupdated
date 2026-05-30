import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

export default auth((req) => {
  const { nextUrl } = req
  const isLoggedIn = !!req.auth
  const role = (req.auth?.user as any)?.role

  if (nextUrl.pathname.startsWith('/dashboard') && !isLoggedIn)
    return NextResponse.redirect(new URL(`/login?next=${nextUrl.pathname}`, req.url))

  if (nextUrl.pathname.startsWith('/learning/my-courses') && !isLoggedIn)
    return NextResponse.redirect(new URL(`/login?next=${nextUrl.pathname}`, req.url))

  if (nextUrl.pathname.match(/^\/learning\/[^/]+\/learn/) && !isLoggedIn)
    return NextResponse.redirect(new URL(`/login?next=${nextUrl.pathname}`, req.url))

  if (nextUrl.pathname.startsWith('/admin') && role !== 'ADMIN')
    return NextResponse.redirect(new URL('/', req.url))

  if (nextUrl.pathname.startsWith('/instructor') && role !== 'INSTRUCTOR' && role !== 'ADMIN')
    return NextResponse.redirect(new URL('/', req.url))

  return NextResponse.next()
})

export const config = {
  matcher: ['/dashboard/:path*', '/admin/:path*', '/instructor/:path*', '/learning/my-courses', '/learning/:slug/learn/:path*'],
}
