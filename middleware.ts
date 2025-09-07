import { NextRequest, NextResponse } from 'next/server'
import { jwtVerify } from 'jose'

// Define public routes that don't need authentication
const publicRoutes = [
  '/',
  '/api/auth/login',
  '/api/auth/create-admin',
  '/api/health',
]

// Define admin-only protected routes
const adminRoutes = [
  '/admin',
  '/api/admin',
  '/api/users',
  '/api/orders',
  '/api/products',
  '/api/subscriptions',
]

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  
  // Allow public routes without authentication
  if (publicRoutes.some(route => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  // Check for authentication token
  const token = request.cookies.get('auth-token')?.value

  if (!token) {
    // If no token and trying to access admin route, redirect to admin login
    if (adminRoutes.some(route => pathname.startsWith(route))) {
      const loginUrl = new URL('/admin/login', request.url)
      loginUrl.searchParams.set('redirect', pathname)
      return NextResponse.redirect(loginUrl)
    }
    
    // For API routes, return 401
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { success: false, message: 'Authentication required' },
        { status: 401 }
      )
    }
    
    // For any other route, redirect to admin login
    return NextResponse.redirect(new URL('/admin/login', request.url))
  }

  try {
    // Verify JWT token
    const secret = new TextEncoder().encode(
      process.env.JWT_ACCESS_SECRET || 'fallback-secret'
    )
    
    const { payload } = await jwtVerify(token!, secret)
    
    // Check for admin routes - all protected routes require admin access
    if (adminRoutes.some(route => pathname.startsWith(route))) {
      if (payload.role !== 'admin') {
        if (pathname.startsWith('/api/')) {
          return NextResponse.json(
            { success: false, message: 'Admin access required' },
            { status: 403 }
          )
        }
        // Redirect non-admin users to admin login
        return NextResponse.redirect(new URL('/admin/login', request.url))
      }
    }

    // Add user info to headers for use in API routes
    const requestHeaders = new Headers(request.headers)
    requestHeaders.set('x-user-id', payload.userId as string)
    requestHeaders.set('x-user-role', payload.role as string)

    return NextResponse.next({
      request: {
        headers: requestHeaders,
      },
    })
  } catch (error) {
    console.error('JWT verification failed:', error)
    
    // Clear invalid token
    const response = pathname.startsWith('/api/')
      ? NextResponse.json(
          { success: false, message: 'Invalid token' },
          { status: 401 }
        )
      : NextResponse.redirect(new URL('/admin/login', request.url))

    response.cookies.delete('auth-token')
    return response
  }
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public (public files)
     */
    '/((?!_next/static|_next/image|favicon.ico|public).*)',
  ],
}