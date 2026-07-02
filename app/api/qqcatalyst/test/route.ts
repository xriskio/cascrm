export const dynamic = "force-dynamic"
export const runtime = "nodejs"

import { type NextRequest, NextResponse } from "next/server"

const QQ_API = "https://api.qqcatalyst.com/v1"
const OAUTH_URL = "https://login.qqcatalyst.com/oauth/token"

async function getToken() {
  console.log("🔐 Attempting QQCatalyst authentication...")

  // Check required environment variables
  const clientId = process.env.QQ_CLIENT_ID
  const clientSecret = process.env.QQ_CLIENT_SECRET

  if (!clientId || !clientSecret) {
    throw new Error("Missing QQ_CLIENT_ID or QQ_CLIENT_SECRET environment variable")
  }

  const params = new URLSearchParams({
    grant_type: "client_credentials",
    client_id: clientId,
    client_secret: clientSecret,
  })

  console.log("🔄 Making auth request to:", OAUTH_URL)
  console.log("📝 Grant type: client_credentials")

  const response = await fetch(OAUTH_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      Accept: "application/json",
    },
    body: params.toString(),
  })

  if (!response.ok) {
    const text = await response.text()
    console.error("❌ All auth methods failed")
    console.error(`Status: ${response.status}`)
    console.error(`Response: ${text}`)
    throw new Error(`Auth failed: ${response.status} ${text}`)
  }

  const data = await response.json()
  console.log("✅ Authentication successful")
  return data.access_token as string
}

export async function GET(request: NextRequest) {
  const { requireAuth } = await import("@/lib/auth/api-auth")
  const authResult = await requireAuth(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    const searchParams = request.nextUrl.searchParams
    const endpoint = searchParams.get("endpoint") || "Contacts/LastModifiedCreated"
    const limit = Number.parseInt(searchParams.get("limit") || "10")

    console.log(`Testing QQCatalyst API endpoint: ${endpoint} with limit: ${limit}`)

    const token = await getToken()

    // Build the URL with proper query parameters for GET request
    let url: string
    if (endpoint.includes("?")) {
      // Endpoint already has query params
      url = `${QQ_API}/${endpoint}&pageSize=${limit}`
    } else if (endpoint === "Contacts/LastModifiedCreated") {
      // Special handling for LastModifiedCreated endpoint
      url = `${QQ_API}/${endpoint}?startDate=2025-01-01&endDate=2025-06-09&pageNumber=1&pageSize=${limit}`
    } else {
      // Standard endpoint
      url = `${QQ_API}/${endpoint}?pageNumber=1&pageSize=${limit}`
    }

    console.log(`Making GET request to: ${url}`)

    const response = await fetch(url, {
      method: "GET", // Explicitly use GET
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    })

    console.log(`Response status: ${response.status}`)
    console.log(`Response headers:`, Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      const text = await response.text()
      console.error(`API request failed: ${response.status} - ${text}`)
      return NextResponse.json(
        {
          success: false,
          message: `API request failed: ${response.status} - ${text}`,
          endpoint,
          url,
        },
        { status: response.status },
      )
    }

    const data = await response.json()
    console.log(`Response data keys:`, Object.keys(data))

    // Handle different response structures
    const items = Array.isArray(data)
      ? data
      : data.value || data.items || data.Contacts || data.Policies || data.Data || []

    return NextResponse.json({
      success: true,
      message: `Successfully fetched ${items.length} items from ${endpoint}`,
      count: items.length,
      endpoint,
      url,
      sample: items.length > 0 ? items[0] : null,
      fullResponse: data, // Include full response for debugging
    })
  } catch (error) {
    console.error("Error testing QQCatalyst API:", error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error occurred",
        stack: error instanceof Error ? error.stack : undefined,
      },
      { status: 500 },
    )
  }
}
