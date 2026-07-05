import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export async function requireAuth(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user }, error } = await supabase.auth.getUser()

  if (!user || error) {
    return NextResponse.json(
      { error: "Unauthorized. Please sign in to access this resource." },
      { status: 401 }
    )
  }

  return user
}

export async function requireAdmin(request: NextRequest) {
  const user = await requireAuth(request)
  if (user instanceof NextResponse) {
    return user
  }

  const supabase = await createClient()
  const { data: dbUser } = await supabase
    .from("users")
    .select("role")
    .eq("id", user.id)
    .single()

  // Auth user_metadata is editable by the user and must not grant authorization.
  const role = dbUser?.role || "user"

  if (role !== "admin") {
    return NextResponse.json(
      { error: "Forbidden. Admin access required." },
      { status: 403 }
    )
  }

  return user
}
