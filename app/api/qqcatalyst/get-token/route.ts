import { type NextRequest, NextResponse } from "next/server"
import { qqAuth } from "@/lib/qqcatalyst/auth"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

export async function POST(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/auth/api-auth")
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const token = await qqAuth.getAccessToken()

    // Store token server-side in a secure httpOnly cookie instead of returning it
    const response = NextResponse.json({
      success: true,
      has_token: !!token,
      token_preview: token ? `${token.substring(0, 4)}...${token.substring(token.length - 4)}` : null
    })

    response.cookies.set({
      name: "qq_access_token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 3600, // 1 hour
    })

    return response
  } catch (error: any) {
    console.error("Token generation error:", error)
    return NextResponse.json(
      {
        error: error.message || "Failed to generate token",
        success: false
      },
      { status: 500 }
    )
  }
}
