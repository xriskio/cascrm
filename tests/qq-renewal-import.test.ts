import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"
import { POST as importRenewalsByDateRange } from "@/app/api/qqcatalyst/policies/fetch-renewals/route"
import { GET as importUpcomingRenewals } from "@/app/api/qqcatalyst/renewals/import/route"

const mockRequireAuth = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())
const mockFetchPoliciesLastModified = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAuth: mockRequireAuth,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

vi.mock("@/lib/qqcatalyst/api-enhanced", () => ({
  fetchPoliciesLastModified: mockFetchPoliciesLastModified,
}))

function createJsonRequest(body: unknown) {
  return new NextRequest("http://localhost:5000/api/qqcatalyst/policies/fetch-renewals", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
}

function samplePolicy(overrides: Record<string, unknown> = {}) {
  return {
    PolicyId: 12345,
    PolicyNumber: "PKG-12345",
    CustomerName: "Acme Trucking",
    ExpirationDate: "2026-09-15T00:00:00.000Z",
    EffectiveDate: "2025-09-15T00:00:00.000Z",
    TotalPremium: 12500,
    LOB: "Commercial Auto",
    WritingCarrier: "Example Mutual",
    AgentName: "A. Agent",
    ...overrides,
  }
}

function mockSupabaseWrite() {
  const select = vi.fn().mockResolvedValue({ data: [{ id: "renewal-1" }], error: null })
  const upsert = vi.fn(() => ({ select }))
  const from = vi.fn(() => ({ upsert }))

  mockCreateClient.mockResolvedValue({ from })

  return { from, upsert, select }
}

describe("QQCatalyst renewal imports", () => {
  beforeEach(() => {
    vi.useFakeTimers()
    vi.setSystemTime(new Date("2026-08-06T12:00:00.000Z"))

    mockRequireAuth.mockResolvedValue({ id: "user-123" })
    mockFetchPoliciesLastModified.mockResolvedValue({
      isSuccess: true,
      data: [samplePolicy()],
      pagesTotal: 1,
      totalItems: 1,
    })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.clearAllMocks()
  })

  it("uses qq_policy_id and duplicate-safe upsert for date-range renewal imports", async () => {
    const { upsert } = mockSupabaseWrite()

    const response = await importRenewalsByDateRange(
      createJsonRequest({
        startDate: "2026-09-01",
        endDate: "2026-09-30",
      }),
    )

    expect(response.status).toBe(200)
    expect(upsert).toHaveBeenCalledTimes(1)
    expect(upsert).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          qq_policy_id: "12345",
          policy_id: "12345",
          policy_number: "PKG-12345",
          source: "qqcatalyst",
        }),
      ],
      { onConflict: "qq_policy_id", ignoreDuplicates: true },
    )
  })

  it("uses qq_policy_id and duplicate-safe upsert for upcoming renewal imports", async () => {
    const { upsert } = mockSupabaseWrite()

    const response = await importUpcomingRenewals(
      new NextRequest("http://localhost:5000/api/qqcatalyst/renewals/import"),
    )

    expect(response.status).toBe(200)
    expect(upsert).toHaveBeenCalledTimes(1)
    expect(upsert).toHaveBeenCalledWith(
      [
        expect.objectContaining({
          qq_policy_id: "12345",
          policy_id: "12345",
          policy_number: "PKG-12345",
          source: "qqcatalyst",
        }),
      ],
      { onConflict: "qq_policy_id", ignoreDuplicates: true },
    )
  })
})
