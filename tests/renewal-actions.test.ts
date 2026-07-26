import { beforeEach, describe, expect, it, vi } from "vitest"
import { markAsRenewed } from "@/app/actions/renewal-actions"

const mocks = vi.hoisted(() => {
  const single = vi.fn()
  const select = vi.fn(() => ({ single }))
  const eq = vi.fn(() => ({ select }))
  const update = vi.fn(() => ({ eq }))
  const from = vi.fn(() => ({ update }))
  const createClient = vi.fn(() => ({ from }))

  return {
    createClient,
    from,
    update,
    eq,
    select,
    single,
  }
})

vi.mock("@/lib/supabase/server", () => ({
  createClient: mocks.createClient,
}))

describe("markAsRenewed", () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mocks.single.mockResolvedValue({
      data: { id: "renewal-1", status: "renewed" },
      error: null,
    })
  })

  it("preserves existing renewal values when no replacement data is provided", async () => {
    const result = await markAsRenewed("renewal-1")

    expect(result.success).toBe(true)
    expect(mocks.from).toHaveBeenCalledWith("renewals")
    expect(mocks.eq).toHaveBeenCalledWith("id", "renewal-1")

    const updatePayload = mocks.update.mock.calls[0][0]
    expect(updatePayload).toMatchObject({ status: "renewed" })
    expect(updatePayload).toHaveProperty("date_renewal_sent")
    expect(updatePayload).toHaveProperty("updated_at")
    expect(updatePayload).not.toHaveProperty("renewal_premium")
    expect(updatePayload).not.toHaveProperty("renewal_commission")
    expect(updatePayload).not.toHaveProperty("notes")
  })

  it("updates renewal values when replacement data is explicitly supplied", async () => {
    await markAsRenewed("renewal-1", {
      renewal_premium: 1200,
      renewal_commission: 180,
      notes: "Bound with updated premium",
    })

    expect(mocks.update).toHaveBeenCalledWith(
      expect.objectContaining({
        status: "renewed",
        renewal_premium: 1200,
        renewal_commission: 180,
        notes: "Bound with updated premium",
      }),
    )
  })
})
