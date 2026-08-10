import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAuth } from "@/lib/auth/api-auth"
import { sanitizeRenewalWritePayload } from "./write-payload"

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const supabase = await createClient()
    const { searchParams } = new URL(request.url)
    const page = Number.parseInt(searchParams.get("page") || "1")
    const limit = Number.parseInt(searchParams.get("limit") || "10")
    const upcoming = searchParams.get("upcoming") === "true"
    const offset = (page - 1) * limit

    let query = supabase
      .from("renewals")
      .select("id, client_name, policy_number, expiration_date, status, created_at", { count: "exact" })

    // Filter for upcoming renewals (expiration_date in the future)
    if (upcoming) {
      const today = new Date().toISOString().split('T')[0]
      query = query.gte("expiration_date", today)
    }

    const {
      data: renewals,
      error,
      count,
    } = await query
      .range(offset, offset + limit - 1)
      .order("expiration_date", { ascending: true })

    if (error) {
      console.error("Error fetching renewals:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    // For dashboard, return data directly without pagination wrapper
    const isDashboard = searchParams.get("dashboard") === "true"
    if (isDashboard) {
      return NextResponse.json({ data: renewals })
    }

    return NextResponse.json({
      renewals,
      data: renewals,
      pagination: {
        page,
        limit,
        total: count || 0,
        totalPages: Math.ceil((count || 0) / limit),
      },
    })
  } catch (error) {
    console.error("Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const supabase = await createClient()
    const body = await request.json()
    const renewalPayload = sanitizeRenewalWritePayload(body)

    if (!renewalPayload || Object.keys(renewalPayload).length <= 1) {
      return NextResponse.json({ error: "No valid renewal fields provided" }, { status: 400 })
    }

    const { data: renewal, error } = await supabase.from("renewals").insert([renewalPayload]).select().single()

    if (error) {
      console.error("Error creating renewal:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    return NextResponse.json({ renewal }, { status: 201 })
  } catch (error) {
    console.error("Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
