import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"

const mockRequireAuth = vi.hoisted(() => vi.fn())
const mockFetchAllContacts = vi.hoisted(() => vi.fn())
const mockFetchAllPolicies = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAuth: mockRequireAuth,
}))

vi.mock("@/lib/qqcatalyst/api-enhanced", () => ({
  fetchAllContacts: mockFetchAllContacts,
  fetchAllPolicies: mockFetchAllPolicies,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

function createRequest(): NextRequest {
  return new NextRequest("http://localhost:5000/api/qqcatalyst/clients/import")
}

describe("QQCatalyst clients import route", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockRequireAuth.mockResolvedValue({ id: "user-123" })
  })

  it("does not upsert clients when the policies fetch fails", async () => {
    const { GET } = await import("@/app/api/qqcatalyst/clients/import/route")

    mockFetchAllContacts.mockResolvedValue([
      {
        EntityID: 123,
        FirstName: "Ada",
        LastName: "Lovelace",
      },
    ])
    mockFetchAllPolicies.mockRejectedValue(new Error("policy API unavailable"))

    const response = await GET(createRequest())
    const json = await response.json()

    expect(response.status).toBe(500)
    expect(json.success).toBe(false)
    expect(json.error).toContain("policy API unavailable")
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("upserts clients with policy aggregates when both QQ fetches succeed", async () => {
    const select = vi.fn().mockResolvedValue({
      data: [{ qq_contact_id: "123", policy_count: 1 }],
      error: null,
    })
    const upsert = vi.fn().mockReturnValue({ select })
    const from = vi.fn().mockReturnValue({ upsert })
    mockCreateClient.mockResolvedValue({ from })

    const { GET } = await import("@/app/api/qqcatalyst/clients/import/route")

    mockFetchAllContacts.mockResolvedValue([
      {
        EntityID: 123,
        FirstName: "Ada",
        LastName: "Lovelace",
        Email: "ada@example.com",
      },
    ])
    mockFetchAllPolicies.mockResolvedValue([
      {
        CustomerId: 123,
        PolicyId: "policy-1",
        PolicyNumber: "POL-1",
        TotalPremium: "123.45",
        ExpirationDate: "2026-12-31",
      },
    ])

    const response = await GET(createRequest())
    const json = await response.json()

    expect(response.status).toBe(200)
    expect(json.success).toBe(true)
    expect(json.policiesProcessed).toBe(1)
    expect(from).toHaveBeenCalledWith("clients")
    expect(upsert).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          qq_contact_id: "123",
          policy_count: 1,
          total_premium: 123.45,
          renewal_date: "2026-12-31",
        }),
      ],
      {
        onConflict: "qq_contact_id",
        ignoreDuplicates: false,
      },
    )
  })
})
