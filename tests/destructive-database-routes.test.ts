import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest, NextResponse } from "next/server"

const mockNotFound = vi.hoisted(() =>
  vi.fn(() => {
    throw new Error("NEXT_NOT_FOUND")
  })
)

const mockRequireAdmin = vi.hoisted(() => vi.fn())
const mockCreateClient = vi.hoisted(() => vi.fn())

vi.mock("next/navigation", () => ({
  notFound: mockNotFound,
}))

vi.mock("@/lib/auth/api-auth", () => ({
  requireAdmin: mockRequireAdmin,
}))

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

import FixDatabasePage from "@/app/fix-database/page"
import { POST as clearAllRenewals } from "@/app/api/renewals/clear-all/route"

function createRequest() {
  return new NextRequest("http://localhost:5000/api/renewals/clear-all", {
    method: "POST",
  })
}

describe("destructive database routes", () => {
  beforeEach(() => {
    mockNotFound.mockClear()
    mockRequireAdmin.mockReset()
    mockCreateClient.mockReset()
  })

  it("does not execute database repair SQL from /fix-database", () => {
    expect(() => FixDatabasePage()).toThrow("NEXT_NOT_FOUND")
    expect(mockNotFound).toHaveBeenCalledOnce()
  })

  it("rejects renewal-wide deletes before opening a database connection for non-admin users", async () => {
    mockRequireAdmin.mockResolvedValue(
      NextResponse.json({ error: "Forbidden. Admin access required." }, { status: 403 })
    )

    const response = await clearAllRenewals(createRequest())
    const body = await response.json()

    expect(response.status).toBe(403)
    expect(body.error).toContain("Admin access required")
    expect(mockCreateClient).not.toHaveBeenCalled()
  })

  it("allows admins to clear renewals through the existing delete flow", async () => {
    const select = vi.fn().mockResolvedValue({ data: [{ id: "renewal-1" }, { id: "renewal-2" }], error: null })
    const neq = vi.fn().mockReturnValue({ select })
    const deleteRows = vi.fn().mockReturnValue({ neq })
    const from = vi.fn().mockReturnValue({ delete: deleteRows })

    mockRequireAdmin.mockResolvedValue({ id: "admin-123" })
    mockCreateClient.mockResolvedValue({ from })

    const response = await clearAllRenewals(createRequest())
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body).toMatchObject({
      success: true,
      deleted: 2,
    })
    expect(from).toHaveBeenCalledWith("renewals")
    expect(deleteRows).toHaveBeenCalledOnce()
  })
})
