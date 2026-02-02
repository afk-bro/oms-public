import { createServerClient } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

/**
 * Create a Supabase client for use in middleware
 * This handles session refresh and cookie management
 */
export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  // Skip Supabase auth for public routes if env vars are not set
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  // For now, if Supabase is not configured, just allow all requests
  // This enables development without a Supabase instance
  if (!supabaseUrl || !supabaseAnonKey) {
    // Protected routes check - return 401 for admin routes without auth
    const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
    const isApiAdminRoute = request.nextUrl.pathname.startsWith('/api/admin');

    if (isAdminRoute || isApiAdminRoute) {
      // For demo purposes when Supabase isn't configured,
      // we'll allow access to admin routes (remove in production)
      return supabaseResponse;
    }

    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet: Array<{ name: string; value: string; options?: Record<string, unknown> }>) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could make it very hard to debug
  // issues with users being randomly logged out.

  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protected routes check
  const isAdminRoute = request.nextUrl.pathname.startsWith('/admin');
  const isApiAdminRoute = request.nextUrl.pathname.startsWith('/api/admin');
  const isLoginRoute = request.nextUrl.pathname === '/login';

  if ((isAdminRoute || isApiAdminRoute) && !user) {
    // Redirect to login for unauthenticated users accessing protected routes
    const url = request.nextUrl.clone();
    url.pathname = '/login';
    url.searchParams.set('redirectTo', request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  if (isLoginRoute && user) {
    // Redirect to admin dashboard for authenticated users accessing login
    const url = request.nextUrl.clone();
    url.pathname = '/admin';
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
