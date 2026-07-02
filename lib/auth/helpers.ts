import { createServerClient } from "@supabase/ssr"
import { cookies } from "next/headers"
import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"

export type UserRole = "admin" | "agent" | "user"

export async function getServerSession() {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return null
  }
  return data.user
}

export async function getUserRole(userId: string): Promise<UserRole> {
  const cookieStore = await cookies()
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            )
          } catch {}
        },
      },
    }
  )

  // First try user_metadata
  const { data: userData } = await supabase.auth.getUser()
  const metadataRole = userData.user?.user_metadata?.role as UserRole
  if (metadataRole && ["admin", "agent", "user"].includes(metadataRole)) {
    return metadataRole
  }

  // Fallback to users table
  const { data: profile } = await supabase
    .from("users")
    .select("role")
    .eq("id", userId)
    .single()

  if (profile?.role && ["admin", "agent", "user"].includes(profile.role)) {
    return profile.role as UserRole
  }

  // Default to least-privileged
  return "user"
}

export async function requireAuthApi(req: NextRequest) {
  const cookieStore = req.cookies
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll()
        },
        setAll() {
          // No-op in request context
        },
      },
    }
  )

  const { data, error } = await supabase.auth.getUser()
  if (error || !data.user) {
    return null
  }
  return data.user
}

export async function requireRoleApi(req: NextRequest, requiredRole: UserRole) {
  const user = await requireAuthApi(req)
  if (!user) {
    return null
  }

  const role = await getUserRole(user.id)
  const roleHierarchy = { user: 0, agent: 1, admin: 2 }

  if (roleHierarchy[role] < roleHierarchy[requiredRole]) {
    return null
  }

  return user
}

export async function requireAuthServerAction() {
  const user = await getServerSession()
  if (!user) {
    throw new Error("Unauthorized: You must be logged in")
  }
  return user
}

export async function requireRoleServerAction(requiredRole: UserRole) {
  const user = await requireAuthServerAction()
  const role = await getUserRole(user.id)
  const roleHierarchy = { user: 0, agent: 1, admin: 2 }

  if (roleHierarchy[role] < roleHierarchy[requiredRole]) {
    throw new Error(`Forbidden: Requires ${requiredRole} role`)
  }

  return user
}
