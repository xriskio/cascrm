import { NextResponse } from "next/server"
import type { NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { requireAuth } from "@/lib/auth/api-auth"

export async function GET(request: NextRequest) {
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const supabase = await createClient()
    // Try to query the clients table structure
    const { data: tables, error } = await supabase
      .from("clients")
      .select("*")
      .limit(0)
    
    if (error) {
      // Check if it's a "table doesn't exist" error
      if (error.code === '42P01') {
        return NextResponse.json({
          success: false,
          exists: false,
          error: "clients table does not exist",
          message: "Run the documented database setup SQL to create the clients table."
        })
      }
      
      return NextResponse.json({
        success: false,
        error: error.message,
        code: error.code
      })
    }
    
    return NextResponse.json({
      success: true,
      exists: true,
      message: "clients table exists in Supabase"
    })
  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: error.message
    }, { status: 500 })
  }
}
