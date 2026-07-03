import { type NextRequest, NextResponse } from "next/server"
import { createClient } from "@/lib/supabase/server"

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'


export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get("code")
    const error = searchParams.get("error")
    const errorDescription = searchParams.get("error_description")

    // Check for OAuth errors
    if (error) {
      const errorMessage = errorDescription || error
      return NextResponse.redirect(
        `${process.env.NEXT_PUBLIC_APP_URL}/qqcatalyst/oauth?error=${encodeURIComponent(errorMessage)}`,
      )
    }

    // Verify we have an authorization code
    if (!code) {
      return NextResponse.redirect(`${process.env.NEXT_PUBLIC_APP_URL}/qqcatalyst/oauth?error=no_authorization_code`)
    }

    // Exchange authorization code for access token
    const tokenData = await exchangeCodeForToken(code)

    // Persist the token in Supabase so server API routes can use it
    const supabase = await createClient()
    await supabase
      .from("qqcatalyst_tokens")
      .upsert({
        id: "oauth-session",
        token_name: "OAuth Session Token",
        access_token: tokenData.access_token,
        refresh_token: tokenData.refresh_token || null,
        token_type: tokenData.token_type || "Bearer",
        expires_in: tokenData.expires_in || 604800,
        expires_at: new Date(Date.now() + (tokenData.expires_in || 604800) * 1000).toISOString(),
        client_id: process.env.QQ_CLIENT_ID || process.env.QQCATALYST_CLIENT_ID || "",
        client_secret: null,
        grant_type: "authorization_code",
        scope: "openid",
        access_token_url: process.env.QQ_TOKEN_URL || "https://login.qqcatalyst.com/oauth/token",
        client_authentication: "header",
        is_active: true,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      }, { onConflict: "id" })

    // Store tokens server-side only via secure cookies
    // Never expose tokens in URL query params
    const response = NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/qqcatalyst/oauth?success=oauth_completed`,
    )

    response.cookies.set("qqc_access_token", tokenData.access_token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: tokenData.expires_in || 3600,
    })

    if (tokenData.refresh_token) {
      response.cookies.set("qqc_refresh_token", tokenData.refresh_token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "lax",
        maxAge: 86400 * 30,
      })
    }

    return response
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "OAuth callback failed"
    return NextResponse.redirect(
      `${process.env.NEXT_PUBLIC_APP_URL}/qqcatalyst/oauth?error=${encodeURIComponent(errorMessage)}`,
    )
  }
}

async function exchangeCodeForToken(code: string) {
  const clientId = process.env.QQ_CLIENT_ID || process.env.QQCATALYST_CLIENT_ID || ""
  const clientSecret = process.env.QQ_CLIENT_SECRET || process.env.QQCATALYST_CLIENT_SECRET || ""
  const tokenUrl = process.env.QQ_TOKEN_URL || "https://login.qqcatalyst.com/oauth/token"
  const redirectUri = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/api/auth/qqcatalyst/callback`

  if (!clientId) {
    throw new Error("QQ_CLIENT_ID not configured")
  }
  if (!clientSecret) {
    throw new Error("QQ_CLIENT_SECRET not configured")
  }

  // Use the same pattern as the reference app: client_id/client_secret in POST body
  const requestBody = new URLSearchParams({
    grant_type: "authorization_code",
    client_id: clientId,
    client_secret: clientSecret,
    code,
    scope: "openid",
    redirect_uri: redirectUri,
  })

  const response = await fetch(tokenUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: requestBody.toString(),
  })

  if (!response.ok) {
    const errorText = await response.text()
    console.error("Token exchange failed:", response.status, errorText)
    throw new Error(`Failed to exchange code for token: ${response.status} - ${errorText}`)
  }

  const data = await response.json()
  return data
}
