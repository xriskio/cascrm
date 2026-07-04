export const dynamic = "force-dynamic"
export const runtime = 'nodejs'

import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAdmin } from "@/lib/auth/api-auth"

export async function POST(request: NextRequest) {
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const supabase = await createClient()
    console.log("🗑️ Clearing ALL renewals from database...")

    // Delete all renewals
    const { data, error } = await supabase
      .from("renewals")
      .delete()
      .neq("id", "00000000-0000-0000-0000-000000000000") // Delete all rows
      .select()

    if (error) {
      console.error("❌ Error deleting renewals:", error)
      throw new Error(`Database error: ${error.message}`)
    }

    const deletedCount = data?.length || 0
    console.log(`✅ Deleted ${deletedCount} renewals`)

    return NextResponse.json({
      success: true,
      deleted: deletedCount,
      message: `Successfully deleted all ${deletedCount} renewals`,
    })
  } catch (error) {
    console.error("❌ Failed to clear renewals:", error)
    return NextResponse.json(
      {
        success: false,
        error: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
