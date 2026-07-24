import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { type NextRequest, NextResponse } from "next/server"
import { POST as authTestPost } from "@/app/api/qqcatalyst/auth-test/route"
import { GET as tokenTestGet } from "@/app/api/qq-token-test/route"
import { GET as gatewayGet, POST as gatewayPost } from "@/app/api/qqcatalyst/gateway/route"
import { getQQCatalystToken } from "@/app/actions/qqcatalyst-token-actions"
import { requireAdmin } from "@/lib/auth/api-auth"

const mockRequireAdmin = vi.hoisted(() => vi.fn())
const mockGetQQCatalystToken = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAdmin: mockRequireAdmin,
}))

vi.mock("@/app/actions/qqcatalyst-token-actions", () => ({
  getQQCatalystToken: mockGetQQCatalystToken,
}))

function request(path: string, init?: RequestInit): NextRequest {
  return new Request(`http://localhost${path}`, init) as NextRequest
}

function jsonResponse(body: unknown, init?: ResponseInit) {
  return new Response(JSON.stringify(body), {
    ...init,
    headers: {
      "content-type": "application/json",
      ...init?.headers,
    },
  })
}

describe("QQCatalyst security-sensitive routes", () => {
  const originalEnv = process.env

  beforeEach(() => {
    process.env = { ...originalEnv }
    mockRequireAdmin.mockReset()
    mockGetQQCatalystToken.mockReset()
    vi.stubGlobal("fetch", vi.fn())
  })

  afterEach(() => {
    process.env = originalEnv
    vi.unstubAllGlobals()
  })

  it("blocks non-admin users before running QQCatalyst auth tests", async () => {
    mockRequireAdmin.mockResolvedValue(NextResponse.json({ error: "Forbidden" }, { status: 403 }))

    const response = await authTestPost(request("/api/qqcatalyst/auth-test", { method: "POST" }))

    expect(response.status).toBe(403)
    expect(fetch).not.toHaveBeenCalled()
  })

  it("redacts OAuth tokens from auth-test responses", async () => {
    mockRequireAdmin.mockResolvedValue({ id: "admin-1" })
    process.env.QQ_CLIENT_ID = "client-id"
    process.env.QQ_CLIENT_SECRET = "client-secret"
    process.env.QQ_USERNAME = "user@example.com"
    process.env.QQ_PASSWORD = "password"
    vi.mocked(fetch).mockResolvedValue(
      jsonResponse({
        access_token: "access-token-secret",
        refresh_token: "refresh-token-secret",
        token_type: "Bearer",
        expires_in: 3600,
      }),
    )

    const response = await authTestPost(request("/api/qqcatalyst/auth-test", { method: "POST" }))
    const body = await response.json()

    expect(body.success).toBe(true)
    expect(body.results[0].response.access_token).toBe("[redacted]")
    expect(body.results[0].response.refresh_token).toBe("[redacted]")
    expect(JSON.stringify(body)).not.toContain("access-token-secret")
    expect(JSON.stringify(body)).not.toContain("client-secret")
  })

  it("keeps token-test secrets out of the response while using the token only server-side", async () => {
    mockRequireAdmin.mockResolvedValue({ id: "admin-1" })
    process.env.QQ_BASE_URL = "https://api.qq.example"
    process.env.QQ_CLIENT_ID = "client-id-secret"
    process.env.QQ_CLIENT_SECRET = "client-secret"
    process.env.QQ_USERNAME = "user@example.com"
    process.env.QQ_PASSWORD = "password"
    vi.mocked(fetch).mockImplementation(async (input, init) => {
      const url = String(input)
      if (url.includes("/oauth/token")) {
        return jsonResponse({
          access_token: "access-token-secret",
          refresh_token: "refresh-token-secret",
          token_type: "Bearer",
        })
      }

      expect(init?.headers).toMatchObject({
        Authorization: "Bearer access-token-secret",
      })
      return jsonResponse({ ok: true })
    })

    const response = await tokenTestGet(request("/api/qq-token-test"))
    const body = await response.json()
    const serialized = JSON.stringify(body)

    expect(body.environment.QQ_CLIENT_ID).toBe("Set")
    expect(body.environment.QQ_CLIENT_SECRET).toBe("Set")
    expect(body.environment.QQ_USERNAME).toBe("Set")
    expect(body.tokenTests[0].response).toBe("[redacted]")
    expect(body.tokenTests[0].tokenData.access_token).toBe("[redacted]")
    expect(serialized).not.toContain("access-token-secret")
    expect(serialized).not.toContain("refresh-token-secret")
    expect(serialized).not.toContain("client-secret")
    expect(serialized).not.toContain("user@example.com")
  })

  it("blocks non-admin users before loading saved tokens in the gateway", async () => {
    mockRequireAdmin.mockResolvedValue(NextResponse.json({ error: "Forbidden" }, { status: 403 }))

    const getResponse = await gatewayGet(request("/api/qqcatalyst/gateway?token_id=token-1&endpoint=/v1/Contacts"))
    const postResponse = await gatewayPost(
      request("/api/qqcatalyst/gateway", {
        method: "POST",
        body: JSON.stringify({ tokenId: "token-1", endpoint: "/v1/Contacts", data: {} }),
      }),
    )

    expect(getResponse.status).toBe(403)
    expect(postResponse.status).toBe(403)
    expect(getQQCatalystToken).not.toHaveBeenCalled()
    expect(fetch).not.toHaveBeenCalled()
    expect(requireAdmin).toHaveBeenCalledTimes(2)
  })
})
