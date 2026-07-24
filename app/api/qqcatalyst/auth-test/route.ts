import { type NextRequest, NextResponse } from "next/server"

export const dynamic = "force-dynamic"
export const runtime = "nodejs"

const OAUTH_URL = "https://login.qqcatalyst.com/oauth/token"

function redactTokenResponse(responseData: unknown) {
  if (!responseData || typeof responseData !== "object" || Array.isArray(responseData)) {
    return responseData
  }

  const redacted = { ...responseData } as Record<string, unknown>
  for (const key of ["access_token", "refresh_token", "id_token", "client_secret", "password"]) {
    if (key in redacted) {
      redacted[key] = "[redacted]"
    }
  }

  return redacted
}

export async function POST(request: NextRequest) {
  const { requireAdmin } = await import("@/lib/auth/api-auth")
  const authResult = await requireAdmin(request)
  if (authResult instanceof NextResponse) return authResult

  try {
    console.log("🔐 Testing QQCatalyst authentication...")

    // Check environment variables
    const requiredVars = {
      QQ_CLIENT_ID: process.env.QQ_CLIENT_ID,
      QQ_CLIENT_SECRET: process.env.QQ_CLIENT_SECRET,
      QQ_USERNAME: process.env.QQ_USERNAME,
      QQ_PASSWORD: process.env.QQ_PASSWORD,
    }

    const missingVars = Object.entries(requiredVars)
      .filter(([key, value]) => !value)
      .map(([key]) => key)

    if (missingVars.length > 0) {
      return NextResponse.json(
        {
          success: false,
          message: `Missing environment variables: ${missingVars.join(", ")}`,
          envCheck: Object.fromEntries(
            Object.keys(requiredVars).map((key) => [key, Boolean(requiredVars[key as keyof typeof requiredVars])]),
          ),
        },
        { status: 400 },
      )
    }

    // Test client_credentials auth
    const authMethods = [
      {
        name: "client_credentials_body_params",
        params: {
          grant_type: "client_credentials",
          client_id: process.env.QQ_CLIENT_ID || "",
          client_secret: process.env.QQ_CLIENT_SECRET || "",
        },
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/json",
        },
      },
    ]

    const results = []

    for (const method of authMethods) {
      try {
        console.log(`🔄 Testing ${method.name}...`)

        const response = await fetch(OAUTH_URL, {
          method: "POST",
          headers: method.headers,
          body: new URLSearchParams(method.params).toString(),
        })

        const responseText = await response.text()
        let responseData
        try {
          responseData = JSON.parse(responseText)
        } catch {
          responseData = responseText
        }

        results.push({
          method: method.name,
          status: response.status,
          success: response.ok,
          response: redactTokenResponse(responseData),
        })

        if (response.ok) {
          console.log(`✅ ${method.name} succeeded`)
          break
        } else {
          console.log(`❌ ${method.name} failed: ${response.status}`)
        }
      } catch (error) {
        results.push({
          method: method.name,
          status: "error",
          success: false,
          error: error instanceof Error ? error.message : String(error),
        })
      }
    }

    return NextResponse.json({
      success: results.some((r) => r.success),
      message: "Authentication test completed",
      results,
      envVarsPresent: Object.keys(requiredVars).filter((key) => requiredVars[key as keyof typeof requiredVars]),
    })
  } catch (error) {
    console.error("Auth test failed:", error)
    return NextResponse.json(
      {
        success: false,
        message: error instanceof Error ? error.message : "Unknown error occurred",
        error: process.env.NODE_ENV === "development" ? String(error) : undefined,
      },
      { status: 500 },
    )
  }
}

export async function GET(request: NextRequest) {
  return POST(request)
}
