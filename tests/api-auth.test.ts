import { describe, it, expect, vi, beforeEach } from "vitest"
import { requireAuth, requireAdmin } from "@/lib/auth/api-auth"
import { NextRequest, NextResponse } from "next/server"

const mockCreateClient = vi.hoisted(() =>
  vi.fn(() => ({
    auth: {
      getUser: vi.fn(),
    },
    from: vi.fn(() => ({
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          single: vi.fn(),
        })),
      })),
    })),
  }))
)

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

function createRequest(): NextRequest {
  return new NextRequest("http://localhost:5000/api/test")
}

describe("requireAuth", () => {
  beforeEach(() => {
    mockCreateClient.mockClear()
  })

  it("returns 401 when no user is authenticated", async () => {
    mockCreateClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: new Error("No session"),
        }),
      },
    })

    const result = await requireAuth(createRequest())
    expect(result).toBeInstanceOf(NextResponse)
    const json = await (result as NextResponse).json()
    expect(json.error).toContain("Unauthorized")
  })

  it("returns user when authenticated", async () => {
    const mockUser = { id: "user-123", email: "a@example.com" }
    mockCreateClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
    })

    const result = await requireAuth(createRequest())
    expect(result).toEqual(mockUser)
  })
})

describe("requireAdmin", () => {
  beforeEach(() => {
    mockCreateClient.mockClear()
  })

  it("returns 401 when not authenticated", async () => {
    mockCreateClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: new Error("No session"),
        }),
      },
    })

    const result = await requireAdmin(createRequest())
    expect(result).toBeInstanceOf(NextResponse)
    const json = await (result as NextResponse).json()
    expect(json.error).toContain("Unauthorized")
  })

  it("returns 403 when user is not admin", async () => {
    const mockUser = { id: "user-123", user_metadata: {} }
    mockCreateClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: { role: "agent" } }),
          }),
        }),
      }),
    })

    const result = await requireAdmin(createRequest())
    expect(result).toBeInstanceOf(NextResponse)
    const json = await (result as NextResponse).json()
    expect(json.error).toContain("Forbidden")
  })

  it("does not allow caller-controlled metadata to grant admin access", async () => {
    const mockUser = { id: "user-123", user_metadata: { role: "admin" } }
    mockCreateClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: { role: "user" } }),
          }),
        }),
      }),
    })

    const result = await requireAdmin(createRequest())
    expect(result).toBeInstanceOf(NextResponse)
    const json = await (result as NextResponse).json()
    expect(json.error).toContain("Forbidden")
  })

  it("returns user when admin", async () => {
    const mockUser = { id: "admin-123", user_metadata: { role: "admin" } }
    mockCreateClient.mockReturnValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: mockUser },
          error: null,
        }),
      },
      from: vi.fn().mockReturnValue({
        select: vi.fn().mockReturnValue({
          eq: vi.fn().mockReturnValue({
            single: vi.fn().mockResolvedValue({ data: { role: "admin" } }),
          }),
        }),
      }),
    })

    const result = await requireAdmin(createRequest())
    expect(result).toEqual(mockUser)
  })
})
