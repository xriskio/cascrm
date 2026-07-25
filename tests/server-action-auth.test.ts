import { beforeEach, describe, expect, it, vi } from "vitest"
import { requireServerActionAuth } from "@/lib/auth/server-action-auth"

const mockCreateClient = vi.hoisted(() => vi.fn())

vi.mock("@/lib/supabase/server", () => ({
  createClient: mockCreateClient,
}))

describe("requireServerActionAuth", () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it("throws when there is no authenticated user", async () => {
    mockCreateClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user: null },
          error: new Error("No session"),
        }),
      },
    })

    await expect(requireServerActionAuth()).rejects.toThrow("Unauthorized")
  })

  it("returns the current user when authenticated", async () => {
    const user = { id: "user-1", email: "user@example.com" }
    mockCreateClient.mockResolvedValue({
      auth: {
        getUser: vi.fn().mockResolvedValue({
          data: { user },
          error: null,
        }),
      },
    })

    await expect(requireServerActionAuth()).resolves.toEqual(user)
  })
})
