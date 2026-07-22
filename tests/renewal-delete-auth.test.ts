import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest, NextResponse } from "next/server"
import { POST as bulkDeleteRenewalsRoute } from "@/app/api/renewals/bulk-delete/route"
import { POST as clearOldRenewalsRoute } from "@/app/api/renewals/clear-old/route"
import { bulkDeleteRenewals } from "@/app/actions/renewal-actions"

const requireAdminMock = vi.hoisted(() => vi.fn())
const createClientMock = vi.hoisted(() => vi.fn())

vi.mock("@/lib/auth/api-auth", () => ({
  requireAdmin: requireAdminMock,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: createClientMock,
}))

function postRequest(path: string, body?: unknown) {
  return new NextRequest(`http://localhost:5000${path}`, {
    method: "POST",
    body: body === undefined ? undefined : JSON.stringify(body),
    headers: body === undefined ? undefined : { "content-type": "application/json" },
  })
}

describe("renewal deletion API authorization", () => {
  beforeEach(() => {
    requireAdminMock.mockReset()
    createClientMock.mockReset()
  })

  it("does not bulk-delete renewals for non-admin users", async () => {
    requireAdminMock.mockResolvedValue(
      NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 }),
    )

    const response = await bulkDeleteRenewalsRoute(
      postRequest("/api/renewals/bulk-delete", {
        renewalIds: ["11111111-1111-4111-8111-111111111111"],
      }),
    )

    expect(response.status).toBe(403)
    expect(createClientMock).not.toHaveBeenCalled()
  })

  it("does not clear expired renewals for non-admin users", async () => {
    requireAdminMock.mockResolvedValue(
      NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 }),
    )

    const response = await clearOldRenewalsRoute(postRequest("/api/renewals/clear-old"))

    expect(response.status).toBe(403)
    expect(createClientMock).not.toHaveBeenCalled()
  })
})

describe("renewal deletion server actions authorization", () => {
  beforeEach(() => {
    requireAdminMock.mockReset()
    createClientMock.mockReset()
  })

  it("does not reach the renewals table when the caller is not an admin", async () => {
    const fromMock = vi.fn((table: string) => {
      if (table === "users") {
        return {
          select: vi.fn(() => ({
            eq: vi.fn(() => ({
              single: vi.fn().mockResolvedValue({ data: { role: "agent" }, error: null }),
            })),
          })),
        }
      }

      throw new Error(`Unexpected table access: ${table}`)
    })

    createClientMock.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: { id: "agent-123" } },
          error: null,
        }),
      },
      from: fromMock,
    })

    const result = await bulkDeleteRenewals(["11111111-1111-4111-8111-111111111111"])

    expect(result).toEqual({
      success: false,
      error: "Forbidden: Admin access required",
    })
    expect(fromMock).toHaveBeenCalledWith("users")
    expect(fromMock).not.toHaveBeenCalledWith("renewals")
  })
})
