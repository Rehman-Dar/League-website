import { NextRequest, NextResponse } from 'next/server';
import { AuthService } from '@/lib/auth';

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check if the request is for a dashboard route (excluding login)
  if (pathname.startsWith('/dashboard') && pathname !== '/dashboard/login') {
    // Check if user is authenticated
    const isAuthenticated = AuthService.isAuthenticatedFromRequest(request);

    if (!isAuthenticated) {
      // Redirect to login page
      const loginUrl = new URL('/dashboard/login', request.url);
      return NextResponse.redirect(loginUrl);
    }
  }

  // If accessing login page while already authenticated, redirect to dashboard
  if (pathname === '/dashboard/login') {
    const isAuthenticated = AuthService.isAuthenticatedFromRequest(request);
    
    if (isAuthenticated) {
      const dashboardUrl = new URL('/dashboard', request.url);
      return NextResponse.redirect(dashboardUrl);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/dashboard/:path*',
  ],
};
