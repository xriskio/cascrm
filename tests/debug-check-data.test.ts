import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest, NextResponse } from "next/server"
import { GET } from "@/app/api/debug/check-data/route"

const mockRequireAdmin = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAdmin: mockRequireAdmin,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

function createRequest(path: string): NextRequest {
  return new NextRequest(`http://localhost:5000${path}`)
}

describe("/api/debug/check-data", () => {
  beforeEach(() => {
    mockRequireAdmin.mockReset()
    mockCreateClient.mockReset()
  })

  it("returns admin auth failures without querying Supabase", async () => {
    mockRequireAdmin.mockResolvedValue(
      NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 })
    )

    const response = await GET(createRequest("/api/debug/check-data?table=contacts"))

    expect(response.status).toBe(403)
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("rejects sensitive table names before querying Supabase", async () => {
    mockRequireAdmin.mockResolvedValue({ id: "admin-user" })

    const response = await GET(createRequest("/api/debug/check-data?table=qqcatalyst_tokens"))
    const body = await response.json()

    expect(response.status).toBe(400)
    expect(body.error).toBe("Unsupported debug table.")
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("returns counts and samples for allowed debug tables", async () => {
    mockRequireAdmin.mockResolvedValue({ id: "admin-user" })

    const countSelect = vi.fn().mockResolvedValue({ count: 2, error: null })
    const order = vi.fn().mockResolvedValue({
      data: [{ id: "contact-1", created_at: "2026-01-01T00:00:00.000Z" }],
      error: null,
    })
    const limit = vi.fn().mockReturnValue({ order })
    const sampleSelect = vi.fn().mockReturnValue({ limit })
    const from = vi
      .fn()
      .mockReturnValueOnce({ select: countSelect })
      .mockReturnValueOnce({ select: sampleSelect })

    mockCreateClient.mockResolvedValue({ from })

    const response = await GET(createRequest("/api/debug/check-data?table=contacts"))
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toEqual({
      table: "contacts",
      count: 2,
      sample: [{ id: "contact-1", created_at: "2026-01-01T00:00:00.000Z" }],
      error: null,
    })
    expect(from).toHaveBeenCalledWith("contacts")
    expect(countSelect).toHaveBeenCalledWith("*", { count: "exact", head: true })
    expect(sampleSelect).toHaveBeenCalledWith("*")
    expect(limit).toHaveBeenCalledWith(5)
    expect(order).toHaveBeenCalledWith("created_at", { ascending: false })
  })
})
