import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// ua: перевірка безпечного URL для перенаправлення
const getSafeRedirect = (redirectTo: string | null): string => {
  if (
    !redirectTo ||
    !redirectTo.startsWith('/') ||
    redirectTo.startsWith('//') ||
    redirectTo.includes('\\')
  ) {
    return '/workspaces';
  }

  return redirectTo;
};

// ua: Middleware для захисту priv-routes та перенаправлення auth-users з auth pages
export function middleware(request: NextRequest) {
  const { pathname, searchParams } = request.nextUrl;

  const token = request.cookies.get('accessToken')?.value;

  // ua: визначення типів маршрутів
  const isAuthPage = pathname === '/login' || pathname === '/register';
  const isPrivatePage =
    pathname.startsWith('/workspaces') || pathname.startsWith('/profile');

  // ua: захист приватних маршрутів
  if (isPrivatePage && !token) {
    const loginUrl = new URL('/login', request.url);

    // ua: збереження поточного шляху для повернення після авторизації
    loginUrl.searchParams.set('redirect', pathname);

    return NextResponse.redirect(loginUrl);
  }

  // ua: якщо користувач уже авторизований, враховуємо redirect
  if (isAuthPage && token) {
    const redirectTo = getSafeRedirect(searchParams.get('redirect'));

    return NextResponse.redirect(new URL(redirectTo, request.url));
  }

  return NextResponse.next();
}

// ua: matcher - шляхи, на які буде діяти middleware
export const config = {
  matcher: ['/login', '/register', '/workspaces/:path*', '/profile/:path*'],
};
