import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAuth } from "@/lib/auth/api-auth"

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

const TERMINAL_RENEWAL_STATUSES = new Set([
  "completed",
  "renewed",
  "bound",
  "declined",
  "non-renewed",
  "lost",
  "archived",
])

export async function POST(
  request: NextRequest,
  { params }: { params: { renewalId: string } }
) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const { renewalId } = params
    const { email, sent_at } = await request.json()

    // Validate UUID format
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i
    if (!uuidRegex.test(renewalId)) {
      return NextResponse.json({ error: "Invalid renewal ID format" }, { status: 400 })
    }

    const supabase = await createClient()
    const { data: existingRenewal, error: fetchError } = await supabase
      .from("renewals")
      .select("status")
      .eq("id", renewalId)
      .single()

    if (fetchError) {
      console.error("Error fetching renewal before logging email:", fetchError)
      return NextResponse.json({ error: fetchError.message }, { status: 500 })
    }

    const currentStatus = typeof existingRenewal?.status === "string" ? existingRenewal.status.toLowerCase() : ""
    const updatePayload: Record<string, string> = {
      date_sent_to_insured: new Date(sent_at || Date.now()).toISOString().split('T')[0],
    }

    if (!TERMINAL_RENEWAL_STATUSES.has(currentStatus)) {
      updatePayload.status = "sent_to_insured"
    }

    // Update the renewal record to log the email send
    const { data, error } = await supabase
      .from("renewals")
      .update(updatePayload)
      .eq("id", renewalId)
      .select()
      .single()

    if (error) {
      console.error("Error logging email:", error)
      return NextResponse.json({ error: error.message }, { status: 500 })
    }

    console.log(`📧 Email logged for renewal ${renewalId} sent to ${email}`)

    return NextResponse.json({ data })
  } catch (error) {
    console.error("Unexpected error:", error)
    return NextResponse.json({ error: "Internal server error" }, { status: 500 })
  }
}
