import { describe, expect, it, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"
import { POST as createRenewal } from "@/app/api/renewals/route"
import { PUT as updateRenewal } from "@/app/api/renewals/[renewalId]/route"
import { POST as logRenewalEmail } from "@/app/api/renewals/[renewalId]/email/route"

const mockCreateClient = vi.hoisted(() => vi.fn())
const mockRequireAuth = vi.hoisted(() => vi.fn())

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

vi.mock("@/lib/auth/api-auth", () => ({
  requireAuth: mockRequireAuth,
}))

const renewalId = "11111111-1111-4111-8111-111111111111"

function jsonRequest(path: string, body: unknown) {
  return new NextRequest(`http://localhost:5000${path}`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(body),
  })
}

function singleResult(result: unknown) {
  return {
    select: vi.fn(() => ({
      single: vi.fn().mockResolvedValue(result),
    })),
  }
}

describe("renewal API write safety", () => {
  beforeEach(() => {
    mockCreateClient.mockReset()
    mockRequireAuth.mockReset()
    mockRequireAuth.mockResolvedValue({ id: "user-1" })
  })

  it("drops protected fields before creating a renewal", async () => {
    let inserted: Record<string, unknown> | undefined
    const insert = vi.fn((rows: Array<Record<string, unknown>>) => {
      inserted = rows[0]
      return singleResult({
        data: { id: renewalId, status: "pending" },
        error: null,
      })
    })
    mockCreateClient.mockResolvedValue({
      from: vi.fn(() => ({ insert })),
    })

    const response = await createRenewal(
      jsonRequest("/api/renewals", {
        id: "attacker-controlled-id",
        created_at: "2000-01-01T00:00:00Z",
        updated_at: "2000-01-01T00:00:00Z",
        status: "pending",
        insured_name: "Safe Client",
      })
    )

    expect(response.status).toBe(201)
    expect(insert).toHaveBeenCalledWith([
      expect.objectContaining({
        status: "pending",
        insured_name: "Safe Client",
      }),
    ])
    expect(inserted).toBeDefined()
    expect(inserted).not.toHaveProperty("id")
    expect(inserted).not.toHaveProperty("created_at")
    expect(inserted?.updated_at).not.toBe("2000-01-01T00:00:00Z")
  })

  it("drops protected fields before updating a renewal", async () => {
    let updated: Record<string, unknown> | undefined
    const update = vi.fn((payload: Record<string, unknown>) => {
      updated = payload
      return {
        eq: vi.fn(() =>
          singleResult({
            data: { id: renewalId, status: "completed" },
            error: null,
          })
        ),
      }
    })
    mockCreateClient.mockResolvedValue({
      from: vi.fn(() => ({ update })),
    })

    const response = await updateRenewal(
      jsonRequest(`/api/renewals/${renewalId}`, {
        id: "different-id",
        created_at: "2000-01-01T00:00:00Z",
        status: "completed",
        premium: 0,
      }),
      { params: { renewalId } }
    )

    expect(response.status).toBe(200)
    expect(update).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "completed",
        premium: 0,
      })
    )
    expect(updated).toBeDefined()
    expect(updated).not.toHaveProperty("id")
    expect(updated).not.toHaveProperty("created_at")
    expect(updated?.updated_at).not.toBe("2000-01-01T00:00:00Z")
  })

  it("preserves terminal status when logging a renewal email", async () => {
    const selectSingle = vi.fn().mockResolvedValue({
      data: { status: "completed" },
      error: null,
    })
    const update = vi.fn(() => ({
      eq: vi.fn(() =>
        singleResult({
          data: {
            id: renewalId,
            status: "completed",
            date_sent_to_insured: "2026-08-10",
          },
          error: null,
        })
      ),
    }))
    const from = vi
      .fn()
      .mockReturnValueOnce({
        select: vi.fn(() => ({
          eq: vi.fn(() => ({
            single: selectSingle,
          })),
        })),
      })
      .mockReturnValueOnce({ update })
    mockCreateClient.mockResolvedValue({ from })

    const response = await logRenewalEmail(
      jsonRequest(`/api/renewals/${renewalId}/email`, {
        email: "insured@example.com",
        sent_at: "2026-08-10T12:00:00Z",
      }),
      { params: { renewalId } }
    )

    expect(response.status).toBe(200)
    expect(update).toHaveBeenCalledWith({
      date_sent_to_insured: "2026-08-10",
    })
  })
})

