export const dynamic = "force-dynamic"
export const runtime = 'nodejs'

import { NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/auth/api-auth"

export async function POST(request: NextRequest) {
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const supabase = await createClient()
    console.log("🗑️ Clearing old renewals (expired before today)...")

    const today = new Date().toISOString()

    // Delete all renewals with expiration dates before today
    const { data, error } = await supabase
      .from("renewals")
      .delete()
      .lt("expiration_date", today)
      .select()

    if (error) {
      console.error("❌ Error deleting old renewals:", error)
      throw new Error(`Database error: ${error.message}`)
    }

    const deletedCount = data?.length || 0
    console.log(`✅ Deleted ${deletedCount} old/expired renewals`)

    return NextResponse.json({
      success: true,
      deleted: deletedCount,
      message: `Successfully deleted ${deletedCount} old/expired renewals`,
    })
  } catch (error) {
    console.error("❌ Failed to clear old renewals:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
