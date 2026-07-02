import { NextRequest, NextResponse } from "next/server"
export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

export async function GET(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/auth/api-auth")
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult


  try {
    // Get credentials from environment variables
    const clientId = process.env.QQ_CLIENT_ID || process.env.QQC_CLIENT_ID
    const clientSecret = process.env.QQ_CLIENT_SECRET || process.env.QQC_CLIENT_SECRET
    const username = process.env.QQ_USERNAME || process.env.QQC_USERNAME
    const password = process.env.QQ_PASSWORD || process.env.QQC_PASSWORD
    const tokenUrl = process.env.QQ_TOKEN_URL || process.env.QQC_TOKEN_URL || "https://login.qqcatalyst.com/oauth/token"

    if (!clientId || !clientSecret || !username || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing QQCatalyst credentials in environment variables",
        },
        { status: 500 },
      )
    }

    // Set up request body with client_id/client_secret (reference app pattern)
    const formData = new URLSearchParams()
    formData.append("grant_type", "client_credentials")
    formData.append("client_id", clientId)
    formData.append("client_secret", clientSecret)

    // Make the request
    const response = await fetch(tokenUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
      cache: "no-store",
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        {
          success: false,
          error: `Failed to get token: ${response.status}`,
          details: errorText,
        },
        { status: response.status },
      )
    }

    const tokenData = await response.json()

    // Store token in httpOnly cookie — never return it in response body
    const resp = NextResponse.json({
      success: true,
      message: "Successfully authenticated with QQCatalyst",
    })
    resp.cookies.set("qqc_access_token", tokenData.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: tokenData.expires_in || 3600,
    })
    if (tokenData.refresh_token) {
      resp.cookies.set("qqc_refresh_token", tokenData.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 30,
      })
    }
    return resp
  } catch (error) {
    console.error("Error in QQCatalyst token route:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 },
    )
  }
}

export async function POST(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/auth/api-auth")
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const body = await request.json()
    const { username, password, clientId, clientSecret, tokenUrl } = body

    if (!clientId || !clientSecret || !username || !password) {
      return NextResponse.json(
        {
          success: false,
          error: "Missing required credentials",
        },
        { status: 400 },
      )
    }

    // Set up request body with client_id/client_secret (reference app pattern)
    const formData = new URLSearchParams()
    formData.append("grant_type", "client_credentials")
    formData.append("client_id", clientId)
    formData.append("client_secret", clientSecret)

    // Make the request
    const response = await fetch(tokenUrl || "https://login.qqcatalyst.com/oauth/token", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: formData.toString(),
      cache: "no-store",
    })

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        {
          success: false,
          error: `Failed to get token: ${response.status}`,
          details: errorText,
        },
        { status: response.status },
      )
    }

    const tokenData = await response.json()

    // Store token in httpOnly cookie — never return it in response body
    const resp = NextResponse.json({
      success: true,
      message: "Successfully authenticated with QQCatalyst",
    })
    resp.cookies.set("qqc_access_token", tokenData.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: tokenData.expires_in || 3600,
    })
    if (tokenData.refresh_token) {
      resp.cookies.set("qqc_refresh_token", tokenData.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 30,
      })
    }
    return resp
  } catch (error) {
    console.error("Error in QQCatalyst token route:", error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || "Unknown error occurred",
      },
      { status: 500 },
    )
  }
}
