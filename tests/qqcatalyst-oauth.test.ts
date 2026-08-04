import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest, NextResponse } from "next/server"

const mockRequireAdmin = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAdmin: mockRequireAdmin,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

function makeRequest(url: string, cookie?: string) {
  return new NextRequest(url, {
    headers: cookie ? { cookie } : undefined,
  })
}

describe("QQCatalyst OAuth start", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.unstubAllGlobals()
    mockRequireAdmin.mockReset()
    mockCreateClient.mockReset()
    process.env.QQ_CLIENT_ID = "client-id"
    process.env.NEXT_PUBLIC_APP_URL = "https://crm.example.com"
  })

  it("rejects unauthenticated callers before redirecting to QQCatalyst", async () => {
    const unauthorized = NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    mockRequireAdmin.mockResolvedValue(unauthorized)

    const { GET } = await import("@/app/api/auth/qqcatalyst/route")
    const response = await GET(makeRequest("https://crm.example.com/api/auth/qqcatalyst"))

    expect(response.status).toBe(401)
    expect(response.headers.get("location")).toBeNull()
  })

  it("sets an OAuth state cookie for authorized admins", async () => {
    mockRequireAdmin.mockResolvedValue({ id: "admin-1" })

    const { GET } = await import("@/app/api/auth/qqcatalyst/route")
    const response = await GET(makeRequest("https://crm.example.com/api/auth/qqcatalyst"))
    const location = response.headers.get("location")

    expect(location).toContain("https://login.qqcatalyst.com/oauth/authorize")
    const state = new URL(location!).searchParams.get("state")
    expect(state).toBeTruthy()
    expect(response.cookies.get("oauth_state")?.value).toBe(state)
  })
})

describe("QQCatalyst OAuth callback", () => {
  beforeEach(() => {
    vi.resetModules()
    vi.unstubAllGlobals()
    mockRequireAdmin.mockReset()
    mockCreateClient.mockReset()
    process.env.QQ_CLIENT_ID = "client-id"
    process.env.QQ_CLIENT_SECRET = "client-secret"
    process.env.NEXT_PUBLIC_APP_URL = "https://crm.example.com"
  })

  it("rejects unauthenticated callbacks before exchanging tokens", async () => {
    const unauthorized = NextResponse.json({ error: "Unauthorized" }, { status: 401 })
    const fetchMock = vi.fn()
    mockRequireAdmin.mockResolvedValue(unauthorized)
    vi.stubGlobal("fetch", fetchMock)

    const { GET } = await import("@/app/api/auth/qqcatalyst/callback/route")
    const response = await GET(
      makeRequest("https://crm.example.com/api/auth/qqcatalyst/callback?code=code&state=state"),
    )

    expect(response.status).toBe(401)
    expect(fetchMock).not.toHaveBeenCalled()
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("rejects callbacks with missing or mismatched OAuth state before exchanging tokens", async () => {
    const fetchMock = vi.fn()
    mockRequireAdmin.mockResolvedValue({ id: "admin-1" })
    vi.stubGlobal("fetch", fetchMock)

    const { GET } = await import("@/app/api/auth/qqcatalyst/callback/route")
    const response = await GET(
      makeRequest(
        "https://crm.example.com/api/auth/qqcatalyst/callback?code=code&state=wrong-state",
        "oauth_state=expected-state",
      ),
    )

    expect(response.headers.get("location")).toBe(
      "https://crm.example.com/qqcatalyst/oauth?error=invalid_oauth_state",
    )
    expect(fetchMock).not.toHaveBeenCalled()
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("exchanges and stores tokens only for authorized callbacks with valid state", async () => {
    const upsert = vi.fn().mockResolvedValue({ error: null })
    const from = vi.fn().mockReturnValue({ upsert })
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        access_token: "access-token",
        refresh_token: "refresh-token",
        expires_in: 60,
        token_type: "Bearer",
      }),
    })

    mockRequireAdmin.mockResolvedValue({ id: "admin-1" })
    mockCreateClient.mockResolvedValue({ from })
    vi.stubGlobal("fetch", fetchMock)

    const { GET } = await import("@/app/api/auth/qqcatalyst/callback/route")
    const response = await GET(
      makeRequest(
        "https://crm.example.com/api/auth/qqcatalyst/callback?code=code&state=expected-state",
        "oauth_state=expected-state",
      ),
    )

    expect(fetchMock).toHaveBeenCalledOnce()
    expect(from).toHaveBeenCalledWith("qqcatalyst_tokens")
    expect(upsert).toHaveBeenCalledWith(
      expect.objectContaining({
        id: "oauth-session",
        access_token: "access-token",
        refresh_token: "refresh-token",
        is_active: true,
      }),
      { onConflict: "id" },
    )
    expect(response.headers.get("location")).toBe(
      "https://crm.example.com/qqcatalyst/oauth?success=oauth_completed",
    )
  })
})
