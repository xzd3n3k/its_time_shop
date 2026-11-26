import { NextResponse, type NextRequest } from 'next/server';
import { SESSION_COOKIE, verifySessionToken } from '@/lib/auth';

/** Optimistická kontrola přihlášení – nepřihlášené pošle na /login. (Server actions kontrolují znovu.) */
export async function proxy(request: NextRequest) {
  const ok = await verifySessionToken(request.cookies.get(SESSION_COOKIE)?.value);
  const { pathname } = request.nextUrl;

  if (pathname === '/login') {
    return ok ? NextResponse.redirect(new URL('/', request.url)) : NextResponse.next();
  }
  if (!ok) {
    const url = new URL('/login', request.url);
    if (pathname !== '/') url.searchParams.set('next', pathname);
    return NextResponse.redirect(url);
  }
  return NextResponse.next();
}

export const config = {
  // vše kromě statických souborů (Next.js, logo, písma, ikona)
  matcher: ['/((?!_next/static|_next/image|.*\\.(?:png|jpg|jpeg|svg|webp|ico|woff2)$).*)'],
};
