import { beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const mockRequireAuth = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())
const mockQQFetch = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAuth: mockRequireAuth,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

vi.mock("@/lib/qqcatalyst/qq", () => ({
  qqFetch: mockQQFetch,
}))

function createSupabaseMock() {
  const upserts: Record<string, any[][]> = {
    clients: [],
    renewals: [],
  }

  const supabase = {
    from: vi.fn((table: string) => ({
      upsert: vi.fn((record: any) => {
        const records = Array.isArray(record) ? record : [record]
        upserts[table] ||= []
        upserts[table].push(records)

        return {
          select: vi.fn().mockResolvedValue({ data: records, error: null }),
        }
      }),
      select: vi.fn(() => ({
        eq: vi.fn(() => ({
          maybeSingle: vi.fn().mockResolvedValue({
            data: { id: "client-1", name: "Acme Insurance" },
            error: null,
          }),
        })),
      })),
    })),
  }

  return { supabase, upserts }
}

function createRequest() {
  return new NextRequest("http://localhost:5000/api/qq-import")
}

describe("/api/qq-import", () => {
  beforeEach(() => {
    vi.resetModules()
    mockRequireAuth.mockReset()
    mockCreateClient.mockReset()
    mockQQFetch.mockReset()
  })

  it("imports paginated wrapped QQ responses with current date ranges", async () => {
    mockRequireAuth.mockResolvedValue({ id: "user-1" })

    const { supabase, upserts } = createSupabaseMock()
    mockCreateClient.mockResolvedValue(supabase)

    mockQQFetch
      .mockResolvedValueOnce({
        Data: [
          {
            ContactID: 123,
            ContactName: "Acme Insurance",
            Email: "service@example.com",
          },
        ],
        PagesTotal: 2,
      })
      .mockResolvedValueOnce({
        Contacts: [
          {
            ContactId: 456,
            FirstName: "Jane",
            LastName: "Client",
          },
        ],
        PagesTotal: 2,
      })
      .mockResolvedValueOnce({
        Data: [
          {
            PolicyID: 789,
            ContactID: 123,
            PolicyNumber: "POL-1",
            CustomerName: "Acme Insurance",
            ExpirationDate: "2026-12-31",
            TotalPremium: "1200.50",
          },
        ],
        PagesTotal: 1,
      })

    const { GET } = await import("@/app/api/qq-import/route")
    const response = await GET(createRequest())
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toMatchObject({
      success: true,
      contacts: 2,
      renewals: 1,
      data: {
        contactsImported: 2,
        clientsImported: 2,
        policiesFetched: 1,
        renewalsImported: 1,
      },
    })

    const today = new Date().toISOString().slice(0, 10)
    expect(mockQQFetch).toHaveBeenNthCalledWith(
      1,
      `/Contacts/LastModifiedCreated?startDate=2000-01-01&endDate=${today}&pageNumber=1&pageSize=500`,
    )
    expect(mockQQFetch).toHaveBeenNthCalledWith(
      3,
      `/Policies/LastModifiedCreated?startDate=2000-01-01&endDate=${today}&pageNumber=1&pageSize=500`,
    )

    expect(upserts.clients.flat()).toHaveLength(2)
    expect(upserts.clients.flat()[0]).toMatchObject({
      qq_contact_id: "123",
      contact_name: "Acme Insurance",
      email: "service@example.com",
    })
    expect(upserts.renewals.flat()[0]).toMatchObject({
      qq_policy_id: "789",
      client_name: "Acme Insurance",
      named_insured: "Acme Insurance",
      policy_number: "POL-1",
      premium: 1200.5,
      total_premium: 1200.5,
    })
  })
})
