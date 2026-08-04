import { type NextRequest, NextResponse } from "next/server"
import { requireAdmin } from "@/lib/auth/api-auth"

export async function GET(request: NextRequest) {
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    console.log("Starting QQCatalyst OAuth flow...")

    // Get credentials from environment variables
    const clientId = process.env.QQ_CLIENT_ID || process.env.QQCATALYST_CLIENT_ID || process.env.QQC_CLIENT_ID
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"

    console.log("Client ID:", clientId ? "Present" : "Missing")
    console.log("Base URL:", baseUrl)

    if (!clientId) {
      console.error("QQ_CLIENT_ID / QQCATALYST_CLIENT_ID not found in environment variables")
      return NextResponse.json(
        {
          error: "QQCatalyst Client ID not configured",
          details: "Missing QQ_CLIENT_ID or QQCATALYST_CLIENT_ID environment variable",
        },
        { status: 500 },
      )
    }

    // Build redirect URI
    const redirectUri = `${baseUrl}/api/auth/qqcatalyst/callback`
    console.log("Redirect URI:", redirectUri)

    // Generate an unpredictable CSRF token that the callback must echo back.
    const state = crypto.randomUUID()

    // Build authorization URL
    const authParams = new URLSearchParams({
      response_type: "code",
      client_id: clientId,
      redirect_uri: redirectUri,
      scope: "read write", // Adjust scope as needed
      state: state,
    })

    const authUrl = `https://login.qqcatalyst.com/oauth/authorize?${authParams.toString()}`
    console.log("Authorization URL:", authUrl)

    // Store state in a cookie for verification
    const response = NextResponse.redirect(authUrl)
    response.cookies.set("oauth_state", state, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 600, // 10 minutes
    })

    return response
  } catch (error) {
    console.error("QQCatalyst auth error:", error)
    const errorMessage = error instanceof Error ? error.message : "Failed to initiate authentication"
    const errorStack = error instanceof Error ? error.stack : undefined

    // Return detailed error information
    return NextResponse.json(
      {
        error: "Failed to initiate authentication",
        details: errorMessage,
        stack: process.env.NODE_ENV === "development" ? errorStack : undefined,
      },
      { status: 500 },
    )
  }
}
