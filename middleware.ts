import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

// Public API routes that do not require authentication.
// BE CAREFUL: only exact-match routes or specific prefixes. No broad wildcards.
const PUBLIC_API_ROUTES = [
  // OAuth callback must remain public (user redirected back from auth provider)
  "/api/auth/qqcatalyst/callback",
  // OAuth start route (redirects user to auth provider — no session yet)
  "/api/auth/qqcatalyst",
  // Logout works without auth (just clears cookies)
  "/api/auth/qqcatalyst/logout",
  // Healthcheck endpoint for deployment monitoring
  "/api/health",
]

// Public non-API routes
const PUBLIC_ROUTES = ["/login", "/", "/setup", "/clear-session", "/auth/"]

function isPublicApiRoute(pathname: string): boolean {
  return PUBLIC_API_ROUTES.some(
    (route) =>
      pathname === route ||
      (route !== "/api/auth/qqcatalyst" && pathname.startsWith(route + "/"))
  )
}

function isPublicRoute(pathname: string): boolean {
  return PUBLIC_ROUTES.some(
    (route) =>
      pathname === route ||
      (route !== "/" && pathname.startsWith(route))
  )
}

export async function middleware(req: NextRequest) {
  let response = NextResponse.next({
    request: {
      headers: req.headers,
    },
  })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        get(name: string) {
          return req.cookies.get(name)?.value
        },
        set(name: string, value: string, options: CookieOptions) {
          req.cookies.set({
            name,
            value,
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: req.headers,
            },
          })
          response.cookies.set({
            name,
            value,
            ...options,
          })
        },
        remove(name: string, options: CookieOptions) {
          req.cookies.set({
            name,
            value: "",
            ...options,
          })
          response = NextResponse.next({
            request: {
              headers: req.headers,
            },
          })
          response.cookies.set({
            name,
            value: "",
            ...options,
          })
        },
      },
    }
  )

  const pathname = req.nextUrl.pathname

  // Skip static files and Next.js internals
  if (
    pathname.startsWith("/_next") ||
    pathname.includes(".") ||
    pathname === "/favicon.ico"
  ) {
    return response
  }

  // API routes: only allow public ones without auth; private ones require auth
  if (pathname.startsWith("/api")) {
    if (isPublicApiRoute(pathname)) {
      return response
    }
    // Private API routes require authentication
    const {
      data: { user },
    } = await supabase.auth.getUser()
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    }
    return response
  }

  // Public non-API routes
  if (isPublicRoute(pathname)) {
    // Redirect logged-in users away from login
    if (pathname === "/login") {
      const {
        data: { user },
      } = await supabase.auth.getUser()
      if (user) {
        return NextResponse.redirect(new URL("/dashboard", req.url))
      }
    }
    return response
  }

  // All other routes require authentication
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.redirect(new URL("/login", req.url))
  }

  return response
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|public/).*)",
  ],
}
